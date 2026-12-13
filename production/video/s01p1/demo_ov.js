const {chromium}=require('playwright');const fs=require('fs');
const items=JSON.parse(fs.readFileSync('demo/items.json'));
const css=`@font-face{font-family:HS;font-weight:700;src:url(hind-siliguri-bengali-700-normal.woff2)}
body{margin:0;width:1080px;height:1920px;background:transparent;font-family:HS,sans-serif;font-weight:700;position:relative}
.n{position:absolute;left:80px;width:920px;top:330px;text-align:center;font-size:70px;line-height:1.45;color:#3b2417;text-shadow:0 0 12px #fff4de,0 0 12px #fff4de,0 0 6px #fff4de,0 0 3px #fff4de}
.n em{font-style:normal;color:#c8431a}
.w{visibility:hidden}.w.v{visibility:visible}
.b{position:absolute;width:800px;padding:24px 36px 30px;border-radius:46px;font-size:56px;line-height:1.4;text-align:center;border:7px solid;box-shadow:0 10px 24px rgba(40,20,10,.25)}
.b .tail{position:absolute;bottom:-34px;width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:36px solid}
.b em{font-style:normal}
.pill{position:absolute;top:250px;left:50%;transform:translateX(-50%);background:#4f7f4a;color:#fff;border-radius:40px;padding:8px 34px 12px;font-size:40px;box-shadow:0 4px 10px rgba(0,0,0,.2)}
`;
const WHO={MEGHLA:{bg:'#fde3d0',bd:'#d9895c',fg:'#4a2a1c',hl:'#c8431a',x:140,y:300,tail:390},BABA:{bg:'#dfeaf2',bd:'#7aa0bb',fg:'#23364a',hl:'#b3361c',x:140,y:300,tail:390}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.setContent('<style>'+css+'</style><body></body>');await p.evaluate(()=>document.fonts.ready);
const out={};
for(const it of items){out[it.id]=[];
 for(let k=0;k<=it.words.length;k++){
  const ws=it.words.map((w,i)=>`<span class="w ${i<k?'v':''}">${it.hl[i]?`<em style="color:${it.kind==='bub'?WHO[it.who].hl:'#c8431a'}">${w}</em>`:w}</span>`).join(' ');
  let html;
  if(it.kind==='narr') html=`<div class="n">${ws}</div>`;
  else {const c=WHO[it.who];html=`<div class="b" style="left:${c.x}px;top:${c.y}px;background:${c.bg};border-color:${c.bd};color:${c.fg}">${ws}<div class="tail" style="left:${c.tail}px;border-top-color:${c.bd}"></div></div>`}
  await p.evaluate(h=>{document.body.innerHTML=h},html);await p.evaluate(()=>document.fonts.ready);
  const f=`demo/${it.id}_${k}.png`;await p.screenshot({path:f,omitBackground:true});out[it.id].push(f)}
}
await p.evaluate(()=>{document.body.innerHTML='<div class="pill">ফোনে</div>'});await p.screenshot({path:'demo/pill.png',omitBackground:true});
fs.writeFileSync('demo/ovmap.json',JSON.stringify(out));await b.close();console.log('ok')})()
