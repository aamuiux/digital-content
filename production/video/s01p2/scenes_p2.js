// S01 P2 নতুন দৃশ্য (scenes.js-এর পরে লোড হয়)। প্রতিটা শট = function(st) -> svg (1080x1920)। st: {talk, blink, k}
const teaCup=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 -30 H34 V6 Q34 40 0 40 Q-34 40 -34 6Z" fill="#fff6e6" stroke="#3a2e26" stroke-width="5"/><path d="M34 -16 q26 0 22 22 q-4 14 -24 14" fill="none" stroke="#3a2e26" stroke-width="5"/><ellipse cx="0" cy="-30" rx="34" ry="8" fill="#c98f5e" stroke="#3a2e26" stroke-width="4"/></g>`;
const knightAt=(cx,cy,s=.62,rot=-6)=>`<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(-180 -340)">${knightPath}</g>`;
const pillStrip=(cx,cy,s=1)=>{const w=520,h=300;let pk='';for(let r=0;r<2;r++)for(let c=0;c<3;c++){const x=-w/2+30+c*160,y=-h/2+34+r*100;pk+=`<rect x="${x}" y="${y}" width="140" height="84" rx="22" fill="#e9f1f2" stroke="#7d8e94" stroke-width="5"/><ellipse cx="${x+70}" cy="${y+42}" rx="34" ry="20" fill="#f4f0e6" stroke="#3a2e26" stroke-width="4"/><path d="M${x+70} ${y+22} v40" stroke="#e0604a" stroke-width="5"/>`;}
 return `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="24" fill="#2f7fb0" stroke="#1f1713" stroke-width="6"/>${pk}<text x="0" y="${h/2-34}" font-size="30" text-anchor="middle" fill="#fff3d6" font-weight="700">প্রেশারের ওষুধ</text></g>`;};
const briefcase=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-70 0 v-34 q0 -22 22 -22 h96 q22 0 22 22 v34" fill="none" stroke="#3a2e26" stroke-width="12"/><rect x="-100" y="0" width="200" height="110" rx="10" fill="#6a4630" stroke="#3a2e26" stroke-width="6"/><rect x="-100" y="36" width="200" height="8" fill="#4a3020"/><rect x="-16" y="28" width="32" height="24" rx="4" fill="#c9962e" stroke="#3a2e26" stroke-width="4"/></g>`;
const bust=(cx,cy,r,fn,ring)=>{const id='bu'+cx+'_'+cy;return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f1e4cf"/><g clip-path="url(#${id})"><!--CH--><g transform="translate(${cx} ${cy+10*r/150}) scale(${1.95*r/150}) translate(-136 -104)">${fn()}</g><!--/CH--></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ring||'#fff3d6'}" stroke-width="9"/>`;};
const holdCupArm=()=>`${teaCup(266,214,0.62)}`;
// চায়ের দৃশ্য = হুকের একই বসার ঘর (সোফা, বিয়ের ছবি, কার্পেট) + সোফার পাশে ফুলদানি।
// ph 0: মেঘলা কাপ এগিয়ে দেয়; ph 1: রাশেদ হাত বাড়িয়ে কাপ ধরে; ph 2: কাপ রাশেদের হাতে (২০২৬-১২-১৪, ব্যবহারকারী)
const teaRoom=()=>`${roomDay()}${sofa(248,1300)}${weddingPhoto(300,500,.78)}${rug(600,1690)}${floorVase(110,1300)}`;
const teaScene=(st,ph)=>`${teaRoom()}${shadow(330,1740,290)}${at(C('meghla',st.k?'smile':'neutral',Object.assign({},st,{pose:ph<2?'hold':''}))+(ph<2?holdCupArm():''),330,1740,1.95)}${shadow(790,1740,290)}${at(C('rashed','neutral',Object.assign({},st,{pose:ph>=1?'hold':''}))+(ph===2?teaCup(250,212,0.62):''),790,1740,1.95,true)}`;
Object.assign(SHOTS,{
 hookRoom:st=>`${roomDay()}${sofa(248,1300)}${weddingPhoto(300,500,.78)}${rug(600,1690)}
  ${shadow(330,1740,290)}${at(C('meghla',st.k?'sad':'neutral',st),330,1740,1.95)}${knightAt(330-145*1.95+92*1.95,1740-506*1.95+300*1.95,.62)}
  ${st.k>=1?`<circle cx="${330-145*1.95+92*1.95}" cy="${1740-506*1.95+300*1.95}" r="150" fill="none" stroke="#ff3d3d" stroke-width="12"/>`:''}
  ${shadow(790,1740,290)}${at(C('shuvo','neutral',st),790,1740,1.95,true)}`,
 teaWide:st=>teaScene(st,st.k?1:0),
 teaTwo:st=>teaScene(st,2),
 fourFaces:st=>{const card=(cx,cy,fn,show,label,ring)=>`<g opacity="${show?1:0}">${bust(cx,cy,150,fn,ring)}<text x="${cx}" y="${cy+204}" font-size="46" text-anchor="middle" fill="#3a2a22" font-weight="700">${label}</text></g>`;
  return `${roomDay()}${floorVase(900,1300)}`
  +card(250,600,()=>C('shuvo','smile',{talk:null,blink:false}),st.k>=1,'শুভ')
  +card(830,600,()=>C('ma','smile',{talk:null,blink:false}),st.k>=2,'মা')
  +card(250,1010,()=>C('baba','smile',{talk:null,blink:false}),st.k>=3,'বাবা')
  +card(830,1010,()=>C('rashed','neutral',{talk:null,blink:false}),st.k>=4,'রাশেদ')
  +card(540,1330,()=>C('meghla','sad',{talk:null,blink:false}),st.k>=5,'মেঘলা','#e53935')
  +(st.k>=5?`<text x="700" y="1200" font-size="150" font-weight="900" fill="#ffc93c" stroke="#1f1713" stroke-width="8" paint-order="stroke">?</text>`:'');},
 windowAlone:st=>`${roomDay()}${floorVase(140,1300)}${floorVase(900,1300)}${shadow(420,1740,290)}${at(C('meghla','sad',st),420,1740,1.95)}`,
 fearThink:st=>`${roomLight('think')}${floorVase(880,1300)}${shadow(420,1740,300)}${at(C('meghla',st.k?'neutral':'sad',Object.assign({},st,{pose:'chin'})),420,1740,2.1)}
  <rect x="640" y="1120" width="360" height="26" fill="#5a3a28"/><rect x="664" y="1146" width="16" height="120" fill="#5a3a28"/><rect x="960" y="1146" width="16" height="120" fill="#5a3a28"/>${chessBoard(660,1000,300,120)}`,
 bagNight:st=>`${roomNight(true)}${lampGlow(540,1000)}${briefcase(620,1186)}${shadow(420,1740,300)}${at(C('meghla',st.k?'surprised':'sad',Object.assign({},st,{pose:'hip'})),420,1740,2.15)}`,
 pillClose:st=>`${roomNight(true)}${lampGlow(540,1000)}${pillStrip(400,760,1.5)}`,
 maCall:st=>`${roomLight('phone')}${shadow(540,2000,360)}${at(phoneChar('meghla',st.talk==='meghla'?'neutral':'sad',st,'ma'),540,2060,3.3)}`,
 nightAwake:st=>SHOTS.meghlaNight(st),
 auntyCall:st=>`${roomLight('phone')}${shadow(540,2000,360)}${at(phoneChar('meghla',st.k?'surprised':'neutral',st,'aunty'),540,2060,3.3)}`,
 cliff:st=>`${roomLight('think')}${floorVase(960,1300)}${shadow(600,1740,330)}${at(C('meghla','sad',Object.assign({},st,{pose:'chin'})),600,1740,2.1)}
  <text x="250" y="1060" font-size="330" text-anchor="middle" fill="#ffc93c" font-weight="900" stroke="#0a1218" stroke-width="18" paint-order="stroke">?</text>`,
 card:st=>`<rect width="1080" height="1920" fill="#1c1a24"/><circle cx="540" cy="900" r="760" fill="#2a2636" opacity=".6"/>
  <text x="540" y="350" font-size="112" text-anchor="middle" fill="#fff3d6" font-weight="900">কী হলো?</text>
  <clipPath id="cdP2"><rect x="440" y="800" width="580" height="480" rx="34"/></clipPath>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="#27304f"/>
  <g clip-path="url(#cdP2)"><circle cx="730" cy="940" r="300" fill="#f6d77a" opacity=".16"/>${at(C('baba','smile',st),700,1690,1.8)}
  <rect x="440" y="800" width="580" height="480" fill="#0e0c16" opacity=".18"/></g>
  <rect x="440" y="800" width="580" height="480" rx="34" fill="none" stroke="#fff3d6" stroke-width="8"/>
  <text x="700" y="905" font-size="120" text-anchor="middle" fill="#ffc93c" font-weight="900" stroke="#1c1a24" stroke-width="6" paint-order="stroke">?</text>
  <clipPath id="cdM2"><circle cx="300" cy="720" r="240"/></clipPath>
  <circle cx="300" cy="720" r="240" fill="#e9dcc6"/><g clip-path="url(#cdM2)">${at(C('meghla','sad',st),300,1720,2.6)}</g><circle cx="300" cy="720" r="240" fill="none" stroke="#fff3d6" stroke-width="10"/>
  <text x="620" y="700" font-size="280" text-anchor="middle" fill="#e53935" font-weight="900" stroke="#fff3d6" stroke-width="10" paint-order="stroke" transform="rotate(10 620 600)">?</text>
  <text x="540" y="1420" font-size="80" text-anchor="middle" fill="#fff3d6" font-weight="900">জানতে চোখ রাখুন</text><text x="540" y="1545" font-size="110" text-anchor="middle" fill="#ffc93c" font-weight="900">পর্ব ৩</text>`,
});
