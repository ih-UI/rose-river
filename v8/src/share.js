// The print studio renders into separate canvases. It never reads camera pixels.
let shareUrl='',postMode='cover',movieURL='',making=false,postId=0;
const postTitle=()=>cfg.recipient?'给'+cfg.recipient+'的玫瑰星河':'玫瑰星河';
function saveFile(url,name){
 const link=document.createElement('a');link.download=name;link.href=url;
 document.body.append(link);link.click();link.remove()
}
function textAt(g,txt,x,y,size,width,fill='#fff0de',family='face5,STKaiti,KaiTi,serif'){
 g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;
 g.font=size+'px '+family;
 if(g.measureText(txt).width>width)g.font=max(15,floor(size*width/g.measureText(txt).width))+'px '+family;
 g.fillText(txt,x,y,width);g.restore()
}
function printStar(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();for(let i=0;i<8;i++){
  const a=i*PI/4,z=i%2?r*.2:r;g.lineTo(x+z*sin(a),y-z*cos(a))
 }g.closePath();g.fill()
}
function nightPaper(W,H,base,shade){
 const c=cv(W,H),g=c.getContext('2d'),tall=H>W;
 const bg=g.createRadialGradient(W*(tall?.5:.76),H*.54,8,W*.56,H*.4,max(W,H)*.72);
 bg.addColorStop(0,colorMix(base,shade,.62));bg.addColorStop(.43,colorMix(shade,'#231024',.58));bg.addColorStop(1,'#100819');
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 if(nebula.naturalWidth){g.globalAlpha=.36;g.globalCompositeOperation='screen';let a=max(W,H);g.drawImage(nebula,(W-a)/2,(H-a)/2,a,a);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 let r=3104;const random=()=>((r=Math.imul(1664525,r)+1013904223)>>>0)/4294967296;
 for(let i=0;i<(tall?1680:955);i++){
  let x=random()*W,y=random()*H,z=random();
  g.globalAlpha=.14+z*.63;
  if(i%35===0)printStar(g,x,y,4+random()*10,'#fff4cc');
  else{g.fillStyle=i%4?'#ffe9ec':base;g.beginPath();g.arc(x,y,.4+1.6*z**3,0,TAU);g.fill()}
 }
 g.globalAlpha=1;
 for(let left of [true,false]){
  g.save();if(!left){g.translate(W,0);g.scale(-1,1)}
  let L=W*.235;
  g.strokeStyle='#ffd9a59a';g.lineWidth=1.8;g.beginPath();g.moveTo(0,110);g.quadraticCurveTo(.65*L,116,L,-5);g.stroke();
  for(let j=0;j<8;j++){
   let q=(j+.55)/8,x=L*(1.3*q-.3*q*q),y=110+12*q-127*q*q,d=19+sin(j*12)*10;
   g.beginPath();g.moveTo(x,y);g.lineTo(x,y+d);g.stroke();g.shadowBlur=24;g.fillStyle=g.shadowColor=j%2?'#ffdea2':base;
   g.beginPath();g.ellipse(x,y+d+4,5,8,0,0,TAU);g.fill();g.shadowBlur=0
  }
  g.restore()
 }
 return c
}
function printTree(g,x,y,z,t=0,fast=false){
 g.save();g.translate(x,y);g.scale(z/500,z/500);let seed=3724;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 const gradient=g.createRadialGradient(0,36,0,0,36,245);
 gradient.addColorStop(0,cfg.colors[0]+'55');gradient.addColorStop(1,cfg.colors[0]+'00');g.fillStyle=gradient;g.fillRect(-256,-260,512,540);
 const density=fast?3300:9600;
 const tiny=[cfg.colors[0],cfg.colors[2],'#fff2e7',colorMix(cfg.colors[0],'#ffffff',.55)];
 g.globalCompositeOperation='lighter';
 for(let j=0;j<density;j++){
  const u=rand()**.7,r=pow(u,1.15)*207*(.5+.52*rand()),a=TAU*rand()+.43*t;
  const px=cos(a)*r,py=-224+u*438+sin(a)*r*.135,sz=rand()**4;
  g.globalAlpha=(.14+.63*sz)*(.83+.17*sin(j+t*3.2));
  g.fillStyle=tiny[j%4];let s=.56+sz*(fast?3.3:2.9);
  g.fillRect(px,py,s,s);
  if(j%97===0)printStar(g,px,py,rand()*8+3,'#fff6db')
 }
 for(let j=0;j<936;j++){
  let u=j/936,a=u*TAU*3.68+.46*t,r=216*u**1.2;
  let px=cos(a)*r,py=-221+431*u+sin(a)*r*.167;
  g.globalAlpha=(.18+.79*(.5+.5*sin(a))**2);
  g.fillStyle=cfg.colors[2];g.fillRect(px-1.5,py-1.5,3.2,3.2);
  if(j%2===0)g.drawImage(sun,px-17,py-17,34,34)
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(let [id,X,Y,S,A] of [[3,0,-223,63,0],[4,-9,-121,57,.2],[0,-57,-33,51,-.14],[1,62,18,54,.24],[5,-17,63,56,-.1],[2,-98,124,66,-.14],[7,88,126,52,.07],[4,16,180,60,.1]]){
  g.save();g.translate(X,Y+sin(t*2+A+Y)*2);g.rotate(A);g.shadowColor=id===3?'#ffd277':'#210416';g.shadowBlur=id===3?25:8;g.drawImage(charms[id],-S/2,-S/2,S,S);g.restore()
 }
 g.restore()
}
function printHeart(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);g.shadowBlur=15;g.shadowColor=cfg.colors[0];
 g.fillStyle=cfg.colors[2];g.fill(heartShape);g.restore()
}
function makeCover(blank=false){
 const c=nightPaper(1200,630,cfg.colors[0],cfg.colors[1]),g=c.getContext('2d');
 printTree(g,912,325,526);
 textAt(g,'N O Ë L    ·    W I T H   L O V E',348,155,21,560,'#ffdda6','Georgia,serif');
 textAt(g,'Merry Christmas',344,281,95,561,'#ffebee','face0,Georgia,serif');
 if(!blank)textAt(g,postTitle(),345,391,51,556,'#fff0de');
 for(let s of [-1,1]){
  g.strokeStyle='#fbd59f99';g.lineWidth=1.4;g.beginPath();g.moveTo(344+s*40,475);g.lineTo(344+s*148,475);g.stroke();printStar(g,344+s*158,475,6,'#ffdfa9')
 }
 printHeart(g,344,476,1.62);return c
}
function qrPrint(url){
 const qr=new QR(-1,url.length>1950?1:0);
 qr.addData(url);qr.make();
 const n=qr.getModuleCount(),unit=n>132?2:max(3,3*floor(375/(3*(n+8))));
 const c=cv(unit*(n+8)),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#280d27';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect((x+4)*unit,(y+4)*unit,unit,unit);
 return c
}
function cardLayers(url){
 const bg=nightPaper(1080,1440,cfg.colors[0],cfg.colors[1]),g=bg.getContext('2d'),qr=qrPrint(url);
 g.strokeStyle='#f2c69788';g.lineWidth=2;g.beginPath();g.roundRect(34,34,1012,1372,32);g.stroke();
 textAt(g,postTitle(),540,108,42,750,'#ffe1bc');
 textAt(g,cfg.title,540,226,115,946,cfg.colors[3],fonts[cfg.font]);
 let base=1359-qr.width;
 const divider=base-46;
 g.strokeStyle='#ffd8b590';g.beginPath();g.moveTo(86,divider);g.lineTo(491,divider);g.moveTo(589,divider);g.lineTo(994,divider);g.stroke();printHeart(g,540,divider,2.2);
 const qx=990-qr.width;
 g.drawImage(qr,qx,base);
 function wrap(line,limit){
  let a=[''];for(let v of Array.from(line)){if(Array.from(a.at(-1)).length>=limit)a.push('');a[a.length-1]+=v}return a
 }
 const span=qx-130,X=95+span*.5;
 const lines=wrap(cfg.line||'圣诞快乐',Math.ceil(Array.from(cfg.line||'圣诞快乐').length/Math.ceil(Array.from(cfg.line||'圣诞快乐').length/14)));
 lines.forEach((line,i)=>textAt(g,line,X,base+qr.width*.34+(i-(lines.length-1)/2)*48,42,span,'#fff4ed'));
 textAt(g,cfg.letter?.[2]?'— '+cfg.letter[2]:'Merry Christmas',X,base+qr.width*.73,34,span,'#ffcdde','face2,face5,STKaiti,serif');
 textAt(g,'长按识别，点亮圣诞树',qx+qr.width/2,1387,21,qr.width,'#ffe7cf','system-ui');
 return {bg,cy:(divider+320)/2,side:divider-338}
}
function drawCard(c,layers,t,fast){
 const g=c.getContext('2d');g.save();g.scale(c.width/1080,c.height/1440);g.drawImage(layers.bg,0,0);
 printTree(g,540,layers.cy,layers.side,t,fast);
 if(fast)for(let j=0;j<80;j++){
  const x=60+(j*141.31)%956+sin(j+t)*21,y=52+((j*107+t*(40+j%5*8))%1000);
  printStar(g,x,y,1.4+j%6,'#fff8e8bb')
 }
 g.restore();return c
}
function showCoupon(trial){
 const c=nightPaper(1000,1240,'#ffa762','#9a2f3e'),g=c.getContext('2d');
 g.fillStyle='#fff1cd';g.beginPath();g.roundRect(46,45,908,1150,38);g.fill();
 g.strokeStyle='#cb8a4e';g.lineWidth=3;g.beginPath();g.roundRect(59,58,882,1124,32);g.stroke();
 const ink='#641d37',accent='#a35432';
 textAt(g,'N O Ë L    ·    G O L D',500,136,32,700,accent,'Georgia,serif');
 textAt(g,trial?'圣诞兑换券 · 预览':'圣诞兑换券',500,260,85,795,ink);
 g.drawImage(charms[2],386,339,228,228);
 textAt(g,cfg.recipient?'送给 '+cfg.recipient:'专属于你的礼物',500,627,40,800,accent);
 textAt(g,cfg.reward[1],500,724,63,816,ink);
 g.setLineDash([12,14]);g.beginPath();g.moveTo(80,806);g.lineTo(920,806);g.stroke();
 let lines=[''];for(const t of Array.from(cfg.reward[2]||'请把这张券交给送礼人。')){
  if(t==='\n'){if(lines.at(-1))lines.push('');continue}
  if(Array.from(lines.at(-1)).length>=20)lines.push('');lines[lines.length-1]+=t
 }
 lines=lines.filter(Boolean);if(lines.length>5)lines=Array.from(lines.join('')).reduce((a,v,i)=>{if(i%20===0)a.push('');a[a.length-1]+=v;return a},[]);
 lines.forEach((v,i)=>textAt(g,v,500,952+(i-(lines.length-1)*.5)*48,37,809,ink));
 textAt(g,trial?'试拆样张 · 不作兑奖凭证':'第 '+cfg.reward[0]+' 颗星  ·  玫瑰星河',500,1129,32,800,accent);
 const url=c.toDataURL();$('couponImg').src=url;$('couponSave').onclick=()=>saveFile(url,'圣诞兑换券.png');
 $('couponBack').textContent=$('present').open?'回看水晶球':'返回定制';$('coupon').showModal()
}
for(const sheet of ['post','coupon'])$(sheet).querySelector('.close').onclick=()=>$(sheet).close();
$('couponBack').onclick=()=>$('coupon').close();
async function openPost(url){
 if(!url)return;
 const id=++postId;shareUrl=url;
 $('manualCopy').hidden=true;$('postStatus').textContent='';$('post').showModal();
 $('artPreview').removeAttribute('src');$('exportHint').textContent='正在准备星光…';
 await Promise.allSettled([nebula.decode(),document.fonts.load('82px face0'),document.fonts.ready]);
 if(postId===id&&$('post').open)renderArt('cover')
}
function renderArt(kind){
 if(making)return;
 postMode=kind;const card=kind==='card';
 for(const b of $('formats').children)b.setAttribute('aria-pressed',String(b.dataset.format===kind));
 try{
  const img=card?drawCard(cv(1080,1440),cardLayers(shareUrl),0,false):makeCover();
  $('artPreview').src=img.toDataURL();$('saveArt').disabled=false;
  $('exportHint').textContent=card?'1080 × 1440 · 扫码可打开完整礼物，请只发给收礼人。':'1200 × 630 · 封面只展示公开昵称。可长按图片保存。'
 }catch{$('saveArt').disabled=true;$('artPreview').removeAttribute('src');$('exportHint').textContent='链接过长，请使用短链接或直接复制文案。'}
 $('saveArt').textContent=card?'保存贺卡':'保存封面';
}
for(const b of $('formats').children)b.onclick=()=>renderArt(b.dataset.format);
$('saveArt').onclick=()=>saveFile($('artPreview').src,postMode==='card'?'玫瑰星河-贺卡.png':'玫瑰星河-封面.png');
const shareCopy=()=>cfg.recipient?'给'+cfg.recipient+'的圣诞树。点亮星星，拆开藏在树上的礼物。':'送你一棵会听手势的圣诞树，一起点亮今晚的星星。';
$('copyText').onclick=async()=>{
 const v=shareCopy()+'\n'+shareUrl;
 try{await navigator.clipboard.writeText(v);$('postStatus').textContent='已复制文案与链接'}
 catch{$('manualCopy').hidden=false;$('manualCopy').value=v;$('manualCopy').select();$('postStatus').textContent='长按文字复制'}
};
$('shareSystem').onclick=async()=>{
 try{if(!navigator.share)return $('copyText').click();await navigator.share({title:postTitle(),text:shareCopy(),url:shareUrl})}
 catch(e){if(e.name!=='AbortError')$('copyText').click()}
};
$('postButton').onclick=()=>{if(location.protocol==='file:'){say('这是本地文件。上传到网站后可生成扫码贺卡。',4500);return}openPost(location.href)};
$('shareSystem').hidden=!navigator.share;
let stopMovie;
$('post').onclose=()=>{postId++;stopMovie?.();if(movieURL)URL.revokeObjectURL(movieURL);movieURL='';$('motion').textContent='生成 8 秒视频'};
$('motion').onclick=async()=>{
 if(movieURL)return saveFile(movieURL,'星夜贺卡.'+$('motion').dataset.ext);
 if(making)return;
 const status=$('postStatus'),button=$('motion');
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){status.textContent='当前浏览器不支持录制，可以保存图片。';return}
 const id=postId;let stream,raf,endTimeout;
 try{
  const c=cv(720,960),layers=cardLayers(shareUrl);
  drawCard(c,layers,0,true);stream=c.captureStream(24);
  const mime=['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:4300000}:undefined),chunks=[];
  making=true;button.disabled=true;status.textContent='请保持页面可见，正在生成无声贺卡。';
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const finished=new Promise((ok,bad)=>{rec.onstop=ok;rec.onerror=bad});
  const start=performance.now();
  stopMovie=()=>{if(rec.state!=='inactive')rec.stop()};
  function frame(now){
   let sec=(now-start)/1000;
   drawCard(c,layers,sec,true);button.textContent='生成中 '+min(99,floor(sec*12.5))+'%';
   raf=requestAnimationFrame(frame)
  }
  rec.start();raf=requestAnimationFrame(frame);endTimeout=setTimeout(stopMovie,8000);await finished;
  if(id!==postId)return;
  if(!chunks.length)throw Error();
  const type=rec.mimeType||chunks[0].type;button.dataset.ext=type.includes('mp4')?'mp4':'webm';
  movieURL=URL.createObjectURL(new Blob(chunks,{type}));button.textContent='保存视频';status.textContent='视频已生成，点「保存视频」下载。'
 }catch{status.textContent='录制未完成，请尝试其他浏览器或保存贺卡。';button.textContent='生成 8 秒视频'}
 finally{stopMovie=null;making=false;button.disabled=false;cancelAnimationFrame(raf);clearTimeout(endTimeout);stream?.getTracks().forEach(t=>t.stop())}
};
