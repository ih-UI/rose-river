import {spawn} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
const owner=process.argv.includes('--owner')?JSON.parse(await readFile((process.env.NOEL_CONFIG||process.env.LOCALAPPDATA+'/RoseRiver01/owner.json'),'utf8')):null;
const token=owner?.token||randomBytes(32).toString('hex');
if(owner){
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/river-gifts$/.test(owner.api)||!/^[a-f0-9]{64}$/.test(owner.token)||!/^https:\/\/[a-z0-9.-]+\/[a-zA-Z0-9_/-]*\/$/.test(owner.viewer))throw Error('Invalid owner configuration');
 process.env.NOEL_VIEWER=owner.viewer;
}else delete process.env.NOEL_VIEWER;
process.env.NOEL_LOCAL='yes';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {handler} from './shared/storage.mjs';
import {Readable} from 'node:stream';
const origin='http://127.0.0.1:49011',db=new Map();
const route=handler({
 insert(id,bytes,del,expires){
  if(db.size>=50)return false;
  db.set(id,{bytes,del,expires});return true
 },
 get:id=>db.get(id),
 remove:(id,del)=>db.get(id)?.del===del&&db.delete(id)
},origin,createHash('sha256').update(token).digest('hex'));
process.env.NOEL_API='/api/gifts';
await import('./build.cjs');
createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,origin);
  if(req.headers.host!=='127.0.0.1:49011'||u.origin!==origin)throw Error();
  if(u.pathname==='/api/gifts'){
   if(!['POST','DELETE','GET'].includes(req.method)||(req.method!=='GET'&&req.headers.origin!==origin)){res.writeHead(403);res.end();return}
   const headers={'x-delete':req.headers['x-delete']||''};
   const init={headers,method:req.method,redirect:'error',signal:AbortSignal.timeout(35000)};
   if(req.method==='POST'){
    if(req.headers['content-type']!=='application/octet-stream'||!(Number(req.headers['content-length'])<=3145728))throw Error();
    headers['content-type']='application/octet-stream';
    headers['x-noel-owner']=token;
    init.body=await new Response(Readable.toWeb(req)).arrayBuffer()
   }
   const r=owner?await fetch(owner.api+u.search,init):await route(new Request(u,init));
   res.writeHead(r.status,{'content-type':r.headers.get('content-type')||'application/octet-stream','cache-control':'no-store'});res.end(new Uint8Array(await r.arrayBuffer()));return
  }
  const f=u.pathname==='/'?'index.html':u.pathname.slice(1);
  if(!/^(?:(?:hand-v1|type)\/)?[a-zA-Z0-9-]+\.(?:bin|woff2|html|webp|png|txt)$/.test(f))throw Error();
  const content=await readFile(new URL('./local-site/'+f,import.meta.url));
  const mime={bin:'application/octet-stream',woff2:'font/woff2',webp:'image/webp',html:'text/html;charset=utf-8',png:'image/png',txt:'text/plain;charset=utf-8'};
  res.writeHead(200,{'content-type':mime[f.split('.').pop()],'cache-control':'no-store','x-frame-options':'DENY'});res.end(content)
 }catch(e){console.error(e.cause?.code||e.code||'Request failed');res.writeHead(req.url.startsWith('/api/')?503:404);res.end()}
}).listen(49011,'127.0.0.1',()=>{const url=origin+'/make.html?new=1';console.log((owner?'Owner ':'Demo ')+url);if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[url],{windowsHide:true})});
