const giftRoot=/*VIEWER*/null||document.baseURI;
let revision=0;
const edited=()=>{revision++;$('result').hidden=true;updateShareHint();$('msg').textContent='';renderText();colorUI()};
function info(){
 $('desc').textContent=photos===demo?'默认 6 张冬景，可换成 1–12 张照片。点开大图才能看到配文。':'已放入 '+photos.length+' 张照片。重新选择会替换整组。';
 $('captions').replaceChildren();$('thumbs').hidden=true;
 photos.forEach((src,i)=>{
  let row=document.createElement('label'),pic=cv(84,84),input=document.createElement('input');
  const side=min(src.width,src.height);pic.getContext('2d').drawImage(src,(src.width-side)/2,(src.height-side)/2,side,side,0,0,84,84);
  input.type='text';input.maxLength=40;input.placeholder='第 '+(i+1)+' 张的故事（选填）';input.setAttribute('aria-label',input.placeholder);
  input.value=cfg.stories[i]||'';input.oninput=()=>{while(cfg.stories.length<=i)cfg.stories.push('');cfg.stories[i]=input.value;edited()};
  row.append(pic,input);$('captions').append(row)
 })
}
$('settings').onclick=()=>{info();$('prefs').showModal()};
$('prefs').querySelector('.close').onclick=$('preview').onclick=()=>$('prefs').close();
try{
 const draft=JSON.parse(sessionStorage.getItem('river-draft')||'null');
 if(draft){cfg.recipient=draft.recipient||'';cfg.stories=draft.stories||[];if(draft.reward)cfg.reward=draft.reward;cfg.title=draft.title;cfg.line=draft.line;cfg.font=draft.font;if(draft.letter)cfg.letter=draft.letter;if(paletteOK(draft.colors))cfg.colors=draft.colors;sessionStorage.removeItem('river-draft')}
}catch{}
$('nickname').value=cfg.recipient||'';
$('nickname').oninput=()=>{cfg.recipient=$('nickname').value.trim();edited()};
$('drawRange').setAttribute('aria-label','中奖次数');$('drawRange').value=cfg.reward[0];$('prizeName').value=cfg.reward[1];$('voucher').value=cfg.reward[2];
function readPrize(){
 cfg.reward=[+$('drawRange').value,$('prizeName').value.trim()||'圣诞节的第一杯热奶茶！',$('voucher').value.trim()];
 $('drawAt').textContent='第 '+cfg.reward[0]+' 次'
}
for(let n of ['drawRange','prizeName','voucher'])$(n).oninput=()=>{
 if(n==='prizeName'&&$('voucher').value===defaultReward[2]&&$('prizeName').value.trim()!==defaultReward[1])$('voucher').value='把这张券带来，我想亲手送你这份礼物。';
 readPrize();edited()
};
readPrize();$('trial').onclick=()=>snowGift();$('sampleCoupon').onclick=()=>showCoupon(true);
$('wish').value=cfg.title;$('line').value=cfg.line;
$('wish').oninput=e=>{cfg.title=e.target.value;edited()};
$('line').oninput=e=>{cfg.line=e.target.value;edited()};
for(const [j,name] of ['玫瑰花体','典雅衬线','轻快手写','糖果圆体'].entries()){
 let el=document.createElement('button'),l=document.createElement('i'),n=document.createElement('span');l.style.fontFamily=fonts[j];n.textContent=name;el.append(l,n);
 el.onclick=()=>{cfg.font=j;edited()};$('samples').append(el)
}
renderText();
$('pick').onclick=()=>$('files').click();
$('reset').onclick=()=>{cfg.photos=[];cfg.stories=[];photos=demo;info();choose('tree');edited()};
$('files').onchange=async e=>{
 const files=Array.from(e.target.files).slice(0,12);if(!files.length)return;if(e.target.files.length>12){$('desc').textContent='一次最多选择 12 张照片。';e.target.value='';return}
 const lock=v=>{for(let id of ['save','pick','reset','htmlFile'])$(id).disabled=v};lock(true);$('desc').textContent='正在整理照片…';
 try{let next=[];for(let f of files){let url=URL.createObjectURL(f);try{next.push(await readPic(url))}catch{}finally{URL.revokeObjectURL(url)}}
 if(next.length!==files.length){$('desc').textContent='部分照片无法读取，请换成 JPG 或 PNG 后重试。';return}if(next.length){photos=next;cfg.stories=[];cfg.photos=photos.map(c=>c.toDataURL('image/jpeg',.83));choose('tree');edited();info();$('desc').textContent='已放入 '+next.length+' 张照片，可为每张配一句话。'}
 else $('desc').textContent='请试试 JPG 或 PNG 照片。'
 }finally{e.target.value='';lock(false)}
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('shareurl').value);$('copy').textContent='已复制'}catch{$('shareurl').focus();$('shareurl').select();$('copy').textContent='长按复制'}};
function snapshot(){
  const {title,line,font,colors,recipient,reward,stories,letter}=cfg;
  return {title:title.trim()||'Merry Christmas',line,font,colors,recipient,reward,stories,letter:letter||['','','']};
}
async function createLink(){
  if(cfg.photos.length)return uploadGift();
  if(location.protocol==='file:')throw Error('本地文件没有公网地址，请先导出独立 HTML。');
  const zipped=fflate.deflateSync(fflate.strToU8(JSON.stringify(snapshot())),{level:8});
  const body=btoa(String.fromCharCode(...zipped)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const url=new URL('tree.html',giftRoot);
  url.searchParams.set('gift',compactTag(body));url.hash=body;
  if(url.href.length>2580)throw Error('文字太长，建议精简配文或导出独立 HTML。');
  return url.href;
}
async function downloadTree(){
  const button=$('htmlFile'),msg=$('msg');if(button.disabled||$('pick').disabled)return;
  const rev=revision;
  const gift=JSON.stringify({...snapshot(),photos:cfg.photos,bound:true});
  button.disabled=true;msg.textContent='正在打包背景、字体和手势模型…';
  try{
    const response=await fetch('tree.html');
    if(!response.ok)throw Error('页面未加载成功，请稍后重试。');
    let html=await response.text();
    if(!html.includes('id="data"')||!html.includes('id="scene"'))throw Error('没有找到圣诞树网页。');
    const assets=/*ASSET_LIST*/[];
    let embedded='';
    for(let i=0;i<assets.length;i++){
      const name=assets[i],file=await fetch(name);if(!file.ok)throw Error('资源下载失败，请重试。');
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;
        file.blob().then(blob=>reader.readAsDataURL(blob),reject);
      });
      if(name.endsWith('.bin')){
        const id=name.split('/').pop().slice(0,-4);
        embedded+='<script type="application/octet-stream" id="'+id+'">'+data+'<\/script>';
      }else{
        const mime=name.endsWith('.webp')?'image/webp':'font/woff2';
        html=html.split(name).join('data:'+mime+';base64,'+data);
      }
      msg.textContent='正在打包 '+(i+1)+' / '+assets.length;
    }
    if(rev!==revision)throw Error('制作内容有改动，请重新导出。');
    html=html.replace(/<script id="data" type="application\/json">[\s\S]*?<\/script>/,()=>'<script id="data" type="application/json">'+gift.replace(/</g,'\\u003c')+'<\/script>');
    html=html.replace(/<meta property="og:image"[^>]*>/,'');
    html=html.replace('</body>',()=>embedded+'</body>');
    const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    saveFile(url,'tree.html');setTimeout(()=>URL.revokeObjectURL(url),90000);
    msg.textContent='已生成 tree.html，含所有照片和情书。请妥善保存。若微信未下载，请用系统浏览器操作。';
  }catch(e){msg.textContent=e.message||'打包失败，请在浏览器中重试。'}
  finally{button.disabled=false}
}
$('htmlFile').onclick=downloadTree;

function updateShareHint(){
 $('notice').textContent=cfg.photos.length?'照片和情书将加密保存 30 天。只有拿到完整链接或二维码的人才能看。':'使用冬景时，祝福和情书保存在链接里。请只发给收礼人。';
 $('save').textContent='生成分享链接';
 $('save').hidden=!$('result').hidden;
}
function rememberGift(info){
 try{const list=JSON.parse(localStorage.getItem('river-created-01')||'[]');
 localStorage.setItem('river-created-01',JSON.stringify([info,...list.filter(x=>x.expires>Date.now()&&x.id!==info.id)]));}catch{}
}
async function uploadGift(){
 if(!window.crypto?.subtle)throw Error('当前浏览器暂不支持加密，请用系统浏览器打开制作页。');
 const give=snapshot(),pics=photos.slice(),rev=revision;
 const pause=()=>new Promise(ok=>setTimeout(ok,0));
 if(!pics.length||photos===demo)throw Error('照片还未就绪。');
 const packed=[];
 for(const [i,im] of pics.entries()){
  $('msg').textContent='整理照片 '+(i+1)+' / '+pics.length;
  await pause();let out;
  for(const [side,q] of [[1080,.84],[900,.79],[750,.74],[600,.7],[480,.62],[350,.59]]){
   const k=min(1,side/max(im.width,im.height)),c=cv(max(1,Math.round(im.width*k)),max(1,Math.round(im.height*k)));
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);
   if(out.length<min(1900000,3700000/pics.length))break
  }
  if(!out.startsWith('data:image/jpeg;base64,/9j/'))throw Error('有张照片处理失败，请重新选择。');
  packed.push(out);
 }
 if(revision!==rev)throw Error('内容已更改，请重新生成。');
 $('msg').textContent='正在加密…';await pause();
 const raw=fflate.strToU8(JSON.stringify({...give,photos:packed}));
 const data=fflate.deflateSync(raw,{level:1});
 if(data.length+28>3145728||raw.length>=6291456)throw Error('照片太多，请减少几张后再试。');
 const secret=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
 const body=new Blob([iv,await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)],{type:'application/octet-stream'});
 const removeKey=hexOf(crypto.getRandomValues(new Uint8Array(32)));
 const code=hexOf(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(removeKey)));
 $('msg').textContent='正在保存加密礼物…';
 const r=await callStore('',{method:'POST',body,headers:{'X-Delete':code}},40000);
 const {id,expires}=await r.json();
 if(!/^[a-f0-9]{32}$/.test(id)||!Number.isFinite(expires))throw Error('未能确认保存结果，请重试。');
 const url=new URL('g.html',giftRoot);
 url.searchParams.set('g',id);url.hash=hexOf(secret);
 const entry={id,expires,removeKey,url:url.href};
 rememberGift(entry);lastCreated=entry;historyList();
 $('msg').textContent='正在检查收礼人能否打开…';
 try{const test=await openShared(id,hexOf(secret));if(test.photos.length!==packed.length||!test.photos.every((p,i)=>p===packed[i]))throw Error()}
 catch{throw Error('已保存，但未能验证访问。请在「我制作的礼物」中打开检查。')}
 return url.href
}
async function copyNow(text){
 try{await navigator.clipboard.writeText(text);return true}catch{return false}
}
function historyList(){
 const list=$('sentList');list.replaceChildren();
 let saved=[];try{saved=JSON.parse(localStorage.getItem('river-created-01')||'[]').filter(x=>x.expires>Date.now())}catch{}
 if(lastCreated&&!saved.some(x=>x.id===lastCreated.id))saved.unshift(lastCreated);
 $('sent').hidden=!saved.length;
 for(const item of saved){
  if(!/^[a-f0-9]{32}$/.test(item.id)||!item.url.startsWith(new URL('g.html?g='+item.id+'#',giftRoot).href))continue;
  const row=document.createElement('div'),a=document.createElement('a'),expire=document.createElement('small'),remove=document.createElement('button'),copy=document.createElement('button');
  a.href=item.url;a.textContent='查看礼物';a.target='_blank';a.rel='noopener noreferrer';
  expire.textContent=new Date(item.expires).toLocaleString('zh-CN')+' 到期';
  copy.textContent='复制链接';remove.textContent='撤回';
  copy.onclick=async()=>{if(await copyNow(item.url))copy.textContent='已复制';else prompt('长按复制完整链接',item.url)};
  remove.onclick=async()=>{
   if(!confirm('撤回后，收礼人将无法再次通过此链接打开。确认撤回吗？'))return;
   remove.disabled=true;
   try{
    await callStore('?id='+item.id,{method:'DELETE',headers:{'X-Delete':item.removeKey}});
    if($('shareurl').value===item.url){$('result').hidden=true;$('shareurl').value='';updateShareHint()}
    if(lastCreated?.id===item.id)lastCreated=null;
    try{localStorage.setItem('river-created-01',JSON.stringify(JSON.parse(localStorage.getItem('river-created-01')||'[]').filter(x=>x.id!==item.id)))}catch{}
    row.remove();$('sent').hidden=!list.children.length;$('msg').textContent='已撤回。'
   }catch(e){remove.disabled=false;remove.textContent='重试撤回';$('msg').textContent=e.message}
  };
  row.append(expire,a,copy,remove);list.append(row)
 }
}
let lastCreated=null;
historyList();updateShareHint();

async function saveLink(){
 if(!$('result').hidden){$('copy').click();return $('shareurl').value}
 if($('save').disabled)return;
 const rev=revision;
 $('save').disabled=true;$('save').textContent='正在生成…';$('msg').textContent='正在生成…';
 try{
  const url=await createLink();
  if(revision!==rev)throw Error('内容已变动，请重新生成。');
  $('msg').textContent='';$('copy').textContent='复制链接';
  $('result').hidden=false;$('shareurl').value=url;$('visit').href=url;$('result').scrollIntoView({block:'nearest'});
  const copied=await copyNow(url);if(revision===rev)$('msg').textContent=copied?'链接已复制，去微信粘贴发送即可。':'链接已准备好，请点「复制链接」发给朋友。';
  return url
 }catch(e){$('msg').textContent=e.message||'连接失败，请重试。'}finally{$('save').disabled=false;updateShareHint()}
}
$('save').onclick=saveLink;
$('makeCard').onclick=()=>openPost($('shareurl').value);
$('postButton').onclick=async()=>{
 if(!$('result').hidden){openPost($('shareurl').value);return}
 $('settings').click();$('msg').textContent='点「生成分享链接」后即可发送。';$('save').scrollIntoView({block:'nearest'})
};
const tabs=Array.from($('tabs').children);
const sampleText=cfg.sampleBody;
function letterStatus(){
 $('letterStatus').textContent=!hasLetter()?'♡  未附情书 · 去写一封':cfg.letter[1]===sampleText?'♡  当前附有示例情书 · 去修改':'♥  已附情书 · 查看内容';
}
$('letterStatus').onclick=()=>{openTab('letterTab');$('message').focus()};
function openTab(pane){
 for(let el of tabs){let active=el.dataset.tab===pane;el.setAttribute('aria-pressed',String(active));$(el.dataset.tab).hidden=!active}
 $('prefs').scrollTop=0
}
tabs.forEach(el=>el.onclick=()=>openTab(el.dataset.tab));
function colorUI(){
 for(let [i,b] of Array.from($('presets').children).entries())b.setAttribute('aria-pressed',String(sets[i].slice(1).every((hex,j)=>hex===cfg.colors[j])));
 for(let [i,el] of Array.from($('custom').children).entries()){
  el.firstChild.style.background=cfg.colors[i];el.querySelector('input').value=cfg.colors[i]
 }
 const p=$('sampleLine');p.style.background='radial-gradient(ellipse at 50% 100%,'+colorMix(cfg.colors[1],cfg.colors[0],.21)+','+colorMix(cfg.colors[1],'#000000',.71)+')';
 p.style.color=cfg.colors[3];p.textContent=cfg.title||'Merry Christmas';
}
let frame=0;
function setColors(arr){
 cfg.colors=arr.slice();colorUI();edited();cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)
}
for(let [i,s] of sets.entries()){
 let el=document.createElement('button'),chip=document.createElement('i');chip.style.background='linear-gradient(135deg,'+s[2]+' 22%,'+s[1]+' 53%,'+s[3]+' 92%)';el.append(chip,document.createTextNode(s[0]));el.onclick=()=>setColors(s.slice(1));$('presets').append(el)
}
$('restorePink').onclick=()=>setColors(rose);
for(const [j,key] of ['树与爱心','夜空底色','环绕光带','标题文字','祝福文字','串灯'].entries()){
 let l=document.createElement('label'),sw=document.createElement('span'),el=document.createElement('input');el.type='color';el.id='shade'+j;el.setAttribute('aria-label',key);
 el.oninput=()=>{let arr=cfg.colors.slice();arr[j]=el.value;setColors(arr)};l.append(sw,document.createTextNode(key),el);$('custom').append(l)
}
const inputs=['dear','message','sign'].map($);
function fillNote(){
 inputs.forEach((inp,j)=>inp.value=cfg.letter?.[j]||'');
 $('words').textContent=$('message').value.length+' / 360'
}
function changeLetter(){
 cfg.letter=inputs.map(i=>i.value);$('words').textContent=$('message').value.length+' / 360';edited();updateHints();letterStatus()
}
for(const el of inputs)el.oninput=changeLetter;
$('noLetter').onclick=()=>{cfg.letter=['','',''];fillNote();changeLetter()};
$('readNow').onclick=()=>{if(hasLetter())readLetter();else $('message').focus()};
fillNote();colorUI();paint();updateHints();letterStatus();
if(new URL(location.href).searchParams.has('new')){
 finishOpening();$('settings').click();
}
