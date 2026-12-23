// Find roomy starting points, then move each item in its own slow air current.
let field=null,fieldTop=0,fieldBottom=0,handPoint=null;
const driftSeed=Math.random()*TAU;
function layoutField(){
 const b=$('caption').getBoundingClientRect(),a=$('title').getBoundingClientRect(),tip=$('tip').getBoundingClientRect(),bar=$('bar').getBoundingClientRect();
 fieldTop=max(a.bottom,b.bottom,60)+10;
 fieldBottom=(tip.height?tip.top:bar.top)-10;
 if(fieldBottom-fieldTop<h*.38){fieldTop=55;fieldBottom=h-62}
 field=null
}
function getField(){
 const n=photos.length;
 if(field&&field.n===n&&field.w===w&&field.h===h)return field;
 let u=(floor(driftSeed*1e6)+17541)>>>0;
 function rand(){u=(Math.imul(1664525,u)+1013904223)>>>0;return u/4294967296}
 const Y=fieldTop,H=fieldBottom-Y,M=min(w,H),W=min(w-16,H*2.24),L=(w-W)/2;
 const side=min(M*(n<=3?.3:n<=7?.253:.216),sqrt(W*H/n)*.61,235);
 const points=[];
 function place(radius,photo,i){
  let highest=-Infinity,chosen;
  const gutter=radius+max(2,M*.01);
  for(let j=0;j<128;j++){
   let x=L+gutter+rand()*(W-2*gutter),y=Y+gutter+rand()*(H-2*gutter);
   if(i===0&&photo){
    x=w/2+(rand()-.5)*W*(n===1?.18:.52);
    y=Y+H/2+(rand()-.5)*H*(n===1?.22:.59)
   }
   let gap=min(x-L,L+W-x,y-Y,fieldBottom-y)*.43+rand()*M*.052;
   let nearest=1e5;
   for(let p of points)nearest=min(nearest,Math.hypot(p.x-x,p.y-y)-p.radius);
   const score=min(nearest,(photo?1.19:.85)*M)+gap*.52;
   if(score>highest){highest=score;chosen={x,y}}
  }
  points.push({...chosen,radius,photo,q:rand()*TAU,phase:rand()*TAU,rate:.31+rand()*.34})
 }
 for(let i=0;i<n;i++)place(side*.61,true,i);
 for(let i=0;i<12;i++)if(i!==2)place(min(M*.049,31),false,i);
 return field={n,w,h,M,L,Y,H,W,side,points}
}
function driftField(t){
 const f=getField(),{L,W,H,Y,M,points,n}=f;
 for(let j=0;j<points.length;j++){
  const p=points[j],a=t*p.rate+p.q,b=t*.271+p.phase;
  const R=p.photo?M*(n<5?.139:n<9?.09:.072):M*.068;
  p.fx=p.x+R*(.62*sin(a)+.4*cos(b*1.31)+.24*sin(a*1.87+b));
  p.fy=p.y+R*(.69*cos(a*.75+1.3)+.42*sin(b*.96)+.22*cos(a*1.61-b));
  p.sway=.11*sin(a*.73)+.079*cos(b*1.21)
 }
 for(let k=0;k<6;k++)for(let j=0;j<points.length;j++){
  const p=points[j];
  for(let i=0;i<j;i++){
   const o=points[i],dx=p.fx-o.fx,dy=p.fy-o.fy;
   const limit=(p.radius+o.radius)*(p.photo?1.16:1.07);
   if(abs(dx)>limit||abs(dy)>limit)continue;
   const d=Math.hypot(dx,dy)||.01;
   if(d>=limit)continue;
   const push=.87*(limit-d)/d,ratio=(!p.photo&&o.photo)?1:.5;
   p.fx+=dx*push*ratio;p.fy+=dy*push*ratio;
   o.fx-=dx*push*(1-ratio);o.fy-=dy*push*(1-ratio)
  }
  const pad=p.radius;
  p.fx=max(L+pad,min(L+W-pad,p.fx));p.fy=max(Y+pad,min(Y+H-pad,p.fy))
 }
}
function floatCharm(i,kind,sx,sy,size,rot,opacity,t,openingScale=1){
 if(kind===2&&(mode==='space'||spread>.035))return;
 if(heart>.993||opacity<=0)return;
 const k=smooth(spread,.018+.065*((i+1)%4),.85+.045*(i%4));
 const target=field.points[field.n+(i>2?i-1:i)];
 const ripple=sin(PI*k),now=reduced?0:t;
 const x=mix(sx,target.fx,k)+ripple*S*.033*sin(i*2.4);
 const y=mix(sy,target.fy,k)-ripple*S*(.043+.024*cos(i));
 const tilt=rot*(1-.5*k)+k*(target.sway+.16*sin(now*.71+i))+ripple*.42*sin(i*3);
 size=mix(size,min(58,field.M*(kind===6?.072:.108))*(kind===3?1.08:1),k)*clamp((1-heart)*1.25)*openingScale;
 if(size<.5)return;
 if(kind!==3||spread>.001)ornaments.push({x,y,size,kind,tilt});
 ctx.save();ctx.globalAlpha=opacity*(1-heart)*(1-.08*k);ctx.translate(x,y);
 if(kind!==3&&k<.96){
  ctx.beginPath();ctx.moveTo(0,-size*(.91-.5*k));ctx.lineTo(.4*size*sin(tilt),-.39*size*cos(tilt));ctx.strokeStyle='#eab975';ctx.lineWidth=1.15;ctx.stroke()
 }
 ctx.rotate(tilt);ctx.shadowColor='#120a19b0';ctx.shadowBlur=size*.145;ctx.shadowOffsetY=size*.067;
 ctx.drawImage(charms[kind],-size*.5,-size*.5,size,size);ctx.restore()
}
function drawOrnaments(t,tree){
 ornaments=[];const x=cx,y=cy-S*.49;starPos={x,y};
 if(tree+spread<.01||opening<1.68||heart>.993)return;
 if(spread>.001||!field?.points[0]?.fx||field.n!==photos.length)driftField(reduced?0:t);
 const a=smooth(opening,4.72,5.12)*(tree+spread);
 floatCharm(11,3,x,y,min(66,max(29,S*.083))*(1+.26*exp(-5*abs(opening-4.9))+.024*sin(t*2.7)),-.42*(1-a),a,t);
 const slots=[[-.103,-.14,-.19,.092,0],[.131,-.026,.36,.101,1],[-.175,.261,-.12,.108,2],[.036,-.293,.16,.101,4],[-.045,.035,-.08,.09,5],[.202,.297,-.08,.093,7],[-.236,.128,.08,.059,6],[.136,-.173,.06,.054,6],[.055,.348,-.15,.099,4],[.293,.193,-.12,.057,6],[-.298,.34,.1,.066,5]];
 for(let i=0;i<slots.length;i++){
  const [x0,y0,rot,ratio,kind]=slots[i],u=clamp((opening-1.88-(.49-y0)*2.92-.02*i)/.58);
  if(!u)continue;
  const f=1-exp(-6*u)*cos(9*u),p=angle*1.35+i*2.85;
  const x=cx+S*(x0+.028*sin(p)),y=cy+S*(y0+.013*cos(p)+.004*sin(t*1.6+i)-.086*(1-f));
  const size=min(72,max(18,S*ratio))*(.965+.055*cos(p));
  const lastHit=pulses.findLast?.(e=>Math.hypot(e.x-x,e.y-y)<size*.68);
  const swing=lastHit?.start!=null?sin((t-lastHit.start)*17)*exp(-4*(t-lastHit.start))*.59:0;
  floatCharm(i,kind,x,y,size,rot+.068*sin(1.8*t+i)+swing,ease(u)*(tree+spread),t,.38+.62*f)
 }
}
// Cache the little enamel frames. A fresh large version is made only on zoom.
let mats=new WeakMap();
function framed(pic,index,large=false){
 const stamp=cfg.colors.join()+index,prev=mats.get(pic);
 if(!large&&prev?.stamp===stamp)return prev;
 const scale=large?min(1580,max(720,pic.width,pic.height)):320;
 const pw=Math.round(scale*min(1,pic.width/pic.height)),ph=Math.round(scale*min(1,pic.height/pic.width));
 const q=scale/320,px=26,py=38,im=cv(pw+Math.ceil(2*px*q),ph+Math.ceil(2*py*q)),g=im.getContext('2d');
 g.scale(q,q);g.translate(px,py);
 const W=pw/q,H=ph/q,base=cfg.colors[0],ribbon=cfg.colors[2];
 const edge=colorMix(base,'#592035',.58),frost=colorMix(base,'#fffbee',.82);
 const silk=g.createLinearGradient(0,0,W,H);
 silk.addColorStop(0,'#fff9e8');silk.addColorStop(.46,frost);silk.addColorStop(1,colorMix(base,'#ffeddc',.52));
 g.lineJoin='round';g.fillStyle=silk;g.strokeStyle=edge;g.lineWidth=3;
 g.beginPath();g.roundRect(-16,-16,W+32,H+44,12);g.fill();g.stroke();
 g.strokeStyle=colorMix(ribbon,'#ffedb2',.5);g.lineWidth=3;
 g.beginPath();g.roundRect(-12,-12,W+24,H+36,10);g.stroke();
 g.fillStyle=edge;g.fillRect(-2,-2,W+4,H+4);g.drawImage(pic,0,0,W,H);
 // Satin bow and fir sprigs share the tree's ornament artwork and palette.
 g.save();g.translate(W*.5,-5);g.rotate(-.065);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  g.fillStyle=colorMix(base,'#195447',.78);g.strokeStyle='#fff8de';g.lineWidth=1.5;
  for(let j=0;j<3;j++){
   g.beginPath();g.ellipse(31+j*10,-3+(j%2)*8,15-j,4.5,(-.36+j*.26),0,TAU);g.fill();g.stroke()
  }
  g.restore()
 }
 g.drawImage(charms[4],-33,-34,66,66);g.restore();
 g.fillStyle=edge;
 const unit=min(W*.17,32);
 for(let i=-2;i<=2;i++){
  let x=W/2+i*unit;
  if(i===0){g.save();g.translate(x,H+14);g.fillStyle=colorMix(base,'#a12240',.42);g.scale(.89,.85);g.fill(heartShape);g.restore()}
  else{let r=abs(i)===1?5:2.8;g.beginPath();g.moveTo(x,H+14-r*1.35);g.lineTo(x+r,H+14);g.lineTo(x,H+14+r*1.35);g.lineTo(x-r,H+14);g.fill()}
 }
 const icon=[3,5,7,1][index%4];g.drawImage(charms[icon],W-30,H-22,52,52);
 if(large){
  g.save();g.shadowBlur=9;g.shadowColor='#ffecbb';g.fillStyle='#fff9db';
  for(let j=0;j<=24;j++)for(let side of [-1,1]){
   const x=side===1?W+10:-10,y=j*H/24;
   g.beginPath();g.arc(x,y,j%4?1.1:2.2,0,TAU);g.fill()
  }
  for(const x of [1,W-1]){
   g.save();g.translate(x,2);g.strokeStyle='#fff6e5';g.lineWidth=1.3;
   for(let i=0;i<6;i++){g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,15);g.moveTo(-4,12);g.lineTo(0,8);g.lineTo(4,12);g.stroke()}
   g.restore()
  }g.restore()
 }
 const mat={im,stamp,scale};if(!large)mats.set(pic,mat);
 return mat
}
