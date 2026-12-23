// Each print has its own continuous path. Occasional gusts move neighboring prints
// together, while perspective, tilt and slow precession break up the ring.
const printState=[];
let lastOrbit=-1;
function orbit(t,tree){
 cards=[];
 const dt=min(.06,max(.001,t-lastOrbit)),reset=lastOrbit<0||t-lastOrbit>.16;
 lastOrbit=t;
 if(heart+cat>.986){printState.length=0;return}
 const n=photos.length,wide=w>h,u=reduced?0:t;
 const drift=.54+.46*sin(.291*u+.48*sin(u*.173)),wind=.54+.46*drift;
 const area=getField();
 const base=wide?min(w*.37,S*.56):min(w*.357,S*.445);
 const front=mode==='space'?null:ornaments.find(o=>o.kind===2);
 const border=wide?12:9;
 for(let i=0;i<n;i++){
  const pic=photos[i],q=(i+.5)/n,j=i*2.39996+.8;
  const pulse=.5+.5*sin(.433*u+2.8*j);
  const floater=pow(pulse,4)*wind;
  const slip=(.405*sin(u*.246+j)+.162*cos(u*.414-2.36*j)+.087*sin(u*.79+j))*wind;
  const a=angle*1.45+q*TAU+.32+slip;
  const xdir=cos(a),depth=sin(a),z=depth*.87+.12*sin(u*.47+j);
  const bow=.925+.07*sin(.341*u+j*2.3)+.074*sin(.217*u+j*.8)+.058*floater;
  const xBias=.06*sin(j+u*.386)*cos(j*.705-u*.207);
  const lean=-.085+.09*sin(.188*u+.4);
  const lift=.077*sin(u*.358+j*1.52)+.069*cos(j*2.1-u*.234)+.03*sin(.624*u+j);
  const fan=wind*lift+.043*cos(j*1.1)+.09*floater*cos(j*1.56+.5);
  const centerX=cx+base*(xdir*bow+xBias),centerY=cy+S*(.175*depth+lean*xdir+fan);
  const dest=area.points[i],flight=smooth(spread,.035*(i%5),.9+.025*(i%5));
  const arc=sin(PI*flight)*(1-heart);
  let x=mix(centerX,dest.fx??centerX,flight)+S*.055*arc*sin(j);
  let y=mix(centerY,dest.fy??centerY,flight)-S*.07*arc*cos(1.6*j);
  const near=.94+.176*z,extra=.91+.119*sin(.427*u+j)+.143*floater;
  let normal=(wide?min(S*.14,w*.097):min(w*.162,S*.178))*near*extra;
  let album=area.side*(.966+.029*cos(.31*u+j));
  let size=mix(normal*(n>8?.81:n>6?.92:1),album,flight)*(1-heart);
  let pw=size*min(1,pic.width/pic.height),ph=size*min(1,pic.height/pic.width);
  let tilt=mix(.132*sin(j+u*.446)+.066*cos(.27*u-1.3*j)+.088*floater*sin(1.4*j),dest.sway||0,flight)+arc*.18*sin(j);
  let alpha=(1-heart-cat)*smooth(opening,4.25+.48*q,5.16+.48*q);
  const behind=1-smooth(depth,-.73,-.05);
  const occlusion=1-smooth(abs(x-cx)/S,.063,.321+.125*(y-cy)/S);
  alpha*=1-(1-spread)*behind*(.2+.79*occlusion);
  const ax=abs(cos(tilt)),ay=abs(sin(tilt));
  const hw=(ax*pw+ay*ph)*.5+size*.07,hh=(ax*ph+ay*pw)*.5+size*.13;
  cards.push({i,x,y,z:mix(z,.4*sin(j),flight),alpha,size,pw,ph,hw,hh,tilt});
 }
 // At close passes, let the prints part softly. Don't send them across the screen
 // trying to avoid a distant or nearly transparent card.
 for(let pass=0;pass<3;pass++){
  for(let a=0;a<n;a++){
   const p=cards[a];
   for(let b=a+1;b<n;b++){
    const other=cards[b],dx=p.x-other.x,dy=p.y-other.y;
    const limit=(p.size+other.size)*(.491+.08*spread)+4;
    if(abs(dx)>limit||abs(dy)>limit)continue;
    const gap=Math.hypot(dx,dy)||.02;
    const pressure=max(0,limit-gap)*.385*smooth(min(other.alpha,p.alpha),.085,.7);
    let vx=dx/gap*pressure,vy=dy/gap*pressure;
    p.x+=vx;p.y+=vy;other.x-=vx;other.y-=vy
   }
   if(front&&spread<.89){
    const dx=p.x-front.x,dy=p.y-front.y,dis=Math.hypot(dx,dy)||.1;
    const amount=max(0,max(p.hw,p.hh)+max(25,front.size*.6)+4-dis)*.64*(1-spread);
    p.x+=dx/dis*amount;p.y+=dy/dis*amount
   }
   const bound=S*.473;
   p.x=max(border+p.hw,min(w-border-p.hw,p.x));
   p.y=max(mix(cy-bound,area.Y,spread)+p.hh,min(mix(cy+bound,area.Y+area.H,spread)-p.hh,p.y))
  }
 }
 for(const p of cards){
  const prev=printState[p.i],snap=reduced||reset||!prev||prev.w!==w||prev.h!==h||prev.n!==n;
  if(!snap){
   // When a pair switches sides, ease through the crossing at a bounded speed.
   // Keep touch rotation and deliberate transitions responsive.
   const speed=S*(.35+min(3,abs(spin)*1.1))+max(w,h)*smooth(spread,.001,.16)*1.65;
   const travel=Math.hypot(p.x-prev.x,p.y-prev.y);
   const lag=drag?1-exp(-dt*38):min(1-exp(-dt*12),dt*speed/max(.01,travel));
   p.x=mix(prev.x,p.x,lag);p.y=mix(prev.y,p.y,lag);
   p.tilt+=clamp(.5+(p.x-prev.x)/(dt*max(S,1))*.18)*.31-.155
  }
  printState[p.i]={x:p.x,y:p.y,n,w,h};
  for(const o of ornaments){
   const d=Math.hypot(p.x-o.x,p.y-o.y);
   p.alpha*=mix(1-(p.z>0?.28:.82)*(1-smooth(d,.52*o.size,1.37*o.size)),1,spread)
   if(o.kind===2)p.alpha*=mix(smooth(d,21,max(45,o.size)),1,spread)
  }
 }
 cards.sort((a,b)=>a.z-b.z);
 for(const {x,y,tilt,pw,ph,i,alpha,size} of cards){
  if(alpha<.035||size<2)continue;
  const m=framed(photos[i],i),W=m.im.width*size/m.scale,H=m.im.height*size/m.scale;
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.globalAlpha=alpha;
  const selected=handPoint?.i===i&&mode==='space';
  ctx.shadowColor=selected?'#ffdf94':'#280c29ad';ctx.shadowBlur=slow&&!selected?0:size*.14;ctx.shadowOffsetY=selected?0:size*.05;
  if(selected){ctx.strokeStyle='#fff2bc';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-W*.515,-H*.51,W*1.03,H*1.07,9);ctx.stroke()}
  ctx.drawImage(m.im,-W/2,-H/2,W,H);ctx.restore()
 }
}
