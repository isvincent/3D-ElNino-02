const fs=require('fs')
let embedded={}
for(let name of ['earth.jpg','mask.jpg','cloud.png'])embedded[name]='data:image/'+(name.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync('assets/'+name).toString('base64')
require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,outfile:'standalone.js',banner:{js:'window.embedded='+JSON.stringify(embedded)+';'}})
