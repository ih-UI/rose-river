import {handler} from './storage.mjs';
const origin='__ORIGIN__';
const api=Deno.env.get('SUPABASE_URL')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const enc=new TextEncoder();
const signing=crypto.subtle.importKey('raw',enc.encode(service),{name:'HMAC',hash:'SHA-256'},false,['sign']);
async function rpc(name:string,body:object){
 const r=await fetch(api+'/rest/v1/rpc/noel_'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:service,authorization:'Bearer '+service},body:JSON.stringify(body)});
 if(!r.ok)throw Error('Storage temporarily unavailable');
 return await r.json()
}
function base64(bytes:Uint8Array){
 let s='';for(let p=0;p<bytes.length;p+=24576)s+=btoa(String.fromCharCode(...bytes.subarray(p,p+24576)));
 return s
}
Deno.serve(handler({
 async insert(i:string,b:Uint8Array,d:string,_expires:number,req:Request){
  const source=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown';
  const grp=base64(new Uint8Array(await crypto.subtle.sign('HMAC',await signing,enc.encode(Math.floor(Date.now()/3600000)+'/'+source))));
  return rpc('add',{i,blob64:base64(b),d,grp})
 },
 async get(i:string){
  const row=await rpc('read',{i});if(!row)return null;
  return {expires:row.expires,bytes:Uint8Array.from(atob(row.data),s=>s.charCodeAt(0))}
 },
 remove:(i:string,d:string)=>rpc('remove',{i,d})
},origin,'__OWNER_DIGEST__'));
