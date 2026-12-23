const safe=document.createElement('div');safe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.append(safe);
let topInset=0,portrait=false,phone=false,slow=false,windowSpan=0,windowFrames=0;

function resize(){
 w=innerWidth;h=innerHeight;D=batch?min(devicePixelRatio||1,2,2200/max(w,h)):min(1,1360/max(w,h));cx=w*.5;cy=h*.496;
 portrait=w<=720&&h>=w;phone=min(w,h)<=720;
 const safeStyle=getComputedStyle(safe),top=parseFloat(safeStyle.paddingTop)||0,bot=parseFloat(safeStyle.paddingBottom)||0;
 topInset=top;if(slow)D=min(D,1.15);
 if(phone&&batch)D=min(D,slow?1.15:1.85,1600/max(w,h));
 S=min(h*(h<540?.69:.615),w*1.08);
 if(portrait){
  const upper=(h<690?.164:.151)*h+top*.45+(h<690?64:72);
  const lower=h-bot-(h<690?103:132);
  cy=(upper+lower)*.5;
  S=min(w*1.09,(lower-upper)*.945);
 }else if(h<540){cy=(h-bot-41)*.5;S=min(S,h-bot-80)}

 for(let c of [canvas,sky]){c.width=w*D;c.height=h*D;c.getContext('2d').setTransform(D,0,0,D,0,0)}
 let size=max(w,h);if(nebula.naturalWidth)bg.drawImage(nebula,(w-size)/2,(h-size)/2,size,size);
 let v=bg.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(w,h)/2);v.addColorStop(0,'#07102b00');v.addColorStop(.68,'#04081b22');v.addColorStop(1,'#020512aa');bg.fillStyle=v;bg.fillRect(0,0,w,h);
 bg.save();bg.globalCompositeOperation='color';bg.fillStyle=cfg.colors[1];bg.globalAlpha=.73;bg.fillRect(0,0,w,h);bg.restore();
 let bl=bg.createRadialGradient(cx,cy,0,cx,cy,S*.94);bl.addColorStop(0,softGlow+'5c');bl.addColorStop(1,edgeGlow+'0f');bg.fillStyle=bl;bg.fillRect(0,0,w,h);
 batch?.resize();fitTitle();requestAnimationFrame(layoutField)
}
const fonts=['face0,face5,KaiTi,STKaiti,serif','face1,Songti SC,SimSun,serif','face2,face5,KaiTi,cursive','face3,face4,system-ui,sans-serif'];
function fitTitle(){
 for(let id of ['title','caption']){
  const el=$(id),maxW=portrait?w-28:max(135,w-394);
  el.style.fontSize='';
  if(el.scrollWidth>maxW)el.style.fontSize=max(10,parseFloat(getComputedStyle(el).fontSize)*maxW/el.scrollWidth)+'px'
 }
}
function renderText(){
 $('forWhom').textContent=cfg.recipient?'给 '+cfg.recipient+' 的玫瑰星河':'';$('forWhom').hidden=!cfg.recipient;
 document.documentElement.style.setProperty('--type',fonts[cfg.font]||fonts[0]);
 $('title').textContent=cfg.title||'Merry Christmas';$('caption').textContent=cfg.line||'';
 let group=$('samples');if(group)Array.from(group.children).forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===cfg.font));el.firstChild.textContent=Array.from(cfg.title||'Merry Christmas').slice(0,16).join('')});
 fitTitle();document.fonts?.ready.then(()=>{fitTitle();layoutField()})
}
paint();renderText();
let resizeId=0;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(resize)});


// All three forms use the same stars. Project before compositing so their trajectories stay continuous.
function heartPoint(q){let u=q<PI?q/PI:2-q/PI,s=q<PI?1:-1,a=u<.48?u/.48:(u-.48)/.52,b=1-a;return u<.48?[s*(.42*a*b*b+1.23*a*a*b+.41*a*a*a),-.18*b*b*b-1.38*a*b*b-1.23*a*a*b-.16*a*a*a]:[s*(.41*b*b*b+1.23*a*b*b+.42*a*a*b),-.16*b*b*b+.09*a*b*b+.84*a*a*b+.414*a*a*a]}const N=innerWidth<700?9300:14400,parts=[],dust=[];
for(let i=0;i<N;i++){
 let t=rnd()**.69,a=TAU*rnd(),shell=rnd(),r=(.013+.355*t**1.25)*(.69+.32*shell+.105*sin(t*TAU*5.7+a*.16)+.056*gauss());
 if(i%7===0)r*=sqrt(rnd());
 let y=(t-.5)*.962+gauss()*(.008+.022*t),phase=TAU*rnd(),q=TAU*rnd(),l=.16+rnd()**.64*.96;
 if(i%16===0){r+=.07*rnd();y+=gauss()*.06}
 let tilt=.037*gauss(),[hx,hy]=heartPoint(q);
 parts.push({x:r*cos(a),z:r*sin(a),y,t,phase,sz:.45+1.5*rnd()**4,rate:.65+rnd()*2.4,
 hx:hx*(i%3?.99:.79)+tilt*.55,hy:(hy-hx*.085)*(i%3?.99:.79)+gauss()*.023,hz:gauss()*.055+(i%3?-.04:.11),
 sx:l*cos(phase),sy:gauss()*.3-.29*l*cos(phase),szp:l*sin(phase),
 col:[ice,white,lilac,white,ice,white,gold,white][floor(rnd()*8)],bright:.26+.74*rnd()**2})
}
for(let i=0;i<215;i++)dust.push({x:rnd(),y:rnd(),d:rnd(),p:rnd()*TAU});
// Painted enamel and iced-biscuit decorations are cached once at high resolution.
function enamel(kind){
 const sheet=cv(384),g=sheet.getContext('2d');g.scale(3.84,3.84);
 g.lineJoin='round';g.lineCap='round';
 const color=(a,b,c,d,e,f)=>{let q=g.createLinearGradient(10,5,76,91);for(let [i,s] of [a,b,c,d,e,f].entries())if(s)q.addColorStop(i/([a,b,c,d,e,f].filter(Boolean).length-1),s);return q};
 const cream='#fff5d9',berry='#aa1736',wine='#691629',bronze='#8b4225',gilt=color('#fff5bd','#df9541','#fff4bb','#af641f','#ffdd7b'),red=color('#ffc7db','#f4659a','#df3967','#9c2343');
 const path=(d,f,s,width=1)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=width;g.stroke(p)}return p};
 const ball=(x,y,r,f,s,w)=>{let p=new Path2D();p.arc(x,y,r,0,TAU);return path(p,f,s,w)};
 function loopRing(x,y){ball(x,y,6,null,'#ab652a',4.7);ball(x,y,6,null,gilt,3);ball(x-3,y-4,1.4,cream)}
 if(kind===0){
  loopRing(50,10);
  let shape='M37 40 C26 29 33 11 50 11 C67 11 74 29 63 40 L78 35 C90 32 95 47 84 53 L68 59 L82 79 C87 89 73 99 64 91 L50 74 L36 91 C27 100 13 89 18 79 L32 59 L16 53 C5 47 10 32 22 35 Z';
  path(shape,color('#f3b15d','#cb702d','#a94e1b'),bronze,5);path(shape,null,cream,2.4);
  ball(43,26,2.35,'#401b1a');ball(57,26,2.35,'#401b1a');ball(39,31,2.6,'#ee7953');ball(61,31,2.6,'#ee7953');
  path('M45 31 Q50 37 55 31',null,'#4d231f',2.3);
  path('M24 37 Q28 41 23 45 T21 54 M76 37 Q72 41 77 45 T79 54 M23 73 q7 -1 7 5 t8 5 M77 73 q-7 -1 -7 5 t-8 5',null,cream,3.2);
  path('M36 41 Q47 46 63 39 Q68 42 65 47 L70 60 L62 62 L57 49 Q43 54 35 48 Z',red,wine,1.4);
  path('M37 43 Q44 48 60 43 M62 56 L67 54',null,'#ffce92',2);
  for(let y of [57,66])ball(50,y,3.3,cream,'#a65222',1);
 }else if(kind===1){
  loopRing(50,11);
  const d='M34 86 L34 37 C34 11 73 9 73 38';
  path(d,null,'#89233b',22);path(d,null,cream,19.8);
  let hook=new Path2D(d);g.save();g.setLineDash([8.4,10]);g.lineDashOffset=1;g.lineCap='butt';path(hook,null,red,19.7);g.restore();
  path('M28 84 L28 38 Q29 17 49 14',null,'#ffffff9c',3.4);
  path('M39 55 Q52 32 71 43 Q67 61 39 55',color('#67ac88','#084735'),'#123929',1.7);
  path('M39 55 L63 46',null,'#f6cf78',1.6);
  path('M41 55 Q62 49 67 70 Q49 70 41 55',color('#72a578','#0e5848'),'#183f30',1.6);
  ball(37,57,7,red,wine,1.4);ball(48,57,6,berry,wine,1.5);ball(41,49,6,red,wine,1.3);
  ball(39,47,1.9,cream);ball(35,55,1.6,cream);
 }else if(kind===2){
  loopRing(50,11);
  path('M47 37 C-2 35 27 -16 50 32 C77 -17 98 36 53 37',null,'#955124',10);
  path('M47 37 C-2 35 27 -16 50 32 C77 -17 98 36 53 37',null,gilt,7);
  path('M16 44 H84 V86 Q84 92 78 92 H22 Q16 92 16 86 Z',red,wine,3);
  path('M16 53 H84 V61 H16Z','#640c2c88');
  path('M17 80 V88 H83',null,'#ffaf78',2);
  path('M42 50 H58 V92 H42Z',gilt,'#9a4e20',1);
  path('M11 35 H89 V54 H11Z',color('#ff7772','#cf1d3a','#b3142d'),wine,3);
  path('M14 37 H86 M17 53 H83',null,'#ffdc91',2);
  path('M41 35 H59 V54 H41Z',gilt,'#9a4e20',1);
  ball(50,31,7,gilt,bronze,1.7);
  for(let [x,y] of [[28,69],[70,77]])path('M'+x+' '+(y-6)+'l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5Z',null,'#ffd895',1.3)
 }else{
  const p=Array.from({length:10},(_,i)=>[50+(i%2?21:48)*sin(i*PI/5),52-(i%2?21:48)*cos(i*PI/5)]);
  for(let j=0;j<10;j++)path('M50 52 L'+p[j]+' L'+p[(j+1)%10]+'Z',['#ffedaa','#b97428','#fff5d4','#ffc977','#fff4ba','#b8702b','#ffcc69','#fffde9','#f6b445','#fff5d1'][j]);
  path('M'+p.join(' L')+'Z',null,'#fff6d9',2.1);
  ball(49,50,4,'#fffbd9');
 }
 return sheet
}
const charms=[0,1,2,3].map(enamel);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lengthIntro=5.85;
let opening=reduced?lengthIntro:0,ornaments=[],pulses=[],starPos={},shine=0;
const smooth=(v,a,b)=>ease(clamp((v-a)/(b-a)));
function finishOpening(){
 opening=lengthIntro;$('invitation').hidden=true;document.body.classList.remove('opening');
}
function replay(){
 choose('tree');angle=.15;spin=0;spread=heart=cat=0;opening=1.65;last=0;
 document.body.classList.add('opening');pulses=[]
}
function twinkle(x,y){
 pulses.push({x,y,start:clock});if(pulses.length>4)pulses.shift()
}
function skyTrail(t){
 if(opening>4.74&&opening<5.81){
  let u=(opening-4.74)/1.07;
  for(let i=0;i<88;i++){let a=i*2.4,r=S*(.023+.118*(i%11)/10)*(1-(1-u)**3);dot(ctx,i%2?white:gold,cx+cos(a)*r,cy-.49*S+sin(a)*r+S*.04*u*u,1.8+i%3,(1-u)**2)}
 }
 if(pulses.length){
  pulses=pulses.filter(e=>t-e.start<.94);
  for(let e of pulses){
   let u=(t-e.start)/.94;
   for(let j=0;j<26;j++){
    let a=j*2.4,r=(.058+.103*(j%7)/7)*S*(1-(1-u)**3);
    let x=e.x+r*cos(a),y=e.y+r*sin(a)+S*.09*u*u;
    if(j%5===0)glint(ctx,x,y,4.5*(1-u),1-u);else dot(ctx,gold,x,y,3.6*(1-u),1-u)
   }
  }
 }
}
