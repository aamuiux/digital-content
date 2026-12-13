const {chromium}=require('playwright');const fs=require('fs');
const items=JSON.parse(fs.readFileSync('demo/items.json'));
const INK='#1f1713';
const css=`@font-face{font-family:HS;font-weight:700;src:url(hind-siliguri-bengali-700-normal.woff2)}
body{margin:0;width:1080px;height:1920px;background:transparent;font-family:HS,sans-serif;font-weight:700;position:relative;color:${INK}}
.n{position:absolute;left:50%;transform:translateX(-50%);top:285px;max-width:960px;box-sizing:border-box;text-align:center;font-size:50px;line-height:1.3;background:#ecc9d2;border:5px solid ${INK};border-radius:46px;padding:12px 44px 18px;box-shadow:0 6px 0 rgba(31,23,19,.18)}
.n em,.b em{font-style:normal;color:#8a1c3b}
.w{visibility:hidden}.w.v{visibility:visible}
.b{position:absolute;max-width:860px;box-sizing:border-box;padding:22px 40px 28px;border-radius:44px;font-size:56px;line-height:1.4;text-align:center;border:6px solid ${INK};background:#fbf8ee;box-shadow:0 8px 0 rgba(31,23,19,.18)}
.b::before{content:"";position:absolute;bottom:-44px;left:var(--tx);width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:44px solid ${INK};transform:translateX(-50%)}
.b::after{content:"";position:absolute;bottom:-31px;left:var(--tx);width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-top:36px solid #fbf8ee;transform:translateX(-50%)}
.chip{position:absolute;border:5px solid ${INK};border-radius:40px;padding:6px 32px 12px;font-size:44px;background:#a9c8be;box-shadow:0 5px 0 rgba(31,23,19,.18)}
`;
// speaker: bubble bottom edge (px from top) and face-centre x of speaker; bubble centred on face but clamped to screen
const WHO={MEGHLA:{fx:545,bot:470},BABA:{fx:540,bot:470}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.setContent('<style>'+css+'</style><body></body>');await p.evaluate(()=>document.fonts.ready);
const out={};
for(const it of items){out[it.id]=[];
 for(let k=0;k<=it.words.length;k++){
  const ws=it.words.map((w,i)=>`<span class="w ${i<k?'v':''}">${it.hl[i]?`<em>${w}</em>`:w}</span>`).join(' ');
  let html;
  if(it.kind==='narr') html=`<div class="n">${ws}</div>`;
  else {const c=WHO[it.who];html=`<div class="b" id="bb" style="bottom:${1920-c.bot}px;left:${c.fx}px;transform:translateX(-50%);--tx:50%">${ws}</div>`}
  await p.evaluate(h=>{document.body.innerHTML=h},html);
  if(it.kind==='bub'){ // clamp inside screen, keep tail on face
    await p.evaluate(fx=>{const e=document.getElementById('bb');const r=e.getBoundingClientRect();let sh=0;if(r.left<40)sh=40-r.left;if(r.right>1040)sh=1040-r.right;e.style.left=(fx+sh)+'px';e.style.setProperty('--tx',(r.width/2-sh)+'px')},WHO[it.who].fx)}
  await p.evaluate(()=>document.fonts.ready);
  const f=`demo/${it.id}_${k}.png`;await p.screenshot({path:f,omitBackground:true});out[it.id].push(f)}
}
const chips={tag:'<div class="chip" style="right:60px;top:200px">ফোনে</div>',m:'<div class="chip" style="left:60px;top:1440px;background:#e7c7a6">মেঘলা</div>',bb:'<div class="chip" style="left:60px;top:1440px;background:#a9b9d6">বাবা</div>'};
for(const k in chips){await p.evaluate(h=>{document.body.innerHTML=h},chips[k]);await p.screenshot({path:`demo/chip_${k}.png`,omitBackground:true})}
fs.writeFileSync('demo/ovmap.json',JSON.stringify(out));await b.close();console.log('ok')})()
