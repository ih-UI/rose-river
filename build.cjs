const fs=require('node:fs'),esbuild=require('esbuild');
process.chdir(__dirname);
const read=name=>fs.readFileSync(name,'utf8').replace(/\r\n/g,'\n');
const source=name=>read('v8/'+name),src=name=>source('src/'+name);
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
const def=JSON.parse(src('defaults.json'));
const license=source('assets/licenses.txt')+'\n\nfflate\n'+read('node_modules/fflate/LICENSE');
const fflate=safe(read('node_modules/fflate/umd/index.js'));
const files=['sky.webp',...fs.readdirSync('v8/assets/type').map(f=>'type/'+f),...fs.readdirSync('v8/client/hand-v1').map(f=>'hand-v1/'+f)];
const qr=fs.readdirSync('v8/vendor/qr').filter(n=>n.endsWith('.js')).map(n=>JSON.stringify('./'+n.slice(0,-3))+':function(module,require){\n'+source('vendor/qr/'+n)+'\n}');
const library='const QR=(()=>{const lib={'+qr.join(',\n')+'},cache={};function get(key){if(!cache[key]){const item={};lib[key](item,get);cache[key]=item.exports}return cache[key]}return get("./index")})();';
const meta='<title>玫瑰星河 v0.1 · Merry Christmas</title><meta name="referrer" content="no-referrer"><meta name="description" content="点亮圣诞树，拆开你的冬日礼物。"><meta property="og:title" content="玫瑰星河 · Merry Christmas"><meta property="og:type" content="website"><meta property="og:description" content="点亮圣诞树，拆开你的冬日礼物。"><meta property="og:image" content="cover.png"><link rel="icon" href="data:,">';
const css=src('style.css')+src('v8.css')+read('phone.css')+read('shared/skin.css')+src('river.css');
const styles=css.replaceAll('url(/type/','url(type/').replace(/([a-z-]+:[^;{}]*\d+dvh[^;{}]*)(?=[;}])/g,(v)=>v.replaceAll('dvh','vh')+';'+v);
const endpoint=process.env.NOEL_API||'/api/gifts';
if(!/^https:\/\/[a-z0-9.-]+\/functions\/v1\/river-gifts$/.test(endpoint)&&endpoint!=='/api/gifts')throw Error('Invalid endpoint');
const client=read('shared/client.js').replace('__NOEL_STORAGE__',endpoint);
const editor=src('editor.js').replace('/*VIEWER*/null',JSON.stringify(process.env.NOEL_VIEWER||null)).replace('/*ASSET_LIST*/[]',JSON.stringify(files));
const prefs=src('editor.html');
function render(edit,cloud=false){
 let app=['engine','tools','globes','letter','tree','layout','snow','photos','river','scene','controls','music','gesture','share']
  .map(n=>src(n+'.js').replace('/*REWARDS*/',()=>src('rewards.js')).replace('/*VILLAGES*/',()=>src('villages.js'))).join('\n');
 app=app.replace("JSON.parse($('data').textContent)",'initialGift')
  .replace("'/sky.webp'","'sky.webp'").replace("'/hand-v1/'","'hand-v1/'")
  .replace("linkID=hashKey(location.pathname)","linkID=hashKey(cfg.bound?location.pathname+JSON.stringify([cfg.title,cfg.recipient,cfg.letter,cfg.reward]):(new URL(location.href).searchParams.get('gift')||'tree.html'))")
  .replace("return new Response(compressed.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()",
    "if(typeof DecompressionStream!=='function')return fflate.gunzipSync(new Uint8Array(await new Response(compressed).arrayBuffer())).buffer;\n return new Response(compressed.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()");
 
 if(cloud)app=app.replace('draw(clock);',"draw(clock);document.getElementById('loader')?.remove();");
 const raw="(async()=>{'use strict';\n"+read('phone.js')+'\n'+(cloud||edit?client:'')+'\n'+(cloud?read('shared/loader.js'):read('normal.js'))+'\n'+library+'\n'+app+'\n'+(edit?editor:'')+'\n})();';
 const js=esbuild.transformSync(raw,{target:['chrome80','safari13.1'],charset:'utf8',legalComments:'inline'}).code;
 const obj=edit?{...def,sampleBody:def.letter[1]}:def;
 const html=source('index.html').replace('<!--EDIT-->',()=>edit?src('edit-button.html'):'').replace('<!--PREFS-->',()=>edit?prefs:'')
  .replace('<!--META-->',()=>meta).replace('/*STYLE*/',()=>styles).replace('%%DATA%%',()=>JSON.stringify(cloud?{}:obj).replace(/</g,'\\u003c'))
  .replace('/*SCRIPT*/',()=>fflate+'\n'+safe(js));
 new Function(fflate+'\n'+safe(js));
 if(/chatgpt\.site|signin-with-chatgpt|%%DATA%%/.test(html))throw Error('residual route');
 return cloud?html.replace('<body class="opening">','<body class="opening"><section id="loader"><i>✧ ★ ✧</i><b>Merry Christmas</b><p id="status">正在打开你的冬日来信…</p><button id="retry" hidden>重新打开</button></section>'):html;
}
const root=process.env.NOEL_LOCAL==='yes'?'local-site/':'viewer/';fs.mkdirSync(root,{recursive:true});
for(const folder of ['v8/assets','v8/client'])fs.cpSync(folder,root,{recursive:true});
fs.writeFileSync(root+'licenses.txt',license);
fs.copyFileSync('cover.png',root+'cover.png');
const viewer=render(false);
fs.writeFileSync(root+'tree.html',viewer);

fs.writeFileSync(root+'index.html',viewer);
if(process.env.NOEL_LOCAL==='yes')fs.writeFileSync(root+'make.html',render(true));
fs.writeFileSync(root+'g.html',render(false,true));
