const fs=require('node:fs');
fs.mkdirSync("public/assets",{recursive:true});
for(const f of ['index.html','app.js','scene.js','ocean.js','style.css','manifest.webmanifest','sw.js','icon.svg','192.png','512.png','assets/three.js','assets/THREE-LICENSE.txt','assets/earth.jpg','assets/mask.jpg','assets/cloud.png'])
 fs.copyFileSync(f,'public/'+f);
