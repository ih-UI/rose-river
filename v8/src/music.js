// A small music box, synthesized on the device.
let audio,timer;
const melody=[[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,3],[67,1],[64,2],[67,3],[65,1],[62,2],[60,12]];
function play(){
 let t=audio.currentTime+.05;for(let [n,len] of melody){
 for(let [harm,amp] of [[1,.098],[2,.023],[3,.009]]){
 let wave=audio.createOscillator(),vol=audio.createGain();wave.frequency.value=440*2**((n-69)/12)*harm;wave.connect(vol).connect(audio.destination);
 vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(amp,t+.018);vol.gain.exponentialRampToValueAtTime(.0001,t+3.1/harm);wave.start(t);wave.stop(t+3.2/harm)
 }t+=.273*len
 }timer=setTimeout(play,(t-audio.currentTime)*1000)
}
$('mute').onclick=()=>{
 if(audio){clearTimeout(timer);audio.close();audio=null}else{audio=new AudioContext();play()}
 $('mute').setAttribute('aria-pressed',String(!!audio))
};
