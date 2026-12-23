let model,stream,checkTime=0,candidate='',since=0,action='',active=false,loading=false,video=$('handVideo');
video.playsInline=true;video.muted=true;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function classify(hands){
 if(!hands.length)return '';
 const [a,b]=hands,unit=dist(a[0],a[9]);
 if(unit<.035)return '';
 if(b){
  const d=(unit+dist(b[0],b[9]))*.5;
  if(dist(a[8],b[8])<d*.85&&dist(a[4],b[4])<d*.85&&abs(a[4].y-a[8].y)>.28*d)return 'heart'
 }
 const up=[8,12,16,20].filter(i=>dist(a[i],a[0])>1.14*dist(a[i-2],a[0])).length;
 if(dist(a[4],a[8])<unit*.37&&(up>0||dist(a[8],a[0])>unit*1.27))return 'pinch';
 if(up>=3)return 'space';if(up===0)return 'tree';return ''
}
function gesture(hands,now){
 if(document.querySelector('dialog[open]'))return;
 const sign=classify(hands);
 senseGust(sign,hands,now);
 if(!hands.length)handPoint=null;
 if(sign==='space'&&mode==='space'&&$('view').hidden){
  const point=hands[0][9],x=w*clamp((.84-point.x)/.68),y=fieldTop+(fieldBottom-fieldTop)*clamp((point.y-.2)/.63);
  const prev=handPoint;
  const tx=prev?mix(prev.x,x,.48):x,ty=prev?mix(prev.y,y,.48):y;
  let best=Infinity;
  for(let p of cards){
   let d=Math.hypot(p.x-tx,p.y-ty)-(prev?.i===p.i?15:0);
   if(d<best){handPoint={x:tx,y:ty,i:p.i};best=d}
  }
 }
 if(sign!==candidate){since=now;candidate=sign;return}
 if(now-since<(sign==='heart'?240:sign==='pinch'?190:165))return;
 if(sign===action)return;
 if(sign&&now-lastHandAction<420)return;
 if(sign)lastHandAction=now;
 $('handLabel').textContent=({tree:'握拳聚树',space:'张掌散开',heart:'双手比心',pinch:'捏合放大'})[sign]||(hands.length?'看见你啦':'找找手掌');
 action=sign;
 if(sign==='pinch'&&$('view').hidden){
  const hit=cards.find(p=>p.i===handPoint?.i)||cards.slice().reverse().find(p=>p.alpha>.4);
  if(hit)showPhoto(hit.i)
 }else if(sign&&sign!=='pinch'){
  if(sign!=='space')handPoint=null;
  if(!$('view').hidden&&sign==='space')closePhoto();
  else if(mode!==sign||!$('view').hidden)choose(sign)
 }
}
function off(){
 active=false;loading=false;lastPalm=null;lastHandAction=-999;session++;inFlight=false;prevVideoTime=-1;cancelAnimationFrame(scanning);
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
 $('cam').setAttribute('aria-pressed','false');$('cam').removeAttribute('aria-busy');
 $('cam').setAttribute('aria-label','视频手势');candidate=action='';handPoint=null;
 $('handMonitor').hidden=true;$('handLabel').textContent='找找手掌'
}
let loadedBytes=0,shownPercent=-1;
async function unpack(id){
 const packed=$(id);
 let compressed;
 if(packed){
  const binary=atob(packed.textContent);
  const raw=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)raw[i]=binary.charCodeAt(i);
  compressed=new Blob([raw]).stream()
 }else{
  const r=await fetch('/hand-v1/'+id+'.bin');
  if(!r.ok)throw Error('手势资源暂不可用');
  compressed=r.body
 }
 if(typeof TransformStream==='function'){
  compressed=compressed.pipeThrough(new TransformStream({transform(chunk,sink){
   loadedBytes+=chunk.byteLength;
   const pct=min(100,floor(100*loadedBytes/8807674));
   if(loading&&shownPercent!==pct){
    shownPercent=pct;$('handLabel').textContent=pct===100?'启动中':'加载 '+pct+'%'
   }
   sink.enqueue(chunk)
  }}))
 }
 return new Response(compressed.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function handThread(){
 let detector;
 self.onmessage=async({data:d})=>{
  try{
   if(d.init){
    const url=(key,type='text/javascript')=>URL.createObjectURL(new Blob([d[key]],{type}));
    const {HandLandmarker}=await import(url('js'));
    const set={wasmLoaderPath:url('loader'),wasmBinaryPath:url('wasm','application/wasm')};
    detector=await HandLandmarker.createFromOptions(set,{baseOptions:{modelAssetBuffer:new Uint8Array(d.hand)},numHands:2,runningMode:'VIDEO'});
    self.postMessage({ready:true})
   }else{
    let hands=detector.detectForVideo(d.frame,d.now).landmarks;
    self.postMessage({hands,now:d.now,session:d.session})
   }
  }catch(e){self.postMessage({err:String(e)})}finally{d.frame?.close()}
 }
}
let session=0,inFlight=false,scanning=0,prevVideoTime=-1;
async function startDetector(){
 if(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
  let worker;
  try{
   let src=URL.createObjectURL(new Blob(['('+handThread.toString()+')()'],{type:'text/javascript'}));
   worker=new Worker(src);URL.revokeObjectURL(src);
   const [js,loader,wasm,hand]=await Promise.all(['mp-js','mp-loader','mp-wasm','mp-hand'].map(unpack));
   await new Promise((ok,bad)=>{
    let timeout=setTimeout(()=>bad(Error('init timeout')),10000);
    worker.onmessage=({data})=>{clearTimeout(timeout);data.ready?ok():bad(Error(data.err))};
    worker.onerror=e=>{clearTimeout(timeout);bad(Error(e.message))};
    worker.postMessage({init:true,js,loader,wasm,hand},[js,loader,wasm,hand])
   });
   worker.onmessage=({data})=>{
    if(data.err){console.warn(data.err);off();worker.terminate();model=null;say('手势中断，请重新开启');return}
    if(data.session!==session)return;
    inFlight=false;if(active)gesture(data.hands,data.now)
   };
   worker.onerror=()=>{off();worker.terminate();model=null;say('请重新开启手势控制')};
   return {worker}
  }catch(e){worker?.terminate();console.warn('Gesture worker unavailable',e)}
 }
 const makeURL=async(id,type='text/javascript')=>URL.createObjectURL(new Blob([await unpack(id)],{type}));
 const {HandLandmarker}=await import(await makeURL('mp-js'));
 const v={wasmLoaderPath:await makeURL('mp-loader'),wasmBinaryPath:await makeURL('mp-wasm','application/wasm')};
 return HandLandmarker.createFromOptions(v,{baseOptions:{modelAssetBuffer:new Uint8Array(await unpack('mp-hand'))},numHands:2,runningMode:'VIDEO'})
}
function scan(now){
 if(!active)return;
 if(!inFlight&&now-checkTime>(model.worker?(slow?117:78):(slow?190:145))&&video.readyState>=2&&prevVideoTime!==video.currentTime&&!document.querySelector('dialog[open]')){
  checkTime=now;prevVideoTime=video.currentTime;
  if(model.worker){
   inFlight=true;const id=session;
   createImageBitmap(video,slow&&video.videoWidth>332?{resizeWidth:320,resizeHeight:Math.round(320*video.videoHeight/video.videoWidth)}:{}).then(frame=>{
    if(!active||session!==id){frame.close();return}
    model.worker.postMessage({frame,now,session:id},[frame])
   }).catch(()=>{if(session===id){inFlight=false;off();say('无法读取画面，请换用系统浏览器或点按操作')}})
  }else try{gesture(model.detectForVideo(video,now).landmarks,now)}catch{off();say('手势识别中断，可继续点按控制');return}
 }
 scanning=requestAnimationFrame(scan)
}


let initializing;
$('cam').onclick=()=>{
 if(active||loading){off();say('已关闭手势控制');return}
 $('hands').showModal()
};
$('hands').querySelector('.close').onclick=()=>$('hands').close();
$('enable').onclick=async()=>{
 $('hands').close();
 if(!navigator.mediaDevices?.getUserMedia){say('请用 Safari 或 Chrome 打开链接并允许摄像头。也可以继续点按。',5200);return}
 const id=++session;loading=true;
 $('cam').setAttribute('aria-busy','true');$('cam').setAttribute('aria-label','取消手势启动');
 say('请允许浏览器使用前置摄像头',20000);
 try{
  const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360},frameRate:{ideal:20,max:30}},audio:false});
  if(session!==id){next.getTracks().forEach(t=>t.stop());return}
  stream=next;video.srcObject=stream;
  stream.getVideoTracks()[0].onended=()=>{if(session===id){off();say('摄像头已关闭')}};
  $('handMonitor').hidden=false;$('handLabel').textContent='准备中';
  await video.play();if(session!==id)return;
  if(!model){
   say('正在准备手势识别，可先点按圣诞树',2100);
   if(!initializing){loadedBytes=0;shownPercent=-1}
   initializing??=startDetector().finally(()=>initializing=null);
   model=await initializing
  }
  if(session!==id)return;
  active=true;loading=false;$('cam').removeAttribute('aria-busy');$('cam').setAttribute('aria-pressed','true');
  $('cam').setAttribute('aria-label','关闭摄像头');$('handLabel').textContent='找找手掌';
  say('握拳聚树 · 张掌散开 · 双手比心',1700);scanning=requestAnimationFrame(scan)
 }catch(e){
  if(session!==id)return;
  const reason={NotAllowedError:'摄像头权限未开启，可继续触控，也可在浏览器设置里允许。',NotFoundError:'没有找到摄像头，可直接点按和滑动。',NotReadableError:'摄像头正在被占用，请关闭其他视频应用后重试。',OverconstrainedError:'摄像头暂不支持该模式，请用触控。'};
  const msg=stream?'未能加载手势模型，请检查网络或换系统浏览器。':/MicroMessenger/i.test(navigator.userAgent)?'微信未能打开摄像头。点右上角「···」，选择在浏览器打开。':reason[e.name]||'未打开摄像头，请使用系统浏览器或继续触控。';
  off();say(msg,5200)
 }
};
window.addEventListener('pagehide',off);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){off();say('已暂停摄像头，点手势可再次开启')}});
