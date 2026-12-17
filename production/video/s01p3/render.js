const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const jobs=JSON.parse(fs.readFileSync(process.argv[2]));const scale=parseFloat(process.argv[3]||'1.2');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:scale});
await p.goto('file://'+process.cwd()+'/host.html');await p.waitForTimeout(500);
p.on('pageerror',e=>console.log('ERR',e.message));
for(const j of jobs){
  const err=await p.evaluate(({shot,st,flash})=>{try{window.HEADCLIP=st.hc;document.getElementById('w').innerHTML=page(shot,st,flash);return null}catch(e){return e.message}},j);
  if(err){console.log('FAIL',j.file,err);continue}
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(60);
  await p.screenshot({path:j.file,omitBackground:true,clip:{x:0,y:0,width:1080,height:1920}});
}
await b.close();console.log('rendered',jobs.length)})()
