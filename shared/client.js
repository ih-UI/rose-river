// Keep the decryption key after #. Never include it in network requests.
const storeUrl='__NOEL_STORAGE__';
const hexOf=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
const fromHex=t=>Uint8Array.from(t.match(/../g),v=>parseInt(v,16));
async function callStore(query,init={},timeout=20000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
 try{
  const res=await fetch(storeUrl+query,{...init,signal:ctrl.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok){
   const err=new Error(({404:'这份礼物已撤回、已过期或链接不完整。请向送礼人确认。',413:'照片太大，请减少照片后重试。',429:'暂时无法保存更多礼物，请稍后重试。'})[res.status]||'相册暂时无法访问，请重试。');
   err.status=res.status;throw err;
  }
  return res
 }catch(e){if(e.status)throw e;throw Error('相册连接超时或网络不可用，请换个网络再试。')}
 finally{clearTimeout(timer)}
}
async function openShared(id,secret){
 if(!/^[0-9a-f]{32}$/.test(id)||!/^[0-9a-f]{32}$/.test(secret))throw Error('链接不完整，请打开原消息中的完整链接，或扫码查看贺卡。');
 if(!window.crypto?.subtle)throw Error('当前浏览器不支持解密，请在手机系统浏览器打开完整链接。');
 let bytes;
 for(let n=0;n<2;n++){
  try{bytes=new Uint8Array(await(await callStore('?id='+id,{},12000)).arrayBuffer());break}
  catch(e){if(n||e.status===404)throw e}
 }
 try{
  const k=await crypto.subtle.importKey('raw',fromHex(secret),'AES-GCM',false,['decrypt']);
  const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},k,bytes.slice(12));
  const json=fflate.inflateSync(new Uint8Array(zip),{out:new Uint8Array(6*1024*1024)});
  const obj=JSON.parse(fflate.strFromU8(json));
  const {title,line,font,colors,recipient,reward,stories,letter,photos}=obj;
  if(!Array.isArray(photos)||photos.length>12||!photos.every(x=>typeof x==='string'&&x.length<2500000&&x.startsWith('data:image/jpeg;base64,/9j/')))throw Error();
  if(!validWords({title,line,font,colors,recipient,reward,stories,letter}))throw Error();
  return {title,line,font,colors,recipient,reward,stories,letter,photos,bound:true,cloudId:id};
 }catch{throw Error('打不开这份礼物，请重新复制完整链接或扫描原始贺卡。')}
}
