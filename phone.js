// Fallbacks for Android WebView and older iOS versions.
function roundedBox(x,y,w,h,r){
  r=Math.max(0,Math.min(Number(r)||0,w/2,h/2));
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);
  this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();
}
for(const type of [CanvasRenderingContext2D,Path2D]){
  if(!type.prototype.roundRect)type.prototype.roundRect=roundedBox;
}
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){return this[i<0?this.length+i:i]}});
if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{value:function(from,to){return this.split(from).join(to)}});
if(typeof document.createElement('dialog').showModal!=='function'){
  let depth=20;
  for(const dialog of document.querySelectorAll('dialog')){
    const shade=document.createElement('div');
    shade.className='veil';shade.hidden=true;document.body.appendChild(shade);
    if(!('open' in dialog))Object.defineProperty(dialog,'open',{get(){return dialog.hasAttribute('open')}});
    dialog.showModal=()=>{
      if(dialog.open)return;
      dialog.classList.add('simpleDialog');shade.hidden=false;shade.style.zIndex=++depth;dialog.style.zIndex=++depth;
      dialog.setAttribute('open','');dialog.scrollTop=0;
    };
    dialog.close=()=>{
      if(!dialog.open)return;
      dialog.removeAttribute('open');shade.hidden=true;
      const e=new Event('close');dialog.dispatchEvent(e);
      if(!('onclose' in document.createElement('dialog')))dialog.onclose?.(e);
    };
  }
}
function compactTag(body){
  let tag=2166136261;
  for(let i=0;i<body.length;i++)tag=Math.imul(tag^body.charCodeAt(i),16777619)>>>0;
  return tag.toString(36);
}
function readGift(d){
  const tag=new URL(location.href).searchParams.get('gift');
  if(tag===null||document.getElementById('settings')||d.bound)return d;
  const body=location.hash.slice(1);
  try{
    if(!body||body.length>2800||!/^[a-zA-Z0-9_-]+$/.test(body)||compactTag(body)!==tag)throw Error();
    const zipped=Uint8Array.from(atob(body.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
    const data=fflate.inflateSync(zipped,{out:new Uint8Array(8192)});
    const g=JSON.parse(fflate.strFromU8(data));
    if(!validWords(g))throw Error();
    if(g.recipient)document.title='给'+g.recipient+'的玫瑰星河';
    const {title,line,font,recipient,colors,reward,stories,letter}=g;
    return {title,line,font,recipient,colors,reward,stories,letter,photos:[]};
  }catch{
    const fail=document.createElement('section');fail.id='badLink';
    fail.innerHTML='<div><h1>这封星夜来信没有传完整</h1><p>长按原消息，复制整条链接到浏览器。<br>也可以请送礼的人发一张扫码贺卡。</p><a href="tree.html">看看示例圣诞树</a></div>';
    document.body.replaceChildren(fail);
    return null;
  }
}

function validWords(g){
    const str=(s,n)=>typeof s==='string'&&s.length<=n;
    const arr=(a,n,ok)=>Array.isArray(a)&&a.length===n&&a.every(ok);
    if(!str(g.title,30)||!str(g.line,36)||!str(g.recipient,12)||![0,1,2,3].includes(g.font)
      ||!arr(g.colors,6,c=>str(c,7)&&/^#[0-9a-f]{6}$/i.test(c))
      ||!arr(g.reward,3,(v,i)=>i===0?Number.isInteger(v)&&v>=1&&v<=21:str(v,i===1?30:80))
      ||!arr(g.letter,3,(v,i)=>str(v,i===1?360:24))
      ||!Array.isArray(g.stories)||g.stories.length>12||!g.stories.every(v=>str(v,40)))return false;
return true
}
