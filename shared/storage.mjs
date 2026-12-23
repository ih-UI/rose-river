// Framework-independent transport. Only ciphertext goes to the backend.
const limit=3*1024*1024;
export function handler(db,origin,creatorDigest){
 return async function receive(req){
  const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'content-type,x-delete,x-noel-owner','Access-Control-Max-Age':'300','X-Content-Type-Options':'nosniff'};
  const reply=(code,body=null,type='text/plain')=>new Response(body,{status:code,headers:{...headers,'Content-Type':type}});
  const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
  const digest=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
  const url=new URL(req.url),id=url.searchParams.get('id');
  if(req.headers.get('origin')&&req.headers.get('origin')!==origin)return reply(403);
  if(req.method==='OPTIONS')return reply(204);
  try{
   if(req.method==='POST'){
    if(!creatorDigest || !creatorDigest.split(',').includes(await digest(req.headers.get('x-noel-owner')||'')))return reply(403);
    if(req.headers.get('content-type')!=='application/octet-stream')return reply(415);
    const del=req.headers.get('x-delete')||'';
    if(!/^[a-f0-9]{64}$/.test(del))return reply(400);
    if(Number(req.headers.get('content-length'))>limit)return reply(413);
    if(!req.body)return reply(400);
    const reader=req.body.getReader(),parts=[];let bytes=0;
    for(;;){
      const {value,done}=await reader.read();if(done)break;
      bytes+=value.length;if(bytes>limit){await reader.cancel();return reply(413)}
      parts.push(value);
    }
    if(bytes<44)return reply(400);
    const data=new Uint8Array(await new Blob(parts).arrayBuffer());
    const key=hex(crypto.getRandomValues(new Uint8Array(16)));
    const expires=Date.now()+30*86400000;
    if(!await db.insert(key,data,del,expires,req))return reply(429);
    return reply(201,JSON.stringify({id:key,expires}),'application/json');
   }
   if(!/^[a-f0-9]{32}$/.test(id||''))return reply(404);
   if(req.method==='GET'){
    const result=await db.get(id);
    if(!result||result.expires<=Date.now())return reply(404);
    return reply(200,result.bytes,'application/octet-stream');
   }
   if(req.method==='DELETE'){
    const key=req.headers.get('x-delete')||'';
    if(!/^[a-f0-9]{64}$/.test(key))return reply(403);
    return reply(await db.remove(id,await digest(key))?204:404);
   }
   return reply(405)
  }catch{return reply(503)}
 }
}
