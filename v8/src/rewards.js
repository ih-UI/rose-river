// Stored per read-only link. The editor has its own temporary rehearsal.
const names=['小鹿','北极熊','企鹅','雪兔','赤狐','熊猫','橘猫','雪人','姜饼人','圣诞列车','极光雪夜','姜饼小屋','壁炉暖光','月亮邮局','圣诞老人','雪橇驯鹿','旋转木马','粉色城堡','星空摩天轮','玫瑰花园','金色限定'];
const stages=[
 ['第一颗星亮了，雪也跟着落下来了。','听，礼盒里藏着一声铃响。','拆到一小片冬天，送给你。','有人把好运系在蝴蝶结上了。','小鹿的脚印，通往下一份礼物。','雪花刚好落在你的掌心。','一颗星，换一个小小的心愿。','今天，连北风都是甜的。','窗边的小灯为你留着。','小熊往你的口袋里塞了一片雪。'],
 ['听见雪橇的声音了吗？','这颗星星比上一颗更暖。','小雪人替你守着下一个秘密。','轻轻摇一摇，下一场雪就来了。','星光又多了一点点。','有只小鹿偷偷看了看你的进度。','雪夜列车，下一站是惊喜。','新拆出的星星在和你打招呼。','再往前一点，能闻见松枝的香气。','下一份礼物已经在路上了。'],
 ['把星星攒起来，会发生什么呢？','邮局刚收到一封来自北极的信。','你听，风里有很轻的笑声。','夜空越来越亮了。','小熊把最后的秘密藏得很好。','窗外的雪，正悄悄变成星光。','还有一个愿望在树梢等你。','小鹿说，这一份也要好好珍藏。','星星连成了一条回家的小路。','有一份礼物只想被你拆开。'],
 ['走过一半了，剩下的路有星星陪你。','看，那边有一盏灯在闪。','小雪人说，你离答案更近了。','金色的星光，刚刚是不是出现过？','今晚的故事，还差最甜的一页。','星光已经落满半条街。','风把最后的几片雪吹来了。','小熊在树后悄悄倒数。','围巾系好，我们快到了。','藏起来的星星快忍不住了。'],
 ['金色的铃铛响了。','星星已经开始倒数。','小鹿快跑到你身边啦。','礼物上多了一圈金光。','雪花绕着最后的秘密打转。','星光照见了金色的丝带。','最后几步，一起数吧。','你听，雪橇停下来了。','把愿望轻轻握在手心。','下一颗，会有怎样的惊喜呢？']
];
const hashKey=s=>Array.from(s).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261).toString(36);
const isTrial=!!$('settings'),linkID=cfg.cloudId||hashKey(cfg.bound?location.pathname+JSON.stringify([cfg.title,cfg.recipient,cfg.letter,cfg.reward]):(new URL(location.href).searchParams.get('gift')||'tree.html'));
let memory=new Map(),prizes,key,golden=false,review=false,cheering='',limited=false;
function refreshPrizes(){
 key='river01-v8-'+linkID+(isTrial?'-'+hashKey(JSON.stringify(cfg.reward)):'');
 let saved=memory.get(key);
 if(!isTrial)try{
  const last=JSON.parse(localStorage.getItem(key));
  if(last&&Array.isArray(last.seen)&&Array.isArray(last.said)&&last.seen.every(k=>Number.isInteger(k)&&k>=0&&k<20)&&Number.isInteger(last.count)&&last.count>=0&&(!saved||last.count>=saved.count))saved=last;
  if(!saved){
   const old=JSON.parse(localStorage.getItem('river01-snow-1-'+linkID));
   if(old&&Number.isSafeInteger(old.count)&&old.count>0){
    const seen=names.slice(0,9).map((_,i)=>i).filter(i=>old.count>=9||!old.bag?.includes(i));
    saved={count:min(old.count,21),seen,said:[]}
   }
  }
 }catch{limited=true}
 prizes=saved||{count:0,seen:[],said:[]}
}
function chooseCheer(n,goal){
 const left=goal-n;
 if(left===1)return '还差最后一颗星，拆开它吧！';
 let stage=left<=5?4:min(3,floor(4*(n-1)/max(1,goal-5)));
 let options=stages[stage].filter(s=>!prizes.said.includes(s));
 const phrase=options[floor(Math.random()*options.length)];
 prizes.said.push(phrase);
 return left<=5?'还差 '+left+' 颗。'+phrase:phrase
}
function nextGift(replayKind){
 refreshPrizes();
 const goal=cfg.reward[0];
 review=Number.isInteger(replayKind);
 if(review)kind=replayKind;
 else if(prizes.count>=goal)kind=20;
 else{
  const n=++prizes.count;
  if(n===goal)kind=20;
  else{
   const choices=Array.from({length:20},(_,j)=>j).filter(i=>!prizes.seen.includes(i));
   kind=choices[floor(Math.random()*choices.length)];
   prizes.seen.push(kind);cheering=chooseCheer(n,goal)
  }
  memory.set(key,prizes);
  if(!isTrial)try{localStorage.setItem(key,JSON.stringify(prizes))}catch{limited=true}
 }
 golden=kind===20;
 dlg.classList.remove('revealed','winner');$('snowHint').textContent=review?'正在取出收藏…':'正在拆礼物…';
 $('cheer').textContent='';$('edition').textContent='';$('shake').setAttribute('aria-label','圣诞水晶球');
 $('giftButtons').style.visibility='hidden';drawProgress();
}
function drawProgress(){
 const c=$('progressStars'),g=c.getContext('2d'),N=cfg.reward[0],step=min(52,654/N);
 g.clearRect(0,0,680,58);
 for(let j=0;j<N;j++){
  const lit=j<prizes.count;
  g.save();g.translate(340+(j-(N-1)*.5)*step,21+9*cos(PI*((j+.5)/N-.5)));
  g.fillStyle=lit?'#ffe399':'#c69cb466';g.shadowColor='#ffa748';g.shadowBlur=lit?9:0;
  g.beginPath();for(let t=0;t<10;t++){let r=t%2?5.3:12;g.lineTo(r*sin(t*PI/5),-r*cos(t*PI/5))}g.closePath();g.fill();g.restore()
 }
}
function revealGift(){
 const n=prizes.count,goal=cfg.reward[0];
 $('edition').textContent=(review?'收藏回看':isTrial?'试拆 '+n+' / '+goal:'已拆 '+n+' / '+goal)+'  ·  '+names[kind];
 $('snowHint').textContent=golden?'中奖':review?'轻点水晶球，摇一场雪':cheering;
 $('cheer').textContent=golden?'奖品：'+cfg.reward[1]:limited?'浏览器未允许保存，离开前请保存奖券。':review?'回看不会增加次数':'轻点水晶球，摇一场雪';
 $('shake').setAttribute('aria-label',names[kind]+'水晶球，轻点摇雪');
 dlg.classList.toggle('winner',golden);
 const next=$('another');
 next.textContent=golden?'查看兑换券':review?'返回收藏':'再拆一份';
 $('collect').textContent=review&&!golden?'回到礼盒':'我的收藏';
 $('giftButtons').style.visibility='visible';dlg.classList.add('revealed');
 if(!review)chime(kind)
}
const minis=new Map();
function miniature(i){
 const cache=cfg.colors.join()+cfg.reward[1]+i;
 if(minis.has(cache))return minis.get(cache);
 const prev={layers,g,kind,golden,shimmer},c=cv(152,160);
 try{
  kind=i;golden=i===20;
  layers=Array.from({length:3},()=>cv(152,160));
  landscape();figurine();polish();
  for(const image of layers)c.getContext('2d').drawImage(image,0,0)
 }finally{
  ({layers,g,kind,golden,shimmer}=prev)
 }
 if(minis.size>=42)minis.clear();
 minis.set(cache,c);return c
}
function showShelf(){
 const shelf=$('shelf');shelf.replaceChildren();
 const won=prizes.count>=cfg.reward[0];
 $('albumTally').textContent='已收藏 '+(prizes.seen.length+Number(won))+' / '+cfg.reward[0]+'　·　回看不计次数';
 let goalSlots=cfg.reward[0]-1-prizes.seen.length;
 for(let i=0;i<21;i++){
  const got=i===20?won:prizes.seen.includes(i);
  if(!got&&i<20&&i>=0&&goalSlots--<=0)continue;
  const b=document.createElement('button'),icon=document.createElement('span');
  if(got)icon.append(miniature(i));else icon.textContent='✧';
  b.append(icon,document.createTextNode(got?names[i]:'未收集'));b.disabled=!got;
  b.onclick=()=>{$('album').close();unwrap(i)};shelf.append(b)
 }
 $('album').showModal()
}
$('album').querySelector('.close').onclick=()=>$('album').close();
$('collect').onclick=()=>{if(review&&!golden){unwrap(prizes.count>=cfg.reward[0]?20:prizes.seen.at(-1),true)}else showShelf()};
