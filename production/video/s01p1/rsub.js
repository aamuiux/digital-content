const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const S=JSON.parse(fs.readFileSync('subs.json'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:400},deviceScaleFactor:1});
await p.goto('file://'+process.cwd()+'/sub.html');await p.waitForTimeout(400);
for(const s of S){await p.evaluate(t=>{document.getElementById('b').textContent=t},s.text);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(30);
 const e=await p.$('#b');await e.screenshot({path:s.file,omitBackground:true})}
await b.close();console.log('subs',S.length)})()
