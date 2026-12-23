// A pair of golden bells, satin bow, pearl bauble, and a snowman.
function festiveShape(k){
 const c=cv(240),g=c.getContext('2d');g.scale(2.4,2.4);g.lineJoin=g.lineCap='round';
 const grad=(a,b,c)=>{let q=g.createLinearGradient(18,20,82,76);q.addColorStop(0,a);q.addColorStop(.52,b);q.addColorStop(1,c);return q};
 const vel=grad('#fff3eb','#ff80aa','#bf2958'),honey=grad('#fff5d8','#ffce77','#bc612d'),wine='#8b274e',ivory='#fff8e7',copper='#a85931';
 function line(d,f,s,width=2){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=width;g.stroke(p)}}
 function ball(x,y,r,f,s,width=2){g.beginPath();g.arc(x,y,r,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=width;g.strokeStyle=s;g.stroke()}}
 function bow(){line('M49 42Q3 1 9 45Q3 74 49 49Q97 76 91 44Q95 2 49 42Z',vel,wine,3);line('M15 29 Q30 23 44 43 M56 43 Q74 25 85 30',null,'#ffe0e9',3.5);line('M17 52Q24 39 42 46 M58 46 Q75 39 82 52',null,'#ad2c55',4);ball(50,46,11,vel,wine);ball(48,43,4,ivory)}
 ball(50,12,7,null,honey,4);
 if(k===0){
  line('M46 36Q42 62 15 76L32 75L35 93Q49 80 50 56Q51 79 68 91L70 76L87 78Q58 60 54 36Z',vel,wine,2);
  bow()
 }else if(k===1){
  for(let d of [-1,1]){g.save();g.translate(50,28);g.rotate(-d*.41);g.translate(-50,-28);
   ball(50,81,9,honey,copper);
   line('M27 78Q40 67 35 45 C34 22 65 22 65 45Q63 69 74 78Z',honey,copper,3);
   line('M39 64Q43 39 46 39',null,ivory,4);line('M26 79H74',null,'#ffe4a1',6);g.restore()
  }g.save();g.translate(19,-3);g.scale(.62,.62);bow();g.restore()
 }else if(k===2){
  line('M37 18H63V32H37Z',honey,copper);ball(50,59,35,vel,wine);
  line('M17 53 Q49 72 83 53 M17 59 Q49 78 83 59',null,ivory,3);
  ball(33,43,7,'#fff9f2');ball(46,38,3,ivory)
 }else{
  ball(50,69,26,'#fff4f4','#bf7187');ball(50,37,20,'#fff6fd','#c28ca8');
  line('M33 46 Q49 57 68 44 L73 53 L64 56 L72 72 L61 73 L55 58 Q35 61 28 54Z',vel,wine);
  line('M28 31 Q34 -1 69 16L77 23L65 19L69 32Z',vel,wine);ball(76,22,8,ivory);
  line('M29 31Q50 25 70 32',null,ivory,7);
  ball(43,37,2.6,wine);ball(58,37,2.6,wine);line('M49 40L55 43L48 45Z','#f97b2c');ball(49,68,3,wine);ball(49,80,3,wine)
 }
 return c
}
charms.push(...[0,1,2,3].map(festiveShape));
const crystal=cv(104);
{
 const b=crystal.getContext('2d');b.translate(52,52);b.lineCap='round';b.strokeStyle='#ffe4eb';b.lineWidth=5;
 for(let i=0;i<6;i++){b.rotate(PI/3);b.beginPath();b.moveTo(0,0);b.lineTo(0,47);b.moveTo(-12,32);b.lineTo(0,21);b.lineTo(12,32);b.stroke()}
}
const flakes=Array.from({length:84},(_,i)=>[rnd(),rnd(),rnd(),TAU*rnd()]);
function winter(t){
 t=reduced?0:t;
 for(let i=0;i<flakes.length;i++){
  let [u,v,d,a]=flakes[i],x=u*w+sin(t*.52+a)*14,y=((v+t*(.013+.03*d))%1.1-.05)*h,s=1+d*d*2.7;
  if(!reduced&&abs(gust)>.1){x+=gust*(.38+d)*(.45+.55*sin(a+y*.01));y-=abs(gust)*.22*d}
  if(i<13){
   let r=4+d*6;ctx.save();ctx.translate(x,y);ctx.rotate(a+t*.24);ctx.globalAlpha=.24+.3*d;ctx.drawImage(crystal,-r,-r,2*r,2*r);ctx.restore()
  }else dot(ctx,white,x,y,s,.19+.39*d)
 }
}
function lights(t){
 ctx.save();ctx.globalCompositeOperation='source-over';
 const inset=topInset;
 for(let side=0;side<2;side++){
  ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
  let span=portrait?w*.35:min(370,w*.28),base=portrait?min(96,h*.106):min(102,h*.14);
  const line=x=>base*(1-(x/span)**2)+inset-9;
  ctx.beginPath();ctx.moveTo(0,line(0));for(let x=1;x<span+6;x+=2)ctx.lineTo(x,line(x));
  ctx.strokeStyle='#ffaeb197';ctx.lineWidth=1;ctx.stroke();
  let n=max(4,floor(span/26));
  for(let j=0;j<n;j++){
   let x=(j+.35)*span/n,y=line(x),d=5+5*sin(j*2.38)**2;
   if(!portrait&&x<114&&y<65)continue;
   ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+d);ctx.stroke();
   let col=j%3?cfg.colors[5]:cfg.colors[2];
   ctx.shadowColor=col;ctx.shadowBlur=slow?0:13;
   ctx.beginPath();ctx.ellipse(x,y+d+5,3.3,5,0,0,TAU);ctx.fillStyle=col;ctx.fill();
   ctx.shadowBlur=0;ctx.fillStyle='#fff6e3';ctx.globalAlpha=.69+.27*sin(t*2+j*2+side);ctx.beginPath();ctx.arc(x-1,y+d+4,1.9,0,TAU);ctx.fill();
  }
  ctx.restore()
 }ctx.restore()
}
