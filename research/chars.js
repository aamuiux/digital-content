// Shared character renderer — Meghla & Shuvo story. One source of truth for every frame.
const P = {
  meghla: { skin:'#dba27c', skinSh:'#c4865f', hair:'#2a1916', sari:'#e3a62a', sariSh:'#c98d1c', border:'#7b1e3e', blouse:'#7b1e3e', lip:'#a8434a' },
  shuvo:  { skin:'#c48b62', skinSh:'#a9714b', hair:'#1c1512', shirt:'#6e7f3e', shirtSh:'#58672f', pant:'#33363f', lip:'#7d4535' },
  ma:     { skin:'#c99570', skinSh:'#ad7a55', hair:'#56565c', grey:'#b3b3b8', sari:'#9293bd', sariSh:'#7b7ca6', border:'#3f416b', lip:'#8e4444' },
  ink:'#2a1d18'
};

// ---------- faces ----------
function eyes(x1,x2,y,expr,ink){
  const e = {
    neutral:`<ellipse cx="${x1}" cy="${y}" rx="4.6" ry="5.4" fill="${ink}"/><ellipse cx="${x2}" cy="${y}" rx="4.6" ry="5.4" fill="${ink}"/><circle cx="${x1+1.5}" cy="${y-2}" r="1.4" fill="#fff"/><circle cx="${x2+1.5}" cy="${y-2}" r="1.4" fill="#fff"/>`,
    smile:`<path d="M${x1-6} ${y+1} q6 -7 12 0M${x2-6} ${y+1} q6 -7 12 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    sad:`<ellipse cx="${x1}" cy="${y+1}" rx="4.4" ry="4.6" fill="${ink}"/><ellipse cx="${x2}" cy="${y+1}" rx="4.4" ry="4.6" fill="${ink}"/><path d="M${x1-7} ${y-3} q7 -3 14 0M${x2-7} ${y-3} q7 -3 14 0" stroke="${ink}" stroke-width="2" fill="none"/>`,
    surprised:`<circle cx="${x1}" cy="${y}" r="5.4" fill="${ink}"/><circle cx="${x2}" cy="${y}" r="5.4" fill="${ink}"/><circle cx="${x1+1.6}" cy="${y-2}" r="1.6" fill="#fff"/><circle cx="${x2+1.6}" cy="${y-2}" r="1.6" fill="#fff"/>`,
    teary:`<ellipse cx="${x1}" cy="${y}" rx="5" ry="5.6" fill="${ink}"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="5.6" fill="${ink}"/><circle cx="${x1+1.6}" cy="${y-2}" r="2" fill="#fff"/><circle cx="${x2+1.6}" cy="${y-2}" r="2" fill="#fff"/><path d="M${x1-5} ${y+6} q-3 10 0 16 q3 -6 0 -16Z M${x2+5} ${y+6} q3 10 0 16 q-3 -6 0 -16Z" fill="#9fd0e6" opacity=".9"/>`,
    closed:`<path d="M${x1-6} ${y} q6 5 12 0M${x2-6} ${y} q6 5 12 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };
  return e[expr]||e.neutral;
}
function brows(x1,x2,y,expr,col){
  const t = {neutral:[0,0],smile:[-1,-1],sad:[4,-4],surprised:[-4,-4],teary:[4,-4],closed:[2,-2],hurt:[3,-3]}[expr]||[0,0];
  // t[0]: inner end shift (sad lifts inner end)
  return `<path d="M${x1-9} ${y+2} Q${x1} ${y-3} ${x1+8} ${y+(expr==='sad'||expr==='teary'?-4:0)}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M${x2-8} ${y+(expr==='sad'||expr==='teary'?-4:0)} Q${x2} ${y-3} ${x2+9} ${y+2}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    .replace(/Q(\S+) (\S+)/g,(m,a,b)=>`Q${a} ${(+b)+(expr==='surprised'?-4:0)}`);
}
function mouth(x,y,expr,lip){
  const m = {
    neutral:`<path d="M${x-7} ${y} Q${x} ${y+4} ${x+7} ${y}" stroke="${lip}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    smile:`<path d="M${x-11} ${y-2} Q${x} ${y+12} ${x+11} ${y-2} Q${x} ${y+4} ${x-11} ${y-2}Z" fill="${lip}"/>`,
    sad:`<path d="M${x-7} ${y+4} Q${x} ${y-2} ${x+7} ${y+4}" stroke="${lip}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    surprised:`<ellipse cx="${x}" cy="${y+2}" rx="4.5" ry="6" fill="${lip}"/>`,
    teary:`<path d="M${x-8} ${y+3} Q${x} ${y-1} ${x+8} ${y+3}" stroke="${lip}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    closed:`<path d="M${x-9} ${y} Q${x} ${y+8} ${x+9} ${y}" stroke="${lip}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };
  return m[expr]||m.neutral;
}
const blush=(x1,x2,y,o=.45)=>`<ellipse cx="${x1}" cy="${y}" rx="9" ry="5.5" fill="#e9806f" opacity="${o}"/><ellipse cx="${x2}" cy="${y}" rx="9" ry="5.5" fill="#e9806f" opacity="${o}"/>`;

// Sleeve that follows the exact curve of an arm (quadratic split at t), so sleeve and arm never separate.
function sleeveOn(p0,p1,p2,t,w,col,cuff){
  const q1=[p0[0]+t*(p1[0]-p0[0]), p0[1]+t*(p1[1]-p0[1])];
  const e=[(1-t)*(1-t)*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0], (1-t)*(1-t)*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]];
  const d=[2*(1-t)*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]), 2*(1-t)*(p1[1]-p0[1])+2*t*(p2[1]-p1[1])];
  const L=Math.hypot(d[0],d[1]), n=[-d[1]/L*w/2, d[0]/L*w/2];
  return `<path d="M${p0[0]} ${p0[1]} Q${q1[0].toFixed(1)} ${q1[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="butt"/>
  <circle cx="${p0[0]}" cy="${p0[1]}" r="${w/2}" fill="${col}"/>
  ${cuff?`<path d="M${(e[0]-n[0]).toFixed(1)} ${(e[1]-n[1]).toFixed(1)} L${(e[0]+n[0]).toFixed(1)} ${(e[1]+n[1]).toFixed(1)}" stroke="${cuff}" stroke-width="2.6" stroke-linecap="round"/>`:''}`;
}

// ---------- MEGHLA ----------
// মেঘলার ডান হাতের ভঙ্গি (ডান কাঁধের সেলাই (182,184) থেকে শুরু, কনুই বেঁকে): hold = কাপ, chin = মুখে হাত (ভাবনা), hip = কোমরে হাত
const ARM_POSES={
  hold:{e:[212,246],h:[250,232]},
  chin:{e:[228,224],h:[190,164]},
  hip:{e:[228,246],h:[198,294]},
  phone:{e:[236,250],h:[205,134]},
  bag:{e:[216,236],h:[242,254]}
};
function holdArm(blouse,cuff,skin,pose){
  const P=ARM_POSES[pose]||ARM_POSES.hold, e=P.e, h=P.h;
  return {
    skin:`<path d="M182 184 Q${(182+e[0])/2+4} ${(184+e[1])/2-8} ${e[0]} ${e[1]} L${h[0]} ${h[1]}" stroke="${skin}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    sleeve:sleeveOn([182,184],[(182+e[0])/2,(184+e[1])/2-8],e,.28,22,blouse,cuff),
    hand:`<circle cx="${h[0]+2}" cy="${h[1]-2}" r="9" fill="${skin}"/>`
  };
}
function meghla(expr='neutral', outfit='daily', pose=''){
  if(outfit==='young') return meghlaYoung(expr);
  if(outfit==='child') return meghlaChild(expr);
  const c=P.meghla, k=P.ink, bridal=outfit==='bridal';
  const hold = !!ARM_POSES[pose]; const HOLD = hold ? holdArm(c.blouse,bridal?'#e2b43c':c.border,c.skin,pose) : null;
  const sari = bridal?'#b51f32':c.sari, sariSh = bridal?'#8f1726':c.sariSh, bd = bridal?'#e2b43c':c.border;
  return `<g>
  <!-- braid behind -->
  ${bridal?'':`<path d="M171 118 Q196 170 184 236 Q178 270 186 300" stroke="${c.hair}" stroke-width="19" fill="none" stroke-linecap="round"/>
  <path d="M176 150 l12 8M180 180 l12 8M181 210 l12 8M180 240 l12 8M182 270 l11 7" stroke="#4a302a" stroke-width="2.4"/>
  <path d="M180 302 l-6 26M186 302 l0 28M192 302 l6 26" stroke="#c63c36" stroke-width="4" stroke-linecap="round"/><rect x="176" y="296" width="18" height="8" rx="3" fill="#c63c36"/>`}
  <!-- feet -->
  <ellipse cx="128" cy="512" rx="16" ry="6" fill="${c.skinSh}"/><ellipse cx="160" cy="512" rx="16" ry="6" fill="${c.skinSh}"/>
  <!-- sari skirt -->
  <path d="M98 270 Q144 258 190 270 L210 506 L78 506Z" fill="${sari}"/>
  <path d="M120 290 L112 504M144 290 L144 504M168 290 L176 504" stroke="${sariSh}" stroke-width="5" opacity=".7"/>
  <path d="M78 506 L210 506 L207 484 L81 484Z" fill="${bd}"/>
  ${[0,1,2,3,4,5].map(i=>`<circle cx="${92+i*21}" cy="495" r="3" fill="${bridal?'#b51f32':'#e3a62a'}"/>`).join('')}
  <!-- torso / blouse -->
  <path d="M104 176 Q144 162 184 176 L190 276 L98 276Z" fill="${bridal?'#8f1726':c.blouse}"/>
  <!-- pallu over left shoulder -->
  <path d="M106 178 L132 172 L196 300 L186 420 L150 300Z" fill="${sari}"/>
  <path d="M106 178 L120 175 L190 312 L180 318Z" fill="${bd}"/>
  ${bridal?`<path d="M100 120 Q144 60 188 120 L206 300 L190 300 Q180 170 144 150 Q108 170 98 300 L82 300Z" fill="${sari}" opacity=".92"/><path d="M100 122 Q144 66 188 122" stroke="${bd}" stroke-width="5" fill="none"/>`:''}
  <!-- arms -->
  <path d="M106 184 Q82 240 92 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
  ${hold?HOLD.skin:`<path d="M182 184 Q206 240 196 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>`}
  <!-- blouse cap sleeves, on top of the arms -->
  ${sleeveOn([106,184],[82,240],[92,300],.28,22,bridal?'#8f1726':c.blouse,bd)}
  ${hold?HOLD.sleeve:sleeveOn([182,184],[206,240],[196,300],.28,22,bridal?'#8f1726':c.blouse,bd)}
  <!-- pallu drapes OVER the left shoulder sleeve -->
  <defs><clipPath id="palluShoulder"><rect x="60" y="150" width="100" height="74"/></clipPath></defs><g clip-path="url(#palluShoulder)"><path d="M106 178 L132 172 L196 300 L186 420 L150 300Z" fill="${sari}"/><path d="M106 178 L120 175 L190 312 L180 318Z" fill="${bd}"/></g>
  <circle cx="92" cy="306" r="9" fill="${c.skin}"/>${hold?HOLD.hand:`<circle cx="196" cy="306" r="9" fill="${c.skin}"/>`}
  <!-- glass bangles -->
  <rect x="83" y="281" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/><rect x="83" y="284.5" width="18" height="2.6" rx="1.3" fill="#e2b43c"/><rect x="83" y="288" width="18" height="2.6" rx="1.3" fill="#3f7f6a"/><rect x="83" y="291.5" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/>
  ${hold?'':`<rect x="187" y="281" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/><rect x="187" y="284.5" width="18" height="2.6" rx="1.3" fill="#e2b43c"/><rect x="187" y="288" width="18" height="2.6" rx="1.3" fill="#3f7f6a"/><rect x="187" y="291.5" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/>`}
  <!-- neck + head -->
  <path d="M134 138 h20 v34 h-20Z" fill="${c.skinSh}"/>
  ${bridal?`<!-- bridal jewellery: choker + long necklace with pendant -->
  <path d="M131 158 Q144 172 157 158" stroke="#e2b43c" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${[0,1,2,3,4].map(i=>{const t=i/4,x=131+26*t,y=158+14*4*t*(1-t)*0.95+2;return `<circle cx="${x}" cy="${y+3}" r="2.2" fill="#b51f32"/>`}).join('')}
  <path d="M120 178 Q144 222 168 178" stroke="#e2b43c" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M120 178 Q144 222 168 178" stroke="#f4d77a" stroke-width="1.4" stroke-dasharray="2 4" fill="none"/>
  <path d="M144 198 l9 12 l-9 14 l-9 -14Z" fill="#e2b43c"/><circle cx="144" cy="211" r="4" fill="#b51f32"/>`:''}
  <ellipse cx="144" cy="100" rx="46" ry="52" fill="${c.skin}"/>
  <ellipse cx="98" cy="106" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="190" cy="106" rx="6" ry="10" fill="${c.skinSh}"/>
  <circle cx="98" cy="120" r="4" fill="#e2b43c"/><circle cx="190" cy="120" r="4" fill="#e2b43c"/>
  <!-- hair: middle parting, tucked behind ears -->
  <path d="M96 104 Q90 44 144 42 Q198 44 192 104 Q186 74 150 62 L144 58 L138 62 Q102 74 96 104Z" fill="${c.hair}"/>
  ${brows(126,162,84,expr,c.hair)}
  ${eyes(126,162,100,expr,k)}
  <path d="M144 106 q-3 9 0 12" stroke="${c.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="139" cy="116" r="1.8" fill="#e2b43c"/>
  ${blush(112,176,118,expr==='teary'||expr==='sad'?.6:.42)}
  ${mouth(144,130,expr,c.lip)}
  ${bridal?`<circle cx="144" cy="72" r="4.2" fill="#b51f32"/>`:''}
  </g>`;
}

// ---------- SHUVO ----------
function shuvo(expr='neutral', outfit='daily'){
  if(outfit==='young') return shuvoYoung(expr);
  const c=P.shuvo, k=P.ink, wed=outfit==='wedding';
  const top = wed?'#efe3c3':c.shirt, topSh = wed?'#d6c79f':c.shirtSh;
  return `<g>
  <rect x="116" y="330" width="25" height="172" fill="${wed?'#efe3c3':c.pant}"/><rect x="149" y="330" width="25" height="172" fill="${wed?'#efe3c3':c.pant}"/>
  <path d="M141 336 v160" stroke="#24262d" stroke-width="2" opacity="${wed?0:.5}"/>
  <ellipse cx="124" cy="508" rx="19" ry="7" fill="${wed?'#7a2a22':'#3b2a22'}"/><ellipse cx="166" cy="508" rx="19" ry="7" fill="${wed?'#7a2a22':'#3b2a22'}"/>
  <path d="M94 166 Q145 148 196 166 L202 ${wed?400:340} L88 ${wed?400:340}Z" fill="${top}"/>
  ${wed?`<path d="M145 166 v120" stroke="${topSh}" stroke-width="2"/>${[0,1,2].map(i=>`<circle cx="145" cy="${190+i*28}" r="3" fill="#b51f32"/>`).join('')}<path d="M100 330 Q145 350 190 330" stroke="${topSh}" stroke-width="3" fill="none"/>`
       :`<path d="M131 158 L145 186 L159 158 L152 152 L145 168 L138 152Z" fill="${topSh}"/><path d="M145 186 V340" stroke="${topSh}" stroke-width="2"/>${[0,1,2,3].map(i=>`<circle cx="145" cy="${204+i*32}" r="2.8" fill="#e9e1cc"/>`).join('')}<rect x="104" y="196" width="22" height="18" rx="2" fill="none" stroke="${topSh}" stroke-width="2"/>`}
  <!-- full sleeves with cuff (story: sleeve button) -->
  <path d="M96 172 Q70 230 80 300" stroke="${top}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="M194 172 Q220 230 210 300" stroke="${top}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <rect x="68" y="288" width="24" height="12" rx="3" fill="${topSh}"/><rect x="198" y="288" width="24" height="12" rx="3" fill="${topSh}"/>
  <circle cx="86" cy="294" r="2.6" fill="#e9e1cc"/><circle cx="216" cy="294" r="2.6" fill="#e9e1cc"/>
  <circle cx="80" cy="312" r="10" fill="${c.skin}"/><circle cx="210" cy="312" r="10" fill="${c.skin}"/>
  <path d="M135 126 h20 v34 h-20Z" fill="${c.skinSh}"/>
  <ellipse cx="145" cy="94" rx="44" ry="50" fill="${c.skin}"/>
  <ellipse cx="101" cy="100" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="189" cy="100" rx="6" ry="10" fill="${c.skinSh}"/>
  <!-- stubble -->
  <path d="M106 112 Q145 162 184 112 Q178 140 145 144 Q112 140 106 112Z" fill="#3a2b24" opacity=".22"/>
  <!-- side-parted wavy hair -->
  <path d="M100 96 Q94 36 150 38 Q198 42 190 96 Q186 66 166 58 Q150 70 120 62 Q106 72 100 96Z" fill="${c.hair}"/>
  <path d="M120 62 Q140 50 166 58" stroke="#3a2b24" stroke-width="2" fill="none"/>
  ${wed?`<path d="M100 56 L145 -4 L190 56 Q145 40 100 56Z" fill="#efe3c3"/><path d="M100 56 Q145 40 190 56" stroke="#e2b43c" stroke-width="4" fill="none"/><path d="M122 30 L168 30M132 16 L158 16" stroke="#e2b43c" stroke-width="2"/>`:''}
  ${brows(127,163,80,expr,c.hair)}
  <g stroke="${k}" stroke-width="2.8" fill="#ffffff22"><circle cx="127" cy="97" r="14"/><circle cx="163" cy="97" r="14"/></g><path d="M141 96 q4 -3 8 0M113 95 L102 92M177 95 L188 92" stroke="${k}" stroke-width="2.8" fill="none"/>
  ${eyes(127,163,97,expr,k)}
  <path d="M145 104 q-3 9 0 12" stroke="${c.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  
  ${mouth(145,128,expr,c.lip)}
  </g>`;
}

// ---------- YOUNG (pre-wedding, college days ~19-20 / ~23) ----------
// Same face, hair, braid, glasses as the adult designs so viewers recognise them; only clothes/props change.
const Y = {
  meghla:{ kameez:'#d9677f', kameezSh:'#bd526a', trim:'#e3a62a', churidar:'#f1e6d0', churSh:'#d9ccb0', dupatta:'#f0c23b', dupSh:'#d6a82a', bag:'#7a4a32', bagSh:'#5e3624' },
  shuvo: { shirt:'#3d6e9c', shirtSh:'#2f5a82', check:'#e9e1cc', jeans:'#4a5a78', jeansSh:'#3a4862', shoe:'#f4efe4', sole:'#8a8a94', strap:'#5a3a28' }
};
function meghlaYoung(expr='neutral'){
  const c=P.meghla, y=Y.meghla, k=P.ink;
  return `<g>
  <!-- braid behind (same as adult, red ribbon) -->
  <path d="M171 118 Q196 170 184 236 Q178 270 186 300" stroke="${c.hair}" stroke-width="19" fill="none" stroke-linecap="round"/>
  <path d="M176 150 l12 8M180 180 l12 8M181 210 l12 8M180 240 l12 8M182 270 l11 7" stroke="#4a302a" stroke-width="2.4"/>
  <path d="M180 302 l-6 26M186 302 l0 28M192 302 l6 26" stroke="#c63c36" stroke-width="4" stroke-linecap="round"/><rect x="176" y="296" width="18" height="8" rx="3" fill="#c63c36"/>
  <!-- dupatta tails hanging behind both shoulders -->
  <path d="M92 178 L76 360 L98 364 L108 186Z" fill="${y.dupSh}"/><path d="M196 178 L212 360 L190 364 L180 186Z" fill="${y.dupSh}"/>
  <!-- flat sandals + feet -->
  <ellipse cx="128" cy="512" rx="17" ry="6" fill="#8a3a2a"/><ellipse cx="160" cy="512" rx="17" ry="6" fill="#8a3a2a"/>
  <ellipse cx="128" cy="508" rx="12" ry="5" fill="${c.skinSh}"/><ellipse cx="160" cy="508" rx="12" ry="5" fill="${c.skinSh}"/>
  <!-- churidar legs with ankle gathers -->
  <path d="M116 400 H141 L138 506 H120Z" fill="${y.churidar}"/><path d="M147 400 H172 L168 506 H150Z" fill="${y.churidar}"/>
  ${[470,480,490].map(v=>`<path d="M121 ${v} q8 4 16 0M151 ${v} q8 4 16 0" stroke="${y.churSh}" stroke-width="2" fill="none"/>`).join('')}
  <!-- kameez (knee length, side slits) -->
  <path d="M104 176 Q144 162 184 176 L194 290 L210 430 L78 430 L94 290Z" fill="${y.kameez}"/>
  <path d="M94 330 L86 430 M194 330 L202 430" stroke="${y.kameezSh}" stroke-width="3"/>
  <path d="M78 430 L210 430 L208 416 L80 416Z" fill="${y.trim}"/>
  ${[0,1,2,3,4,5].map(i=>`<circle cx="${94+i*20}" cy="423" r="2.6" fill="${y.kameezSh}"/>`).join('')}
  ${[[118,300],[160,320],[130,360],[176,380],[106,392],[150,270]].map(([a,b])=>`<path d="M${a} ${b} l4 -6 l4 6 l-4 6Z" fill="${y.trim}" opacity=".85"/>`).join('')}
  <!-- neckline -->
  <path d="M130 170 Q144 190 158 170" stroke="${y.trim}" stroke-width="4" fill="none"/>
  <!-- arms -->
  <path d="M106 184 Q82 240 92 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M182 184 Q206 240 196 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <!-- three-quarter kameez sleeves follow the arm curve -->
  ${sleeveOn([106,184],[82,240],[92,300],.62,25,y.kameezSh,'')}${sleeveOn([182,184],[206,240],[196,300],.62,25,y.kameezSh,'')}
  ${sleeveOn([106,184],[82,240],[92,300],.6,20,y.kameez,y.trim)}
  ${sleeveOn([182,184],[206,240],[196,300],.6,20,y.kameez,y.trim)}
  <circle cx="92" cy="306" r="9" fill="${c.skin}"/><circle cx="196" cy="306" r="9" fill="${c.skin}"/>
  <!-- a few glass bangles (fewer than adult) -->
  <rect x="83" y="286" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/><rect x="83" y="289.5" width="18" height="2.6" rx="1.3" fill="#3f7f6a"/>
  <rect x="187" y="286" width="18" height="2.6" rx="1.3" fill="#7b1e3e"/><rect x="187" y="289.5" width="18" height="2.6" rx="1.3" fill="#3f7f6a"/>
  <!-- dupatta drape across the chest (over the shoulders) -->
  <path d="M100 176 Q144 236 188 176 L196 188 Q144 258 92 188Z" fill="${y.dupatta}"/>
  <path d="M96 184 Q144 248 192 184" stroke="${y.dupSh}" stroke-width="2.4" fill="none" stroke-dasharray="3 5"/>
  <!-- cloth jhola bag strap (right shoulder -> left hip) + bag -->
  <path d="M180 178 L96 330" stroke="${y.bagSh}" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(66 318)"><rect width="54" height="50" rx="6" fill="${y.bag}"/><path d="M0 14 H54" stroke="${y.bagSh}" stroke-width="3"/><path d="M14 26 h26 M14 34 h18" stroke="#e3a62a" stroke-width="3" stroke-linecap="round"/></g>
  <!-- neck + head (identical to adult daily) -->
  <path d="M134 138 h20 v34 h-20Z" fill="${c.skinSh}"/>
  <ellipse cx="144" cy="100" rx="46" ry="52" fill="${c.skin}"/>
  <ellipse cx="98" cy="106" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="190" cy="106" rx="6" ry="10" fill="${c.skinSh}"/>
  <circle cx="98" cy="120" r="4" fill="#e2b43c"/><circle cx="190" cy="120" r="4" fill="#e2b43c"/>
  <path d="M96 104 Q90 44 144 42 Q198 44 192 104 Q186 74 150 62 L144 58 L138 62 Q102 74 96 104Z" fill="${c.hair}"/>
  <!-- young: small hair clip -->
  <rect x="104" y="70" width="16" height="6" rx="3" fill="#c63c36" transform="rotate(-30 112 73)"/>
  ${brows(126,162,84,expr,c.hair)}
  ${eyes(126,162,100,expr,k)}
  <path d="M144 106 q-3 9 0 12" stroke="${c.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${blush(112,176,118,expr==='teary'||expr==='sad'?.62:.5)}
  ${mouth(144,130,expr,c.lip)}
  </g>`;
}
// ---------- MEGHLA, CHILD (~5, first school year; S06 flashback) ----------
// বাচ্চার অনুপাত girl()-এর মাপে (মাথা y≈300, পা y≈506)। মুখ, মাঝখানে সিঁথি আর লাল ফিতে বড় মেঘলার মতো, যাতে দর্শক চেনে।
// চুল: বাচ্চার মতো ছোট, দুপাশে দুটো ছোট ঝুঁটি, লাল ফিতের বো (২০২৬-১২-১৫, ব্যবহারকারী: লম্বা বেণি পাঁচ বছরের বাচ্চার জন্য বাস্তব নয়)।
// স্কুলের পোশাক: সাদা হাফহাতা শার্ট, পিটার-প্যান কলারে লাল ফিতের ছোট বো, নেভি-নীল পিনাফোর, সাদা মোজা, কালো জুতো, পিঠে লাল ব্যাগ।
// মিমির (girl) আকাশি ফ্রক আর ববকাট থেকে স্পষ্ট আলাদা। নাকফুল, চুড়ি, কানের দুল নেই।
const MC = { shirt:'#f7f3ea', shirtSh:'#ddd6c6', pina:'#2f4a7a', pinaSh:'#24395f', sock:'#f7f3ea', shoe:'#2a2420', bag:'#c63c36', bagSh:'#9e2c28', ribbon:'#c63c36' };
function meghlaChild(expr='neutral'){
  const c=P.meghla, m=MC, k=P.ink;
  return `<g>
  <!-- school bag behind (peeks on the right) -->
  <rect x="160" y="356" width="38" height="66" rx="9" fill="${m.bag}"/><rect x="164" y="388" width="30" height="20" rx="5" fill="${m.bagSh}"/>
  <!-- legs, socks, shoes -->
  <rect x="130" y="456" width="13" height="46" fill="${c.skin}"/><rect x="147" y="456" width="13" height="46" fill="${c.skin}"/>
  <rect x="129" y="478" width="15" height="24" rx="2" fill="${m.sock}"/><rect x="146" y="478" width="15" height="24" rx="2" fill="${m.sock}"/>
  <path d="M124 507 h24 v-8 q-12 -5 -24 0Z M142 507 h24 v-8 q-12 -5 -24 0Z" fill="${m.shoe}"/>
  <!-- white shirt (torso) -->
  <path d="M118 350 Q145 340 172 350 L176 402 L114 402Z" fill="${m.shirt}"/>
  <!-- navy pinafore: skirt + bib + straps -->
  <path d="M114 394 L176 394 L196 464 L94 464Z" fill="${m.pina}"/>
  <path d="M130 398 L122 462M145 398 L145 462M160 398 L168 462" stroke="${m.pinaSh}" stroke-width="3" opacity=".8"/>
  <path d="M94 464 L196 464 L194 457 L96 457Z" fill="${m.pinaSh}"/>
  <rect x="129" y="364" width="32" height="34" rx="3" fill="${m.pina}"/>
  <path d="M123 350 L131 366M167 350 L159 366" stroke="${m.pina}" stroke-width="7" stroke-linecap="round"/>
  <!-- bag straps over the shoulders -->
  <path d="M121 352 Q116 372 118 394M169 352 Q174 372 172 394" stroke="${m.bag}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <!-- bare arms, then short puff sleeves on top -->
  <path d="M112 362 Q104 390 106 420" stroke="${c.skin}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M178 362 Q186 390 184 420" stroke="${c.skin}" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M124 347 Q104 344 101 364 Q102 375 117 373 Q124 362 128 352Z" fill="${m.shirt}"/>
  <path d="M166 347 Q186 344 189 364 Q188 375 173 373 Q166 362 162 352Z" fill="${m.shirt}"/>
  <path d="M102 368 Q110 374 117 371M188 368 Q180 374 173 371" stroke="${m.shirtSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="106" cy="424" r="6.5" fill="${c.skin}"/><circle cx="184" cy="424" r="6.5" fill="${c.skin}"/>
  <!-- neck, peter-pan collar, red ribbon bow -->
  <path d="M139 330 h12 v22 h-12Z" fill="${c.skinSh}"/>
  <path d="M124 350 Q135 366 145 354 Q155 366 166 350 Q155 346 145 350 Q135 346 124 350Z" fill="${m.shirt}"/>
  <path d="M124 350 Q135 366 145 354 Q155 366 166 350" stroke="${m.shirtSh}" stroke-width="1.6" fill="none"/>
  <path d="M145 356 l-9 -5 v10Z M145 356 l9 -5 v10Z" fill="${m.ribbon}"/><circle cx="145" cy="356" r="2.6" fill="${m.bagSh}"/>
  <!-- two short pigtails (দুই ঝুঁটি), behind the head, just below the ears -->
  <path d="M176 290 Q202 290 206 314 Q206 332 194 338 Q197 318 178 306Z" fill="${c.hair}"/>
  <path d="M114 290 Q88 290 84 314 Q84 332 96 338 Q93 318 112 306Z" fill="${c.hair}"/>
  <path d="M186 300 q8 12 6 28M104 300 q-8 12 -6 28" stroke="#4a302a" stroke-width="1.8" fill="none"/>
  <!-- head (same face as adult Meghla, child proportions) -->
  <ellipse cx="145" cy="300" rx="37" ry="39" fill="${c.skin}"/>
  <ellipse cx="108" cy="304" rx="5" ry="8" fill="${c.skinSh}"/><ellipse cx="182" cy="304" rx="5" ry="8" fill="${c.skinSh}"/>
  <!-- hair: adult's middle-parting shape, scaled to the child head -->
  <g transform="translate(145 300) scale(.8 .76) translate(-144 -100)"><path d="M96 104 Q90 44 144 42 Q198 44 192 104 Q186 74 150 62 L144 58 L138 62 Q102 74 96 104Z" fill="${c.hair}"/></g>
  <!-- red ribbon bows tying the pigtails (same red as adult Meghla's ribbon) -->
  <path d="M183 290 l-9 -7 v14Z M183 290 l9 -7 v14Z" fill="${m.ribbon}"/><circle cx="183" cy="290" r="3" fill="${m.bagSh}"/>
  <path d="M107 290 l-9 -7 v14Z M107 290 l9 -7 v14Z" fill="${m.ribbon}"/><circle cx="107" cy="290" r="3" fill="${m.bagSh}"/>
  ${brows(131,159,287,expr,c.hair)}
  ${eyes(131,159,302,expr,k)}
  <path d="M145 307 q-2 6 0 8" stroke="${c.skinSh}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  ${blush(119,171,316,expr==='teary'||expr==='sad'?.62:.5)}
  ${mouth(145,323,expr,c.lip)}
  </g>`;
}
function shuvoYoung(expr='neutral'){
  const c=P.shuvo, y=Y.shuvo, k=P.ink;
  return `<g>
  <!-- jeans + sneakers -->
  <rect x="116" y="330" width="25" height="172" fill="${y.jeans}"/><rect x="149" y="330" width="25" height="172" fill="${y.jeans}"/>
  <path d="M141 336 v160" stroke="${y.jeansSh}" stroke-width="2"/><path d="M120 470 h17 M153 470 h17" stroke="${y.jeansSh}" stroke-width="2"/>
  <ellipse cx="124" cy="506" rx="20" ry="9" fill="${y.shoe}"/><ellipse cx="166" cy="506" rx="20" ry="9" fill="${y.shoe}"/>
  <path d="M105 511 H143 M147 511 H185" stroke="${y.sole}" stroke-width="3.5" stroke-linecap="round"/><path d="M118 500 l8 4 M160 500 l8 4" stroke="#c63c36" stroke-width="3" stroke-linecap="round"/>
  <!-- untucked half-sleeve check shirt -->
  <path d="M94 166 Q145 148 196 166 L202 348 L88 348Z" fill="${y.shirt}"/>
  <clipPath id="ysh"><path d="M94 166 Q145 148 196 166 L202 348 L88 348Z"/></clipPath>
  <g clip-path="url(#ysh)" stroke="${y.check}" opacity=".35">${[0,1,2,3,4,5,6].map(i=>`<path d="M${96+i*17} 150 V350" stroke-width="3"/>`).join('')}${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<path d="M86 ${172+i*17} H204" stroke-width="3"/>`).join('')}</g>
  <path d="M131 158 L145 186 L159 158 L152 152 L145 168 L138 152Z" fill="${y.shirtSh}"/><path d="M145 186 V348" stroke="${y.shirtSh}" stroke-width="2"/>
  ${[0,1,2,3].map(i=>`<circle cx="145" cy="${204+i*34}" r="2.8" fill="${y.check}"/>`).join('')}
  <!-- bare forearms, short sleeves drawn ON the arm curve -->
  <path d="M96 172 Q70 230 80 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M194 172 Q220 230 210 300" stroke="${c.skin}" stroke-width="15" fill="none" stroke-linecap="round"/>
  ${sleeveOn([96,172],[70,230],[80,300],.42,24,y.shirt,y.shirtSh)}
  ${sleeveOn([194,172],[220,230],[210,300],.42,24,y.shirt,y.shirtSh)}
  <circle cx="80" cy="310" r="10" fill="${c.skin}"/><circle cx="210" cy="310" r="10" fill="${c.skin}"/>
  <!-- simple black wrist band -->
  <rect x="72" y="284" width="17" height="6" rx="3" fill="#2a2a30"/>
  <!-- backpack strap on left shoulder -->
  <path d="M118 160 Q112 230 118 300" stroke="${y.strap}" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="108" y="234" width="14" height="8" rx="2" fill="#9a9aa4"/>
  <!-- neck + head (same face; no stubble — younger) -->
  <path d="M135 126 h20 v34 h-20Z" fill="${c.skinSh}"/>
  <ellipse cx="145" cy="94" rx="44" ry="50" fill="${c.skin}"/>
  <ellipse cx="101" cy="100" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="189" cy="100" rx="6" ry="10" fill="${c.skinSh}"/>
  <!-- same side-parted hair, slightly fuller front tuft -->
  <path d="M100 96 Q94 36 150 38 Q198 42 190 96 Q186 66 166 58 Q150 70 120 62 Q106 72 100 96Z" fill="${c.hair}"/>
  <path d="M118 64 Q130 40 170 46 Q160 52 156 62 Q140 56 118 64Z" fill="${c.hair}"/>
  <path d="M120 62 Q140 50 166 58" stroke="#3a2b24" stroke-width="2" fill="none"/>
  ${brows(127,163,80,expr,c.hair)}
  <g stroke="${k}" stroke-width="2.8" fill="#ffffff22"><circle cx="127" cy="97" r="14"/><circle cx="163" cy="97" r="14"/></g><path d="M141 96 q4 -3 8 0M113 95 L102 92M177 95 L188 92" stroke="${k}" stroke-width="2.8" fill="none"/>
  ${eyes(127,163,97,expr,k)}
  <path d="M145 104 q-3 9 0 12" stroke="${c.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  
  ${mouth(145,128,expr,c.lip)}
  </g>`;
}

// ---------- MA ----------
function ma(expr='smile'){
  const c=P.ma, k=P.ink;
  return `<g>
  <ellipse cx="128" cy="512" rx="16" ry="6" fill="${c.skinSh}"/><ellipse cx="162" cy="512" rx="16" ry="6" fill="${c.skinSh}"/>
  <path d="M92 270 Q145 254 198 270 L220 506 L70 506Z" fill="${c.sari}"/>
  <path d="M118 290 L108 504M145 290 L145 504M172 290 L182 504" stroke="${c.sariSh}" stroke-width="5" opacity=".7"/>
  <path d="M70 506 L220 506 L217 488 L73 488Z" fill="${c.border}"/>
  <path d="M96 178 Q145 160 194 178 L202 280 L88 280Z" fill="#e9e3d4"/>
  <path d="M98 180 L126 172 L204 300 L192 430 L150 300Z" fill="${c.sari}"/><path d="M98 180 L112 176 L198 312 L188 318Z" fill="${c.border}"/>
  <path d="M100 186 Q72 244 86 304" stroke="${c.skin}" stroke-width="17" fill="none" stroke-linecap="round"/>
  <path d="M190 186 Q218 244 204 304" stroke="${c.skin}" stroke-width="17" fill="none" stroke-linecap="round"/>
  ${sleeveOn([100,186],[72,244],[86,304],.28,24,'#e9e3d4','#d3cbb8')}
  ${sleeveOn([190,186],[218,244],[204,304],.28,24,'#e9e3d4','#d3cbb8')}
  <defs><clipPath id="palluShoulder"><rect x="60" y="150" width="100" height="74"/></clipPath></defs><g clip-path="url(#palluShoulder)"><path d="M98 180 L126 172 L204 300 L192 430 L150 300Z" fill="${c.sari}"/><path d="M98 180 L112 176 L198 312 L188 318Z" fill="${c.border}"/></g>
  <circle cx="86" cy="310" r="10" fill="${c.skin}"/><circle cx="204" cy="310" r="10" fill="${c.skin}"/>
  <rect x="76" y="287" width="20" height="3" rx="1.5" fill="#e2b43c"/><rect x="76" y="292" width="20" height="3" rx="1.5" fill="#e2b43c"/>
  <rect x="194" y="286" width="20" height="5" rx="2" fill="#e2b43c"/>
  <path d="M133 138 h24 v36 h-24Z" fill="${c.skinSh}"/>
  <circle cx="145" cy="34" r="22" fill="${c.hair}"/><path d="M128 28 Q145 16 162 28" stroke="${c.grey}" stroke-width="4" fill="none"/>
  <ellipse cx="145" cy="102" rx="50" ry="52" fill="${c.skin}"/>
  <ellipse cx="96" cy="108" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="194" cy="108" rx="6" ry="10" fill="${c.skinSh}"/>
  <circle cx="96" cy="122" r="4" fill="#e2b43c"/><circle cx="194" cy="122" r="4" fill="#e2b43c"/>
  <path d="M96 104 Q90 48 145 46 Q200 48 194 104 Q186 70 150 64 L145 60 L140 64 Q104 70 96 104Z" fill="${c.hair}"/>
  <path d="M104 86 Q118 62 140 62M186 86 Q172 62 150 62" stroke="${c.grey}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${brows(126,164,84,expr,'#4a4a4f')}
  ${eyes(126,164,102,expr,k)}
  <path d="M108 104 l-6 -3M182 104 l6 -3" stroke="${c.skinSh}" stroke-width="2"/>
  <path d="M145 108 q-4 10 0 13" stroke="${c.skinSh}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M116 128 q4 6 0 10M174 128 q-4 6 0 10" stroke="${c.skinSh}" stroke-width="2" fill="none"/>
  ${blush(112,178,120,.42)}
  ${mouth(145,134,expr,c.lip)}
  <circle cx="170" cy="128" r="2" fill="#7a5038"/>
  </g>`;
}

// ---------- BABA (Meghla's father) ----------
P.baba = { skin:'#c08a62', skinSh:'#a2704b', hair:'#d9d6d0', hairSh:'#a9a6a0', top:'#5f7d95', topSh:'#4b6577', pyjama:'#f1ece0', shawl:'#8c7f72', shawlSh:'#6f6458', lip:'#7d4535' };
function baba(expr='neutral'){
  const c=P.baba, k=P.ink;
  return `<g>
  <rect x="118" y="388" width="24" height="114" fill="${c.pyjama}"/><rect x="148" y="388" width="24" height="114" fill="${c.pyjama}"/>
  <ellipse cx="126" cy="508" rx="18" ry="7" fill="#5a3a28"/><ellipse cx="164" cy="508" rx="18" ry="7" fill="#5a3a28"/>
  <!-- panjabi, knee length, slight belly -->
  <path d="M92 168 Q145 150 198 168 Q212 280 204 404 L86 404 Q78 280 92 168Z" fill="${c.top}"/>
  <path d="M145 160 V250" stroke="${c.topSh}" stroke-width="2"/>${[0,1,2].map(i=>`<circle cx="145" cy="${180+i*24}" r="2.8" fill="#e9e1cc"/>`).join('')}
  <path d="M130 156 Q145 166 160 156" stroke="${c.topSh}" stroke-width="5" fill="none"/>
  <path d="M90 300 Q100 304 94 330M200 300 Q190 304 196 330" stroke="${c.topSh}" stroke-width="2" fill="none"/>
  <!-- shawl over left shoulder -->
  <path d="M94 170 L132 160 L120 250 L104 410 L84 410 Q80 300 94 170Z" fill="${c.shawl}"/>
  <path d="M86 396 h20M86 402 h20" stroke="${c.shawlSh}" stroke-width="2"/>
  <path d="M84 410 l-2 10M92 410 v10M100 410 v10" stroke="${c.shawl}" stroke-width="2.4"/>
  <!-- arms -->
  <path d="M96 176 Q70 236 80 302" stroke="${c.top}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="M90 240 Q80 270 82 300" stroke="${c.topSh}" stroke-width="2" fill="none"/>
  <!-- shawl drape over left shoulder, sits on top of the sleeve -->
  <path d="M84 176 Q96 160 128 160 L120 196 Q102 196 92 214 Q80 200 84 176Z" fill="${c.shawl}"/>
  <path d="M92 214 Q102 196 120 196" stroke="${c.shawlSh}" stroke-width="3" fill="none"/>
  <path d="M194 176 Q220 236 210 302" stroke="${c.top}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <circle cx="80" cy="314" r="10" fill="${c.skin}"/><circle cx="210" cy="314" r="10" fill="${c.skin}"/>
  <rect x="202" y="296" width="16" height="6" rx="2" fill="#3b3b3b"/><circle cx="210" cy="299" r="2" fill="#d9d6d0"/>
  <!-- head -->
  <path d="M134 128 h22 v34 h-22Z" fill="${c.skinSh}"/>
  <ellipse cx="145" cy="96" rx="45" ry="51" fill="${c.skin}"/>
  <ellipse cx="100" cy="102" rx="6" ry="10" fill="${c.skinSh}"/><ellipse cx="190" cy="102" rx="6" ry="10" fill="${c.skinSh}"/>
  <!-- receding white hair, combed back (original style, seated on the skull) -->
  <g transform="translate(0 6)">
  <path d="M100 98 Q96 46 132 40 Q118 54 116 72 Q106 80 100 98Z" fill="${c.hair}"/>
  <path d="M190 98 Q194 46 158 40 Q172 54 174 72 Q184 80 190 98Z" fill="${c.hair}"/>
  <path d="M120 46 Q145 30 170 46 Q150 42 145 52 Q140 42 120 46Z" fill="${c.hair}"/>
  <path d="M124 60 q8 -4 16 -2M150 58 q8 -2 16 2" stroke="${c.skinSh}" stroke-width="1.6" fill="none"/>
  </g>
  <!-- short white beard + mustache -->
  <path d="M104 106 Q106 150 145 156 Q184 150 186 106 Q180 132 160 132 Q145 126 130 132 Q110 132 104 106Z" fill="${c.hair}"/>
  <path d="M126 124 Q145 114 164 124 Q156 130 145 126 Q134 130 126 124Z" fill="${c.hairSh}"/>
  ${brows(126,164,80,expr,c.hairSh)}
  ${eyes(126,164,96,expr,k)}
  <!-- rectangular thin metal reading glasses (Shuvo's are round) -->
  <g stroke="#5b4636" stroke-width="2.4" fill="#ffffff1a"><rect x="111" y="87" width="29" height="19" rx="5"/><rect x="150" y="87" width="29" height="19" rx="5"/></g>
  <path d="M140 94 q5 -3 10 0M111 93 L101 90M179 93 L189 90" stroke="#5b4636" stroke-width="2.4" fill="none"/>
  <path d="M112 98 l-6 -3M178 98 l6 -3M112 104 l-6 1M178 104 l6 1" stroke="${c.skinSh}" stroke-width="1.8"/>
  <path d="M145 100 q-4 11 0 15" stroke="${c.skinSh}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  
  ${mouth(145,136,expr,c.lip)}
  </g>`;
}

// ---------- KIDS ----------
P.boy  = { skin:'#cf9a72', skinSh:'#b27d56', hair:'#1f1714', tee:'#e0664f', teeSh:'#c4503b', shorts:'#a8956a', lip:'#a54a40' };
P.girl = { skin:'#d8a47e', skinSh:'#bd875f', hair:'#2a1a16', frock:'#7eb1d3', frockSh:'#669bbf', collar:'#fbf6ec', clip:'#f0c23b', lip:'#b14b4f' };
function boy(expr='smile'){
  const c=P.boy, k=P.ink;
  return `<g>
  <rect x="126" y="452" width="15" height="52" fill="${c.skin}"/><rect x="149" y="452" width="15" height="52" fill="${c.skin}"/>
  <path d="M120 506 h26 v-8 h-26Z M144 506 h26 v-8 h-26Z" fill="#2f5d73"/>
  <path d="M112 404 L178 404 L182 458 L148 458 L145 438 L142 458 L108 458Z" fill="${c.shorts}"/>
  <path d="M108 342 Q145 330 182 342 L184 412 L106 412Z" fill="${c.tee}"/>
  <path d="M107 372 H183M107 386 H183" stroke="#fbf6ec" stroke-width="5"/>
  <!-- bare arms first, then half sleeves on top -->
  <path d="M108 352 Q94 384 96 418M182 352 Q196 384 194 418" stroke="${c.skin}" stroke-width="11" fill="none" stroke-linecap="round"/>
  <path d="M112 340 Q100 344 96 366 Q95 372 101 374 L114 377 Q118 360 122 348Z" fill="${c.tee}"/>
  <path d="M178 340 Q190 344 194 366 Q195 372 189 374 L176 377 Q172 360 168 348Z" fill="${c.tee}"/>
  <path d="M97 369 L114 373M193 369 L176 373" stroke="${c.teeSh}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="96" cy="422" r="7" fill="${c.skin}"/><circle cx="194" cy="422" r="7" fill="${c.skin}"/>
  <path d="M138 318 h14 v26 h-14Z" fill="${c.skinSh}"/>
  <ellipse cx="145" cy="290" rx="40" ry="40" fill="${c.skin}"/>
  <ellipse cx="105" cy="296" rx="6" ry="9" fill="${c.skinSh}"/><ellipse cx="185" cy="296" rx="6" ry="9" fill="${c.skinSh}"/>
  <path d="M106 292 Q100 244 146 244 Q192 246 184 292 Q180 270 166 264 L170 256 L156 262 L152 252 L142 262 L132 254 L128 266 Q112 270 106 292Z" fill="${c.hair}"/>
  ${brows(130,160,276,expr,c.hair)}
  ${eyes(130,160,292,expr,k)}
  <path d="M145 296 q-2 7 0 9" stroke="${c.skinSh}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  
  ${mouth(145,316,expr,c.lip)}
  </g>`;
}
// pal: ঐচ্ছিক রং/সাজ বদল (মিমি বদলায় না; M01-এর ক্রেতার মেয়ের জন্য, ২০২৬-১২-১৬)। tufts:true = দুপাশে দুটো ছোট ঝুঁটি + ফিতে
function girl(expr='smile',pal){
  const c=Object.assign({},P.girl,pal||{}), k=P.ink;
  return `<g>
  <rect x="130" y="456" width="13" height="48" fill="${c.skin}"/><rect x="147" y="456" width="13" height="48" fill="${c.skin}"/>
  <path d="M124 506 h24 v-9 h-24Z M142 506 h24 v-9 h-24Z" fill="#c0484d"/>
  <path d="M118 350 Q145 340 172 350 L196 464 L94 464Z" fill="${c.frock}"/>
  ${[[118,400],[150,392],[172,428],[132,440],[160,452],[110,452],[180,408]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${c.clip}"/>`).join('')}
  <path d="M94 464 L196 464 L194 456 L96 456Z" fill="${c.frockSh}"/>
  <path d="M124 350 Q135 366 145 354 Q155 366 166 350 Q155 346 145 350 Q135 346 124 350Z" fill="${c.collar}"/>
  <!-- bare arms first, then puff sleeves on top -->
  <path d="M112 362 Q104 390 106 420" stroke="${c.skin}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M178 362 Q186 390 184 420" stroke="${c.skin}" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M124 347 Q104 344 101 364 Q102 375 117 373 Q124 362 128 352Z" fill="${c.frock}"/>
  <path d="M166 347 Q186 344 189 364 Q188 375 173 373 Q166 362 162 352Z" fill="${c.frock}"/>
  <path d="M102 368 Q110 374 117 371M188 368 Q180 374 173 371" stroke="${c.collar}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="106" cy="424" r="6.5" fill="${c.skin}"/><circle cx="184" cy="424" r="6.5" fill="${c.skin}"/>
  <path d="M139 330 h12 v22 h-12Z" fill="${c.skinSh}"/>
  <!-- bob haircut back layer -->${c.tufts?`<path d="M104 282 Q80 284 82 312 Q90 322 98 310 Q96 296 108 292Z" fill="${c.hair}"/><path d="M186 282 Q210 284 208 312 Q200 322 192 310 Q194 296 182 292Z" fill="${c.hair}"/>`:''}
  <path d="M100 300 Q96 252 145 250 Q194 252 190 300 L192 338 Q178 344 172 330 L118 330 Q112 344 98 338Z" fill="${c.hair}"/>
  <ellipse cx="145" cy="300" rx="37" ry="38" fill="${c.skin}"/>
  <!-- straight bangs -->
  <path d="M106 296 Q104 256 145 256 Q186 256 184 296 Q182 282 176 280 L114 280 Q108 282 106 296Z" fill="${c.hair}"/>
  <rect x="160" y="268" width="18" height="7" rx="3.5" fill="${c.clip}" transform="rotate(-18 169 271)"/>${c.tufts?`<path d="M95 296 l-11 -8 l-1 15Z M95 296 l11 -8 l1 15Z" fill="${c.ribbon}"/><circle cx="95" cy="296" r="3.6" fill="${c.ribbon}"/><path d="M195 296 l-11 -8 l-1 15Z M195 296 l11 -8 l1 15Z" fill="${c.ribbon}"/><circle cx="195" cy="296" r="3.6" fill="${c.ribbon}"/>`:''}
  ${eyes(131,159,304,expr,k)}
  <path d="M120 290 q11 -4 20 0M150 290 q11 -4 20 0" stroke="${c.hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${blush(118,172,318,.55)}
  ${mouth(145,324,expr,c.lip)}
  </g>`;
}

// =====================================================================
// EXTENDED CAST — built from shared builders so style stays identical
// =====================================================================
function glassesFor(o,y=96){
  if(!o.glasses) return '';
  const col=o.glassesCol||'#3a2a22';
  if(o.glasses==='round') return `<g stroke="${col}" stroke-width="2.6" fill="#ffffff1a"><circle cx="127" cy="${y}" r="13"/><circle cx="163" cy="${y}" r="13"/></g><path d="M140 ${y-1} q5 -3 10 0" stroke="${col}" stroke-width="2.6" fill="none"/>`;
  if(o.glasses==='cat') return `<g stroke="${col}" stroke-width="2.6" fill="#ffffff1a"><path d="M110 ${y-8} Q126 ${y-12} 141 ${y-7} Q140 ${y+10} 126 ${y+10} Q112 ${y+9} 110 ${y-8}Z"/><path d="M180 ${y-8} Q164 ${y-12} 149 ${y-7} Q150 ${y+10} 164 ${y+10} Q178 ${y+9} 180 ${y-8}Z"/></g><path d="M141 ${y-4} q4 -3 8 0" stroke="${col}" stroke-width="2.6" fill="none"/>`;
  return `<g stroke="${col}" stroke-width="2.6" fill="#ffffff1a"><rect x="111" y="${y-9}" width="29" height="19" rx="3"/><rect x="150" y="${y-9}" width="29" height="19" rx="3"/></g><path d="M140 ${y-2} q5 -3 10 0" stroke="${col}" stroke-width="2.6" fill="none"/>`;
}
function wrinkles(o,y=96){ return o.old?`<path d="M108 ${y+2} l-6 -3M182 ${y+2} l6 -3M108 ${y+8} l-6 1M182 ${y+8} l6 1M122 ${y-24} q8 -3 16 0M152 ${y-24} q8 -3 16 0" stroke="${o.skinSh}" stroke-width="1.8" fill="none"/>`:''; }

// ---- adult woman head ----
function headW(o,expr){
  const k=P.ink, h=o.hair;
  const back = {
    bun:`<circle cx="145" cy="${o.old?40:36}" r="${o.old?17:21}" fill="${h}"/>`,
    lowbun:`<ellipse cx="145" cy="150" rx="22" ry="15" fill="${h}"/>`,
    ponytail:`<path d="M175 70 Q214 96 196 176 Q190 196 182 186 Q196 120 168 84Z" fill="${h}"/><rect x="170" y="70" width="12" height="9" rx="3" fill="${o.acc||'#c63c36'}" transform="rotate(30 176 74)"/>`,
    loose:`<path d="M96 96 Q88 40 145 38 Q202 40 194 96 L200 196 Q145 214 90 196Z" fill="${h}"/>`,
    hijab:`<path d="M90 100 Q86 30 145 30 Q204 30 200 100 L210 190 Q145 212 80 190Z" fill="${o.scarf}"/>`
  }[o.hairStyle]||'';
  return `${back}
  <path d="M134 138 h20 v34 h-20Z" fill="${o.skinSh}"/>
  <ellipse cx="145" cy="100" rx="${o.wide?49:45}" ry="51" fill="${o.skin}"/>
  ${o.hairStyle==='hijab'?'':`<ellipse cx="${o.wide?96:100}" cy="106" rx="6" ry="10" fill="${o.skinSh}"/><ellipse cx="${o.wide?194:190}" cy="106" rx="6" ry="10" fill="${o.skinSh}"/>
  ${o.earring?`<circle cx="${o.wide?96:100}" cy="120" r="4" fill="${o.earring}"/><circle cx="${o.wide?194:190}" cy="120" r="4" fill="${o.earring}"/>`:''}`}
  ${o.hairStyle==='hijab'
    ?`<path d="M98 104 Q96 46 145 44 Q194 46 192 104 Q186 60 145 58 Q104 60 98 104Z" fill="${o.scarf}"/><path d="M100 110 Q100 52 145 50" stroke="${o.scarfSh}" stroke-width="3" fill="none"/>`
    :`<path d="M98 104 Q92 46 145 44 Q198 46 192 104 Q186 74 150 62 L145 58 L140 62 Q104 74 98 104Z" fill="${h}"/>
  ${o.fringe?`<path d="M104 84 Q112 56 145 54 Q178 56 186 84 Q170 70 150 72 L140 66 Q124 74 104 84Z" fill="${h}"/>`:''}
  ${o.greyStreak?`<path d="M106 86 Q118 62 140 62M184 86 Q172 62 150 62" stroke="${o.greyStreak}" stroke-width="5" fill="none" stroke-linecap="round"/>`:''}`}
  ${brows(126,164,84,expr,o.old?'#7a7a80':h)}
  ${eyes(126,164,102,expr,k)}
  ${wrinkles(o,102)}
  <path d="M145 108 q-3 9 0 12" stroke="${o.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${o.nosepin?`<circle cx="140" cy="118" r="1.8" fill="#e2b43c"/>`:''}
  ${blush(112,178,120,o.old?.3:.45)}
  ${mouth(145,132,expr,o.lip||'#a8434a')}
  ${o.mole?`<circle cx="170" cy="130" r="2" fill="#7a5038"/>`:''}
  ${glassesFor(o,102)}`;
}

// ---- adult woman, sari or salwar ----
function woman(o,expr='neutral'){
  const sk=o.skin, body = o.outfit==='salwar'
  ? `<rect x="118" y="400" width="24" height="104" fill="${o.pant}"/><rect x="148" y="400" width="24" height="104" fill="${o.pant}"/>
     <path d="M116 494 h28M146 494 h28" stroke="${o.pantSh||'#0002'}" stroke-width="5"/>
     <path d="M100 172 Q145 156 190 172 L204 416 L86 416Z" fill="${o.main}"/>
     <path d="M100 172 L145 200 L190 172" stroke="${o.mainSh}" stroke-width="0" fill="none"/>
     ${o.print?[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${100+(i%4)*28+(i>3?14:0)}" cy="${300+(i>3?40:0)}" r="3.4" fill="${o.print}"/>`).join(''):''}
     <path d="M86 416 L204 416 L202 404 L88 404Z" fill="${o.border}"/>
     <path d="M100 178 Q145 230 190 178 L200 200 Q145 254 90 200Z" fill="${o.dupatta}"/>
     <path d="M190 180 L210 330 L196 334 L180 196Z" fill="${o.dupatta}"/>`
  : `<path d="M${o.wide?88:96} 270 Q145 256 ${o.wide?202:194} 270 L${o.wide?222:212} 506 L${o.wide?68:78} 506Z" fill="${o.main}"/>
     <path d="M118 290 L110 504M145 290 L145 504M172 290 L180 504" stroke="${o.mainSh}" stroke-width="5" opacity=".7"/>
     ${o.print?[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${104+(i%3)*40}" cy="${330+Math.floor(i/3)*50}" r="4" fill="${o.print}"/>`).join(''):''}
     <path d="M${o.wide?68:78} 506 L${o.wide?222:212} 506 L${o.wide?219:209} 488 L${o.wide?71:81} 488Z" fill="${o.border}"/>
     <path d="M98 176 Q145 160 192 176 L198 278 L92 278Z" fill="${o.blouse}"/>
     ${o.tucked?`<path d="M100 262 Q145 280 196 262 L196 276 Q145 292 100 276Z" fill="${o.main}"/>`:''}
     <path d="M100 178 L126 172 L198 300 L188 ${o.tucked?330:420} L150 300Z" fill="${o.main}"/>
     <path d="M100 178 L114 175 L192 312 L182 318Z" fill="${o.border}"/>`;
  const sleeve = o.outfit==='salwar'?o.main:o.blouse;
  return `<g>
  <ellipse cx="128" cy="510" rx="16" ry="6" fill="${o.feet||o.skinSh}"/><ellipse cx="162" cy="510" rx="16" ry="6" fill="${o.feet||o.skinSh}"/>
  ${body}
  ${o.coat?`<path d="M94 172 L120 170 L126 300 L118 420 L86 420 Q80 300 94 172Z M196 172 L170 170 L164 300 L172 420 L204 420 Q210 300 196 172Z" fill="#f6f6f2"/><path d="M118 240 h-14M172 240 h14" stroke="#d6d6d0" stroke-width="2"/><path d="M128 176 Q118 230 138 250 Q160 260 162 230" stroke="#3a3a42" stroke-width="3.4" fill="none"/><circle cx="162" cy="234" r="6" fill="#9aa0a8"/>`:''}
  <path d="M104 184 Q80 240 90 302" stroke="${sk}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M186 184 Q210 240 200 302" stroke="${sk}" stroke-width="15" fill="none" stroke-linecap="round"/>
  ${o.coat
     ? sleeveOn([104,184],[80,240],[90,302],.78,24,'#f6f6f2','#d6d6d0')+sleeveOn([186,184],[210,240],[200,302],.78,24,'#f6f6f2','#d6d6d0')
     : o.outfit==='salwar'
     ? sleeveOn([104,184],[80,240],[90,302],.6,23,sleeve,o.mainSh)+sleeveOn([186,184],[210,240],[200,302],.6,23,sleeve,o.mainSh)
     : sleeveOn([104,184],[80,240],[90,302],.28,22,sleeve,o.border)+sleeveOn([186,184],[210,240],[200,302],.28,22,sleeve,o.border)}
  ${o.outfit!=='salwar'?`<defs><clipPath id="palluShoulder"><rect x="60" y="150" width="100" height="74"/></clipPath></defs><g clip-path="url(#palluShoulder)"><path d="M100 178 L126 172 L198 300 L188 ${o.tucked?330:420} L150 300Z" fill="${o.main}"/><path d="M100 178 L114 175 L192 312 L182 318Z" fill="${o.border}"/></g>`:''}
  <circle cx="90" cy="308" r="9" fill="${sk}"/><circle cx="200" cy="308" r="9" fill="${sk}"/>
  ${o.bangle?`<rect x="81" y="284" width="18" height="3" rx="1.5" fill="${o.bangle}"/><rect x="191" y="284" width="18" height="3" rx="1.5" fill="${o.bangle}"/>`:''}
  ${o.stick?`<path d="M206 300 L222 506" stroke="#6b4a32" stroke-width="7" stroke-linecap="round"/><path d="M196 300 Q206 290 214 300" stroke="#6b4a32" stroke-width="7" fill="none" stroke-linecap="round"/>`:''}
  ${o.bag?`<path d="M186 190 L96 300" stroke="#5a3a28" stroke-width="3"/><rect x="80" y="296" width="34" height="28" rx="5" fill="${o.bag}"/>`:''}
  ${headW(o,expr)}
  </g>`;
}

// ---- adult man head ----
function headM(o,expr){
  const k=P.ink, h=o.hair;
  const hair = {
    side:`<path d="M100 96 Q94 36 150 38 Q198 42 190 96 Q186 66 166 58 Q150 70 120 62 Q106 72 100 96Z" fill="${h}"/><path d="M120 62 Q140 50 166 58" stroke="#3a2b24" stroke-width="2" fill="none"/>`,
    short:`<path d="M102 90 Q98 42 145 40 Q192 42 188 90 Q184 64 145 60 Q106 64 102 90Z" fill="${h}"/>`,
    wavy:`<path d="M98 98 Q88 34 146 34 Q204 36 192 98 Q190 70 176 62 Q172 54 160 58 Q150 48 138 56 Q124 50 116 60 Q102 70 98 98Z" fill="${h}"/>`,
    bald:`<path d="M100 100 Q98 72 112 62 Q108 80 108 100Z M190 100 Q192 72 178 62 Q182 80 182 100Z" fill="${h}"/>`,
    gamchha:`<path d="M98 84 Q98 36 145 34 Q192 36 192 84 Q145 66 98 84Z" fill="${o.gamchha}"/><path d="M100 72 Q145 56 190 72" stroke="#fbf6ec" stroke-width="3" stroke-dasharray="6 4" fill="none"/><path d="M188 70 l16 10 l-6 6Z" fill="${o.gamchha}"/>`
  }[o.hairStyle];
  const must = {
    thick:`<path d="M124 120 Q145 110 166 120 Q160 128 145 123 Q130 128 124 120Z" fill="${o.mustCol||h}"/>`,
    neat:`<path d="M127 121 Q145 112 163 121 Q155 125 145 121 Q135 125 127 121Z" fill="${o.mustCol||h}" opacity="${o.mustOp||1}"/>`,
    thin:`<path d="M128 121 Q145 115 162 121" stroke="${o.mustCol||h}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
  }[o.mustache]||'';
  const beard = o.beard==='stubble'?`<path d="M106 112 Q145 162 184 112 Q178 140 145 144 Q112 140 106 112Z" fill="#3a2b24" opacity=".22"/>`
    : o.beard==='trim'?`${o.beardOp?`<defs><clipPath id="faceClipM"><ellipse cx="145" cy="94" rx="44" ry="50"/></clipPath></defs>`:''}<path d="M101 100 A44 51 0 0 0 189 100 L187 100 A42 ${o.beardOp?28:43} 0 0 1 103 100Z" fill="${o.beardCol||h}" opacity="${o.beardOp||1}" ${o.beardOp?'clip-path="url(#faceClipM)"':''}/>`
    : o.beard==='full'?`<path d="M104 106 Q106 152 145 158 Q184 152 186 106 Q180 132 160 132 Q145 126 130 132 Q110 132 104 106Z" fill="${o.beardCol||h}"/>`:'';
  return `<path d="M135 126 h20 v36 h-20Z" fill="${o.skinSh}"/>
  <ellipse cx="145" cy="94" rx="${o.wide?47:44}" ry="50" fill="${o.skin}"/>
  <ellipse cx="${o.wide?98:101}" cy="100" rx="6" ry="10" fill="${o.skinSh}"/><ellipse cx="${o.wide?192:189}" cy="100" rx="6" ry="10" fill="${o.skinSh}"/>
  ${beard}${hair}
  ${brows(127,163,80,expr,o.browCol||h)}
  ${eyes(127,163,96,expr,k)}
  ${wrinkles(o,96)}
  <path d="M145 102 q-3 10 0 13" stroke="${o.skinSh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  
  ${mouth(145,130,expr,o.lip||'#7d4535')}
  ${must}
  ${glassesFor(o,96)}`;
}

// ---- adult man ----
// পুরুষের ডান হাতের ভঙ্গি ('hold' = কাপ ধরা), দৃশ্য থেকে সেট হয় (২০২৬-১২-১৪)
var _MANPOSE='';
function man(o,expr='neutral'){
  const sk=o.skin;
  let legs, torso;
  if(o.outfit==='lungi'){
    legs=`<rect x="122" y="440" width="18" height="64" fill="${sk}"/><rect x="150" y="440" width="18" height="64" fill="${sk}"/>
      <path d="M100 300 L190 300 L196 446 L94 446Z" fill="${o.lower}"/>${[0,1,2,3].map(i=>`<path d="M96 ${330+i*30} H194" stroke="${o.lowerSh}" stroke-width="4"/>`).join('')}${[0,1,2].map(i=>`<path d="M${120+i*25} 300 V446" stroke="${o.lowerSh}" stroke-width="3"/>`).join('')}`;
  } else {
    legs=`<rect x="116" y="330" width="25" height="172" fill="${o.lower}"/><rect x="149" y="330" width="25" height="172" fill="${o.lower}"/><path d="M141 336 v160" stroke="#0003" stroke-width="2"/>`;
  }
  const shirtLen = o.outfit==='lungi'?310:340;
  torso=`<path d="M94 166 Q145 148 196 166 L202 ${shirtLen} L88 ${shirtLen}Z" fill="${o.top}"/>`;
  if(o.outfit==='shirt'||o.outfit==='vest'||o.outfit==='coat') torso+=`<path d="M131 158 L145 186 L159 158 L152 152 L145 168 L138 152Z" fill="${o.topSh}"/><path d="M145 186 V340" stroke="${o.topSh}" stroke-width="2"/>`;
  if(o.check) torso+=[0,1,2,3,4,5].map(i=>`<path d="M92 ${190+i*26} H198" stroke="${o.check}" stroke-width="2.4" opacity=".7"/>`).join('')+[0,1,2,3].map(i=>`<path d="M${106+i*26} 166 V340" stroke="${o.check}" stroke-width="2.4" opacity=".7"/>`).join('');
  if(o.outfit==='tshirt') torso+=`<path d="M128 160 Q145 176 162 160" stroke="${o.topSh}" stroke-width="5" fill="none"/>${o.logo?`<circle cx="145" cy="230" r="18" fill="${o.logo}"/><path d="M136 230 l7 7 l12 -14" stroke="${o.top}" stroke-width="4" fill="none"/>`:''}`;
  if(o.outfit==='vest') torso+=`<path d="M104 170 L131 160 L145 232 L159 160 L186 170 L192 340 L98 340Z" fill="${o.vest}"/>${[0,1,2,3].map(i=>`<path d="M100 ${250+i*22} H190" stroke="${o.vestSh}" stroke-width="2"/>`).join('')}`;
  if(o.outfit==='lungi') torso+=`<path d="M128 160 Q145 176 162 160" stroke="${o.topSh}" stroke-width="4" fill="none"/>`;
  if(o.outfit==='coat') torso+=`<path d="M92 166 L128 160 L138 250 L126 400 L84 400 Q80 300 92 166Z M198 166 L162 160 L152 250 L164 400 L206 400 Q210 300 198 166Z" fill="#f6f6f2"/><path d="M128 176 Q116 230 136 254 Q160 262 164 230" stroke="#3a3a42" stroke-width="3.4" fill="none"/><circle cx="164" cy="234" r="6" fill="#9aa0a8"/><rect x="166" y="196" width="18" height="4" fill="#3d5a80"/>`;
  const sleeveCol = o.outfit==='coat'?'#f6f6f2':o.top;
  const shortSleeve = o.outfit==='tshirt'||o.outfit==='lungi';
  const arms = shortSleeve
   ? `<path d="M100 176 Q80 236 86 304M190 176 Q210 236 204 304" stroke="${sk}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M100 166 Q84 172 80 214 L102 222 Q108 196 112 176Z M190 166 Q206 172 210 214 L188 222 Q182 196 178 176Z" fill="${o.top}"/>
      <circle cx="86" cy="312" r="10" fill="${sk}"/><circle cx="204" cy="312" r="10" fill="${sk}"/>`
   : `<path d="M96 172 Q70 230 80 300" stroke="${sleeveCol}" stroke-width="22" fill="none" stroke-linecap="round"/>${_MANPOSE==='hold'?`<path d="M194 172 Q214 206 216 250 L250 238" stroke="${sleeveCol}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:`<path d="M194 172 Q220 230 210 300" stroke="${sleeveCol}" stroke-width="22" fill="none" stroke-linecap="round"/>`}
      <circle cx="80" cy="312" r="10" fill="${sk}"/>${_MANPOSE==='hold'?`<circle cx="258" cy="234" r="10" fill="${sk}"/>`:`<circle cx="210" cy="312" r="10" fill="${sk}"/>`}`;
  return `<g>
  ${legs}
  <ellipse cx="124" cy="508" rx="19" ry="7" fill="${o.shoe||'#3b2a22'}"/><ellipse cx="166" cy="508" rx="19" ry="7" fill="${o.shoe||'#3b2a22'}"/>
  ${torso}${arms}
  ${o.gamchhaShoulder?`<path d="M100 168 Q120 160 130 164 L116 260 L100 256Z" fill="${o.gamchhaShoulder}"/><path d="M102 200 L124 204M100 230 L120 234" stroke="#fbf6ec" stroke-width="3"/>`:''}
  ${o.headphones?`<path d="M118 160 Q145 186 172 160" stroke="#26262c" stroke-width="5" fill="none"/><rect x="108" y="150" width="14" height="18" rx="5" fill="#26262c"/><rect x="168" y="150" width="14" height="18" rx="5" fill="#26262c"/>`:''}
  ${o.bag?`<path d="M190 170 L104 300" stroke="#2a2a2a" stroke-width="4"/><rect x="86" y="290" width="40" height="34" rx="6" fill="${o.bag}"/>`:''}
  ${o.watch&&_MANPOSE!=='hold'?`<rect x="200" y="302" width="20" height="6" rx="2" fill="#3b3b3b"/><circle cx="210" cy="305" r="1.8" fill="#d9d6d0"/>`:''}
  ${o.luggage?`<rect x="196" y="320" width="58" height="76" rx="8" fill="${o.luggage}"/><path d="M212 320 v-14 h26 v14" stroke="#3b2a22" stroke-width="4" fill="none"/><path d="M196 350 h58" stroke="#0003" stroke-width="3"/>`:''}
  ${headM(o,expr)}
  </g>`;
}

// ---- baby, swaddled (to be held or in a cot) ----
P.baby={skin:'#dcab86',skinSh:'#c08e68',wrap:'#f2d6a2',wrapSh:'#e0bf83'};
function baby(expr='closed'){
  const c=P.baby,k=P.ink;
  return `<g transform="translate(0 300)">
  <path d="M104 80 Q100 30 145 26 Q196 30 192 90 Q190 160 150 176 Q106 170 104 80Z" fill="${c.wrap}"/>
  <path d="M110 110 Q150 130 188 96M112 140 Q150 156 182 128" stroke="${c.wrapSh}" stroke-width="4" fill="none"/>
  <circle cx="146" cy="64" r="30" fill="${c.skin}"/>
  <path d="M118 52 Q120 30 146 30 Q170 30 174 50 Q150 38 118 52Z" fill="${c.wrap}"/>
  <path d="M142 34 q4 -8 10 -4" stroke="#3a2a22" stroke-width="2" fill="none"/>
  ${expr==='closed'?`<path d="M128 64 q5 4 10 0M154 64 q5 4 10 0" stroke="${k}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:`<circle cx="133" cy="64" r="3.6" fill="${k}"/><circle cx="159" cy="64" r="3.6" fill="${k}"/>`}
  ${blush(124,168,74,.55)}
  <path d="M140 80 Q146 ${expr==='smile'?88:84} 152 80" stroke="#b14b4f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>`;
}

// ---- cast table: one place to look up every character ----
const CAST = {
  // missing from Meghla & Shuvo story
  friend: o=>woman({outfit:'salwar',skin:'#d39a74',skinSh:'#b77f59',hair:'#241613',hairStyle:'ponytail',acc:'#e3a62a',main:'#c96a8a',mainSh:'#a9546f',pant:'#f1e6d0',border:'#8a3a58',dupatta:'#f3c9a0',bag:'#5a3a28',earring:'#e2b43c'},o),
  aunty:  o=>woman({outfit:'sari',wide:true,skin:'#be8862',skinSh:'#a1704c',hair:'#2a1c18',hairStyle:'bun',greyStreak:'#8d8d93',main:'#2f7f86',mainSh:'#25676d',border:'#f0c23b',blouse:'#f0c23b',print:'#f6e8c4',earring:'#e2b43c',glasses:'cat',glassesCol:'#7b1e3e',bangle:'#e2b43c',mole:true,nosepin:true},o),
  porter: o=>man({outfit:'shirt',skin:'#a46e48',skinSh:'#885a38',hair:'#1c1512',hairStyle:'gamchha',gamchha:'#c0392b',top:'#b8362b',topSh:'#962b22',lower:'#4b4f58',mustache:'thick',beard:'stubble',shoe:'#5a3a28',luggage:'#3d5a80'},o),
  passenger:o=>man({outfit:'shirt',skin:'#c99570',skinSh:'#ad7a55',hair:'#2a1d18',hairStyle:'short',top:'#d6cdb4',topSh:'#bdb294',lower:'#5a4636',mustache:'thin',bag:'#7a4a32',watch:true},o),
  // future stories — extended family & world
  mil:    o=>woman({outfit:'sari',skin:'#c48c66',skinSh:'#a77250',hair:'#4a3f3d',hairStyle:'lowbun',greyStreak:'#b4b4b9',main:'#a8432f',mainSh:'#8b3525',border:'#e0b44a',blouse:'#e0b44a',glasses:'round',glassesCol:'#8a6a3a',earring:'#e2b43c',bangle:'#e2b43c',old:false},o),
  fil:    o=>man({outfit:'vest',skin:'#b98058',skinSh:'#9c673f',hair:'#a9a9af',hairStyle:'wavy',browCol:'#7a7a80',top:'#e0c65e',topSh:'#c4ab46',vest:'#8b2f2f',vestSh:'#742626',lower:'#5e6068',mustache:'thick',mustCol:'#78787e',watch:true,old:true},o),
  dida:   o=>woman({outfit:'sari',skin:'#c69472',skinSh:'#a77857',hair:'#e6e3de',hairStyle:'bun',old:true,main:'#f3efe6',mainSh:'#ddd6c6',border:'#4f7a4a',blouse:'#f3efe6',glasses:'round',glassesCol:'#5b4636',stick:true,feet:'#a77857'},o),
  brother:o=>man({outfit:'tshirt',skin:'#d29c74',skinSh:'#b5805a',hair:'#1f1714',hairStyle:'wavy',top:'#2e4a6b',topSh:'#22394f',lower:'#3e5c86',logo:'#f0c23b',headphones:true,shoe:'#f4efe4'},o),
  helper: o=>woman({outfit:'sari',tucked:true,skin:'#a87250',skinSh:'#8c5c3c',hair:'#1f1512',hairStyle:'bun',main:'#3f8a5a',mainSh:'#317048',border:'#c63c36',blouse:'#c63c36',print:'#e8d36a',nosepin:true,bangle:'#c63c36'},o),
  doctor: o=>woman({outfit:'salwar',coat:true,skin:'#c99068',skinSh:'#ad764f',hair:'#2a1d18',hairStyle:'lowbun',main:'#6b8fb5',mainSh:'#587aa0',pant:'#3d4f6b',border:'#6b8fb5',dupatta:'#6b8fb5',glasses:'rect',glassesCol:'#2a2a30'},o),
  colleague:o=>man({outfit:'shirt',skin:'#b77d56',skinSh:'#9a6540',hair:'#1c1512',hairStyle:'side',top:'#7fa3c8',topSh:'#6487ad',check:'#f4efe4',lower:'#2f3240',beard:'trim',beardCol:'#3a2b24',beardOp:.22,mustache:'neat',mustCol:'#3a2b24',mustOp:.5,bag:'#2f3240',watch:true},o),
  rickshaw:o=>man({outfit:'lungi',skin:'#9a6640',skinSh:'#7e5130',hair:'#16100d',hairStyle:'short',top:'#e9e3d4',topSh:'#cfc7b4',lower:'#3d5a80',lowerSh:'#2f4a6c',gamchhaShoulder:'#c0392b',mustache:'thin',shoe:'#3b2a22'},o),
  // সিকুয়েল ২, M01 "বিক্রি হবে": ক্রেতা পরিবার (২০২৬-১২-১৬)
  buyer:  o=>man({outfit:'shirt',skin:'#bf885f',skinSh:'#a26d46',hair:'#1f1714',hairStyle:'short',top:'#d99a9a',topSh:'#bf7f80',lower:'#33405a',mustache:'neat',watch:true,shoe:'#3b2a22'},o),
  buyerW: o=>woman({outfit:'salwar',skin:'#cf9a72',skinSh:'#b47f58',hair:'#231512',hairStyle:'lowbun',main:'#86bb9c',mainSh:'#6ea185',print:'#f6efdc',pant:'#f1e6d0',border:'#c8574a',dupatta:'#f2b183',earring:'#e2b43c',bangle:'#c8574a',nosepin:true},o),
  buyerKid:o=>girl(o,{frock:'#f3a6bb',frockSh:'#dc8aa1',clip:'#ffffff',collar:'#fbf6ec',tufts:true,ribbon:'#d9435a',skin:'#cf9a72',skinSh:'#b47f58'}),
  hijabi: o=>woman({outfit:'salwar',skin:'#d7a37d',skinSh:'#bb8760',hair:'#241613',hairStyle:'hijab',scarf:'#e7c7a0',scarfSh:'#cfac82',main:'#4f6e8f',mainSh:'#405b77',pant:'#f1e6d0',border:'#2f4a6c',dupatta:'#e7c7a0'},o),
};
