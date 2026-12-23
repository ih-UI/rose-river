const fs=require('node:fs'),path=require('node:path'),c=require('node:crypto')
const f=path.resolve(process.env.NOEL_CONFIG||process.env.LOCALAPPDATA+'/RoseRiver01/owner.json'),dir=path.dirname(f)+path.sep
if(dir.startsWith(__dirname+path.sep))throw Error('Keep configuration outside the repository')
const config=JSON.parse(fs.readFileSync(f,'utf8'))
if(!/^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/river-gifts$/.test(config.api)||!/^https:\/\/[a-z0-9.-]+\/[a-zA-Z0-9_/-]*$/.test(config.viewer)||!config.viewer.endsWith('/')||!/^[a-f0-9]{64}$/.test(config.token))throw Error('Invalid configuration')
if(!fs.existsSync(dir+'mobile.key'))fs.writeFileSync(dir+'mobile.key',c.randomBytes(24).toString('base64url'),{flag:'wx',mode:0o600})
const secret=fs.readFileSync(dir+'mobile.key','utf8')
if(!/^[\w-]{32}$/.test(secret))throw Error('Invalid mobile key')
Object.assign(process.env,{NOEL_API:config.api,NOEL_VIEWER:config.viewer,NOEL_LOCAL:'yes'})
require('./build.cjs')
const hash=s=>c.createHash('sha256').update(s).digest(),token=hash('upload:'+secret).toString('hex')
const key=hash(secret),iv=c.randomBytes(12),cipher=c.createCipheriv('aes-256-gcm',key,iv)
let html=fs.readFileSync('local-site/make.html','utf8').replace('/api/gifts',config.api).replace('"X-Delete": code','"X-Delete": code,"X-Noel-Owner":"'+token+'"').replace('new URL(location.href).searchParams.has("new")','true')
if(!html.includes(token)||!html.includes(config.api))throw Error()
const data=Buffer.concat([iv,cipher.update(html),cipher.final(),cipher.getAuthTag()]).toString('base64')
const page=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex"><title>玫瑰星河 · 私人制作室</title><body style="background:#210e21;color:#ffd1df;text-align:center;padding:30vh 5vw"><p id="msg">正在打开制作室…</p><script>(async()=>{try{
const s=location.hash.slice(1);if(s.length!==32)throw Error()
const a=crypto.subtle,k=await a.importKey('raw',await a.digest('SHA-256',new TextEncoder().encode(s)),'AES-GCM',false,['decrypt'])
const b=Uint8Array.from(atob('${data}'),x=>x.charCodeAt(0)),h=await a.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))
document.open();document.write(new TextDecoder().decode(h));document.close()
}catch{document.getElementById('msg').textContent='请使用完整的私人制作链接打开，或重新扫码。'}})()</script></body></html>`
fs.mkdirSync('viewer',{recursive:true})
fs.writeFileSync('viewer/studio.html',page)
const url=config.viewer+'studio.html#'+secret,QR=require('./v8/vendor/qr'),qr=new QR(-1,0);qr.addData(url);qr.make()
const n=qr.getModuleCount(),size=n+8
let pixels=''
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))pixels+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
const write=(name,data)=>fs.writeFileSync(dir+name,data,{mode:0o600})
write('mobile.svg','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+pixels+'"/></svg>')
write('mobile.txt',url)
write('digests.txt',[config.token,token].map(t=>hash(t).toString('hex')).join(','))
