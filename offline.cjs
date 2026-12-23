const fs=require('fs'),root='local-site/',read=p=>fs.readFileSync(root+p),out=process.argv[2]||'river.html'
let html=read('tree.html').toString().replace(/<meta property="og:image"[^>]*>/,'')
for(const name of ['sky.webp',...fs.readdirSync(root+'type').map(n=>'type/'+n)]){
 const mime=name.endsWith('webp')?'image/webp':'font/woff2'
 html=html.split(name).join('data:'+mime+';base64,'+read(name).toString('base64'))
}
for(const name of fs.readdirSync(root+'hand-v1')){
 const id=name.split('.')[0]
 html=html.replace('</body>','<script type="application/octet-stream" id="'+id+'">'+read('hand-v1/'+name).toString('base64')+'</script></body>')
}
fs.writeFileSync(out,html)