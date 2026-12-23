const sets=[
 ['玫瑰','#ff7ab7','#a02a72','#ffdbac','#ffe0eb','#ffd8db','#ff9fbd'],
 ['冰蓝','#77caff','#224c95','#d2f6ff','#edf9ff','#c2e5ff','#94caff'],
 ['香槟','#ffbf65','#8d4434','#ffe6ad','#fff4df','#ffddbe','#ffc67a'],
 ['松柏','#62e8bc','#146159','#ffd587','#fff1ce','#b6fbe8','#ff997d'],
 ['薰衣草','#b996ff','#6137a4','#ffcbde','#f9e7ff','#e0d6ff','#d3abff']
];
const rose=sets[0].slice(1);
function paletteOK(p){return Array.isArray(p)&&p.length===6&&p.every(x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x))}
cfg.colors=paletteOK(cfg.colors)?cfg.colors.slice():rose.slice();
const colorMix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),f)).toString(16).padStart(2,'0')).join('');
const channel=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(',');
let uiTint='#ffbed8',softGlow='#932554',edgeGlow='#450b38';
function paint(){
 const [base,skyColor,ribbon,heading,caption,bulbs]=cfg.colors;
 const norm=base===rose[0],tint=colorMix(base,'#ffffff',.53);
 const pair=(s,c,k=0)=>{const g=s.getContext('2d');g.clearRect(0,0,64,64);g.drawImage(glow(channel(c),k),0,0)};
 pair(ice,base);pair(white,norm?'#ffe1ee':colorMix(base,'#ffffff',.79));pair(lilac,norm?'#faa1e2':colorMix(base,'#ffd5ff',.33));
 pair(halo,norm?'#fa7bb9':base,1);pair(gold,ribbon);pair(sun,ribbon===rose[2]?'#ffc3c5':colorMix(ribbon,base,.19),1);
 batch?.repaint();uiTint=tint;softGlow=skyColor===rose[1]?'#932554':colorMix(skyColor,base,.18);edgeGlow=skyColor===rose[1]?'#450b38':colorMix(skyColor,'#000000',.5);
 let root=document.documentElement.style;
 for(let [key,v] of Object.entries({rose:base,tint,dark:colorMix(skyColor,'#12101a',.72),ink:heading,ink2:caption,ribbon}))root.setProperty('--'+key,v);
 document.querySelector('meta[name=theme-color]').content=colorMix(skyColor,'#060413',.76);
 resize()
}
function hasLetter(){return !!cfg.letter?.[1]?.trim()}
function updateHints(){
 $('tip').textContent=({cat:'轻点和 Kitty 打招呼 · 滑动歪头'})[mode]|| (mode==='space'?'点照片放大 · 点空白聚树':mode==='heart'?(hasLetter()?'轻触信封拆信 · 点周围聚树':'轻点爱心 · 化作圣诞树'):'点礼盒拆惊喜 · 点顶星重播')
}
function readLetter(){
 if(!hasLetter()||$('letter').open)return;
 $('toName').textContent=cfg.letter[0]||'亲爱的你';
 $('bodyText').textContent=cfg.letter[1];$('fromName').textContent=cfg.letter[2]||'';
 $('letter').showModal();$('paper').scrollTop=0
}
const btnGift=$('surprise');
btnGift.onclick=()=>{if(btnGift.hidden)return;if(mode==='tree')snowGift();else if(mode==='heart')readLetter()};
$('fold').onclick=()=>$('letter').close();
$('letter').onclick=e=>{if(e.target===$('letter'))$('letter').close()};
let lastTarget='';
function hotspot(x,y,available,label){
 if(!available||opening<lengthIntro){btnGift.hidden=true;return}
 btnGift.hidden=false;
 if(lastTarget!==label){btnGift.setAttribute('aria-label',label);lastTarget=label}
 btnGift.style.transform='translate3d('+(x-25)+'px,'+(y-25)+'px,0)'
}
const heartShape=new Path2D('M0 8 C-18 -3 -6 -13 0 -6 C6 -13 18 -3 0 8Z');
const envArt=cv(300,240);
{
 const g=envArt.getContext('2d');g.scale(3,3);
 const fill=(d,col,stroke)=>{let path=new Path2D(d);g.fillStyle=col;g.fill(path);if(stroke){g.lineWidth=1.2;g.strokeStyle=stroke;g.stroke(path)}};
 fill('M6 14Q6 10 10 10H90Q94 10 94 14V67Q94 71 90 71H10Q6 71 6 67Z','#fff3d6','#c68263');
 fill('M6 13L50 51L94 13V66L6 66Z','#f1c8b5');
 fill('M7 68L44 35Q50 30 56 35L93 68Z','#fff7e7','#dfa983');
 fill('M7 12L45 43Q50 47 55 43L93 12Z','#fffaf1','#d6a281');
 g.beginPath();g.arc(50,43,12,0,TAU);g.fillStyle='#b7355b';g.fill();g.strokeStyle='#ec9a96';g.stroke();
 g.translate(50,43);g.scale(.74,.74);g.fillStyle='#ffddb0';g.fill(heartShape)
}
function decorations(t){
 const letter=hasLetter();let target=null;
 if(mode==='tree'&&heart<.08&&spread<.08){
  let box=ornaments.find(o=>o.kind===2);
  if(box){
   let {x,y,size,tilt}=box;target={x,y,label:'拆开圣诞礼盒'};
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
   ctx.shadowBlur=11+4*sin(t*3);ctx.shadowColor=cfg.colors[2];
   ctx.drawImage(charms[2],-size*.54,-size*.54,size*1.08,size*1.08);ctx.restore();
   if(!reduced){ctx.save();glint2(x+size*.39,y-size*.38,4+2*sin(4*t),.75+.23*sin(t*3));ctx.restore()}
  }
 }
 if(heart>.4){
  let u=reduced?0:t,k=smooth(heart,.4,.96),b=(portrait?.88:1)*(1+.018*sin(u*1.8)),radius=S*b;
  ctx.save();
  // Fine gold stitch, pearls and a pair of lights travelling around the contour.
  function at(q){let [x,y]=heartPoint((q+TAU)%TAU);return [cx+x*radius,cy+radius*(y-x*.085)]}
  for(let j=0;j<56;j++){
   const q=TAU*j/56,[x,y]=at(q),p=.5+.5*sin(u*1.65+q*5);
   if(j%7===0){
    ctx.save();ctx.translate(x,y);ctx.rotate(sin(q)*.43);let size=min(32,max(14,radius*.055));
    ctx.globalAlpha=k*.92;ctx.drawImage(j===0?charms[4]:j===28?charms[3]:j%2?crystal:charms[6],-size/2,-size/2,size,size);ctx.restore()
   }else{
    let s=radius*.004*(.85+p);
    ctx.globalAlpha=k*(.54+.4*p);ctx.beginPath();ctx.arc(cx+(x-cx)*.87,cy+(y-cy)*.87,s,0,TAU);ctx.fillStyle=cfg.colors[2];ctx.fill()
   }
  }
  for(let j=0;j<2;j++){
   let q=(u*.74+PI*j)%TAU;
   for(let m=0;m<17;m++){let [x,y]=at(q-m*.014);
    if(!m)glint2(x,y,11,k);
    else{ctx.globalAlpha=k*(1-m/17);ctx.fillStyle='#fff8d8';ctx.beginPath();ctx.arc(x,y,2.4*(1-m/17),0,TAU);ctx.fill()}
   }
  }
  for(let j=0;j<13;j++){
   const v=(j*.618+u*(.08+.015*(j%4)))%1;
   let x=cx+radius*(sin(j*31.71)*.267+.022*sin(u+j))*(.55+.45*v),y=cy+radius*(.23-.51*v);
   ctx.save();ctx.globalAlpha=k*.75*sin(PI*v);ctx.translate(x,y);ctx.rotate(.42*sin(u+j));let z=.29+(j%4)*.13;
   ctx.scale(z,z);ctx.fillStyle=j%3?cfg.colors[0]:cfg.colors[2];ctx.fill(heartShape);ctx.restore()
  }
  if(letter){
   const x=cx,y=cy-radius*.018+sin(u*1.8)*3,size=min(98,max(57,radius*.19));
   ctx.save();ctx.globalAlpha=k;ctx.translate(x,y);ctx.rotate(-.12+.046*sin(u*1.8));ctx.shadowColor='#270b2a9c';ctx.shadowBlur=size*.21;ctx.shadowOffsetY=4;
   ctx.drawImage(envArt,-size*.5,-size*.4,size,size*.8);ctx.restore();
   if(mode==='heart'&&heart>.8)target={x,y,label:'拆开情书'}
  }
  let label=cfg.recipient?'给 '+cfg.recipient:letter?'For You':'With Love';
  ctx.globalAlpha=k;ctx.fillStyle=cfg.colors[3];ctx.font=min(42,max(24,radius*.084))+'px face0,Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#401024';ctx.shadowBlur=8;
  ctx.fillText(label,cx,cy+radius*(letter?.117:.012),radius*.35);ctx.restore()
 }
 if(target)hotspot(target.x,target.y,true,target.label);else btnGift.hidden=true
}
function glint2(x,y,r,a){
 ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.shadowBlur=7;ctx.shadowColor='#ffe5a0';ctx.fillStyle='#fff7db';
 ctx.beginPath();ctx.moveTo(0,-r*1.5);ctx.lineTo(r*.16,-r*.16);ctx.lineTo(r,0);ctx.lineTo(.16*r,.16*r);ctx.lineTo(0,r*1.5);ctx.lineTo(-r*.16,r*.16);ctx.lineTo(-r,0);ctx.lineTo(-r*.16,-r*.16);ctx.closePath();ctx.fill();ctx.restore()
}
function encodeText(obj){
 let bytes=new TextEncoder().encode(JSON.stringify(obj));
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
async function signature(body){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body));
 return Array.from(new Uint8Array(bytes).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('')
}
async function unpackLetter(){
 if(!cfg.stamp)return;
 try{
  const raw=location.hash.slice(1);if(!raw||raw.length>2400||await signature(raw)!==cfg.stamp)throw Error();
  let d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
  if(!Array.isArray(d)||d.length!==3||d.some((s,i)=>typeof s!=='string'||s.length>(i===1?360:24)))throw Error();
  cfg.letter=d;updateHints()
 }catch{say('情书链接不完整，请用复制的完整链接打开',6500)}
}
