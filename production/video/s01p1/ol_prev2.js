const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+process.cwd()+'/host_ol.html');await p.waitForTimeout(500);
const J=[['babaPhone',{k:0,talk:'baba',blink:false}],['meghlaPhone',{k:0,talk:'meghla',blink:false}]];
for(const [sh,st] of J)for(const m of ['soft','hard','tone']){
 await p.evaluate(({sh,st,m})=>{window.OL=0;window.OLMODE=m;document.getElementById('w').innerHTML=page(sh,st,false)},{sh,st,m});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(80);
 await p.screenshot({path:`olq_${sh}_${m}.png`});}
await b.close();console.log('ok')})()
