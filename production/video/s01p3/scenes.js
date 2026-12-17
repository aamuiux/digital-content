// S01 P2: P1 থেকে কপি করা দৃশ্য। নতুন দৃশ্য scenes_p2.js-এ। Every shot = function(st) -> svg inner (1080x1920). st: {talk, blink, k}
let _mo=false,_bl=false;
const _mouth=mouth,_eyes=eyes;
window.mouth=function(x,y,expr,lip){ if(_mo) return `<ellipse cx="${x}" cy="${y+3}" rx="6.5" ry="7" fill="${lip}"/><ellipse cx="${x}" cy="${y+6}" rx="4" ry="2.6" fill="#7a2a2a" opacity=".7"/>`; return _mouth(x,y,expr,lip)};
window.eyes=function(x1,x2,y,expr,ink){ return _eyes(x1,x2,y,_bl?'closed':expr,ink)};
const GEN={meghla:(e,st)=>meghla(e,'daily',st&&st.pose),shuvo:e=>shuvo(e),baba:e=>baba(e),ma:e=>ma(e),girl:e=>girl(e),boy:e=>boy(e),rashed:e=>CAST.colleague(e),aunty:e=>CAST.aunty(e)};
// fk(): মাথার স্তরের ওপরে থাকবে এমন জিনিস (ফোন, তোলা হাত)। HEADCLIP==='key' হলে ম্যাজেন্টা রঙে আঁকা হয়, gen2.py তা থেকে মাস্ক নেয় (২০২৬-১২-১৪)
function fk(svg){ return window.HEADCLIP==='key'?`<g class="fk"><style>.fk *{fill:#ff00ff!important;stroke:#ff00ff!important;opacity:1!important}</style>${svg}</g>`:svg; }
const NECKY={girl:345};  // ঘাড়ের রেখা (চরিত্রের নিজের মাপে); বড়দের ১৮৬ (পর্ব ১ থেকে)
function C(name,expr,st){ _mo=(st.talk===name); _bl=!!st.blink; _MANPOSE=(name==='rashed'&&st.pose)||''; const s=GEN[name](expr,st); _mo=false;_bl=false;_MANPOSE='';
  // hc='out': মাথার অংশ (ঘাড়ের ওপরে, y<186) বাদ, মাথা আলাদা ছবিতে নড়ে (gen2.py)। hc নেই: পুরো চরিত্র।
  // ঘাড়ের রেখার ওপরে তোলা হাত (ফোন, চিবুক) মাথার স্তরে পড়লে মাথার বাক্সের কিনারায় কাটা যেত (২০২৬-১২-১৪)। তাই হাত বডি স্তরে আলাদা করে বসে
  const top=(name==='meghla'&&(st.pose==='phone'||st.pose==='chin'))?(()=>{const H=holdArm(P.meghla.blouse,P.meghla.border,P.meghla.skin,st.pose);return fk(`<g>${H.skin}${H.sleeve}${H.hand}</g>`)})():'';
  const ny=NECKY[name]||186;
  if(st.hc==='out') return `<defs><clipPath id="hcut${name}"><rect x="-300" y="${ny}" width="700" height="1400"/></clipPath></defs><g clip-path="url(#hcut${name})">${s}</g>${top}`;
  return s+top; }
// place a character: x=centre, feet=baseline y, sc=scale
const at=(svg,x,feet,sc,flip)=>`<!--CH--><g filter="url(#chf)">${flip?`<g transform="translate(${x+145*sc} ${feet-506*sc}) scale(${-sc} ${sc})">${svg}</g>`:`<g transform="translate(${x-145*sc} ${feet-506*sc}) scale(${sc})">${svg}</g>`}</g><!--/CH-->`;
const knightPathRaw=`
<path d="M52 338 h236 q18 0 18 18 v16 h-272 v-16 q0 -18 18 -18Z" fill="#14121a"/>
<path d="M72 340 C72 300 96 276 118 252 C96 250 70 244 54 228 C42 216 44 196 62 184 L118 140 C120 110 132 88 154 76 L152 44 L176 66 C184 62 194 60 202 62 L208 56 C262 92 288 160 282 236 C278 288 268 316 272 340Z" fill="#2b2833"/>
<path d="M208 56 L196 62 L202 70 L214 66Z" fill="#2b2833"/>
<path d="M200 60 q4 -10 10 -6 q4 -8 10 -2 q-2 10 -8 14Z" fill="#e0bf8a"/>
<path d="M203 57 q2 -3 4 0 M210 54 q2 -3 4 0 M217 53 q2 -3 4 0" stroke="#8a6a3a" stroke-width="1.2" fill="none"/>
<path d="M206 72 C246 96 270 150 268 220" stroke="#4d4859" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/>
<path d="M226 92 q30 40 26 100 M240 104 q26 40 22 100" stroke="#15131b" stroke-width="7" fill="none" opacity=".55"/>
<circle cx="150" cy="130" r="10" fill="#f3ead6"/><circle cx="147" cy="132" r="5" fill="#14121a"/>
<ellipse cx="58" cy="208" rx="6" ry="4" fill="#14121a"/>
<path d="M60 232 q40 10 70 -14" stroke="#14121a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`;
const knightPath=`<!--CH-->${knightPathRaw}<!--/CH-->`;
const knight=(cx,cy,s,rot=0)=>`<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(-180 -208)">${knightPath}</g>`;
const SKIN={meghla:'#dba27c',shuvo:'#c48b62',baba:'#c99570',ma:'#c99570'};
// arm raised to ear holding phone (local coords of the character)
const ARMCFG={meghla:{x0:186,skin:'#dba27c',sleeve:'#7b1e3e',short:true,patch:'#e3a62a'},baba:{x0:196,skin:'#c99570',sleeve:'#5e7a94',short:false,patch:'#5e7a94'},ma:{x0:198,skin:'#c99570',sleeve:'#ece4d2',short:true,patch:'#9293bd'}};
function phoneChar(name,expr,st,caller){ const c=ARMCFG[name]; const av=caller?`<g transform="translate(214 112) rotate(14)"><clipPath id="avc"><circle cx="0" cy="-5" r="8.6"/></clipPath><circle cx="0" cy="-5" r="8.6" fill="#e8d9bd"/><g clip-path="url(#avc)"><g transform="translate(0 -5) scale(.17) translate(-136 -104)">${C(caller,'smile',{talk:null,blink:false})}</g></g><circle cx="0" cy="-5" r="8.6" fill="none" stroke="#1f1713" stroke-width=".8"/><circle cx="0" cy="13" r="3.2" fill="#3fae5a"/></g>`:'';
  // মেঘলা: ডান হাত কাঁধের আসল জোড় থেকে বের হয়ে ফোন ধরে (কাপড় বা শরীর কাটা হয় না, chars.js ARM_POSES.phone)
  if(name==='meghla') return `${C(name,expr,Object.assign({},st,{pose:'phone'}))}${fk(phone(214,112,14)+av)}`;
  const body=C(name,expr,st);
  const arm=`<path d="M${c.x0+14} 198 L236 256" stroke="${c.sleeve}" stroke-width="27" stroke-linecap="round"/><path d="M236 256 L208 134" stroke="${c.short?c.skin:c.sleeve}" stroke-width="22" stroke-linecap="round"/>${c.short?'':`<path d="M214 160 L208 134" stroke="${c.skin}" stroke-width="20" stroke-linecap="round"/>`}<circle cx="206" cy="128" r="12" fill="${c.skin}"/>${phone(214,112,14)}${av}`;
  return `<g clip-path="url(#noarm${name})">${body}</g><polygon points="${c.x0},300 ${c.x0+28},338 ${c.x0},338" fill="${c.patch}"/>${fk(arm)}`; }
function vignette(o=.5){return `<rect width="1080" height="1920" fill="url(#vg)" opacity="${o}"/>`}
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

// ---------- backgrounds ----------
const roomDay=()=>`${rect(0,0,1080,1300,'#ecdcc2')}${rect(0,0,1080,70,'#d9c3a0')}${rect(0,1230,1080,36,'#cdb38f')}${rect(0,1266,1080,654,'#9a5a40')}<path d="M0 1266H1080" stroke="#7a4430" stroke-width="6"/>
<rect x="640" y="260" width="320" height="420" fill="#cfe4e8"/><rect x="640" y="260" width="320" height="420" fill="none" stroke="#3d5a80" stroke-width="16"/>${[1,2,3,4].map(i=>`<line x1="${640+i*64}" y1="260" x2="${640+i*64}" y2="680" stroke="#3d5a80" stroke-width="6"/>`).join('')}<path d="M650 560 q60 -50 120 -20 q70 -60 180 0 V670 H650Z" fill="#8fae7d"/><rect x="610" y="680" width="380" height="22" fill="#8a5a3c"/>
<path d="M640 260 L380 1266 L740 1266 L960 680Z" fill="#fff3c9" opacity=".22"/>`;
const lightBase=()=>`<defs><radialGradient id="lwg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#f4f0e6"/><stop offset="1" stop-color="#ddd5c2"/></radialGradient></defs>${rect(0,0,1080,1920,'url(#lwg)')}${rect(0,1230,1080,690,'#d3c8b0')}<path d="M0 1230H1080" stroke="#3a2e26" stroke-width="7"/>`;
const roomLight=(v)=>`${lightBase()}${v==='think'?wallPlate(150,760,80):jarShelf(170,640)}<g transform="translate(690 330)"><rect width="220" height="300" fill="#f7f3ea" stroke="#3a2e26" stroke-width="8"/><path d="M110 0V300M0 150H220" stroke="#3a2e26" stroke-width="6"/><rect x="10" y="10" width="92" height="132" fill="#dfe9ea"/><rect x="118" y="10" width="92" height="132" fill="#dfe9ea"/></g>${v==='think'?'':flowerVase(190,1236)}`;
const babaLight=()=>`${lightBase()}${grandClock(110,560)}<g transform="translate(690 320)"><rect width="230" height="290" fill="#f7f3ea" stroke="#3a2e26" stroke-width="8"/><circle cx="115" cy="120" r="46" fill="#c9962e" stroke="#3a2e26" stroke-width="5"/><rect x="60" y="180" width="110" height="70" fill="#4a6a8a" stroke="#3a2e26" stroke-width="5"/></g>`;
const roomEve=()=>roomDay().replace('#ecdcc2','#e8c9a0').replace('#cfe4e8','#f0b878').replace('#8fae7d','#c98f5e')+`<rect width="1080" height="1920" fill="#c2541c" opacity=".12"/>`;
const roomNight=(vase=true)=>`${rect(0,0,1080,1300,'#27304f')}${vase?`<g transform="translate(900 1262)"><path d="M-50 0 L-40 -110 H40 L50 0Z" fill="#b5603a" stroke="#3a2e26" stroke-width="6"/><path d="M0 -110 L-70 -270 M0 -110 L8 -330 M0 -110 L80 -250 M0 -110 L-20 -200" stroke="#4a8a3a" stroke-width="9" fill="none"/>${[[-76,-285,'#e64980'],[8,-350,'#fa8c16'],[86,-265,'#e64980'],[-22,-215,'#fa8c16']].map(([a,b,c])=>`<circle cx="${a}" cy="${b}" r="34" fill="${c}" stroke="#3a2e26" stroke-width="5"/><circle cx="${a}" cy="${b}" r="11" fill="#ffe08a"/>`).join('')}<path d="M-40 -170 q-50 -30 -80 10 q50 30 80 -10Z M40 -160 q50 -30 80 10 q-50 30 -80 -10Z" fill="#5d9a49" stroke="#3a2e26" stroke-width="4"/></g>`:''}<g><rect x="60" y="1040" width="240" height="26" fill="#6a4630" stroke="#3a2e26" stroke-width="5"/><rect x="80" y="1066" width="18" height="200" fill="#6a4630"/><rect x="262" y="1066" width="18" height="200" fill="#6a4630"/><rect x="160" y="980" width="40" height="60" fill="#8a6a4a"/><path d="M130 980 h100 l-24 -80 h-52Z" fill="#f0d9a0" stroke="#3a2e26" stroke-width="5"/></g>${rect(0,0,1080,70,'#1c2340')}${rect(0,1230,1080,36,'#1e2644')}${rect(0,1266,1080,654,'#3a2a2a')}
<rect x="650" y="260" width="300" height="420" fill="#0f1730"/><rect x="650" y="260" width="300" height="420" fill="none" stroke="#5a6a90" stroke-width="14"/><line x1="800" y1="260" x2="800" y2="680" stroke="#5a6a90" stroke-width="8"/><circle cx="740" cy="360" r="46" fill="#f4eed2"/><circle cx="758" cy="346" r="42" fill="#0f1730"/>
${[0,1,2,3,4,5,6].map(i=>`<circle cx="${680+(i*53)%260}" cy="${300+(i*97)%300}" r="3" fill="#fff" opacity=".7"/>`).join('')}`;
const lampGlow=(x,y)=>`<circle cx="${x}" cy="${y}" r="520" fill="url(#lamp)"/>`;
const babaHome=()=>`${rect(0,0,1080,1250,'#d6b98f')}${rect(0,0,1080,64,'#b99668')}${rect(0,1190,1080,40,'#a98456')}${rect(0,1230,1080,690,'#7a4a32')}<path d="M0 1230H1080" stroke="#5e3624" stroke-width="6"/>
${bookshelf()}
${artFrame()}
<rect x="640" y="900" width="420" height="300" rx="10" fill="#5a3a28"/>`;
const hallNight=(cx=700,cy=330,cr=92)=>`${rect(0,0,1080,1250,'#2b2e4a')}${rect(0,0,1080,64,'#1f2238')}${rect(0,1250,1080,670,'#3b2a28')}<path d="M0 1250H1080" stroke="#241716" stroke-width="6"/>
<rect x="90" y="330" width="300" height="920" fill="#5a3a28"/><rect x="110" y="350" width="260" height="880" fill="#7a4a32"/><circle cx="340" cy="800" r="14" fill="#e2b43c"/><rect x="390" y="330" width="14" height="920" fill="#d9b25a" opacity=".5"/>
${wallClock(cx,cy,cr)}
<rect x="640" y="900" width="340" height="40" fill="#6a4630"/><rect x="650" y="940" width="14" height="310" fill="#6a4630"/><rect x="956" y="940" width="14" height="310" fill="#6a4630"/>
<path d="M672 900 q20 -50 60 -40 l10 40Z" fill="#2a2a30"/><path d="M780 900 q20 -50 60 -40 l10 40Z" fill="#33363f"/>`;
const kitchen=()=>`${rect(0,0,1080,1300,'#ead7a8')}${rect(0,0,1080,64,'#d3bd8a')}${rect(0,1300,1080,620,'#7d5a44')}
${[...Array(9)].map((_,r)=>[...Array(12)].map((_,c)=>`<rect x="${c*90+3}" y="${420+r*92}" width="84" height="86" fill="${(r+c)%2?'#f4efe4':'#e8e0cc'}"/>`).join('')).join('')}
<rect x="500" y="1000" width="500" height="320" fill="#4a4a54"/><rect x="500" y="980" width="500" height="30" fill="#2f2f38"/>
<g transform="translate(640 940)"><rect width="240" height="150" rx="14" fill="#8e8e9a"/><rect x="-14" y="30" width="26" height="14" fill="#3a3a44"/><rect x="220" y="30" width="46" height="14" fill="#3a3a44"/><ellipse cx="120" cy="6" rx="124" ry="12" fill="#b0b0bc"/></g>
<rect x="90" y="320" width="280" height="90" fill="#8a5a3c"/>${[0,1,2,3].map(i=>`<rect x="${110+i*60}" y="330" width="40" height="70" fill="${['#c63c36','#e3a62a','#3f8a5a','#3d5a80'][i]}"/>`).join('')}`;

// ---------- shots ----------
const SHOTS={
 hook:st=>`<rect width="1080" height="1920" fill="url(#bgdark)"/>
  <rect x="150" y="360" width="930" height="1560" fill="url(#weave)"/><rect x="150" y="360" width="930" height="12" fill="#4d5a2a"/>
  <circle cx="620" cy="900" r="440" fill="url(#spot)"/>
  <g transform="translate(300 480) scale(2.0)" filter="url(#sh)">${knightPath}</g>
  <g filter="url(#sh)"><path d="M240 1130 H920 V1560 Q920 1592 888 1592 H272 Q240 1592 240 1560Z" fill="url(#weave)" stroke="#4d5a2a" stroke-width="8"/><path d="M262 1152 H898 M262 1154 V1560 M898 1154 V1560" stroke="#c9d39a" stroke-width="4" stroke-dasharray="14 10" fill="none" opacity=".7"/></g>
  ${st.k>=1?`<circle cx="720" cy="610" r="78" fill="none" stroke="#ff3d3d" stroke-width="12"/><path d="M790 560 q80 -60 130 -10" stroke="#ff3d3d" stroke-width="10" fill="none" stroke-linecap="round" opacity=".0"/>`:''}
  ${st.k>=1?`<clipPath id="lp"><circle cx="300" cy="1010" r="150"/></clipPath><circle cx="300" cy="1010" r="150" fill="#5a5a66"/><g clip-path="url(#lp)"><rect x="150" y="860" width="300" height="300" fill="#6e7f3e"/><g transform="translate(-1330 560) scale(7.4)">${knightPath}</g></g><circle cx="300" cy="1010" r="150" fill="none" stroke="#ff3d3d" stroke-width="12"/><path d="M420 920 L650 650" stroke="#ff3d3d" stroke-width="8" stroke-dasharray="4 14" stroke-linecap="round"/>`:''}`,
 bedKnight:st=>`${roomDay()}
  ${sofa(248,1300)}
  ${weddingPhoto(300,500,.78)}${rug(600,1690)}
  ${shadow(600,1700,300)}${at(C('meghla',st.k?'sad':'neutral',st),600,1700,2.0)}
  <g transform="translate(${600-145*2.0+92*2.0} ${1700-506*2.0+300*2.0}) rotate(-6) scale(.62) translate(-180 -340)">${knightPath}</g><circle cx="${600-145*2+92*2}" cy="${1700-506*2+305*2}" r="22" fill="#dba27c"/>`,
 flashTable:st=>`<rect width="1080" height="1920" fill="#e6cfa0"/>${rect(0,1380,1080,540,'#9b7448')}${rect(0,1330,1080,50,'#bd9a64')}
  <rect x="660" y="300" width="300" height="400" fill="#cfe4e8"/><circle cx="880" cy="400" r="40" fill="#f6d77a"/><path d="M660 600 q80 -90 160 -30 q70 -60 140 10 V700 H660Z" fill="#8fae7d"/><path d="M660 650 q100 -50 300 -10 V700 H660Z" fill="#6f9060"/><path d="M810 300 V700 M660 500 H960" stroke="#7a5a3a" stroke-width="8"/><rect x="660" y="300" width="300" height="400" fill="none" stroke="#7a5a3a" stroke-width="14"/>${jarShelf(120,640)}
  ${shadow(270,1560,220)}${at(C('baba','neutral',st),270,1580,1.75)}${shadow(810,1560,200)}${at(C('girl',st.k?'smile':'neutral',st),810,1600,2.5,true)}
  <rect x="80" y="1210" width="920" height="40" fill="#6a4630"/><rect x="120" y="1250" width="26" height="330" fill="#5a3a28"/><rect x="934" y="1250" width="26" height="330" fill="#5a3a28"/>
  ${chessBoard(330,1090,420,120).replace(/height="120"/g,'height="120"')}
  <g transform="translate(540 1098) scale(.3) translate(-180 -340)" fill="#14121a">${knightPath}</g>${[0,1,2,3].map(i=>`<circle cx="${380+i*62}" cy="1170" r="14" fill="#14121a"/>`).join('')}${[0,1,2,3].map(i=>`<circle cx="${410+i*62}" cy="1116" r="14" fill="#f6efe1" stroke="#8a6a3a" stroke-width="3"/>`).join('')}`,
 knightBite:st=>`<rect width="1080" height="1920" fill="#b88a58"/><rect width="1080" height="1920" fill="url(#vg)" opacity=".5"/>
  <g transform="translate(540 1000) scale(3.4) translate(-180 -208)" filter="url(#sh)">${knightPath}</g>
  ${st.k>=1?`<circle cx="${540+(205-180)*3.4}" cy="${1000+(62-208)*3.4}" r="120" fill="none" stroke="#ff3d3d" stroke-width="12"/>`:''}`,
 meghlaPhone:st=>`${roomLight('phone')}${shadow(540,2000,360)}${at(phoneChar('meghla',st.talk==='meghla'?'neutral':'sad',st,'baba'),540,2060,3.3)}`,
 babaPhone:st=>`${babaLight()}${shadow(540,2000,360)}${at(phoneChar('baba','neutral',st,'meghla'),540,2060,3.3)}`,
 meghlaThink:st=>`${roomLight('think')}${floorVase(880,1300)}${lampTable(130,940)}
  ${shadow(600,1740,330)}${at(C('meghla',st.k?'neutral':'sad',st),600,1740,2.1)}<g transform="translate(${600-145*2.1+92*2.1} ${1740-506*2.1+300*2.1}) rotate(-6) scale(.66) translate(-180 -340)">${knightPath}</g><circle cx="${600-145*2.1+92*2.1}" cy="${1740-506*2.1+305*2.1}" r="23" fill="#dba27c"/>`,
 calendar:st=>{const th=[3,10,17,24];const cells=[];for(let r=0;r<5;r++)for(let c=0;c<7;c++){const d=r*7+c-1;if(d>=1&&d<=30){const x=130+c*120,y=500+r*150;cells.push(`<text x="${x+60}" y="${y+92}" font-size="52" text-anchor="middle" fill="${c===4?'#7b1e3e':'#3a2a22'}" font-weight="${c===4?800:500}">${bn(d)}</text>${c===4&&th.indexOf(d)>=0&&th.indexOf(d)<st.k?`<circle cx="${x+60}" cy="${y+72}" r="54" fill="none" stroke="#e53935" stroke-width="9"/>`:''}`)}}
   return `<rect width="1080" height="1920" fill="#d9c3a0"/><g transform="translate(0 225)"><rect x="60" y="340" width="960" height="940" rx="26" fill="#f6efe1" stroke="#8a5a3c" stroke-width="12"/><rect x="60" y="340" width="960" height="120" rx="26" fill="#b51f32"/><text x="540" y="425" font-size="62" text-anchor="middle" fill="#fff" font-weight="800">অগ্রহায়ণ</text>
   ${['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'].map((n,i)=>`<text x="${190+i*120}" y="${500}" font-size="34" text-anchor="middle" fill="${i===4?'#7b1e3e':'#6a5a4a'}" font-weight="700">${n}</text>`).join('')}<g transform="translate(0 -20)">${cells.join('')}</g>
   <g transform="translate(800 1178) scale(.55)"><rect x="-200" y="-90" width="400" height="180" rx="22" fill="#14121a"/><text x="0" y="40" font-size="110" text-anchor="middle" fill="#ff6a4a" font-family="monospace" font-weight="700">${bn('9:30')}</text></g></g>`;},
 hallShuvo:st=>`${hallNight(630,500,62)}${shadow(540,1740,330)}${at(C('shuvo',st.k?'neutral':'neutral',st),600,1740,2.05)}`,
 meghlaNight:st=>`${roomNight(false)}${bedFront(330,1300,760)}${lampGlow(260,900)}${shadow(560,1740,330)}${at(C('meghla',st.k?'surprised':'sad',st),560,1740,2.15)}<g transform="translate(${560-145*2.15+92*2.15} ${1740-506*2.15+300*2.15}) rotate(-6) scale(.66) translate(-180 -340)">${knightPath}</g><circle cx="${560-145*2.15+92*2.15}" cy="${1740-506*2.15+305*2.15}" r="23" fill="#dba27c"/>`,
 nightCall:st=>`${roomNight()}${shadow(540,2000,360)}${at(phoneChar('meghla',st.k?'surprised':'neutral',st,'ma'),540,2060,3.3)}`,
 kitchenMa:st=>`${kitchen()}${steam(700,930,3)}${shadow(540,2000,360)}${at(phoneChar('ma','neutral',st,'meghla'),500,2060,3.3)}
  <g transform="translate(800 700)"><path d="M0 40 q40 -60 90 -40 q30 -40 70 0" stroke="#fff" stroke-width="0" fill="none"/></g>`,
 tvOff:st=>`${babaHome()}${oldTV()}
  <g transform="translate(910 900) scale(1.3) translate(-910 -900)">${tablePot(910,900)}</g><g transform="translate(640 1150)"><rect width="180" height="56" rx="10" fill="#3a3a44"/><circle cx="30" cy="28" r="10" fill="#8a8a94"/><circle cx="70" cy="28" r="10" fill="#8a8a94"/></g>
  <path d="M310 770 l10 40 M770 770 l-10 40" stroke="#bdb8a8" stroke-width="2"/><text x="540" y="1420" font-size="1" fill="none">.</text>`,
 dalSmell:st=>`${hallNight(630,375,52)}${shadow(300,1740,290)}${at(C('meghla',st.k?'surprised':'neutral',st),300,1740,1.95)}${shadow(790,1740,290)}${at(C('shuvo','neutral',st),790,1740,1.95,true)}
  <g opacity="${st.k?1:.0}"><g transform="translate(470 840) scale(.62)"><ellipse cx="120" cy="150" rx="150" ry="110" fill="#fff6da" stroke="#d6b86a" stroke-width="7"/><path d="M40 160 h160 q0 70 -80 70 q-80 0 -80 -70Z" fill="#d9a441"/><ellipse cx="120" cy="160" rx="80" ry="16" fill="#f0c85a"/>${steam(90,110,3)}</g><circle cx="455" cy="985" r="10" fill="#fff6da" stroke="#d6b86a" stroke-width="4"/><circle cx="428" cy="1004" r="6.5" fill="#fff6da" stroke="#d6b86a" stroke-width="3.5"/></g>`,
 fist:st=>`${roomNight()}${lampGlow(540,1000)}<g transform="translate(540 1070)"><g transform="rotate(-6) scale(2.2) translate(-180 -340)" filter="url(#sh)">${knightPath}</g>
  <g transform="translate(0 235) scale(.9)"><path d="M-190 40 Q-210 -90 -120 -130 Q-60 -190 40 -150 Q150 -150 190 -60 Q230 30 160 110 L110 260 H-130Z" fill="#dba27c" stroke="#c4865f" stroke-width="8"/>${[-120,-50,20,90].map((x,i)=>`<path d="M${x} -110 q8 40 -4 80" stroke="#c4865f" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}<path d="M-170 180 q-30 -60 40 -80" stroke="#c4865f" stroke-width="8" fill="none"/></g></g>`,
 montage:st=>{const card=(x,y,body,show)=>`<g opacity="${show?1:0}" transform="translate(${x} ${y})"><rect width="440" height="440" rx="34" fill="#f6efe1" stroke="#8a5a3c" stroke-width="10"/>${body}</g>`;
  return `<rect width="1080" height="1920" fill="#e0c9a0"/>
  ${card(70,520,`<rect x="30" y="30" width="380" height="90" rx="12" fill="#b51f32"/>${[0,1,2,3,4,5,6].map(i=>`<text x="${60+i*53}" y="200" font-size="30" text-anchor="middle" fill="${i===4?'#7b1e3e':'#9a8a7a'}">${['র','সো','ম','বু','বৃ','শু','শ'][i]}</text>`).join('')}<circle cx="270" cy="290" r="64" fill="none" stroke="#e53935" stroke-width="12"/><text x="270" y="312" font-size="64" text-anchor="middle" fill="#7b1e3e" font-weight="800">${bn(4)}</text><text x="220" y="410" font-size="40" text-anchor="middle" fill="#6a5a4a" font-weight="700">বৃহস্পতিবার</text>`,st.k>=1)}
  ${card(570,520,`<clipPath id="cb"><circle cx="220" cy="190" r="150"/></clipPath><circle cx="220" cy="190" r="150" fill="#d6b98f"/><g clip-path="url(#cb)"><g transform="translate(-85 -45) scale(2.25)">${C('baba','smile',{talk:null})}</g></g><text x="220" y="410" font-size="40" text-anchor="middle" fill="#6a5a4a" font-weight="700">বাবার হাসি</text>`,st.k>=2)}
  ${card(70,990,`<g transform="translate(90 40)"><ellipse cx="130" cy="170" rx="150" ry="110" fill="#fff6da" stroke="#d6b86a" stroke-width="6"/><path d="M40 170 h180 q0 76 -90 76 q-90 0 -90 -76Z" fill="#d9a441"/><ellipse cx="130" cy="170" rx="90" ry="16" fill="#f0c85a"/>${steam(100,120,3)}</g><text x="220" y="410" font-size="40" text-anchor="middle" fill="#6a5a4a" font-weight="700">মায়ের ডাল</text>`,st.k>=3)}
  ${card(570,990,`<g transform="translate(220 180) scale(.7) translate(-180 -208)">${knightPath}</g><text x="220" y="410" font-size="40" text-anchor="middle" fill="#6a5a4a" font-weight="700">বাবার ঘোড়া</text>`,st.k>=4)}
  ${st.k>=5?`<g transform="translate(540 1545)"><path d="M-300 0 H220" stroke="#b51f32" stroke-width="12" stroke-dasharray="6 20" stroke-linecap="round"/><path d="M190 -30 L240 0 L190 30" stroke="#b51f32" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(-380 -80) scale(.28)">${C('shuvo','neutral',{talk:null})}</g><g transform="translate(250 -90)"><path d="M0 60 L90 -10 L180 60 V170 H0Z" fill="#f3e9d2" stroke="#8a5a3c" stroke-width="8"/><rect x="62" y="100" width="56" height="70" fill="#7a4a32"/><rect x="20" y="80" width="30" height="30" fill="#cfe4e8"/></g></g>`:''}`;},
 flashCouple:st=>`${rect(0,0,1080,1300,'#ecdcc2')}${rect(0,1266,1080,654,'#9a5a40')}<path d="M0 1266H1080" stroke="#7a4430" stroke-width="6"/>
  ${[...Array(14)].map((_,i)=>`<circle cx="${40+i*76}" cy="${150+Math.sin(i)*20}" r="26" fill="${i%2?'#f0a020':'#e8741c'}"/><circle cx="${40+i*76}" cy="${150+Math.sin(i)*20}" r="10" fill="#fff3c9" opacity=".6"/>`).join('')}
  <path d="M0 130 Q540 220 1080 130" stroke="#5a8a3c" stroke-width="8" fill="none"/>
  <rect x="380" y="320" width="320" height="380" fill="#f3e9d2" stroke="#8a5a3c" stroke-width="10"/><circle cx="540" cy="460" r="60" fill="#c98d1c"/><rect x="470" y="520" width="140" height="100" fill="#7b1e3e"/>
  <g><rect x="50" y="1070" width="980" height="196" rx="8" fill="#b58a5a" stroke="#3a2e26" stroke-width="6"/><rect x="40" y="1050" width="1000" height="30" rx="8" fill="#8f6a42" stroke="#3a2e26" stroke-width="6"/><path d="M540 1090 V1250 M300 1090 V1250 M780 1090 V1250" stroke="#3a2e26" stroke-width="5"/><circle cx="280" cy="1170" r="9" fill="#e2b43c"/><circle cx="320" cy="1170" r="9" fill="#e2b43c"/><circle cx="760" cy="1170" r="9" fill="#e2b43c"/><circle cx="800" cy="1170" r="9" fill="#e2b43c"/><path d="M110 1050 q-30 -50 0 -90 q30 40 0 90Z" fill="#8a2a3a" stroke="#3a2e26" stroke-width="5"/><path d="M95 1050 h30 l-6 -30 h-18Z" fill="#c9962e" stroke="#3a2e26" stroke-width="5"/><rect x="460" y="960" width="120" height="90" fill="#f7f3ea" stroke="#3a2e26" stroke-width="6"/><circle cx="520" cy="1000" r="20" fill="#c9962e"/><path d="M930 1050 v-110 M900 1050 h60" stroke="#3a2e26" stroke-width="8"/><path d="M900 940 h60 l-10 -50 h-40Z" fill="#e8d49a" stroke="#3a2e26" stroke-width="5"/></g>
  ${shadow(300,1700,260)}${at(C('meghla',st.k?'smile':'neutral',st),300,1700,2.0)}${shadow(790,1700,260)}${at(C('shuvo',st.k>=2?'smile':'neutral',st),790,1700,2.0,true)}`,
 duel:st=>`<rect width="1080" height="1920" fill="url(#bgdark)"/><circle cx="540" cy="1000" r="560" fill="url(#spot)"/>
  ${shadow(230,1560,230)}${at(C('baba','neutral',st),230,1580,1.6)}${shadow(850,1560,230)}${at(C('shuvo','neutral',st),850,1580,1.6,true)}
  <rect x="130" y="1250" width="820" height="40" fill="#5a3a28"/>${chessBoard(290,1110,500,140)}<g transform="translate(540 1120) scale(.34) translate(-180 -340)">${knightPath}</g>
  <text x="540" y="620" font-size="${st.k?440:380}" text-anchor="middle" fill="#ffc93c" font-weight="900" stroke="#0a1218" stroke-width="22" paint-order="stroke" opacity="${st.k?1:.9}">?</text>`,
 card:st=>`<rect width="1080" height="1920" fill="#1c1a24"/><circle cx="540" cy="900" r="760" fill="#2a2636" opacity=".6"/>
  <text x="540" y="350" font-size="112" text-anchor="middle" fill="#fff3d6" font-weight="900">কী হলো?</text>
  <clipPath id="cdP"><rect x="440" y="800" width="580" height="480" rx="34"/></clipPath>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="#27304f"/>
  <g clip-path="url(#cdP)"><circle cx="730" cy="940" r="300" fill="#f6d77a" opacity=".16"/>${at(C('baba','smile',st),620,1690,1.8)}${at(C('shuvo','smile',st),860,1700,1.8)}
  <rect x="440" y="800" width="580" height="480" fill="#0e0c16" opacity=".58"/></g>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="none" stroke="#fff3d6" stroke-width="8"/>
  <text x="620" y="905" font-size="120" text-anchor="middle" fill="#ffc93c" font-weight="900" stroke="#1c1a24" stroke-width="6" paint-order="stroke">?</text><text x="860" y="895" font-size="120" text-anchor="middle" fill="#ffc93c" font-weight="900" stroke="#1c1a24" stroke-width="6" paint-order="stroke">?</text>
  <clipPath id="cdM"><circle cx="300" cy="720" r="240"/></clipPath>
  <circle cx="300" cy="720" r="240" fill="#e9dcc6"/><g clip-path="url(#cdM)">${at(C('meghla','sad',st),300,1720,2.6)}</g><circle cx="300" cy="720" r="240" fill="none" stroke="#fff3d6" stroke-width="10"/>
  <text x="620" y="700" font-size="280" text-anchor="middle" fill="#e53935" font-weight="900" stroke="#fff3d6" stroke-width="10" paint-order="stroke" transform="rotate(10 620 600)">?</text>
  <text x="540" y="1420" font-size="80" text-anchor="middle" fill="#fff3d6" font-weight="900">জানতে চোখ রাখুন</text><text x="540" y="1545" font-size="110" text-anchor="middle" fill="#ffc93c" font-weight="900">পর্ব ২</text>`,
};
const DEFS=`<defs><filter id="chf" x="-6%" y="-4%" width="112%" height="108%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.45 0 0 0 0  0 0.45 0 0 0  0 0 0.45 0 0  0 0 0 1 0" result="dk"/><feMorphology in="dk" operator="dilate" radius="3" result="dd"/><feMerge><feMergeNode in="dd"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="bgdark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa0a8"/><stop offset="1" stop-color="#5f7882"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity=".5"/></filter>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .1 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter>
<pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#6e7f3e"/><path d="M0 7 H14 M7 0 V14" stroke="#627336" stroke-width="2"/></pattern>
<radialGradient id="spot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".45"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
${['meghla','baba','ma'].map(n=>`<clipPath id="noarm${n}"><path d="M-300 -300 H900 V200 H${ARMCFG[n].x0} V335 H900 V900 H-300Z M-300 335 H${ARMCFG[n].x0} V900 H-300Z"/></clipPath>`).join('')}<radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient></defs>`;

const KEEP=new Set(['#3a2e26','#241a14','#1f1713']);
function liftHex(h){ if(KEEP.has(h.toLowerCase()))return h; const r=parseInt(h.substr(1,2),16)/255,g=parseInt(h.substr(3,2),16)/255,b=parseInt(h.substr(5,2),16)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let l=(mx+mn)/2,d=mx-mn,s=d===0?0:d/(1-Math.abs(2*l-1)),hh=0;
 if(d){ if(mx===r)hh=((g-b)/d)%6; else if(mx===g)hh=(b-r)/d+2; else hh=(r-g)/d+4; hh*=60; if(hh<0)hh+=360; }
 if(s<0.08) { if(l<0.2) l=l+(0.8-l)*0.25; }
 else if(hh>=15&&hh<=65){ s*=0.5; if(l<0.6) l=l+(0.85-l)*0.28; }
 else if(hh>=190&&hh<=270&&l<0.45){ s*=0.5; l=l+(0.80-l)*0.45; }
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((hh/60)%2-1)),m=l-c/2;let R,G,B;
 if(hh<60)[R,G,B]=[c,x,0];else if(hh<120)[R,G,B]=[x,c,0];else if(hh<180)[R,G,B]=[0,c,x];else if(hh<240)[R,G,B]=[0,x,c];else if(hh<300)[R,G,B]=[x,0,c];else [R,G,B]=[c,0,x];
 const f=v=>Math.round((v+m)*255).toString(16).padStart(2,'0');return '#'+f(R)+f(G)+f(B);}
function liftBg(body){ return body.split(/(<!--CH-->[\s\S]*?<!--\/CH-->)/).map(p=>p.startsWith('<!--CH-->')?p:p.replace(/#[0-9a-fA-F]{6}\b/g,liftHex)).join(''); }
function page(name,st,flash){ let body=SHOTS[name](st); if(name!=="card"&&!window.NOLIFT) body=liftBg(body); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="${flash?'filter:sepia(.75) saturate(1.15) contrast(.95)':''}">${DEFS}<g filter="url(#paper)" font-family="HS,sans-serif">${body}</g>${flash?vignette(.55):''}</svg>`; }

SHOTS.meghlaNight2=SHOTS.meghlaNight;
