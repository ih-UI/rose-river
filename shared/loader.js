const loadStatus=document.getElementById('status');
const id=new URL(location.href).searchParams.get('g');
window.addEventListener('hashchange',()=>location.reload());
let initialGift;
try{
 initialGift=await openShared(id,location.hash.slice(1).replace(/#wechat_redirect$/,''));
 loadStatus.textContent='正在点亮星光…';
 if(initialGift.recipient)document.title='给'+initialGift.recipient+'的玫瑰星河';
}catch(e){
 loadStatus.textContent=e.message;
 const again=document.getElementById('retry');again.hidden=false;again.onclick=()=>location.reload();
 return;
}
