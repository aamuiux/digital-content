// S01 P3 নতুন দৃশ্য (scenes.js, scenes_p2.js-এর পরে লোড হয়)। প্রতিটা শট = function(st) -> svg (1080x1920)। st: {talk, blink, k}
// নতুন জিনিস (গলি, দরজা, চাবি, জুতো, মুদির দোকান, লজেন্সের বয়াম) research/elements.js-এ (২০২৬-১২-১৭)।
// মেঘলার হাতে চাবি: 'hold' ভঙ্গির হাতের কাছে (চরিত্রের নিজের মাপে)
const keyInHand=()=>doorKey(258,214,.34,-20);
// দুটো মোড়ানো লজেন্স (ফ্ল্যাশব্যাক)
const candy=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 l-22 -16 v32Z M30 0 l22 -16 v32Z" fill="${c}" stroke="#3a2e26" stroke-width="4"/><ellipse rx="32" ry="22" fill="${c}" stroke="#3a2e26" stroke-width="5"/><path d="M-14 -8 q14 -8 28 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></g>`;
// ফ্ল্যাশব্যাকের ঘর: পর্ব ১-এর flashTable-এর একই ঘর (জানলা, তাক), টেবিল ছাড়া
const flashRoom=()=>`<rect width="1080" height="1920" fill="#e6cfa0"/>${rect(0,1380,1080,540,'#9b7448')}${rect(0,1330,1080,50,'#bd9a64')}
  <rect x="660" y="300" width="300" height="400" fill="#cfe4e8"/><circle cx="880" cy="400" r="40" fill="#f6d77a"/><path d="M660 600 q80 -90 160 -30 q70 -60 140 10 V700 H660Z" fill="#8fae7d"/><path d="M660 650 q100 -50 300 -10 V700 H660Z" fill="#6f9060"/><path d="M810 300 V700 M660 500 H960" stroke="#7a5a3a" stroke-width="8"/><rect x="660" y="300" width="300" height="400" fill="none" stroke="#7a5a3a" stroke-width="14"/>${jarShelf(120,640)}`;
Object.assign(SHOTS,{
 // হুক: সন্ধের গলি, বাপের বাড়ির দরজা, মেঘলার হাতে চাবি। "চোরের মতো"-তে (k1) চমকে তাকানো, চাবিতে লাল বৃত্ত
 hookDoor:st=>`${alleyEvening()}${houseDoor(760,1262)}
  ${shadow(360,1740,290)}${at(C('meghla',st.k?'surprised':'neutral',Object.assign({},st,{pose:'hold'}))+keyInHand(),360,1740,1.95)}
  ${st.k>=1?`<circle cx="${360-145*1.95+258*1.95}" cy="${1740-506*1.95+214*1.95}" r="70" fill="none" stroke="#ff3d3d" stroke-width="10"/>`:''}`,
 // সকালের মিথ্যে: পর্ব ১-২-এর একই বসার ঘর (সোফা, বিয়ের ছবি, তাক, ফুলদানি, কার্পেট)। k1 "প্রথম মিথ্যে": মেঘলার মুখ নামে; k2 "যে নিজে লুকোয়": শুভ চোখ সরায়
 morningLie:st=>`${teaRoom()}
  ${shadow(330,1740,290)}${at(C('meghla',st.k>=1?'sad':'smile',st),330,1740,1.95)}
  ${shadow(790,1740,290)}${at(C('shuvo',st.k>=2?'sad':'smile',st),790,1740,1.95,true)}`,
 // গলির মোড়ের মুদির দোকান (চওড়া)
 shopWide:st=>`${alleyEvening()}${groceryShop(600,1262)}${shadow(250,1740,280)}${at(C('meghla',st.k?'smile':'neutral',st),250,1740,1.9)}`,
 // ফ্ল্যাশব্যাক: বাবা ছোট মেঘলার হাতে দুটো লজেন্স দেন (পর্ব ১-এর ফ্ল্যাশব্যাকের ঘর আর ছোট মেঘলা)
 flashLozenge:st=>`${flashRoom()}${shadow(330,1600,230)}${at(C('baba','smile',st),330,1620,1.8)}${shadow(790,1600,200)}${at(C('girl',st.k?'smile':'neutral',st),790,1640,2.5,true)}
  <circle cx="540" cy="1290" r="${st.k?110:0}" fill="#fff3c9" opacity=".6"/>${candy(505,1285,'#e64980',st.k?1.15:1)}${candy(585,1300,'#fa8c16',st.k?1.15:1)}`,
 // দোকানের সামনে মেঘলা, ফিসফিস (কাছ থেকে)
 shopClose:st=>`${alleyEvening()}${groceryShop(600,1262)}${shadow(360,1740,290)}${at(C('meghla','smile',st),360,1740,1.95)}`,
 todo:st=>`<rect width="1080" height="1920" fill="#2a2636"/><text x="540" y="960" font-size="60" text-anchor="middle" fill="#fff3d6" font-weight="700">পরের অংশ তৈরি হচ্ছে</text>`,
});
// ---------------- বাকি শট (২০২৬-১২-১৭) ----------------
// বাপের বাড়ির করিডর (মেঘলার ফ্ল্যাটের হলওয়ে থেকে আলাদা): বাঁয়ে বাবার ঘরের আধখোলা দরজা থেকে আলো, উঁচুতে বাঁধানো ছবি, ডানে দেয়ালের গোড়ায় সবুজ টব
const babaHall=()=>`${rect(0,0,1080,1250,'#4a4560')}${rect(0,0,1080,64,'#38344c')}${rect(0,1250,1080,670,'#5a3a2a')}<path d="M0 1250H1080" stroke="#2a1d16" stroke-width="6"/>
<rect x="60" y="330" width="330" height="920" fill="#f2c56a"/><path d="M390 330 L250 380 V1210 L390 1250Z" fill="#7a4a32" stroke="#3a2e26" stroke-width="6"/><circle cx="276" cy="820" r="12" fill="#e2b43c"/>
<path d="M60 1250 L390 1250 L640 1700 L-200 1700Z" fill="#f2c56a" opacity=".16"/>
<g transform="translate(620 300)"><rect width="200" height="150" fill="#f3e9d2" stroke="#8a5a3c" stroke-width="10"/><circle cx="70" cy="70" r="30" fill="#c98d1c"/><rect x="110" y="70" width="60" height="50" fill="#3d5a80"/></g>
<g transform="translate(960 1250) scale(.75) translate(-960 -1250)">${plantBasket(960,1250)}</g>`;
const alleyNight=()=>`${alleyEvening()}<rect width="1080" height="1260" fill="#1c2340" opacity=".42"/>`;
// বাবার ঘর (পর্ব ১-এর বাবার ঘরের জিনিস: বইয়ের তাক, ফ্রেমের ছবি) + দেয়ালঘড়ি উঁচুতে
const babaRoom=(h=8,m=40,night=false)=>`${rect(0,0,1080,1250,night?'#8a7a6a':'#d6b98f')}${rect(0,0,1080,64,'#b99668')}${rect(0,1190,1080,40,'#a98456')}${rect(0,1230,1080,690,'#7a4a32')}<path d="M0 1230H1080" stroke="#5e3624" stroke-width="6"/>${bookshelf()}${artFrame()}${clockAt(540,560,62,h,m)}${night?'<rect width="1080" height="1920" fill="#1c2340" opacity=".38"/>':''}`;
// বোর্ডের ওপরে দাঁড়ানো কয়েকটা গুটি (পাশ থেকে দেখা): কালো দিকে একটা ঘোড়ার জায়গায় অন্য গুটি (ঘোড়া মেঘলার আঁচলে)
const pawn=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0 h32 l-6 -10 h-20Z M-9 -10 q-3 -18 9 -26 q12 8 9 26Z" fill="${c}" stroke="#3a2e26" stroke-width="3"/><circle cy="-40" r="9" fill="${c}" stroke="#3a2e26" stroke-width="3"/></g>`;
const pieces=(x,y,w,set=true)=>{if(!set)return '';const c=w/8;let s='';[0,1,3,6,7].forEach(j=>s+=pawn(x+c*(j+.5),y,'#2b2833'));[2,4,5].forEach(j=>s+=pawn(x+c*(j+.5),y,'#f6efe1',.9));return s;};
// দরজার ফাঁক দিয়ে দেখা (দুপাশে অন্ধকার পাল্লা)
const doorGap=()=>`<rect x="0" y="0" width="80" height="1920" fill="#241d1a"/><rect x="1000" y="0" width="80" height="1920" fill="#241d1a"/><rect x="76" y="0" width="9" height="1920" fill="#f2c56a" opacity=".6"/><rect x="995" y="0" width="9" height="1920" fill="#f2c56a" opacity=".6"/>`;
const chessScene=(st,ex={})=>`${babaRoom(9,5)}${chairSide(190,1560,false,.9)}${chairSide(890,1560,true,.9)}
  ${shadow(300,1560,230)}${at(C('baba',ex.baba||'smile',st),300,1580,1.6)}${shadow(780,1560,230)}${at(C('shuvo',ex.shuvo||'neutral',st),780,1580,1.6,true)}
  ${chessTable(540,1580,640)}${chessBoard(330,1110,420,140)}${pieces(330,1110,420)}`;
// মায়ের হাতে দুটো কাপ (চরিত্রের নিজের মাপে, দুই হাতের কাছে)
const maCups=(shake)=>`<g transform="rotate(${shake?-7:0} 86 304)">${teaCup(86,304,.5)}</g><g transform="rotate(${shake?7:0} 204 304)">${teaCup(204,304,.5)}</g>${shake?`<path d="M58 270 q-8 -8 0 -16 M232 270 q8 -8 0 -16" stroke="#3a2e26" stroke-width="3" fill="none"/>`:''}`;
const girlBust=(cx,cy,r)=>`<clipPath id="gb${cx}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f1e4cf"/><g clip-path="url(#gb${cx})"><!--CH--><g transform="translate(${cx} ${cy+20}) scale(${1.45*r/150}) translate(-145 -300)">${C('girl','smile',{talk:null,blink:false})}</g><!--/CH--></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff3d6" stroke-width="9"/>`;
const KXs=(x,sc)=>x+(204-145)*sc, KYs=(f,sc)=>f-(506-326)*sc;
Object.assign(SHOTS,{
 // দরজায় শুভর জুতো (k1), ওপরের জানলায় আলো (k2), চাবি ঘোরানো (k3)
 doorShoes:st=>`${alleyNight()}<rect x="340" y="300" width="440" height="330" fill="#cdb08a" stroke="#3a2e26" stroke-width="6"/><path d="M320 300 H800" stroke="#8a5a3c" stroke-width="16"/><rect x="500" y="462" width="120" height="124" fill="#ffd98a" stroke="#3a2e26" stroke-width="6"/><path d="M560 462V586" stroke="#3a2e26" stroke-width="4"/><circle cx="560" cy="524" r="${st.k>=2?110:0}" fill="#ffe9a8" opacity=".35"/>${houseDoor(560,1262)}${shoesPair(680,1250,1.0)}
  ${st.k>=1&&st.k<3?`<circle cx="686" cy="1232" r="88" fill="none" stroke="#ff3d3d" stroke-width="10"/>`:''}${st.k>=2&&st.k<3?`<circle cx="560" cy="524" r="90" fill="none" stroke="#ff3d3d" stroke-width="10"/>`:''}
  ${shadow(300,1740,280)}${at(C('meghla',st.k>=3?'neutral':'sad',Object.assign({},st,{pose:st.k>=3?'hold':''}))+(st.k>=3?keyInHand():''),300,1740,1.95)}`,
 // অন্ধকার করিডর: বাবার গলা আগে (আধখোলা দরজা থেকে আলো), মেঘলা শোনে
 corridorVoice:st=>`${babaHall()}${shadow(700,1740,280)}${at(C('meghla',st.k?'surprised':'sad',st),700,1740,1.95,true)}`,
 // দরজার ফাঁক দিয়ে: বাবা আর শুভ দাবায়; শুভ কালোর দিকে, মেঘলার পুরোনো চেয়ারে (k1)
 chessPeek:st=>`${chessScene(st,{baba:st.k>=2?'smile':'neutral',shuvo:st.talk==='shuvo'?'surprised':'neutral'})}${st.k===1?`<circle cx="890" cy="1400" r="110" fill="none" stroke="#ff3d3d" stroke-width="10"/>`:''}${doorGap()}`,
 // বাবার গর্ব: "মেঘলার কাঁটা" (k1-এ স্মৃতির বুদবুদে ছোট মেঘলা)
 babaBoast:st=>`${babaRoom(9,8)}${chairSide(120,1560,false,.9)}${shadow(500,1740,300)}${at(C('baba','smile',st),500,1740,2.0)}
  ${st.k>=1?`<circle cx="650" cy="900" r="16" fill="#fff3e0" stroke="#3a2e26" stroke-width="5"/><circle cx="690" cy="940" r="22" fill="#fff3e0" stroke="#3a2e26" stroke-width="5"/>${girlBust(790,1060,115)}`:''}`,
 // মেঘলার গলা আটকে আসে; পেছন থেকে মা (k1), হাতে দু কাপ চা, কাপ কাঁপে (k2)
 maTea:st=>`${babaHall()}${shadow(330,1740,280)}${at(C('meghla',st.k>=1?'surprised':'teary',st),330,1740,1.95)}
  ${st.k>=1?`${shadow(800,1740,280)}${at(C('ma',st.k>=2?'surprised':'neutral',st)+maCups(st.k>=2),800,1740,1.95,true)}`:''}`,
 // রান্নাঘর (পর্ব ১-এর মায়ের রান্নাঘর, একই জিনিস একই জায়গায়): মা গলা নামিয়ে বলেন
 kitchenTalk:st=>`${kitchen()}${shadow(330,1740,280)}${at(C('meghla',st.talk==='meghla'?'sad':'teary',st),330,1740,1.95)}${shadow(790,1740,280)}${at(C('ma',st.talk==='ma'?'neutral':'sad',st),790,1740,1.95,true)}`,
 // ফ্ল্যাশব্যাক: রাতে বাবা একা, বোর্ড সাজানো, কালো গুটি ফাঁকা চেয়ারের দিকে; k1 "দশটা": ঘড়িতে ১০টা, বোর্ড খালি
 flashEmptyChair:st=>`${babaRoom(st.k?10:9,st.k?0:20,true)}${chairSide(190,1560,false,.9)}${chairSide(890,1560,true,.9)}
  ${shadow(300,1560,230)}${at(C('baba','sad',st),300,1580,1.6)}${chessTable(540,1580,640)}${chessBoard(330,1110,420,140)}${pieces(330,1110,420,!st.k)}
  ${st.k?`<rect x="430" y="1196" width="220" height="44" rx="6" fill="#6a4630" stroke="#3a2e26" stroke-width="5"/>`:''}`,
 // ফ্ল্যাশব্যাক: জ্বরে মেঘলা (কপালে জলপট্টি) শুভর হাতে অ্যালবাম দেয়
 flashAlbum:st=>`${teaRoom()}${shadow(330,1740,290)}${at(C('meghla','sad',Object.assign({},st,{pose:'hold'}))+`<rect x="104" y="58" width="64" height="16" rx="6" fill="#f6f1e6" stroke="#9aa6a8" stroke-width="2"/>`+albumBook(262,214,.5,-8),330,1740,1.95)}${shadow(790,1740,290)}${at(C('shuvo','neutral',st),790,1740,1.95,true)}`,
 // ফ্ল্যাশব্যাক: শুভ বাবার ঘরের দরজায় দাঁড়িয়ে ফাঁকা চেয়ার দেখে
 flashChairSeen:st=>`${babaRoom(9,30)}${chairSide(880,1560,true,.9)}${chessTable(620,1580,560)}${chessBoard(430,1110,380,124)}${pieces(430,1110,380)}${shadow(250,1740,280)}${at(C('shuvo','surprised',st),250,1740,1.95)}
  <circle cx="880" cy="1400" r="110" fill="none" stroke="#ff3d3d" stroke-width="10"/>`,
 // মা বলে যান (একই রান্নাঘর)
 kitchenTalk2:st=>SHOTS.kitchenTalk(st),
 // মেঘলা রান্নাঘরের দেয়ালে পিঠ ঠেকিয়ে, হাত আঁচলের গিঁটে; পাশের ঘর থেকে বাবার গলা
 wallKnot:st=>`${kitchen()}${shadow(420,1740,300)}${at(C('meghla',st.k?'surprised':'teary',st),420,1740,2.1)}${anchalKnight(KXs(420,2.1),KYs(1740,2.1))}`,
 // আঁচলের গিঁটের ক্লোজ-আপ (ভেতরে ঘোড়া); "কেন?"-তে লাল প্রশ্নচিহ্ন
 knotClose:st=>`<rect width="1080" height="1920" fill="#e3a62a"/><path d="M0 1500 Q540 1420 1080 1500 V1920 H0Z" fill="#7b1e3e"/><path d="M0 1520 Q540 1440 1080 1520" stroke="#e2b43c" stroke-width="12" fill="none"/>
  <g transform="translate(540 760) scale(3)"><path d="M0 0 q-4 14 2 26" stroke="#3a2e26" stroke-width="4" fill="none"/><circle r="13" fill="#7b1e3e" stroke="#3a2e26" stroke-width="4"/><path d="M-4 8 l-12 16 M4 8 l10 16" stroke="#7b1e3e" stroke-width="7" stroke-linecap="round"/></g>
  ${knightAt(552,1110,1.0,4)}${vignette(.45)}
  ${st.k?`<text x="860" y="1100" font-size="300" text-anchor="middle" fill="#e53935" font-weight="900" stroke="#fff3d6" stroke-width="14" paint-order="stroke">?</text>`:''}`,
});
SHOTS.card=st=>`<rect width="1080" height="1920" fill="#1c1a24"/><circle cx="540" cy="900" r="760" fill="#2a2636" opacity=".6"/>
  <text x="540" y="350" font-size="112" text-anchor="middle" fill="#fff3d6" font-weight="900">কী হলো?</text>
  <clipPath id="cdP3"><rect x="440" y="800" width="580" height="480" rx="34"/></clipPath>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="#27304f"/>
  <g clip-path="url(#cdP3)"><circle cx="700" cy="940" r="300" fill="#f6d77a" opacity=".16"/>${at(C('baba','sad',st),590,1690,1.8)}${chairSide(900,1300,true,.75)}<rect x="440" y="800" width="580" height="480" fill="#0e0c16" opacity=".18"/></g>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="none" stroke="#fff3d6" stroke-width="8"/>
  <clipPath id="cdM3"><circle cx="300" cy="720" r="240"/></clipPath>
  <circle cx="300" cy="720" r="240" fill="#e9dcc6"/><g clip-path="url(#cdM3)">${at(C('meghla','teary',st),300,1720,2.6)}</g><circle cx="300" cy="720" r="240" fill="none" stroke="#fff3d6" stroke-width="10"/>
  <text x="620" y="700" font-size="280" text-anchor="middle" fill="#e53935" font-weight="900" stroke="#fff3d6" stroke-width="10" paint-order="stroke" transform="rotate(10 620 600)">?</text>
  <text x="540" y="1420" font-size="80" text-anchor="middle" fill="#fff3d6" font-weight="900">জানতে চোখ রাখুন</text><text x="540" y="1545" font-size="110" text-anchor="middle" fill="#ffc93c" font-weight="900">শেষ পর্ব</text>`;
