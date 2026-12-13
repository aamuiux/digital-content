const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+process.cwd()+'/host_ol.html');await p.waitForTimeout(500);
const J=[['meghlaPhone',{k:0,talk:'meghla',blink:false}],['babaPhone',{k:0,talk:'baba',blink:false}],['meghlaNight',{k:0,talk:null,blink:false}]];
for(const [sh,st] of J)for(const ol of [0,2,3.5]){
 await p.evaluate(({sh,st,ol})=>{window.OL=ol;document.getElementById('w').innerHTML=page(sh,st,false)},{sh,st,ol});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(80);
 await p.screenshot({path:`olp_${sh}_${ol}.png`});}
await b.close();console.log('ok')})()
