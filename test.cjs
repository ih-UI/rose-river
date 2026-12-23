// Run from the project root. Uses public winter art as test images, never a user's photos.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const base=process.env.NOEL_SITE||'http://127.0.0.1:49011/',live=process.argv.includes('--live');
const ua='Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.86 Mobile Safari/537.36 MicroMessenger/8.0.54.2740 Weixin NetType/5G Language/zh_CN';
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 let errors=0,posts=0,remove=0;
 try{
 async function client(width){
  const p=await b.newPage({isMobile:true,hasTouch:true,userAgent:ua,viewport:{width,height:810}});
  p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>{console.log('error',e.name,e.message.slice(0,65));errors++});
  p.on('response',r=>{if((r.url().includes('/functions/')||r.url().includes('/api/gifts'))){console.log(r.request().method(),r.status());if(r.request().method()==='POST')posts++;if(r.request().method()==='DELETE')remove++}});
  p.on('requestfailed',r=>console.log('network',r.resourceType(),r.failure()?.errorText));
  if(!live)await p.route(base+'**',r=>{
   const f=new URL(r.request().url()).pathname.slice(new URL(base).pathname.length)||'index.html';
   if(!/^(?:type\/)?[a-zA-Z0-9.-]+$/.test(f)||f.includes('..'))return r.abort();
   return r.fulfill({path:path.resolve('local-site',f)})
  });
  return p
 }
 const a=await client(390),v=await client(360);
 const skip=async p=>{if(await p.isVisible('#skip'))await p.tap('#skip');await p.waitForSelector('#surprise')};
 await a.goto(base);await skip(a);assert.equal(await a.locator('#settings,#startCard,#prefs').count(),0);await a.goto((process.env.NOEL_MAKER||base)+'make.html?new=1');
 await a.fill('#nickname','冬雪');await a.tap('[data-tab=letterTab]');await a.fill('#message','两个人的测试来信');
 await a.tap('[data-tab=prizeTab]');await a.fill('#drawRange','1');await a.fill('#prizeName','一个拥抱');
 await a.tap('#save');await a.waitForSelector('#result');const inline=await a.inputValue('#shareurl');assert(inline.startsWith(base+'tree.html?gift='));
 await v.goto(inline);await skip(v);assert((await v.title()).includes('冬雪'));assert.equal(posts,0);
 await a.tap('[data-tab=photoTab]');await a.setInputFiles('#files',['v8/assets/sky.webp','cover.png']);await a.waitForFunction(()=>document.querySelector('#desc').textContent.includes('已放入'));
 await a.locator('#captions input').first().fill('冬天的星空');await a.tap('#save');
 try{await a.waitForSelector('#result',{timeout:60000})}catch{console.log('publish',await a.textContent('#msg'));throw Error('publish failed')}
 const gift=await a.inputValue('#shareurl');assert(gift.startsWith(base+'g.html?g=')&&gift.includes('#'));console.log('link length',gift.length);
 
 await a.tap('#makeCard');await a.waitForFunction(()=>document.querySelector('#artPreview').naturalWidth===1200);await a.tap('[data-format=card]');await a.waitForFunction(()=>document.querySelector('#artPreview').naturalWidth===1080);
 await a.tap('#post .close');assert.equal(posts,1);
 await v.addInitScript(()=>{window._n=0;const f=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=async function(){await f.call(this);if(this.src.startsWith('data:image/jpeg'))window._n++}});
 await v.goto(gift);await v.waitForSelector('#loader',{state:'detached'});await skip(v);await v.waitForFunction(()=>window._n===2);
 assert.equal(await v.locator('#settings,#startCard,#prefs').count(),0);assert.equal(await v.evaluate(()=>localStorage.getItem('river-created-01')),null);
 await v.tap('[data-mode=heart]');await v.waitForSelector('#surprise[aria-label="拆开情书"]');await v.tap('#surprise');assert.equal(await v.textContent('#bodyText'),'两个人的测试来信');await v.tap('#fold');
 await v.tap('[data-mode=tree]');await v.waitForTimeout(1600);await v.tap('#surprise');await v.waitForSelector('#present.winner');assert((await v.textContent('#cheer')).includes('一个拥抱'));
 await v.tap('#another');await v.waitForSelector('#coupon');
 console.log('separate reader, two photos, letter and voucher PASS');
 await v.goto(gift.split('#')[0]);await v.waitForSelector('#retry');assert((await v.textContent('#status')).includes('不完整'));
 await a.reload();await a.tap('#sent summary');
 a.once('dialog',d=>d.accept());await a.getByText('撤回',{exact:true}).click();await a.waitForFunction(()=>document.querySelector('#msg').textContent==='已撤回。');
 await v.goto(gift);await v.waitForSelector('#retry');assert((await v.textContent('#status')).includes('已撤回'));
 console.log('withdrawal and missing fragment PASS');assert.equal(errors,0);assert.equal(posts,1);assert.equal(remove,1)
 }finally{await b.close()}
})().catch(e=>{console.log(e.name,e.message.split('\n')[0].replace(/https:\S+/g,'URL').slice(0,150),e.stack.split('\n').filter(l=>l.includes('test.cjs')).slice(-2));process.exitCode=1})
