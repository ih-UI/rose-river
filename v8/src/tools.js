const defaultReward=[21,'圣诞节的第一杯热奶茶！','凭这张券，换一次我陪你去喝奶茶的约会。'];
cfg.reward??=defaultReward.slice();cfg.recipient??='';cfg.stories??=[];
let gust=0,lastPalm=null,lastHandAction=-999,previewTick=-1000,goodSpans=0,poorSpans=0,heartTimer;
function senseGust(sign,hands,now){
 if(sign!=='space'||reduced){lastPalm=null;return}
 const pos=hands[0][9].x;
 if(lastPalm&&now-lastPalm.t<350){
  const dx=lastPalm.pos-pos;
  if(abs(dx)>.022)gust=max(-w*.29,min(w*.29,gust+dx*w*.77))
 }
 lastPalm={pos,t:now}
}
function monitorLoad(dt){
 gust*=exp(-dt*2.55);
 if(!batch||dt<=0||$('prefs')?.open)return;
 windowFrames++;windowSpan+=dt;
 if(windowSpan<2.3)return;
 const rate=windowFrames/windowSpan;
 poorSpans=rate<37?poorSpans+1:0;goodSpans=rate>54?goodSpans+1:0;
 if((!slow&&poorSpans>=1)||(slow&&goodSpans>=4)){
  slow=!slow;resize();poorSpans=goodSpans=0
 }
 windowSpan=windowFrames=0
}
function heartMoment(next){
 clearTimeout(heartTimer);$('loveLine').hidden=true;
 if(next!=='heart')return;
 heartTimer=setTimeout(()=>{
  if(mode!=='heart')return;

  $('loveLine').textContent=(cfg.line||'圣诞快乐')+(cfg.letter?.[2]?'　— '+cfg.letter[2]:'');
  $('loveLine').hidden=false;chime(21)
 },reduced?0:1650)
}
function chime(i){
 if(!audio||audio.state!=='running')return;
 const notes=i===20?[72,76,79,84,91]:i===21?[69,72,76,81]:[60+(i%5)*2,67+(i%5)*2,72+(i%5)*2+(i%2)*3];
 notes.forEach((n,k)=>{
  const t=audio.currentTime+k*(.11+.023*(i%4)),gain=audio.createGain(),wave=audio.createOscillator();
  wave.type=i<20&&i%3===2?'triangle':'sine';wave.frequency.value=440*2**((n-69)/12);
  gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(.06,t+.014);gain.gain.exponentialRampToValueAtTime(.00001,t+1.35);
  wave.connect(gain).connect(audio.destination);wave.start(t);wave.stop(t+1.4)
 })
}
