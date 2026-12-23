function choose(next){
 finishOpening();
 closePhoto();if(mode!==next)heartMoment(next);mode=next;
 handPoint=null;if(next==='space'){layoutField();spin=0}
 for(let b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===next));
 updateHints()
}
let last=0,due=0;
function loop(now){
 if(now<due-.8){requestAnimationFrame(loop);return}
 due=(now-due>16?now:due)+1000/60;
 let dt=min(.075,(now-last)/1000);last=now;
 if(!document.hidden&&$('view').hidden&&!document.querySelector('dialog[open]:not(#prefs)')){
 clock+=dt;
 if(opening<lengthIntro){
  opening+=dt;if(opening>=1.65)$('invitation').hidden=true;else $('invitation').style.opacity=1-smooth(opening,1.28,1.65);if(opening>=lengthIntro)finishOpening();
 }
 monitorLoad(dt);
 if(!drag){if(mode!=='space')angle+=((reduced?0:.125)+spin)*dt;spin*=exp(-4*dt)}
 let k=reduced?1:1-exp(-(mode==='space'?2.83:4.1)*dt);
 spread+=((mode==='space'?1:0)-spread)*k;
 cat+=((mode==='cat'?1:0)-cat)*k;
 heart+=((mode==='heart'?1:0)-heart)*k;
 if(!$('prefs')?.open||now-previewTick>75){draw(clock);previewTick=now}
 }
 requestAnimationFrame(loop)
}
updateHints();unpackLetter();if(reduced)finishOpening();
 $('skip').onclick=finishOpening;
 requestAnimationFrame(loop);
function closePhoto(){$('view').hidden=true;$('view').querySelector('canvas')?.remove()}
function showPhoto(i){
 closePhoto();picked=(i+photos.length)%photos.length;
 $('view').prepend(framed(photos[picked],picked,true).im);$('count').textContent=(picked+1)+' / '+photos.length;
 $('view').hidden=false;const line=cfg.stories?.[picked]||'';$('story').textContent=line;$('story').hidden=!line;$('view').classList.toggle('withStory',!!line)
}
let swipeX=null,skipClick=0;
 $('view').onpointerdown=e=>{swipeX=e.clientX};
 $('view').onpointerup=e=>{if(swipeX!==null&&abs(e.clientX-swipeX)>38){showPhoto(picked+(e.clientX<swipeX?1:-1));skipClick=performance.now()+300}swipeX=null};
 $('view').onclick=e=>{if(e.target.closest('.close')||(performance.now()>skipClick&&!e.target.closest('#nav')))closePhoto()};
$('prev').onclick=()=>showPhoto(picked-1);$('next').onclick=()=>showPhoto(picked+1);
for(let b of document.querySelectorAll('[data-mode]'))b.onclick=()=>choose(b.dataset.mode);
$('eye').onclick=()=>{document.body.classList.add('hide');say('轻点画面恢复控件',1500)};
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,start:angle,moved:false};spin=0
};
canvas.onpointermove=e=>{
 if(!drag)return;
 let dx=e.clientX-drag.x;
 if(Math.hypot(dx,e.clientY-drag.y)>6)drag.moved=true;
 if(drag.moved&&mode!=='space'){let a=drag.start+dx*6/w;spin=max(-2,min(2,(a-angle)*16));angle=a}
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
 if(!drag)return;let click=!drag.moved;drag=null;if(!click)return;
 if(opening<lengthIntro){finishOpening();return}
 if(document.body.classList.contains('hide')){document.body.classList.remove('hide');return}
 if(mode==='cat'){purr=clock;twinkle(e.clientX,e.clientY);chime(3);return}
 if(mode==='tree'&&Math.hypot(starPos.x-e.clientX,starPos.y-e.clientY)<max(25,S*.062)){replay();return}
 let hit=cards.slice().reverse().find(p=>p.alpha>.35&&abs(p.x-e.clientX)<max(15,p.pw*.59)&&abs(p.y-e.clientY)<max(15,p.ph*.65));
  if(hasLetter()&&mode==='heart'&&Math.hypot(e.clientX-cx,e.clientY-cy)<min(75,S*.19)){readLetter();return}
 if(mode==='tree'&&ornaments.some(o=>o.kind===2&&Math.hypot(o.x-e.clientX,o.y-e.clientY)<max(o.size*.55,23))){snowGift();return}
 if(!hit&&mode==='tree')for(let o of ornaments)if(Math.hypot(o.x-e.clientX,o.y-e.clientY)<max(23,o.size*.57)){twinkle(o.x,o.y);return}
 if(hit){skipClick=performance.now()+375;showPhoto(hit.i)}else choose(mode==='tree'?'space':'tree')
};
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]'))return;
 if(!$('view').hidden){
 if(e.key==='ArrowLeft')showPhoto(picked-1);if(e.key==='ArrowRight')showPhoto(picked+1);if(e.key==='Escape')closePhoto();return
 }
 if(e.target.closest?.('button'))return;
 if(e.code==='Space'){e.preventDefault();choose(mode==='tree'?'space':'tree')}
 if(e.key.toLowerCase()==='h')choose('heart');
 if(e.key==='Escape')document.body.classList.remove('hide')
};

async function readPic(url){
 let img=new Image();img.src=url;await img.decode();let k=min(1,(phone?1000:1152)/max(img.naturalWidth,img.naturalHeight)),c=cv(max(1,Math.round(img.naturalWidth*k)),max(1,Math.round(img.naturalHeight*k)));
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c
}
if(cfg.photos.length)Promise.all(cfg.photos.map(readPic)).then(p=>photos=p).catch(()=>say('照片读取失败，已显示冬景'));
