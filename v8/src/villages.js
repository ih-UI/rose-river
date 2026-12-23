// Miniatures in the second, scenery-themed half of the collection.
function village(){
 g.save();clipBall();g.translate(200,206);
 const red=gradient(-55,-50,55,40,'#ff8971','#db3042','#8f1635'),brass=gradient(0,-100,0,60,'#ffeeba','#e59734','#fff39b'),pine='#15545b',ink='#522438',cream='#fff4db';
 const line=(d,c,w=3)=>path(d,null,c,w);
 const lamp=(x,y,r=4)=>{circ(x,y,r*3,radial(x,y,r*3,'#fff088bd','#ffc86a00'));circ(x,y,r,'#fff8b2')};
 const wheel=(x,y,r)=>{circ(x,y,r,ink,brass,3);circ(x,y,r*.66,'#b94f43',cream,1.4);circ(x,y,r*.28,cream)};
 function turret(x,y,c){
  rect(x-19,y,38,68,3,'#ffb9cc',ink,1.8);
  path('M'+(x-26)+' '+y+'l26 -44 26 44Z',c,ink,1.7);
  line('M'+(x-26)+' '+y+'h52',cream,6);
  rect(x-6,y+13,12,20,6,'#fff7a3','#e2707e',1.7);star(x,y-45,9,cream,5,.52)
 }
 function pony(x,y,c){
  g.save();g.translate(x,y);g.scale(.7,.7);
  line('M-16 6l-7 19m15 -17 3 17M8 7l7 17m0 -19 11 12',c,6);
  line('M-18 1Q-30 -13 -39 7',brass,7);
  oval(0,0,24,11,c,ink,1.5);
  path('M11 3L13 -24L21 -32L22 -22L36 -12L33 -5L21 -9L17 8Z',c,ink,1.5);
  circ(24,-15,2,ink);path('M-10 -9H8Q9 8 -8 6Z',red,ink);g.restore()
 }
 switch(kind){
 case 9:
  line('M-119 53H119',ink,8);line('M-119 48H119',brass);
  for(let i=0;i<4;i++)circ(52+i*10,-81-i*13,6+i*3,'#fff8edcc');
  rect(-108,-13,46,47,6,pine,ink,2);rect(-105,-22,40,11,4,red);rect(-100,-5,28,17,3,'#ffe29c');
  rect(-54,-59,61,88,6,red,ink,2);rect(-44,-49,41,27,4,cream,brass,3);rect(-62,-66,76,11,5,pine,ink,2);
  rect(1,-24,84,53,9,pine,ink,2);rect(33,-60,23,41,4,red,ink,2);rect(26,-62,39,9,4,brass);
  rect(-56,21,152,12,3,red);rect(69,-29,16,52,4,brass);lamp(87,-9,8);
  for(let x of [-97,-73,-29,18,53,77])wheel(x,x===-29?28:36,x===-29?21:13);
  star(-23,3,13,cream,5,.52);break;
 case 10:
  for(let i=0;i<110;i++){
   let x=-138+i*2.5,y=-80+22*sin(i*.08)+23*cos(i*.116);
   g.globalAlpha=.62;
   rect(x,y-49,3,95,1,gradient(x,y-49,x,y+46,'#10fcdb00','#87ffd9','#80bcff00'))
  }
  g.globalAlpha=1;
  path('M-155 35L-54 -51L-15 -14L32 -74L146 39Z','#2b426b');
  path('M-88 -22L-54 -51L-19 -18L-50 -29L-63 -18L-63 -31ZM-6 -26L32 -74L78 -28L40 -43L29 -31L19 -49Z',cream);
  for(let i=0;i<4;i++)sprig(-88+i*54,49,.46+.39*sin(1+i*1.4)**2,true);
  break;
 case 11:
  path('M-76 58V-22L0 -98L76 -22V58Z',gradient(0,-71,0,55,'#f8ac62','#984128'),ink,3);
  line('M-91 -20L0 -105L91 -20',cream,16);line('M-91 -20L0 -105L91 -20','#ee5455',5);
  for(let i=-4;i<=4;i++)circ(i*17,-78+abs(i)*16,6,i%2?'#f66d86':cream);
  for(let x of [-46,46]){rect(x-15,-10,30,31,6,'#ffd96f',cream,5);line('M'+x+' -9v29m-14 -15h28',cream)}
  rect(-17,3,34,62,14,'#8e3039',cream,5);circ(8,34,3,brass);
  circ(0,-37,16,pine,cream,4);g.drawImage(charms[4],-16,-48,32,34);break;
 case 12:
  rect(-83,-68,166,128,5,'#ac4740',ink,3);
  for(let i=0;i<7;i++)for(let j=-2;j<=2;j++)rect(j*30-16+(i%2)*5,i*17-62,27,14,2,i%2?'#c96846':'#d88358');
  rect(-55,-36,110,95,25,'#471827',brass,5);rect(-97,-79,194,21,6,'#722d35',brass,3);
  for(let i=-1;i<=1;i++){let x=i*24;g.save();g.translate(x,46);g.scale(.87,i===0?1:.58);path('M-20 0Q-32 -34 0 -72Q-2 -39 10 -45Q41 -6 14 0Z','#ff7525');oval(0,-13,11,22,'#ffe27c');g.restore()}
  for(let x of [-54,45]){g.save();g.translate(x,-72);path('M-13 0H12V24Q34 26 20 44H-7Z',red,ink,2);rect(-17,-5,34,13,4,cream);g.restore()}
  g.drawImage(charms[5],-26,-116,52,55);break;
 case 13:
  circ(-32,-47,60,brass);circ(-8,-64,53,'#372954');
  rect(-12,-6,24,70,4,pine,ink,2);rect(-60,-50,120,85,16,red,ink,2);rect(-47,-32,94,13,5,ink,brass,3);
  g.save();g.rotate(.14);rect(-31,-65,65,45,4,cream,ink,2);line('M-31 -64L0 -34L33 -64','#da875c',2);g.restore();
  g.drawImage(envArt,-24,-15,48,40);star(52,-83,17,cream,5,.52);break;
 case 14:
  oval(0,22,64,62,red,ink,2);oval(0,-38,58,51,'#f7b784',ink,2);
  for(let i=0;i<9;i++){let t=PI*i/8;circ(51*cos(t),-21+52*sin(t),19,cream)}
  rect(-65,-79,130,17,8,cream);path('M-60 -78Q-12 -165 76 -75L30 -93L55 -78Z',red,ink,2);circ(77,-72,15,cream);
  for(let a of [-1,1]){circ(23*a,-42,5,ink);oval(17*a,-14,23,12,'#fffdf6',null,0,.27*a)}
  oval(0,-24,11,8,'#f78c73');line('M-10 -3Q0 8 10 -3',ink,3);break;
 case 15:
  line('M-109 45Q-120 61 -81 58H44Q91 60 88 28Q77 18 68 31',brass,7);
  path('M-101 -17Q-60 0 -14 -9Q25 -12 37 -39Q57 -4 19 31H-74Z',red,brass,4);
  g.drawImage(charms[2],-96,-76,65,71);g.drawImage(charms[2],-45,-63,51,56);star(-38,10,12,cream,5,.54);
  g.save();g.translate(64,-33);g.scale(.52,.52);antler(1);antler(-1);oval(0,76,29,38,'#ba7048',ink,3);oval(0,0,56,56,'#e6985b',ink,3);
  for(let j of [-1,1])circ(j*22,-8,6,ink);circ(0,17,13,'#d73545');g.restore();break;
 case 16:
  rect(-8,-69,16,120,2,brass);
  for(let i=-1;i<=1;i++){let x=i*53;rect(x-2,-51,4,105,2,brass);pony(x,i===0?-9:12,i===0?'#ffb3d3':cream)}
  path('M-94 -45Q-47 -58 0 -104Q47 -58 94 -45Z',red,brass,3);
  path('M-34 -46L0 -100L34 -46Z',cream);star(0,-106,12,brass,5,.55);
  for(let i=-4;i<=4;i++)lamp(i*20,-44);rect(-84,40,168,22,8,red,brass,3);break;
 case 17:
  turret(0,-64,red);rect(-61,-26,122,89,7,'#ffdeeb','#dc8195',3);
  for(let x of [-62,62])turret(x,-23,'#b64e92');
  rect(-17,9,34,62,15,'#f08aa4',brass,4);g.drawImage(charms[4],-24,-43,48,46);
  for(let x of [-31,31])lamp(x,3);break;
 case 18:
  line('M-53 60L0 -26L53 60',ink,12);line('M-53 60L0 -26L53 60',brass,6);circ(0,-26,77,null,brass,5);
  for(let j=0;j<10;j++){
   let t=TAU*j/10,x=77*sin(t),y=-26-77*cos(t);
   line('M0 -26L'+x+' '+y,'#ffda92',2);lamp(x,y);
   rect(x-11,y+5,22,18,5,j%2?red:pine,cream,1.8);rect(x-6,y+7,12,8,2,'#ffe79b')
  }
  circ(0,-26,17,red,brass,3);star(0,-26,13,cream,5,.5);break;
 case 19:
  for(let i=-2;i<=2;i++){
   const x=i*34,y=-70+abs(i)*26;
   line('M0 61L'+x+' '+y,pine,6);
   oval(x,18,24,10,'#36836d',pine,2,x<0?.45:-.45);
   for(let j=0;j<10;j++){let t=j*2.39,r=(10-j)*1.64;oval(x+r*sin(t),y+r*cos(t),18-j*.9,13-j*.8,j%2?'#ff99b2':'#ef3965','#a4254d',1.6,t)}
  }
  g.drawImage(charms[4],-42,6,84,77);break;
 }
 g.restore()
}
