// ============================================================
// research/elements.js — সব ভিডিওর জিনিসপত্রের (প্রপস) একমাত্র সোর্স
// ক্যারেক্টারের জন্য যেমন chars.js, জিনিসের জন্য এই ফাইল।
// প্রতিটা ফাংশন SVG স্ট্রিং ফেরত দেয় (১০৮০×১৯২০ দৃশ্যের মাপে)।
// নিয়ম: নতুন দৃশ্যে জিনিস লাগলে আগে এখান থেকে নাও; নতুন জিনিস হলে
// এখানে যোগ করো আর research/elements-sheet.html-এ দেখাও।
// লাগে: chars.js আগে লোড (weddingPhoto-তে meghla/shuvo)।
// ============================================================

// ---------- সাধারণ সহায়ক ----------
const phone=(x,y,rot,glow='#bfe3ff')=>`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-13" y="-25" width="26" height="50" rx="6" fill="#1c1c22"/><rect x="-10" y="-21" width="20" height="40" rx="3" fill="${glow}" opacity=".9"/></g>`;
const rect=(x,y,w,h,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const shadow=(cx,cy,rx)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx*.1}" fill="#000" opacity=".2"/>`;
const jarShelf=(x,y)=>`<g transform="translate(${x} ${y})">${[['#c9962e',0],['#8a2a3a',46],['#e8dcb8',92],['#cfc6ac',138]].map(([c,o])=>`<rect x="${o}" y="-96" width="40" height="96" fill="${c}" stroke="#3a2e26" stroke-width="5"/>`).join('')}<rect x="-14" y="0" width="210" height="16" fill="#8a6a2a" stroke="#3a2e26" stroke-width="5"/></g>`;
const flowerVase=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-40 0 Q-52 -90 -22 -150 H22 Q52 -90 40 0Z" fill="#2f7f86" stroke="#3a2e26" stroke-width="6"/><path d="M-30 -60 H30" stroke="#d9efe9" stroke-width="5" opacity=".6"/><path d="M0 -150 L-60 -260 M0 -150 L10 -300 M0 -150 L70 -250" stroke="#4a7a3a" stroke-width="7" fill="none"/>${[[-60,-270,'#d6336c'],[10,-312,'#f08c00'],[70,-260,'#d6336c'],[-20,-230,'#f08c00'],[40,-215,'#e8590c']].map(([a,b,c])=>`<circle cx="${a}" cy="${b}" r="30" fill="${c}" stroke="#3a2e26" stroke-width="5"/><circle cx="${a}" cy="${b}" r="10" fill="#ffe08a"/>`).join('')}<path d="M-30 -190 q-30 -20 -50 10 q30 20 50 -10Z M30 -180 q30 -20 50 10 q-30 20 -50 -10Z" fill="#5d9a49" stroke="#3a2e26" stroke-width="4"/></g>`;
const wallPlate=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#d9692a" stroke="#3a2e26" stroke-width="7"/><circle r="${r*.78}" fill="#f2c14e" stroke="#3a2e26" stroke-width="4"/><circle r="${r*.5}" fill="#2f7f86" stroke="#3a2e26" stroke-width="4"/><circle r="${r*.2}" fill="#fbe9c6"/>${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${Math.cos(i*Math.PI/4)*r*.64}" cy="${Math.sin(i*Math.PI/4)*r*.64}" r="${r*.07}" fill="#8a2a3a"/>`).join('')}</g>`;
const grandClock=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-10" y="40" width="160" height="600" fill="#8a5a3c" stroke="#3a2e26" stroke-width="7"/><path d="M-20 40 Q70 -30 160 40Z" fill="#6e4528" stroke="#3a2e26" stroke-width="7"/><circle cx="70" cy="130" r="56" fill="#f4efe4" stroke="#3a2e26" stroke-width="7"/><path d="M70 130 V92 M70 130 L98 144" stroke="#2a1d18" stroke-width="6" stroke-linecap="round"/><rect x="20" y="230" width="100" height="300" fill="#c9b88a" stroke="#3a2e26" stroke-width="6"/><path d="M70 230 V470" stroke="#8a6a2a" stroke-width="5"/><circle cx="70" cy="470" r="30" fill="#d9b25a" stroke="#3a2e26" stroke-width="5"/></g>`;
const steam=(x,y,n=3)=>[...Array(n)].map((_,i)=>`<path d="M${x+i*34} ${y} q-14 -28 0 -52 q14 -26 0 -52" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".6"/>`).join('');
const chessBoard=(x,y,w,h)=>{const c=w/8,r=h/8;let s='';for(let i=0;i<8;i++)for(let j=0;j<8;j++)s+=`<rect x="${x+j*c}" y="${y+i*r}" width="${c}" height="${r}" fill="${(i+j)%2?'#3a2a22':'#e9dcc0'}"/>`;return s+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#5a3a28" stroke-width="8"/>`;};
// framed wedding photo (Meghla bridal + Shuvo wedding) — prominent colour on an otherwise empty wall
const weddingPhoto=(cx,cy,sc=1)=>`<g transform="translate(${cx-95*sc} ${cy-120*sc}) scale(${sc})"><rect x="-6" y="-6" width="202" height="252" rx="6" fill="#8a5a3c" stroke="#3a2e26" stroke-width="6"/><rect x="10" y="10" width="170" height="220" fill="#f0c890"/><clipPath id="wph"><rect x="10" y="10" width="170" height="220"/></clipPath><g clip-path="url(#wph)"><rect x="10" y="150" width="170" height="80" fill="#c2412f"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${22+i*30}" cy="22" r="9" fill="${i%2?'#f0a020':'#e8741c'}"/>`).join('')}<!--CH--><g transform="translate(-28 34) scale(.6)">${meghla('smile','bridal')}</g><g transform="translate(66 30) scale(.6)">${shuvo('smile','wedding')}</g><!--/CH--></g><path d="M95 -6 L95 -40 M60 -6 L95 -40 L130 -6" stroke="#3a2e26" stroke-width="4" fill="none"/><circle cx="95" cy="-42" r="6" fill="#3a2e26"/></g>`;
// woven floor mat (red / mustard / teal stripes)
const rug=(cx,cy)=>`<g transform="translate(${cx} ${cy})"><rect x="-300" y="-52" width="600" height="104" rx="10" fill="#b8362b" stroke="#3a2e26" stroke-width="6"/>${[-34,-12,10,32].map((y,i)=>`<rect x="-292" y="${y-5}" width="584" height="10" fill="${['#f0c23b','#2f7f86','#f0c23b','#2f7f86'][i]}"/>`).join('')}${[-300,300].map(x=>[...Array(7)].map((_,j)=>`<path d="M${x} ${-42+j*14} h${x<0?-16:16}" stroke="#e9dcc0" stroke-width="3"/>`).join('')).join('')}</g>`;
// tall cobalt floor vase, 3 flowers (Meghla's room, right side)
const floorVase=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 -250 L-50 -380 M0 -250 L6 -430 M0 -250 L56 -370" stroke="#3f7a2e" stroke-width="7" fill="none"/><path d="M-6 -300 q-40 -10 -52 22 q36 8 52 -22Z M6 -320 q40 -14 54 18 q-38 10 -54 -18Z" fill="#4f9a3a" stroke="#3a2e26" stroke-width="4"/>${[[-50,-388,'#e8364f'],[6,-440,'#ffb000'],[56,-378,'#e8364f']].map(([a,b,c])=>`<g transform="translate(${a} ${b})">${[0,1,2,3,4,5].map(i=>`<ellipse cx="0" cy="-17" rx="11" ry="17" fill="${c}" stroke="#3a2e26" stroke-width="3.5" transform="rotate(${i*60})"/>`).join('')}<circle r="10" fill="#ffe08a" stroke="#3a2e26" stroke-width="3"/></g>`).join('')}<path d="M-44 0 Q-74 -120 -30 -200 Q-26 -230 -22 -252 H22 Q26 -230 30 -200 Q74 -120 44 0Z" fill="#1f5fbf" stroke="#3a2e26" stroke-width="6"/><path d="M-60 -110 Q0 -90 60 -110" stroke="#ffc93c" stroke-width="10" fill="none"/><path d="M-57 -80 Q0 -60 57 -80" stroke="#e8364f" stroke-width="6" fill="none"/>${[-36,-12,12,36].map(x=>`<circle cx="${x}" cy="-150" r="7" fill="#ffc93c" stroke="#3a2e26" stroke-width="2.5"/>`).join('')}<rect x="-26" y="-262" width="52" height="14" rx="5" fill="#1f5fbf" stroke="#3a2e26" stroke-width="5"/></g>`;
// round terracotta-red pot with 2 sunflowers (Baba's TV cabinet)
const tablePot=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 -120 L-34 -230 M0 -120 L30 -250" stroke="#3f7a2e" stroke-width="7" fill="none"/><path d="M-4 -170 q-40 -6 -48 24 q34 4 48 -24Z M4 -190 q38 -10 48 20 q-34 8 -48 -20Z" fill="#4f9a3a" stroke="#3a2e26" stroke-width="4"/>${[[-34,-240],[30,-262]].map(([a,b])=>`<g transform="translate(${a} ${b})">${[...Array(10)].map((_,i)=>`<ellipse cx="0" cy="-22" rx="9" ry="16" fill="#ffc21a" stroke="#3a2e26" stroke-width="3" transform="rotate(${i*36})"/>`).join('')}<circle r="15" fill="#7a3e1c" stroke="#3a2e26" stroke-width="3"/></g>`).join('')}<path d="M-30 -122 H30 Q74 -70 46 0 H-46 Q-74 -70 -30 -122Z" fill="#d8402c" stroke="#3a2e26" stroke-width="6"/><path d="M-62 -60 H62" stroke="#ffc93c" stroke-width="9"/>${[-40,-20,0,20,40].map(x=>`<path d="M${x-8} -36 l8 -12 l8 12Z" fill="#fff3c9" stroke="#3a2e26" stroke-width="2"/>`).join('')}<rect x="-36" y="-132" width="72" height="14" rx="5" fill="#b8301f" stroke="#3a2e26" stroke-width="5"/></g>`;

// ---------- দৃশ্য থেকে আলাদা করা জিনিস (২০২৬-১২-১৪) ----------
// কাঠের বইয়ের তাক + রঙিন বই + খাম (বাবার ঘর)
const bookshelf=()=>`<rect x="70" y="300" width="260" height="560" fill="#6e4528"/>${[0,1,2,3].map(i=>`<rect x="86" y="${320+i*135}" width="228" height="110" fill="#8a5a3c"/>`).join('')}${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${100+i*26}" y="${352}" width="18" height="76" fill="${['#7b1e3e','#3d5a80','#2f7f86','#c98d1c'][i%4]}"/>`).join('')}
<g transform="translate(110 622)"><rect width="180" height="100" fill="#f6efe1" stroke="#caa66a" stroke-width="4"/><path d="M0 0 L180 100 M180 0 L0 100" stroke="#e0d4b8" stroke-width="2"/></g>`;
// ফ্রেমে বাঁধানো ছবি (সূর্য + নীল চৌকো)
const artFrame=()=>`<rect x="740" y="330" width="200" height="260" fill="#f3e9d2" stroke="#8a5a3c" stroke-width="10"/><circle cx="840" cy="430" r="40" fill="#c98d1c"/><rect x="790" y="480" width="100" height="70" fill="#3d5a80"/>`;
// গোল দেয়ালঘড়ি: cx,cy কেন্দ্র, cr ব্যাসার্ধ
const wallClock=(cx,cy,cr=92)=>`<g transform="translate(${cx} ${cy}) scale(${cr/92})"><circle r="92" fill="#f4efe4" stroke="#3a2a22" stroke-width="10"/><path d="M0 0 L0 -60 M0 0 L52 22" stroke="#2a1d18" stroke-width="8" stroke-linecap="round"/>${[...Array(12)].map((_,i)=>`<line x1="0" y1="-78" x2="0" y2="-70" stroke="#2a1d18" stroke-width="4" transform="rotate(${i*30})"/>`).join('')}</g>`;
// পুরোনো টিভি, লেসের ঢাকনা সহ (বাবার ঘর)
const oldTV=()=>`<g transform="translate(300 760)"><rect x="0" y="0" width="480" height="380" rx="24" fill="#2a2a32"/><rect x="34" y="34" width="360" height="300" rx="14" fill="#14161c"/><path d="M60 60 L350 300" stroke="#fff" stroke-width="3" opacity=".08"/><circle cx="430" cy="90" r="16" fill="#4a4a56"/><circle cx="430" cy="150" r="16" fill="#4a4a56"/></g>
  <path d="M290 760 q120 140 240 0 q120 140 240 0" stroke="#e9e3d4" stroke-width="12" fill="#f4efe4" opacity=".9"/><path d="M300 770 q40 90 100 20" stroke="#d6cdb4" stroke-width="3" fill="none"/>`;
// ল্যাম্প-টেবিল (হলুদ শেড)
const lampTable=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="0" y="0" width="100" height="14" fill="#7a4a32"/><rect x="40" y="14" width="20" height="290" fill="#7a4a32"/><path d="M-10 -20 q60 -90 120 0Z" fill="#f6d26a"/></g>`;
// বেতের ঝুড়িতে পাতাবাহার গাছ (বারান্দা/বসার ঘরের জন্য; শোবার ঘরে নয়)।
// x,y = বাঁ-ওপর কোণ (ঝুড়ির মুখ y+20, তলা y+150)। ঝুড়ি ~২২০ চওড়া, গাছসহ ~৩৯০ উঁচু।
// মধুরঙা বেত, ইটের মতো বুনন + খাড়া কাঠি, মোটা গোল কিনারা; গাছে দুই রঙের সবুজ লম্বা পাতা, মাঝের শিরা, দুটো সাদা ফুল।
const PB_TONE={green:{d:'#3f7a2e',m:'#5c9a3f',l:'#7bbf5a',v:'#2f5a22',st:'#4a7a3a'},red:{d:'#9e2330',m:'#c23a3c',l:'#e0604c',v:'#5e1218',st:'#7a2a2a'}};
// tone: 'green' (ডিফল্ট) বা 'red' (লাল পাতার গাছ)
const plantBasket=(x,y,tone='green')=>{const T=PB_TONE[tone]||PB_TONE.green;const id='pb'+tone+Math.round(x)+'_'+Math.round(y);
 const lf=(ang,len,w,c)=>`<g transform="translate(110 22) rotate(${ang})"><path d="M0 0 Q${w} ${-len*.5} 0 ${-len} Q${-w} ${-len*.5} 0 0Z" fill="${c}" stroke="#3a2e26" stroke-width="4" stroke-linejoin="round"/><path d="M0 -6 Q${w*.15} ${-len*.5} 0 ${-len+12}" stroke="${T.v}" stroke-width="3" fill="none" opacity=".55"/></g>`;
 const fl=(ang,len)=>`<g transform="translate(110 22) rotate(${ang})"><path d="M0 0 V${-len}" stroke="${T.st}" stroke-width="4"/><path d="M0 ${-len+6} Q26 ${-len-26} 0 ${-len-66} Q-26 ${-len-26} 0 ${-len+6}Z" fill="#fbf8f1" stroke="#3a2e26" stroke-width="4"/><path d="M0 ${-len-4} V${-len-30}" stroke="#f0c23b" stroke-width="8" stroke-linecap="round"/></g>`;
 return `<g transform="translate(${x} ${y})"><ellipse cx="110" cy="152" rx="130" ry="12" fill="#000" opacity=".15"/>
${lf(-70,150,30,T.d)}${lf(70,150,30,T.d)}${lf(-46,200,34,T.m)}${lf(46,196,34,T.m)}${lf(-22,236,36,T.d)}${lf(22,228,36,T.l)}${lf(-4,256,34,T.m)}${lf(-88,110,26,T.l)}${lf(88,112,26,T.l)}${fl(-30,176)}${fl(14,206)}
<clipPath id="${id}"><path d="M6 22 H214 L192 150 H28Z"/></clipPath>
<path d="M6 22 H214 L192 150 H28Z" fill="#d9a55e"/>
<g clip-path="url(#${id})">${[0,1,2,3].map(r=>[...Array(7)].map((_,c)=>`<rect x="${c*36-(r%2)*18}" y="${36+r*28}" width="32" height="24" rx="10" fill="${(r+c)%2?'#b8782f':'#e8b265'}" stroke="#7a4e22" stroke-width="3"/>`).join('')).join('')}</g>
<path d="M6 22 H214 L192 150 H28Z" fill="none" stroke="#3a2e26" stroke-width="6" stroke-linejoin="round"/>
<rect x="-2" y="10" width="224" height="24" rx="12" fill="#b9813f" stroke="#3a2e26" stroke-width="6"/>${[...Array(10)].map((_,i)=>`<path d="M${10+i*21} 13 l12 18" stroke="#8a5a2a" stroke-width="3"/>`).join('')}
<rect x="40" y="146" width="140" height="10" rx="4" fill="#9a6a32" stroke="#3a2e26" stroke-width="4"/></g>`;};
// খাট (রেফারেন্সের ধাঁচ: লম্বা, নিচু, মেঝের রেখা বরাবর সোজা)। পাশ থেকে দেখা।
// x = মাথার দিকের বাঁ কিনারা, y = পায়ার নিচ (মেঝে), len = দৈর্ঘ্য (ডিফল্ট ৫৬০)।
// মোটা সাদা তোশক, সাদা বালিশ, সরু গাঢ় কাঠের ফ্রেম, মাথার দিক উঁচু; পায়ের দিকে ভাঁজ করা নকশিকাঁথা (রঙের ছোঁয়া)।
const bed=(x,y,len=560,sc=1)=>`<g transform="translate(${x} ${y}) scale(${sc})">
<rect x="0" y="-300" width="26" height="300" rx="5" fill="#5a3a28" stroke="#3a2e26" stroke-width="6"/><rect x="-6" y="-312" width="38" height="16" rx="5" fill="#5a3a28" stroke="#3a2e26" stroke-width="6"/>
<rect x="${len-24}" y="-170" width="24" height="170" rx="5" fill="#5a3a28" stroke="#3a2e26" stroke-width="6"/>
<rect x="26" y="-96" width="${len-50}" height="28" fill="#6e4a32" stroke="#3a2e26" stroke-width="6"/>
<rect x="26" y="-170" width="${len-50}" height="76" rx="12" fill="#f7f3ea" stroke="#3a2e26" stroke-width="6"/>
<path d="M40 -128 H${len-36}" stroke="#e6dccb" stroke-width="4"/>
<rect x="38" y="-212" width="130" height="50" rx="22" fill="#fbf8f1" stroke="#3a2e26" stroke-width="6"/><path d="M60 -190 q40 10 86 0" stroke="#e6dccb" stroke-width="4" fill="none"/>
<rect x="${len-170}" y="-182" width="136" height="44" rx="10" fill="#2f8a6a" stroke="#3a2e26" stroke-width="5"/><path d="M${len-170} -160 H${len-34}" stroke="#d8402c" stroke-width="7"/>${[0,1,2,3].map(i=>`<path d="M${len-150+i*32} -172 l8 -6 l8 6 l-8 6Z" fill="#ffc93c" stroke="#3a2e26" stroke-width="2"/>`).join('')}
<rect x="10" y="-68" width="18" height="68" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/><rect x="${len-42}" y="-68" width="18" height="68" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/>
</g>`;
// সামনাসামনি দেখা চওড়া খাট (রেফারেন্সের ধাঁচে, ২০২৬-১২-১৪): x = বাঁ কিনারা, y = পায়ার নিচ (মেঝে), w = চওড়া।
// গোল কোনার উঁচু বাদামি হেডবোর্ড (ভেতরে হালকা প্যানেল), মোটা সাদা তোশকে নীলচে ডোরা, দুটো লম্বা সাদা বালিশ, গাঢ় কাঠের বেস। উচ্চতা ~৪২০।
const bedFront=(x,y,w=760)=>{const pw=Math.round(w*0.34);return `<g transform="translate(${x} ${y})">
<path d="M0 -140 V-360 Q0 -420 60 -420 H${w-60} Q${w} -420 ${w} -360 V-140Z" fill="#8a5a3c" stroke="#3a2e26" stroke-width="7"/>
<rect x="34" y="-388" width="${w-68}" height="250" rx="24" fill="#c4926a" stroke="#6e4630" stroke-width="5"/>
${[1,2].map(i=>`<path d="M${Math.round(34+(w-68)*i/3)} -386 V-140" stroke="#a87652" stroke-width="5"/>`).join('')}
<rect x="-8" y="-150" width="${w+16}" height="86" rx="12" fill="#f7f3ea" stroke="#3a2e26" stroke-width="6"/>
${[-120,-104,-88].map(v=>`<path d="M4 ${v} H${w-4}" stroke="#a9c0d6" stroke-width="5"/>`).join('')}
<rect x="64" y="-212" width="${pw}" height="72" rx="36" fill="#fbf8f1" stroke="#3a2e26" stroke-width="6"/><path d="M${64+pw*.2} -176 H${64+pw*.8}" stroke="#e6dccb" stroke-width="4"/>
<rect x="${w-64-pw}" y="-212" width="${pw}" height="72" rx="36" fill="#fbf8f1" stroke="#3a2e26" stroke-width="6"/><path d="M${w-64-pw*.8} -176 H${w-64-pw*.2}" stroke="#e6dccb" stroke-width="4"/>
<rect x="-4" y="-66" width="${w+8}" height="36" fill="#6e4630" stroke="#3a2e26" stroke-width="6"/>
<rect x="22" y="-32" width="24" height="32" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/><rect x="${w-46}" y="-32" width="24" height="32" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/>
</g>`;};
// সোফা (বসার ঘর): x = বাঁ কিনারা, y = পায়ার নিচ, w = চওড়া (ডিফল্ট ৭৬০)। সবুজাভ নীল, সোজা রেখা,
// সরষে আর ইটরঙা দুটো কুশন। মাপ ~w×৩৮০।
const sofa=(x,y,w=760)=>`<g transform="translate(${x} ${y})">
<rect x="40" y="-380" width="${w-80}" height="200" rx="26" fill="#2c6e8f" stroke="#3a2e26" stroke-width="7"/>
<path d="M${w/2} -370 V-190" stroke="#245c78" stroke-width="5"/>
<rect x="50" y="-200" width="${w-100}" height="96" rx="16" fill="#3585a8" stroke="#3a2e26" stroke-width="7"/><path d="M${w/2} -196 V-108" stroke="#2c6e8f" stroke-width="5"/>
<rect x="0" y="-270" width="80" height="230" rx="28" fill="#2c6e8f" stroke="#3a2e26" stroke-width="7"/><rect x="${w-80}" y="-270" width="80" height="230" rx="28" fill="#2c6e8f" stroke="#3a2e26" stroke-width="7"/>
<rect x="60" y="-110" width="${w-120}" height="70" fill="#245c78" stroke="#3a2e26" stroke-width="7"/>
<rect x="96" y="-300" width="120" height="104" rx="22" fill="#f0c23b" stroke="#3a2e26" stroke-width="6" transform="rotate(-8 156 -248)"/><path d="M120 -250 h72" stroke="#d99a1e" stroke-width="5" transform="rotate(-8 156 -248)"/>
<rect x="${w-216}" y="-300" width="120" height="104" rx="22" fill="#d8402c" stroke="#3a2e26" stroke-width="6" transform="rotate(8 ${w-156} -248)"/>${[0,1,2].map(i=>`<circle cx="${w-186+i*30}" cy="-248" r="7" fill="#ffc93c" stroke="#3a2e26" stroke-width="2" transform="rotate(8 ${w-156} -248)"/>`).join('')}
<rect x="80" y="-40" width="22" height="40" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/><rect x="${w-102}" y="-40" width="22" height="40" fill="#5a3a28" stroke="#3a2e26" stroke-width="5"/>
</g>`;
// সোফার হাতলে ফেলে রাখা শুভর শার্ট (জলপাই-সবুজ, শুভর রঙে): x,y = হাতলের মাথা। পকেট সামনে।
const shirtDraped=(x,y)=>`<g transform="translate(${x} ${y})">
<path d="M-40 -4 Q-62 20 -78 110 Q-82 130 -64 134 L-52 132 Q-46 70 -30 30Z" fill="#62722f" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/><rect x="-74" y="124" width="26" height="16" rx="3" fill="#6e7f3e" stroke="#3a2e26" stroke-width="4"/>
<path d="M-44 -8 Q0 -20 44 -8 L52 150 Q0 162 -52 150Z" fill="#6e7f3e" stroke="#3a2e26" stroke-width="6" stroke-linejoin="round"/>
<path d="M-22 -14 L0 18 L22 -14" fill="#7d8e48" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/>
<path d="M0 18 V152" stroke="#58672f" stroke-width="5"/>${[40,72,104,134].map(v=>`<circle cx="0" cy="${v}" r="5" fill="#f4efe4" stroke="#3a2e26" stroke-width="2"/>`).join('')}
<rect x="-38" y="42" width="26" height="26" rx="3" fill="#7d8e48" stroke="#3a2e26" stroke-width="4"/>
</g>`;
// হ্যাঙ্গারে ঝোলানো শুভর শার্ট (জলপাই-সবুজ): x = হ্যাঙ্গারের হুক, y = রডের উচ্চতা। নিচে ~২৮০ লম্বা।
const shirtHanging=(x,y)=>`<g transform="translate(${x} ${y})">
<path d="M0 8 V-4 Q0 -18 12 -18 Q24 -18 24 -6" stroke="#5a5a62" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M-60 32 Q-86 38 -98 70 L-106 196 Q-106 206 -96 206 L-78 206 Q-72 124 -58 92Z" fill="#62722f" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/><rect x="-106" y="196" width="30" height="18" rx="3" fill="#6e7f3e" stroke="#3a2e26" stroke-width="4"/>
<path d="M60 32 Q86 38 98 70 L106 196 Q106 206 96 206 L78 206 Q72 124 58 92Z" fill="#62722f" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/><rect x="76" y="196" width="30" height="18" rx="3" fill="#6e7f3e" stroke="#3a2e26" stroke-width="4"/>
<path d="M-64 30 Q0 16 64 30 L72 272 Q0 284 -72 272Z" fill="#6e7f3e" stroke="#3a2e26" stroke-width="6" stroke-linejoin="round"/>
<path d="M0 6 L-70 32 M0 6 L70 32" stroke="#5a5a62" stroke-width="5" stroke-linecap="round"/>
<path d="M-24 22 L0 58 L24 22" fill="#7d8e48" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/>
<path d="M0 58 V276" stroke="#58672f" stroke-width="5"/>${[88,130,172,214,252].map(v=>`<circle cx="0" cy="${v}" r="5" fill="#f4efe4" stroke="#3a2e26" stroke-width="2"/>`).join('')}
<rect x="-50" y="96" width="32" height="32" rx="3" fill="#7d8e48" stroke="#3a2e26" stroke-width="4"/>
</g>`;
// কাঠের আলনা: x = মাঝখান, y = মেঝে। ওপরের রডে হ্যাঙ্গারে শুভর শার্ট, নিচের রডে লাল গামছা। উচ্চতা ~৬৩০, চওড়া ~২৩০।
const alna=(x,y,shirt=true)=>`<g transform="translate(${x} ${y})">
<rect x="-118" y="-640" width="18" height="640" rx="6" fill="#8a5a36" stroke="#3a2e26" stroke-width="5"/><rect x="100" y="-640" width="18" height="640" rx="6" fill="#8a5a36" stroke="#3a2e26" stroke-width="5"/>
<circle cx="-109" cy="-646" r="13" fill="#a06a3e" stroke="#3a2e26" stroke-width="4"/><circle cx="109" cy="-646" r="13" fill="#a06a3e" stroke="#3a2e26" stroke-width="4"/>
<rect x="-150" y="-14" width="82" height="16" rx="6" fill="#7a4a2c" stroke="#3a2e26" stroke-width="5"/><rect x="68" y="-14" width="82" height="16" rx="6" fill="#7a4a2c" stroke="#3a2e26" stroke-width="5"/>
<rect x="-104" y="-628" width="208" height="14" rx="7" fill="#a06a3e" stroke="#3a2e26" stroke-width="4"/>
<rect x="-104" y="-300" width="208" height="14" rx="7" fill="#a06a3e" stroke="#3a2e26" stroke-width="4"/>
<rect x="-104" y="-110" width="208" height="14" rx="7" fill="#a06a3e" stroke="#3a2e26" stroke-width="4"/>
<path d="M-60 -296 H60 V-150 Q0 -142 -60 -150Z" fill="#d8352f" stroke="#3a2e26" stroke-width="5" stroke-linejoin="round"/>${[-36,-12,12,36].map(v=>`<path d="M${v} -292 V-148" stroke="#f4efe4" stroke-width="4" opacity=".85"/>`).join('')}${[-260,-224,-188].map(v=>`<path d="M-58 ${v} H58" stroke="#f4efe4" stroke-width="4" opacity=".85"/>`).join('')}<path d="M-60 -296 H60" stroke="#3a2e26" stroke-width="5"/>
${shirt?shirtHanging(0,-622):''}
</g>`;
// লাল পাতার একই গাছ (বেতের ঝুড়িতে)
const plantBasketRed=(x,y)=>plantBasket(x,y,'red');
// ---------- S01 পর্ব ৩ (২০২৬-১২-১৭): বাইরের গলি, বাপের বাড়ির দরজা, মুদির দোকান ----------
// সন্ধের গলি (পুরো ব্যাকগ্রাউন্ড, ১০৮০×১৯২০)। আকাশ কমলা-বেগুনি, দুপাশে দোতলা বাড়ি, জ্বলা জানলা, বিদ্যুতের খুঁটি আর তার।
// রাস্তা y≥১২৫০। আকাশে জরুরি কিছু নেই (কথকের পিল y≈২৮৫–৪৫০)।
const alleyEvening=()=>`<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f7fa8"/><stop offset=".55" stop-color="#e9a98a"/><stop offset="1" stop-color="#f6cf97"/></linearGradient></defs>
${rect(0,0,1080,1260,'url(#dusk)')}
<path d="M0 470 H250 V430 H330 V1260 H0Z" fill="#b98a6c" stroke="#3a2e26" stroke-width="6"/><path d="M0 470 H330" stroke="#8a5a3c" stroke-width="18"/>
${[[40,560],[170,560],[40,820],[170,820]].map(([x,y])=>`<rect x="${x}" y="${y}" width="96" height="140" fill="${(x+y)%3?'#ffd98a':'#f6e2b0'}" stroke="#3a2e26" stroke-width="6"/><path d="M${x+48} ${y}V${y+140}" stroke="#3a2e26" stroke-width="4"/>`).join('')}
<path d="M760 520 H1080 V1260 H760Z" fill="#9fb0a0" stroke="#3a2e26" stroke-width="6"/><path d="M740 520 H1080" stroke="#6f8170" stroke-width="18"/>
${[[800,600],[930,600],[800,860],[930,860]].map(([x,y])=>`<rect x="${x}" y="${y}" width="96" height="140" fill="${y>800?'#ffd98a':'#cfd8de'}" stroke="#3a2e26" stroke-width="6"/>`).join('')}
<path d="M360 1260 V520 M352 560 H368" stroke="#4a4038" stroke-width="12"/><path d="M0 610 Q180 660 360 600 Q560 650 760 600 Q920 640 1080 590" stroke="#2f2a26" stroke-width="4" fill="none"/>
<circle cx="372" cy="680" r="16" fill="#fff2b0"/><circle cx="372" cy="680" r="60" fill="#fff2b0" opacity=".25"/>
${rect(0,1260,1080,660,'#8e8170')}<path d="M0 1260H1080" stroke="#3a2e26" stroke-width="7"/><path d="M0 1330H1080" stroke="#6e6355" stroke-width="10"/>`;
// বাপের বাড়ির সদর দরজা: কাঠের দুই পাল্লা, পেতলের কড়া, নামফলক, সিঁড়ির ধাপ। (x = মাঝখান, y = মেঝে)
const houseDoor=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-200" y="-640" width="400" height="640" fill="#e2cfa6" stroke="#3a2e26" stroke-width="7"/>
<rect x="-150" y="-590" width="300" height="560" fill="#7a4a32" stroke="#3a2e26" stroke-width="7"/><path d="M0 -590V-30" stroke="#3a2e26" stroke-width="6"/>
${[-1,1].map(s=>`<rect x="${s<0?-130:20}" y="-560" width="110" height="220" fill="#8a5a3c" stroke="#3a2e26" stroke-width="4"/><rect x="${s<0?-130:20}" y="-300" width="110" height="240" fill="#8a5a3c" stroke="#3a2e26" stroke-width="4"/><circle cx="${s*24}" cy="-330" r="13" fill="#d4a63a" stroke="#3a2e26" stroke-width="4"/>`).join('')}
<rect x="-70" y="-628" width="140" height="34" rx="6" fill="#f6efe1" stroke="#3a2e26" stroke-width="4"/><text x="0" y="-603" font-size="22" text-anchor="middle" fill="#3a2e26" font-weight="700">১২/বি</text>
<rect x="-230" y="-20" width="460" height="30" fill="#b9a88a" stroke="#3a2e26" stroke-width="6"/></g>`;
// পিতলের চাবি (x,y = মাথার মাঝখান)
const doorKey=(x,y,s=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><circle r="22" fill="#d9a93a" stroke="#3a2e26" stroke-width="5"/><circle r="8" fill="none" stroke="#3a2e26" stroke-width="4"/><path d="M20 -6 H92 V6 H20Z" fill="#d9a93a" stroke="#3a2e26" stroke-width="5"/><path d="M70 6 v14 h8 v-14 M84 6 v10 h8 v-10" fill="#d9a93a" stroke="#3a2e26" stroke-width="4"/></g>`;
// শুভর জুতো জোড়া (পর্ব ১-এর বারান্দার জুতো, একই রং)
const shoesPair=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 0 q8 -46 54 -38 l12 38Z" fill="#2a2a30" stroke="#1f1713" stroke-width="4"/><path d="M14 0 q8 -46 54 -38 l12 38Z" fill="#33363f" stroke="#1f1713" stroke-width="4"/><path d="M-74 0 H8 M10 0 H84" stroke="#1f1713" stroke-width="6"/></g>`;
// লজেন্সের কাচের বয়াম (x = মাঝখান, y = তলা)
const lozengeJar=(x,y,s=1,cols=['#e64980','#fa8c16','#40c057','#ffd43b'])=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-118" width="80" height="22" rx="6" fill="#c63c36" stroke="#3a2e26" stroke-width="4"/><path d="M-46 -96 H46 V-10 Q46 0 36 0 H-36 Q-46 0 -46 -10Z" fill="#e8f3f4" fill-opacity=".85" stroke="#3a2e26" stroke-width="5"/>${[...Array(12)].map((_,i)=>`<circle cx="${-30+(i%4)*20}" cy="${-18-Math.floor(i/4)*20}" r="9" fill="${cols[i%cols.length]}" stroke="#3a2e26" stroke-width="2"/>`).join('')}<path d="M-34 -84 v60" stroke="#fff" stroke-width="6" opacity=".7" stroke-linecap="round"/></g>`;
// গলির মোড়ের মুদির দোকান: ডোরাকাটা ছাউনি, তাকে বয়াম আর প্যাকেট, সামনে কাউন্টারে লজেন্সের বয়াম (x = মাঝখান, y = মেঝে)
const groceryShop=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-300" y="-760" width="600" height="760" fill="#d8c3a0" stroke="#3a2e26" stroke-width="7"/>
<rect x="-270" y="-640" width="540" height="420" fill="#5a3a28" stroke="#3a2e26" stroke-width="6"/>
${[-560,-420].map(yy=>`<rect x="-262" y="${yy+90}" width="524" height="12" fill="#8a5a3c"/>`).join('')}
${[-220,-130,-40,50,140,220].map((xx,i)=>lozengeJar(xx,-470,.62,[['#e64980','#ffd43b'],['#40c057','#fa8c16'],['#4dabf7','#e64980'],['#fa8c16','#ffd43b'],['#e64980','#40c057'],['#ffd43b','#4dabf7']][i])).join('')}
${[-230,-150,-70,10,90,170].map((xx,i)=>`<rect x="${xx}" y="-322" width="64" height="${70+(i%3)*14}" rx="6" transform="translate(0 ${-((i%3)*14)})" fill="${['#e3a62a','#3f8a5a','#c63c36','#3d5a80','#e64980','#8a6a4a'][i]}" stroke="#3a2e26" stroke-width="4"/>`).join('')}
${[-180,-60,60,180].map((xx,i)=>`<path d="M${xx} -640 v40" stroke="#3a2e26" stroke-width="3"/><rect x="${xx-22}" y="-600" width="44" height="60" rx="4" fill="${['#fa8c16','#e64980','#40c057','#ffd43b'][i]}" stroke="#3a2e26" stroke-width="4"/>`).join('')}
<path d="M-340 -760 H340 L300 -650 H-300Z" fill="#fff3e0" stroke="#3a2e26" stroke-width="6"/>${[...Array(8)].map((_,i)=>i%2?'':`<path d="M${-340+i*85} -760 H${-340+(i+1)*85} L${-300+(i+1)*75} -650 H${-300+i*75}Z" fill="#d8352f"/>`).join('')}<path d="M-340 -760 H340 L300 -650 H-300Z" fill="none" stroke="#3a2e26" stroke-width="6"/>
<rect x="-300" y="-220" width="600" height="220" fill="#8a5a3c" stroke="#3a2e26" stroke-width="7"/><rect x="-310" y="-240" width="620" height="30" fill="#6a4630" stroke="#3a2e26" stroke-width="6"/>
${lozengeJar(-120,-240,1.1)}${lozengeJar(10,-240,1.1,['#4dabf7','#ffd43b','#e64980'])}${lozengeJar(140,-240,1.1,['#40c057','#fa8c16'])}
<rect x="-90" y="-170" width="180" height="56" rx="8" fill="#f6efe1" stroke="#3a2e26" stroke-width="4"/><text x="0" y="-131" font-size="30" text-anchor="middle" fill="#8a1c3b" font-weight="700">মুদি দোকান</text></g>`;
// কাঠের চেয়ার, পাশ থেকে (x = মাঝখান, y = মেঝে; flip = উল্টো দিকে মুখ)। বাবার দাবার চেয়ার (মেঘলার পুরোনো চেয়ার)
const chairSide=(x,y,flip=false,s=1)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><rect x="-70" y="-560" width="22" height="560" fill="#7a4a32" stroke="#3a2e26" stroke-width="5"/><rect x="-70" y="-290" width="150" height="28" fill="#8a5a3c" stroke="#3a2e26" stroke-width="5"/><rect x="60" y="-262" width="20" height="262" fill="#7a4a32" stroke="#3a2e26" stroke-width="5"/><rect x="-70" y="-262" width="20" height="262" fill="#7a4a32" stroke="#3a2e26" stroke-width="5"/>${[-500,-420,-340].map(v=>`<rect x="-62" y="${v}" width="10" height="44" fill="#5a3a28"/>`).join('')}</g>`;
// দাবার ছোট টেবিল (x = মাঝখান, y = মেঝে, w = চওড়া)
const chessTable=(x,y,w=520)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-330" width="${w}" height="34" fill="#6a4630" stroke="#3a2e26" stroke-width="6"/><rect x="${-w/2+30}" y="-296" width="24" height="296" fill="#5a3a28" stroke="#3a2e26" stroke-width="4"/><rect x="${w/2-54}" y="-296" width="24" height="296" fill="#5a3a28" stroke="#3a2e26" stroke-width="4"/></g>`;
// ঘড়ি নির্দিষ্ট সময়ে (h ঘণ্টা, m মিনিট)
const clockAt=(cx,cy,cr,h,m)=>{const ha=((h%12)+m/60)*30,ma=m*6;return `<g transform="translate(${cx} ${cy}) scale(${cr/92})"><circle r="92" fill="#f4efe4" stroke="#3a2a22" stroke-width="10"/>${[...Array(12)].map((_,i)=>`<line x1="0" y1="-78" x2="0" y2="-66" stroke="#3a2a22" stroke-width="6" transform="rotate(${i*30})"/>`).join('')}<path d="M0 0 L0 -44" stroke="#2a1d18" stroke-width="10" stroke-linecap="round" transform="rotate(${ha})"/><path d="M0 0 L0 -66" stroke="#2a1d18" stroke-width="7" stroke-linecap="round" transform="rotate(${ma})"/><circle r="7" fill="#2a1d18"/></g>`;};
// লাল বিয়ের অ্যালবাম
const albumBook=(x,y,s=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-60" y="-44" width="120" height="88" rx="6" fill="#b3263a" stroke="#3a2e26" stroke-width="5"/><rect x="-44" y="-30" width="88" height="60" rx="4" fill="none" stroke="#e2b43c" stroke-width="4"/><path d="M0 -14 q-14 -14 -22 0 q0 12 22 26 q22 -14 22 -26 q-8 -14 -22 0Z" fill="#e2b43c"/></g>`;
