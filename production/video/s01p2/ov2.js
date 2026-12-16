const {chromium}=require('playwright');const fs=require('fs');
const spec=JSON.parse(fs.readFileSync('ov/spec.json'));
const INK='#1f1713',FONT='../fonts/baloo-da-2-bengali-600-normal.woff2';
const css=`@font-face{font-family:BD;font-weight:600;src:url(${FONT})}
body{margin:0;width:1080px;height:1920px;background:transparent;font-family:BD,sans-serif;font-weight:600;position:relative;color:${INK}}
.n{position:absolute;left:50%;transform:translateX(-50%);top:285px;max-width:960px;box-sizing:border-box;text-align:center;font-size:50px;line-height:1.25;background:#ecc9d2;border:5px solid ${INK};border-radius:46px;padding:10px 44px 16px;box-shadow:0 6px 0 rgba(31,23,19,.18)}
.n em,.b em{font-style:normal;color:#8a1c3b}
.w{visibility:hidden;white-space:nowrap}.w.v{visibility:visible}
.b{position:absolute;width:max-content;max-width:860px;box-sizing:border-box;padding:18px 40px 24px;border-radius:44px;font-size:54px;line-height:1.25;text-align:center;border:6px solid ${INK};box-shadow:0 8px 0 rgba(31,23,19,.18)}
.b::before{content:"";position:absolute;bottom:-44px;left:var(--tx);width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:44px solid ${INK};transform:translateX(-50%)}
.b::after{content:"";position:absolute;bottom:-31px;left:var(--tx);width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-top:36px solid var(--bg);transform:translateX(-50%)}
.chip{position:absolute;border:5px solid ${INK};border-radius:40px;padding:2px 30px 8px;font-size:42px;box-shadow:0 5px 0 rgba(31,23,19,.18)}
`;
const BG={MEGHLA:'#fbe3d6',SHUVO:'#e1ebd0',BABA:'#dbe6f0',MA:'#ece0f0',RASHED:'#dde6ea',AUNTY:'#bfe6dc'};
const CHIPBG={place:'#a9c8be','name:grey':'#d9d4c8','name:peach':'#f3cfb6','name:blue':'#b9cde0','name:olive':'#c9d8a8','name:lav':'#d9c6e6','name:aunty':'#1f7a6c'};
fs.writeFileSync('ov/page.html',`<meta charset="utf-8"><style>${css}</style><body></body>`);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/ov/page.html');await p.evaluate(()=>document.fonts.ready);
const map={};
for(const it of spec.items){map[it.id]=[];
 for(let k=0;k<=it.words.length;k++){
  const ws=it.words.map((w,i)=>`<span class="w ${i<k?'v':''}">${it.hl[i]?`<em>${w}</em>`:w}</span>`).join(' ');
  const html=it.kind==='narr'?`<div class="n" style="font-size:${it.fs||50}px${it.fs?';width:max-content':''}">${ws}</div>`:`<div class="b" id="bb" style="background:${BG[it.who]};--bg:${BG[it.who]};bottom:${1920-it.bot}px;left:${it.fx}px;transform:translateX(-50%);--tx:50%">${ws}</div>`;
  await p.evaluate(h=>{document.body.innerHTML=h},html);
  if(it.kind==='bub') await p.evaluate(fx=>{const e=document.getElementById('bb');const r=e.getBoundingClientRect();let sh=0;if(r.left<40)sh=40-r.left;if(r.right>1040)sh=1040-r.right;e.style.left=(fx+sh)+'px';e.style.setProperty('--tx',(r.width/2-sh)+'px')},it.fx);
  await p.evaluate(()=>document.fonts.ready);
  const f=`ov/${it.id}_${k}.png`;await p.screenshot({path:f,omitBackground:true});map[it.id].push(f)}
}
spec.chips.forEach((c,i)=>{c.file=`ov/chip_${i}.png`});
for(const c of spec.chips){const pos=c.kind==='place'?'right:60px;top:200px':c.kind==='name:aunty'?'right:40px;top:560px':'left:60px;top:1440px';
 await p.evaluate(h=>{document.body.innerHTML=h},`<div class="chip" style="${pos};background:${CHIPBG[c.kind]}${c.kind==='name:aunty'?';color:#ffffff':''}">${c.text}</div>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:c.file,omitBackground:true})}
fs.writeFileSync('ov/map.json',JSON.stringify({map,chips:spec.chips}));await b.close();console.log('ok')})()
