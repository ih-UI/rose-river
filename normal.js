const initialGift=readGift(JSON.parse(document.getElementById('data').textContent));
if(!initialGift)return;
if(!document.getElementById('settings'))window.addEventListener('hashchange',()=>location.reload());
