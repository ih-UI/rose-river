// The glass, wooden stand and tiny woodland scene are painted once per surprise.
// Only the snow, star shimmer and opening motion need redrawing on each frame.
const snowGift=(()=>{
 const dlg=$('present'),board=$('globe'),main=board.getContext('2d');
 let layers=[];
 /*REWARDS*/
 /*VILLAGES*/
 function goldenSky(){
  circ(200,184,184,radial(200,184,184,'#fff7ac','#ffbb4ac4','#ffd64400'));
  g.save();clipBall();
  circ(200,181,155,radial(200,176,161,'#fff9ce','#ffd267','#ca6e21','#783027'));
  for(let i=0;i<72;i++){
   let a=Math.random()*TAU,r=42+Math.random()*102;
   let x=200+cos(a)*r,y=181+sin(a)*r;
   if(i%3)shimmer.push([x,y,a]);else circ(x,y,2.4,'#fff6c6bb')
  }
  g.restore()
 }
 function rays(t){
  g.save();g.translate(200,181);g.rotate(.21*t);
  const beam=radial(0,0,159,'#fffdeebb','#fff9ae8f','#fff49a00');
  for(let j=0;j<19;j++){g.rotate(TAU/19);path('M0 0L-12 -158H12Z',beam)}
  g.restore()
 }
 function tea(){
  g.save();clipBall();g.translate(200,196);
  // A glazed mug, boba pearls, cinnamon and a soft swirl of cream.
  g.shadowColor='#b0542177';g.shadowBlur=19;
  oval(0,76,81,10,'#a64c2359');
  path('M41 -2C108 -30 104 55 40 45',null,'#942d29',22);
  path('M41 -4C103 -31 99 51 40 43',null,'#ffe4a6',10);
  const ruby=gradient(-62,0,65,0,'#90243a','#ff7851','#db3441','#9c2031');
  path('M-65 -17H65Q65 75 25 76H-25Q-65 72 -65 -17Z',ruby,'#97272d',2);
  g.shadowBlur=0;
  path('M-64 -5Q0 19 64 -5M-62 5Q0 29 62 5',null,'#ffe39e',3);
  oval(0,-17,65,17,'#ffedc6','#ac4d20',3);
  oval(0,-16,59,13,gradient(0,-32,0,0,'#aa5225','#f4b66e','#ffdaa1'));
  path('M-37 -22L-58 -78',null,'#77341d',12);path('M-39 -22L-60 -78',null,'#c8793e',5);
  path('M-31 -24Q-49 -39 -26 -44Q-37 -57 -10 -59Q3 -62 -5 -79Q19 -73 19 -59Q39 -55 33 -41Q56 -24 25 -19Q0 -12 -31 -24Z',gradient(-27,-61,23,-23,'#fffef1','#ffebce','#ffcca3'),'#b96b32',1.8);
  path('M-28 -43Q-6 -37 20 -56M-27 -28Q-3 -21 30 -41',null,'#fffaf0',5);
  for(let j=-2;j<=2;j++)circ(13*j+9,-13-abs(j)*1.45,4.3,'#652a2b');
  circ(0,39,26,'#ffcc70','#fff0b3',2);circ(0,39,21,'#fff2cf');
  g.save();g.translate(0,40);g.scale(1.27,1.33);paint(heartShape,'#cb3645');g.restore();
  star(36,-67,20,'#fff2a3',5,.53);star(36,-67,13,'#ed9836',5,.53);
  path('M-22 -78Q-35 -90 -24 -103M9 -83Q24 -97 12 -113',null,'#fffdebca',4);
  g.restore()
 }
 function cookieMan(){
  const dough=radial(-20,-46,127,'#ffd599','#c76c30','#954223');
  const piping='#fff6df',line='#76352a';
  path('M-29 4L-57 14Q-79 24 -66 42Q-56 54 -33 39L-43 72Q-38 92 -15 84L0 63L14 84Q37 92 43 72L33 39Q58 54 67 42Q80 22 57 14L29 4Z',dough,line,2);
  path('M-48 10l-5 11 4 8-8 11M48 10l5 11-4 8 8 11M-40 62l10 -1 2 8 9 1M40 62l-10 -1-2 8-9 1',null,piping,4);
  circ(0,-32,58,dough,line,2);
  path('M-50 -53Q-30 -82 -15 -59Q-3 -40 8 -59T44 -64',null,piping,5);
  for(const s of [-1,1]){circ(22*s,-33,6,choco);circ(23*s,-35,2,'#fff');oval(33*s,-17,9,5,'#f9877e')}
  path('M-17 -14Q0 7 17 -14',null,piping,5);
  circ(0,51,6,'#247361',piping,2);g.drawImage(charms[4],-30,0,60,56)
 }
 function snowFriend(){
  const snow=radial(-25,-43,125,'#fffef9','#eef7ff','#adc1e1');
  oval(0,38,64,49,snow,'#acc6e2',2);
  for(let s of [-1,1]){
   g.save();g.scale(s,1);path('M46 39L78 4M65 18L82 16M67 12L65 -3',null,'#693447',5);g.restore()
  }
  for(let i=0;i<2;i++)circ(0,49+i*18,4.6,'#3a3246');
  path('M-41 14Q0 23 42 9',null,'#bd2544',23);path('M-28 20Q-19 38 -38 58',null,'#ef4f5d',17);
  circ(0,-34,53,snow,'#a3bdda',2);
  for(let s of [-1,1]){circ(21*s,-39,5,choco);oval(31*s,-22,8,5,'#ffbec7')}
  path('M-5 -35L22 -27L-5 -23Z','#fd8228');path('M-12 -14Q0 -4 12 -14',null,choco,3);
  g.rotate(-.08);rect(-34,-110,68,54,7,'#28375b');rect(-34,-82,68,16,3,'#d83d56');rect(-52,-69,104,13,5,'#1e2849');star(23,-76,11,'#ffdc75',5,.55)
 }

 let g,kind=-1,elapsed=0,stamp=0,pending=0,kick=0,flakes=[],shimmer=[],ready=false;
 const paint=(shape,fill,stroke,width=1)=>{
  if(fill){g.fillStyle=fill;g.fill(shape)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(shape)}
 };
 const path=(d,f,s,width)=>paint(new Path2D(d),f,s,width);
 function oval(x,y,rx,ry,fill,stroke,width,rotation=0){
  let p=new Path2D();p.ellipse(x,y,rx,ry,rotation,0,TAU);paint(p,fill,stroke,width)
 }
 function circ(x,y,r,f,s,b){oval(x,y,r,r,f,s,b)}
 function rect(x,y,w,h,r,f,s,b){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,s,b)}
 function stops(gr,arr){arr.forEach((c,i)=>gr.addColorStop(i/(arr.length-1),c));return gr}
 function gradient(x,y,x1,y1,...arr){return stops(g.createLinearGradient(x,y,x1,y1),arr)}
 function radial(x,y,r,...arr){return stops(g.createRadialGradient(x,y,0,x,y,r),arr)}
 function star(x,y,size,f,points=4,inner=.3){
  const p=new Path2D();for(let j=0;j<points*2;j++){
   const a=j*PI/points,l=size*(j%2?inner:1);
   p.lineTo(x+l*sin(a),y-l*cos(a))
  }p.closePath();paint(p,f)
 }
 function setup(c){
  g=c.getContext('2d');g.setTransform(c.width/400,0,0,c.height/420,0,0);g.clearRect(0,0,400,420);
  g.lineCap='round';g.lineJoin='round'
 }
 function clipBall(){g.beginPath();g.arc(200,181,151,0,TAU);g.clip()}
 const ivory='#fff6e0',choco='#53212c',carmine='#9e1a37';
 function sprig(x,y,s,lit){
  g.save();g.translate(x,y);g.scale(s,s);
  rect(-4,-24,8,32,2,'#6d4544');
  for(let n=0;n<4;n++){
   let yy=-105+n*19,ww=18+n*5;
   let d='M0 '+yy+' Q'+(-ww*.45)+' '+(yy+24)+' '+(-ww)+' '+(yy+38)+' Q0 '+(yy+52)+' '+ww+' '+(yy+38)+' Q'+(ww*.46)+' '+(yy+24)+' 0 '+yy;
   path(d,gradient(0,yy,0,yy+46,'#376767','#0b3747','#092534'));
   path('M'+(-ww)+' '+(yy+37)+' Q0 '+(yy+49)+' '+ww+' '+(yy+37),null,'#daebff',5);
   for(let j=-1;j<2;j++){
    let dx=j*.61*ww,dy=yy+33-abs(j)*4;
    if(lit){circ(dx,dy,6,radial(dx,dy,6,'#ffeba1cc','#ff948400'));circ(dx,dy,1.7,j===0&&n%2?'#ff7183':'#fff3a3')}
   }
  }
  if(lit)star(0,-108,10,'#ffe293',5,.53);g.restore()
 }
 function cabin(){
  g.save();g.translate(105,220);g.rotate(-.05);
  rect(-32,-49,74,52,3,gradient(-30,-46,24,0,'#a55558','#593448'));
  rect(-31,-69,11,30,1,'#78414a');rect(-33,-72,15,6,3,ivory);
  path('M-45 -44L0 -83L52 -42Z','#862f41');
  path('M-43 -45L0 -83L50 -43',null,'#fff5f6',8);
  path('M-42 -43L0 -80L51 -41',null,'#b8d8ef',2);
  for(let x of [-19,6]){
   circ(x,-22,27,radial(x,-22,27,'#ffce6290','#fe994500'));
   rect(x-7,-31,14,19,1,'#ffdd88','#6d3842',2);
   path('M'+x+' -31v19M'+(x-7)+' -22h14',null,'#9b5244',1.7)
  }
  circ(0,-55,7,'#ffdf86','#fffbeb',2);g.restore()
 }
 function landscape(){
  setup(layers[0]);shimmer=[];
  if(golden){goldenSky();return}
  const base=colorMix(cfg.colors[0],['#ff99b4','#6896ff','#00dbae','#ffa3cc','#ff7942','#c07bff','#ffd767','#66cff5','#d44059','#5c7edb','#21dacc','#de8143','#ef5021','#6936bc','#dc2450','#63ceea','#ec7094','#b689ff','#559dea','#eb3071'][kind],.65),night=colorMix(base,'#17274e',.65);
  circ(200,185,196,radial(200,185,196,base+'90',base+'58',base+'00'));
  g.save();clipBall();
  rect(40,22,320,320,1,gradient(210,30,185,274,'#101f4a',night,colorMix(base,'#e49399',.45),'#ffe0ce'));
  circ(254,99,65,radial(254,99,65,'#fff0bd88','#fcd0b400'));
  circ(254,99,24,'#ffebaf');
  for(let i=0;i<110;i++){
   let x=50+Math.random()*300,y=34+Math.random()*164;
   if(Math.hypot(x-254,y-99)<32)continue;
   circ(x,y,.45+Math.random()*.75,'#fff8dcbd');
   if(i%7===0)shimmer.push([x,y,Math.random()*TAU])
  }
  path('M26 190L91 148L111 159L171 102L234 162L254 154L283 169L334 121L380 170V265H24Z','#71608a');
  path('M108 162L171 102L202 133L172 120L166 132L160 124L135 151L130 148Z','#d6d0ef');
  path('M24 213Q94 152 160 182T366 179V268H25Z','#403a63');
  for(let i=0;i<24;i++){
   const x=48+i*13,y=186+sin(i*.67)*9;
   path('M'+(x-9)+' '+(y+28)+'l9 -'+(31+13*cos(8*i))+' L'+(x+10)+' '+(y+28)+'Z','#213956')
  }
  cabin();sprig(296,228,1.25,true);sprig(335,240,.78,false);sprig(65,234,.67,false);
  path('M20 227Q81 203 166 229T390 200V362H21Z',gradient(200,196,200,267,'#fff9f4','#d9e3fc','#949ccf'));
  path('M35 251Q137 230 209 257T369 237V356H35Z',gradient(200,239,200,331,'#fffbfc','#d0e1fc','#9eacdf'));
  oval(199,276,90,17,radial(200,274,85,'#8f77aab0','#aa8fb909'));g.restore()
 }
 function antler(side){
  g.save();g.scale(side,1);
  for(let [stroke,width] of [['#5b2c32',11],['#a45939',7],['#d99157',2]]){
   path('M34 -45Q42 -74 55 -82Q63 -87 61 -103M51 -79Q75 -77 78 -94M47 -76Q34 -83 37 -96',null,stroke,width)
  }
  g.restore()
 }
 function figurine(){
  setup(layers[1]);g.save();clipBall();g.translate(200,199);
  if(golden){g.restore();if(/茶|奶|咖啡|饮|可可/.test(cfg.reward[1]))tea();else{g.save();clipBall();g.drawImage(charms[2],109,95,182,188);g.restore()}return}
  if(kind>=9){g.restore();village();return}
  if(kind===7||kind===8){if(kind===7)snowFriend();else cookieMan();g.restore();return}
  const deer=kind===0,cub=kind===1,rabbit=kind===3,fox=kind===4,panda=kind===5,cat=kind===6;
  const fur=deer?['#ffdb9e','#d48a4f','#aa4e36']:fox?['#ffc886','#f07739','#993821']:cat?['#fff3b9','#ffac48','#c96b32']:kind===2?['#4c6084','#283659','#13243e']:['#fffef6','#fff3dd','#d3ab9b'];
  const trim=deer||cat||fox?'#754033':cub||rabbit?'#b28883':'#131b38';
  const scarf=kind===2||rabbit?['#ffc4cd','#ff6397','#aa2754']:fox||panda?['#7bd9bc','#28977f','#13545a']:['#ff786d','#db203e','#961539'];
  const knit=gradient(-40,12,36,44,...scarf);
  const body=radial(-21,33,93,...fur);
  oval(0,40,45,50,body,trim,2);oval(0,48,30,36,ivory);
  for(let side of [-1,1]){
   oval(side*37,42,14,27,panda?trim:body,trim,1.6,side*-.38);
   oval(side*26,73,19,13,kind===2?'#ffad45':panda?trim:body,trim,1.7,side*-.17);
   if(kind===2)continue;
   if(deer){antler(side);oval(side*52,-34,17,27,body,trim,2,side*.96);oval(side*55,-34,9,17,'#f7a88c',null,0,side*.96)}
   else if(rabbit){oval(side*31,-74,17,39,body,trim,2,side*.24);oval(side*31,-74,9,31,'#ffa9b4',null,0,side*.24)}
   else if(fox||cat){
    g.save();g.scale(side,1);path('M14 -56Q54 -98 55 -78L53 -19Z',body,trim,2);path('M24 -54L48 -76L46 -31Z',fox?'#773033':'#ff8b81');g.restore()
   }
   else{circ(side*46,-48,20,panda?trim:body,trim,2);circ(side*46,-48,11,panda?'#433849':'#ffbcbb')}
  }
  path('M17 20Q16 47 33 63L51 55Q35 42 34 18Z',knit,carmine,1.5);
  path('M29 55L43 49M26 48L38 43',null,'#fff4dd',3.5);
  path('M-42 14Q0 24 42 14Q54 23 43 33Q7 45 -43 33Q-55 24 -42 14Z',knit,carmine,1.7);
  for(let j=-34;j<39;j+=14)path('M'+j+' 20l-3 12',null,'#ffdfbd',3.7);
  const face=radial(-24,-45,105,...fur);
  path('M-59 -9C-59 -85 55 -93 59 -10C66 42 -63 44 -59 -9Z',face,trim,2);
  if(kind===2){
   path('M0 -26C-22 -61 -54 -29 -50 0C-44 35 44 35 50 0C54 -29 22 -61 0 -26Z','#fff6e5');
  }
  if(deer){
   for(let s of [-1,1]){oval(s*12,-48,3.7,6,ivory);oval(s*26,-41,3,4.6,ivory,null,0,s*.45)}
  }else if(fox){
   path('M0 -6Q23 -38 59 -27C72 46 -72 46 -59 -27Q-23 -38 0 -6Z',ivory);
  }else if(panda){
   for(let s of [-1,1])oval(s*25,-13,16,20,'#272139',null,0,-s*.52);
  }else if(cat){
   for(let j=-1;j<2;j++)path('M'+(j*15)+' -58l-3 18',null,'#c56a38',6);
   for(let s of [-1,1]){g.save();g.scale(s,1);path('M40 -3L70 -9M41 2L68 6M39 7L59 16',null,trim,2);g.restore()}
  }else if(rabbit){
   g.drawImage(charms[4],-58,-80,53,53)
  }else{
   g.save();g.translate(-3,-45);g.rotate(-.125);
   path('M-51 2Q-50 -40 -12 -48Q23 -54 56 -19L36 -22L48 3Z',knit,carmine,2);
   for(let i=-2;i<=2;i++)path('M'+(i*14)+' -5q0 -18 '+(-i*5)+' -33',null,'#fff5c848',2);
   path('M-50 3 Q-9 -9 50 3',null,'#fff7ef',15);circ(55,-19,12,'#fff7ef');g.restore()
  }
  for(let s of [-1,1]){
   oval(24*s,-14,5.2,7,'#362134');circ(24*s-1.6,-16.5,1.8,'#fff');
   oval(36*s,0,8.5,5,'#ff8997aa',null,0,s*-.14);
  }
  if(kind===2)path('M-10 -4Q0 -12 10 -4L1 5Q-1 6 -10 -4Z','#ffae35','#e47632',1.6);
  else{
   oval(0,4,22,15,ivory);
   path('M0 3V7Q-5 13 -10 7M0 7Q5 13 10 7',null,choco,2.1);
   oval(0,-3,deer?12:9,deer?9:6,deer?radial(-4,-7,14,'#ff9086','#f32f41','#a51026'):choco,deer?'#a71030':choco,1.4);oval(-3,-6,3,1.8,ivory)
  }
  circ(-25,32,7,gradient(-30,25,-24,40,'#fff09d','#da8534','#ffe3a2'),'#9e5220');
  path('M-28 34h6',null,'#8c462f',1.4);
  g.restore();
  g.save();clipBall();
  path('M36 257Q85 248 149 275T295 264Q340 245 364 263V356H35Z',gradient(0,260,0,328,'#fffeff','#e1eaff','#a5b9eb'));
  for(let j=0;j<37;j++){let x=90+Math.random()*220,y=285+Math.random()*16;circ(x,y,Math.random()*1.6+.5,'#fff')}
  g.restore()
 }
 function polish(){
  setup(layers[2]);
  g.save();clipBall();
  circ(200,181,152,stops(g.createRadialGradient(200,181,110,200,181,153),['#fee3fd00','#9bc1fa12','#b9d6fe50','#fff6ee55']));
  path('M72 148Q78 93 141 59Q97 97 83 147Q76 160 72 148Z','#fff9efaa');
  path('M343 170Q346 228 298 272',null,'#fff8e473',3);
  path('M252 56Q294 74 316 110',null,'#fcffffb8',2);
  oval(143,69,9,3.8,'#fffdefbf',null,0,-.52);
  oval(89,161,3,5.6,'#fff8ecc2');g.restore();
  circ(200,181,151,null,'#fffaeacb',2.3);circ(200,181,148,null,'#e5eeff61',1);
  const brass=gradient(76,0,324,0,'#a14c2e','#f0a854','#fff1ad','#de9240','#ffe098','#954325');
  const wood=gradient(88,0,310,0,'#4c0d2c','#8e233d','#ce4652','#8c1633','#490e26');
  oval(200,382,147,25,radial(200,374,145,'#18081fba','#120b2300'));
  path('M101 300H299L320 369 Q200 403 80 369Z',wood,'#f1ab72',2);
  oval(200,303,103,14,wood,'#ffdc90',2);
  path('M98 307Q200 332 302 307',null,'#9c522d',11);path('M98 304Q200 329 302 304',null,brass,7);
  path('M86 363Q200 396 314 363',null,'#642335',17);
  path('M84 363Q200 396 316 363',null,brass,9);
  path('M84 361Q200 393 316 361',null,'#fff2b7',1.4);
  for(const x of [119,143,257,281])star(x,343-.0009*(x-200)**2,x===119||x===281?4:7,'#ffda88');
  g.save();g.font='bold 22px Georgia,serif';g.textAlign='center';g.fillStyle='#fff1c8';g.fillText(golden?'G O L D':kind<9?'N O Ë L':['POLAR','AURORA','SUGAR','EMBER','LUNA','SANTA','WISH','DREAM','PINK','STAR','ROSE'][kind-9],200,352);g.restore();
 }
 function blizzard(){
  kick=1;
  for(let p of flakes){
   p.vx=(Math.random()-.5)*186;p.vy=-80-Math.random()*156;p.life=Math.random()*PI*2
  }
 }
 function newSnow(){
  flakes=Array.from({length:slow?94:165},(_,i)=>{
   let a=Math.random()*TAU,r=Math.sqrt(Math.random())*142;
   return {x:r*cos(a),y:r*sin(a),vx:0,vy:0,r:i%5===0?2+Math.random()*1.3:.75+Math.random()*1.4,life:Math.random()*TAU,k:Math.random()}
  });kick=0
 }
 function snow(dt,near){
  for(let p of flakes){
   if((p.r>=2)!==near)continue;
   if(!reduced){
    p.life+=dt*(.8+.6*p.k);
    p.vx+=dt*(12*sin(p.life)-p.vx*1.5-kick*p.y*2.9);
    p.vy+=dt*(42+p.r*13-p.vy*1.71+kick*p.x*2.5);
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    let len=Math.hypot(p.x,p.y);
    if(len>148||p.y>110+.08*p.x){
     if(kick>.14||p.vy<0){
      let nx=p.x/len,ny=p.y/len,v=max(0,p.vx*nx+p.vy*ny);
      p.x=nx*min(146,len);p.y=min(108,ny*min(146,len));p.vx-=1.45*v*nx;p.vy-=1.45*v*ny;
      if(p.y>=108)p.vy=-abs(p.vy)*.56
     }else{
      p.x=(Math.random()-.5)*240;p.y=-sqrt(146*146-p.x*p.x)+1;p.vy=15;p.vx=0
     }
    }
   }
   g.globalAlpha=(near?.73:.94)*(.93+.07*sin(p.life*2));
   if(near&&abs(p.x)<53&&abs(p.y-12)<28)g.globalAlpha*=.33;
   circ(p.x+200,p.y+181,p.r,golden?'#fff0ab':'#fffdf6')
  }
  g.globalAlpha=1
 }
 function parcel(t){
  const u=clamp((t-.36)/.5),v=1-u;
  g.save();g.globalAlpha=(1-smooth(t,.58,.88))*smooth(t,0,.14);
  g.translate(200,215+68*u*u);g.rotate(.085*sin(t*28)*(1-u));
  let z=.33+.67*smooth(t,0,.34);g.scale(z,z);
  const red=gradient(-80,0,80,0,'#8b1838','#f25870','#ab1c43'),ribbon=gradient(-16,0,16,0,'#e79737','#fff6ba','#d69032');
  rect(-78,-18,156,106,6,red,'#ffe6a9',2);
  rect(-15,-17,30,104,1,ribbon);
  for(let j=-1;j<=1;j+=2)star(j*47,41,11,'#ffe294');
  g.translate(-165*u,-236*u+64*u*u);g.rotate(-u*1.3);
  rect(-85,-45,170,39,5,red,'#ffe6a9',2);rect(-18,-44,36,37,0,ribbon);
  path('M0 -44C-110 -36 -41 -131 0 -50C29 -130 109 -43 0 -44Z',null,'#ffde8b',11);
  circ(0,-49,13,ribbon);g.restore()
 }
 function tick(now){
  if(!dlg.open)return;
  if($('album').open||$('coupon').open){stamp=now;pending=requestAnimationFrame(tick);return}
  const dt=min(.043,(now-stamp)/1000);if(stamp&&now-stamp<15){pending=requestAnimationFrame(tick);return}
  stamp=now;elapsed+=dt;const t=elapsed;
  setup(board);g=main;
  let entrance=clamp((t-.4)/.78);
  if(entrance>0){
   let scale=1-(1-entrance)**3+.073*sin(entrance*TAU)*sin(PI*entrance);
   g.save();g.translate(200,217+56*(1-entrance)**2);g.rotate(.105*sin(t*21)*kick*kick);g.scale(scale,scale);g.translate(-200,-217);
   g.drawImage(layers[0],0,0,400,420);
   g.save();clipBall();
   if(golden)rays(t);
   for(let [x,y,a] of shimmer){g.globalAlpha=.66+.28*sin(1.85*t+a);star(x,y,2.9+1.6*cos(t*2+a),ivory)}
   snow(dt,false);g.drawImage(layers[1],0,0,400,420);snow(dt,true);g.restore();
   g.drawImage(layers[2],0,0,400,420);
   for(let [x,y,a] of [[102,67,2],[337,241,4],[244,35,1],[66,246,6],[310,350,3]]){
    let power=.5+.5*sin(2.7*t+a);circ(x,y,23,radial(x,y,23,'#ffefbe95','#fff7de00'));star(x,y,6+7*power,'#fffbea',4,.2)
   }
   g.restore()
  }
  if(t<.89)parcel(t);
  if(t>.36&&t<1.8){
   let u=clamp((t-.36)/1.44);
   g.save();g.globalAlpha=1-u**2;
   for(let j=0;j<48;j++){
    let a=j*2.39996,r=(142+(j%7)*12)*(1-(1-u)**4),x=200+r*cos(a),y=193+r*sin(a)+166*u*u;
    g.save();g.translate(x,y);g.rotate(a+6*u);
    if(j%3===0)star(0,0,7*(1-u),ivory);else rect(-2,-4,4,8,1,j%2?cfg.colors[0]:'#ffd87b');g.restore()
   }g.restore()
  }
  kick*=exp(-2.1*dt);
  if(t>.95&&!ready){ready=true;$('another').disabled=false;revealGift()}
  if(!reduced)pending=requestAnimationFrame(tick)
 }
 function unwrap(replayKind,resume=false){
  cancelAnimationFrame(pending);ready=false;elapsed=reduced?2:0;stamp=0;
  nextGift(replayKind);if(resume)review=false;$('another').disabled=true;
  if(!layers.length){
   const W=slow?480:phone?680:880;
   board.width=W;board.height=W*1.05;layers=Array.from({length:3},()=>cv(W,W*1.05))
  }
  landscape();figurine();polish();newSnow();pending=requestAnimationFrame(tick)
 }
 $('another').onclick=()=>{if(!ready)return;if(golden)showCoupon(isTrial);else if(review)showShelf();else unwrap()};
 $('leaveGift').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 dlg.onclose=()=>{if(!dlg.open){cancelAnimationFrame(pending);main.clearRect(0,0,400,420)}};
 $('shake').onclick=()=>{if(ready){if(reduced){newSnow();tick(performance.now())}else blizzard()}};
 return ()=>{if(!dlg.open){dlg.showModal();unwrap()}}
})();
