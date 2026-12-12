// BELLFALL artwork: layered cathedral backdrop, painted-feel SVG fighters,
// card art panels. Everything inline, no external assets.
let uid = 0;
const U = () => 'g' + (++uid);

export function backdrop() {
  const arch = (x, w, h, op) => `
    <path d="M${x},900 L${x},${900 - h} Q${x + w / 2},${900 - h - w * .9} ${x + w},${900 - h} L${x + w},900
      L${x + w - 26},900 L${x + w - 26},${900 - h + 30} Q${x + w / 2},${900 - h - w * .9 + 64} ${x + 26},${900 - h + 30}
      L${x + 26},900 Z" fill="rgba(10,34,48,${op})" stroke="rgba(232,196,118,${op * .55})" stroke-width="2"/>`;
  const rays = Array.from({length: 7}, (_, i) => {
    const x = 560 + i * 80;
    return `<polygon points="${x},0 ${x + 46},0 ${x + 300},900 ${x + 90},900" fill="rgba(160,240,225,${.028 + (i % 3) * .016})"/>`;
  }).join('');
  const motes = Array.from({length: 70}, (_, i) => {
    const x = (i * 227) % 1600, y = (i * 149) % 820, r = 1 + (i % 3);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(190,255,240,${.14 + (i % 4) * .09})"/>`;
  }).join('');
  const glass = Array.from({length: 12}, (_, i) => {
    const a = i * Math.PI / 6, cx = 800 + Math.cos(a) * 118, cy = 238 + Math.sin(a) * 118;
    const cols = ['#2aa79b', '#e8c476', '#7a5fb0', '#3a7bd5', '#c65b4e', '#39d3c0'];
    return `<circle cx="${cx}" cy="${cy}" r="42" fill="${cols[i % 6]}" opacity=".5"/>
            <circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="rgba(10,20,28,.85)" stroke-width="5"/>`;
  }).join('');
  return `<svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="rose" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(255,238,190,.85)"/><stop offset="45%" stop-color="rgba(57,211,192,.34)"/>
        <stop offset="100%" stop-color="rgba(57,211,192,0)"/></radialGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(57,211,192,.34)"/><stop offset="100%" stop-color="rgba(3,20,30,.92)"/></linearGradient>
    </defs>
    <circle cx="800" cy="238" r="330" fill="url(#rose)"/>
    <circle cx="800" cy="238" r="196" fill="rgba(8,30,44,.72)" stroke="rgba(232,196,118,.8)" stroke-width="6"/>
    ${glass}
    <circle cx="800" cy="238" r="76" fill="rgba(232,196,118,.5)" stroke="rgba(10,20,28,.85)" stroke-width="6"/>
    <circle cx="800" cy="238" r="34" fill="rgba(255,246,214,.9)"/>
    ${rays}
    ${arch(-70, 300, 640, .92)}${arch(250, 240, 520, .78)}${arch(1110, 240, 520, .78)}${arch(1370, 300, 640, .92)}
    ${arch(470, 170, 400, .5)}${arch(960, 170, 400, .5)}
    <rect x="0" y="756" width="1600" height="144" fill="url(#water)"/>
    ${Array.from({length: 9}, (_, i) =>
      `<path d="M0,${772 + i * 15} Q200,${764 + i * 15} 400,${772 + i * 15} T800,${772 + i * 15} T1200,${772 + i * 15} T1600,${772 + i * 15}"
        fill="none" stroke="rgba(150,240,225,${.30 - i * .028})" stroke-width="2.4"/>`).join('')}
    <ellipse cx="800" cy="800" rx="430" ry="34" fill="rgba(255,232,170,.13)"/>
    ${motes}
    <rect x="0" y="0" width="1600" height="900" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="90" opacity=".35"/>
  </svg>`;
}

export function bellSVG(size = 340) {
  const u = U();
  return `<svg width="${size}" height="${size * .92}" viewBox="0 0 300 276">
    <defs>
      <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#5c431c"/><stop offset="28%" stop-color="#c99b4a"/>
        <stop offset="50%" stop-color="#f2d98c"/><stop offset="74%" stop-color="#a87c33"/>
        <stop offset="100%" stop-color="#4a3413"/></linearGradient>
      <radialGradient id="${u}g" cx="50%" cy="46%" r="55%">
        <stop offset="0%" stop-color="rgba(255,236,180,.75)"/><stop offset="100%" stop-color="rgba(255,236,180,0)"/></radialGradient>
    </defs>
    <circle cx="150" cy="140" r="146" fill="url(#${u}g)"/>
    <rect x="58" y="18" width="184" height="17" rx="7" fill="#3a2a12" stroke="#b98a3e" stroke-width="2"/>
    <path d="M150,35 q-16,20 -20,44 q-52,16 -62,74 q-8,48 -22,66 q-6,10 6,12 l196,0 q12,-2 6,-12
      q-14,-18 -22,-66 q-10,-58 -62,-74 q-4,-24 -20,-44 Z" fill="url(#${u}b)" stroke="#2e2008" stroke-width="3"/>
    <path d="M76,158 q74,26 148,0" fill="none" stroke="rgba(46,32,8,.65)" stroke-width="5"/>
    <path d="M84,190 q66,22 132,0" fill="none" stroke="rgba(46,32,8,.55)" stroke-width="4"/>
    <path d="M104,96 q-26,44 -30,92" fill="none" stroke="rgba(255,246,214,.75)" stroke-width="9" stroke-linecap="round"/>
    <circle cx="150" cy="118" r="17" fill="none" stroke="rgba(46,32,8,.7)" stroke-width="4"/>
    <path d="M150,105 q10,13 0,26 q-10,-13 0,-26" fill="rgba(57,211,192,.85)"/>
    <circle cx="150" cy="248" r="16" fill="url(#${u}b)" stroke="#2e2008" stroke-width="3"/>
    <path d="M40,262 q36,-14 72,0 t72,0 t72,0" fill="none" stroke="rgba(95,242,221,.8)" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

// Robed figure builder with per-kind headgear / props / palette.
const PAL = {
  acolyte:['#3f6b5e','#1d3a32','#e8c476'], deacon:['#4a5d8a','#22304f','#c9d6ff'],
  widow:['#3a2c4e','#1c1430','#d9c8ff'], knight:['#6e5a44','#3a2c1e','#ffb37a'],
  siren:['#2c7d8a','#14424c','#a8fff2'], cantor:['#5e3a6e','#2e1a3a','#e6c8ff'],
  warden:['#54606e','#2a323c','#ffd76b'], twin:['#7d5a2c','#42300f','#ffe9b8'],
  abbot:['#274b5e','#0f2a3a','#5ff2dd'],
};
function robed(kind, h) {
  const [c1, c2, trim] = PAL[kind] || PAL.acolyte, u = U();
  const extra = {
    acolyte:`<path d="M150,58 q34,6 40,44 l-80,0 q6,-38 40,-44" fill="${c2}" stroke="${trim}" stroke-width="2.5"/>
      <line x1="228" y1="150" x2="244" y2="96" stroke="#8a6428" stroke-width="5"/>
      <circle cx="248" cy="86" r="17" fill="rgba(255,190,90,.9)"/><circle cx="248" cy="86" r="30" fill="rgba(255,190,90,.22)"/>`,
    deacon:`<path d="M112,74 l38,-40 l38,40 l-10,10 l-28,-26 l-28,26 Z" fill="${c2}" stroke="${trim}" stroke-width="2.5"/>
      <line x1="232" y1="230" x2="212" y2="110" stroke="#6b4c1c" stroke-width="7"/>
      <circle cx="210" cy="98" r="19" fill="#3f7d5e" stroke="${trim}" stroke-width="3"/>`,
    widow:`<path d="M104,66 q46,-34 92,0 q14,96 -6,150 l-80,0 q-20,-54 -6,-150" fill="rgba(20,12,34,.72)" stroke="${trim}" stroke-width="2"/>
      <circle cx="150" cy="150" r="9" fill="${trim}"/>`,
    knight:`<path d="M112,96 q0,-52 38,-56 q38,4 38,56 l-14,16 l-48,0 Z" fill="#8a7a5e" stroke="${trim}" stroke-width="3"/>
      <rect x="126" y="82" width="48" height="9" rx="4" fill="#140d06"/>
      <path d="M236,120 l16,120 l-40,26 l-6,-128 Z" fill="#5e4c34" stroke="${trim}" stroke-width="3"/>
      <path d="M222,150 q10,44 2,84" stroke="rgba(57,211,192,.7)" stroke-width="4" fill="none"/>`,
    siren:`<path d="M104,110 q-16,-74 46,-80 q62,6 46,80 q22,44 6,86 q-26,-30 -52,-30 q-26,0 -52,30 q-16,-42 6,-86"
      fill="#1d5e6b" stroke="${trim}" stroke-width="2.5"/>
      <path d="M118,196 q32,18 64,0 l10,60 q-42,16 -84,0 Z" fill="#2aa79b" opacity=".85"/>`,
    cantor:`<path d="M106,86 l44,-58 l44,58 l-16,12 l-28,-34 l-28,34 Z" fill="${c2}" stroke="${trim}" stroke-width="3"/>
      <circle cx="150" cy="34" r="10" fill="${trim}"/>
      <path d="M226,120 q34,26 20,70 q-30,-6 -34,-44 Z" fill="#e8dcc0" stroke="${trim}" stroke-width="2.5"/>
      <path d="M232,140 q14,14 8,34" stroke="#6b5a3a" stroke-width="3" fill="none"/>`,
    warden:`<rect x="106" y="52" width="88" height="34" rx="8" fill="#39434e" stroke="${trim}" stroke-width="3"/>
      <circle cx="150" cy="69" r="11" fill="${trim}"/>
      <rect x="222" y="110" width="52" height="130" rx="8" fill="#46525e" stroke="${trim}" stroke-width="3"/>
      <path d="M230,140 h36 M230,175 h36 M230,210 h36" stroke="rgba(95,242,221,.65)" stroke-width="4"/>`,
    twin:`<circle cx="112" cy="86" r="30" fill="${c2}" stroke="${trim}" stroke-width="2.5"/>
      <circle cx="190" cy="86" r="30" fill="${c2}" stroke="${trim}" stroke-width="2.5"/>
      <circle cx="103" cy="84" r="4.5" fill="#ffe9b8"/><circle cx="121" cy="84" r="4.5" fill="#ffe9b8"/>
      <circle cx="181" cy="84" r="4.5" fill="#ffe9b8"/><circle cx="199" cy="84" r="4.5" fill="#ffe9b8"/>`,
    abbot:`<path d="M100,96 l50,-78 l50,78 l-20,14 l-30,-44 l-30,44 Z" fill="#12384a" stroke="#e8c476" stroke-width="3.5"/>
      <path d="M150,18 v48 M128,58 h44" stroke="#e8c476" stroke-width="4"/>
      <circle cx="150" cy="30" r="13" fill="none" stroke="${trim}" stroke-width="4"/>
      <path d="M150,20 q9,10 0,20 q-9,-10 0,-20" fill="${trim}"/>
      <line x1="244" y1="268" x2="224" y2="86" stroke="#8a6428" stroke-width="8"/>
      <circle cx="224" cy="66" r="24" fill="none" stroke="#e8c476" stroke-width="7"/>
      <path d="M224,52 q10,10 0,20 q-10,-10 0,-20" fill="${trim}"/>
      <path d="M66,150 q-30,44 -16,96 M234,150 q30,44 16,96" stroke="rgba(95,242,221,.55)" stroke-width="6" fill="none"/>`,
  }[kind] || '';
  const eyes = kind === 'twin' ? '' :
    `<circle cx="136" cy="92" r="5" fill="#ffe9b8"/><circle cx="164" cy="92" r="5" fill="#ffe9b8"/>
     <circle cx="136" cy="92" r="11" fill="rgba(255,220,150,.28)"/><circle cx="164" cy="92" r="11" fill="rgba(255,220,150,.28)"/>`;
  return `<svg width="${h}" height="${h}" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>
      <radialGradient id="${u}a" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="rgba(140,240,225,.34)"/><stop offset="100%" stop-color="rgba(140,240,225,0)"/></radialGradient>
    </defs>
    <circle cx="150" cy="150" r="146" fill="url(#${u}a)"/>
    <ellipse cx="150" cy="284" rx="92" ry="13" fill="rgba(0,0,0,.55)"/>
    <path d="M150,64 q52,10 62,84 q10,74 26,132 l-176,0 q16,-58 26,-132 q10,-74 62,-84" fill="url(#${u}r)"
      stroke="rgba(0,0,0,.6)" stroke-width="3"/>
    <path d="M150,64 q52,10 62,84 q10,74 26,132 l-176,0 q16,-58 26,-132 q10,-74 62,-84" fill="none"
      stroke="${trim}" stroke-width="2" opacity=".55"/>
    <path d="M112,140 q38,20 76,0 l6,120 l-88,0 Z" fill="rgba(0,0,0,.28)"/>
    <path d="M104,150 q-34,40 -30,92 l30,6 q2,-52 18,-84 Z" fill="${c2}"/>
    <path d="M196,150 q34,40 30,92 l-30,6 q-2,-52 -18,-84 Z" fill="${c2}"/>
    <circle cx="150" cy="92" r="34" fill="#0a141e"/>
    <path d="M118,196 h64" stroke="${trim}" stroke-width="5"/>
    <circle cx="150" cy="196" r="10" fill="none" stroke="${trim}" stroke-width="3.5"/>
    <path d="M70,280 q26,-12 52,0 t52,0 t52,0" fill="none" stroke="rgba(95,242,221,.75)" stroke-width="4" stroke-linecap="round"/>
    ${extra}
    ${eyes}
  </svg>`;
}

function beast(kind, h) {
  const u = U();
  const bodies = {
    crab:`<ellipse cx="150" cy="196" rx="86" ry="58" fill="url(#${u}r)" stroke="#2e1408" stroke-width="3"/>
      <path d="M84,168 q66,-34 132,0 M92,206 q58,-26 116,0" stroke="rgba(255,220,170,.55)" stroke-width="4" fill="none"/>
      <circle cx="52" cy="128" r="40" fill="url(#${u}r)" stroke="#2e1408" stroke-width="3"/>
      <circle cx="248" cy="128" r="40" fill="url(#${u}r)" stroke="#2e1408" stroke-width="3"/>
      <path d="M30,106 q22,-26 44,-4 M226,102 q22,-22 44,4" stroke="#2e1408" stroke-width="5" fill="none"/>
      <line x1="128" y1="150" x2="120" y2="104" stroke="#7a3a20" stroke-width="6"/>
      <line x1="172" y1="150" x2="180" y2="104" stroke="#7a3a20" stroke-width="6"/>
      <circle cx="119" cy="98" r="12" fill="#ffe9b8"/><circle cx="181" cy="98" r="12" fill="#ffe9b8"/>
      <circle cx="119" cy="98" r="5" fill="#140d06"/><circle cx="181" cy="98" r="5" fill="#140d06"/>
      <path d="M66,240 l-34,30 M96,252 l-22,32 M234,240 l34,30 M204,252 l22,32" stroke="#7a3a20" stroke-width="9" stroke-linecap="round"/>
      <path d="M112,120 l14,-26 l12,22 M150,112 l12,-28 l12,26 M186,120 l12,-24 l12,20" fill="#e8c476"/>`,
    gull:`<path d="M150,150 q-96,-74 -138,-30 q52,14 62,44 q-40,-6 -58,10 q66,44 134,26 Z" fill="url(#${u}r)"/>
      <path d="M150,150 q96,-74 138,-30 q-52,14 -62,44 q40,-6 58,10 q-66,44 -134,26 Z" fill="url(#${u}r)"/>
      <ellipse cx="150" cy="196" rx="52" ry="66" fill="url(#${u}r)" stroke="rgba(0,0,0,.5)" stroke-width="3"/>
      <circle cx="150" cy="118" r="34" fill="#e8e2d2"/>
      <path d="M150,128 l-12,44 l12,10 l12,-10 Z" fill="#e8a13e"/>
      <circle cx="136" cy="112" r="5.5" fill="#c62f2f"/><circle cx="164" cy="112" r="5.5" fill="#c62f2f"/>
      <path d="M124,92 q26,-16 52,0" stroke="#8a8f96" stroke-width="7" fill="none"/>
      <path d="M132,262 v22 M168,262 v22 M118,284 h28 M154,284 h28" stroke="#e8a13e" stroke-width="6" stroke-linecap="round"/>`,
    jelly:`<path d="M66,168 q0,-104 84,-104 q84,0 84,104 q-21,-18 -42,0 q-21,-18 -42,0 q-21,-18 -42,0 q-21,-18 -42,0 Z"
        fill="url(#${u}r)" stroke="rgba(190,255,246,.8)" stroke-width="3"/>
      <circle cx="118" cy="118" r="17" fill="rgba(255,240,200,.85)"/><circle cx="182" cy="118" r="12" fill="rgba(255,240,200,.6)"/>
      <circle cx="132" cy="140" r="5" fill="#0a2a33"/><circle cx="168" cy="140" r="5" fill="#0a2a33"/>
      ${[86, 118, 150, 182, 214].map((x, i) =>
        `<path d="M${x},168 q${i % 2 ? 20 : -20},44 0,84 q${i % 2 ? -16 : 16},30 0,44" fill="none"
          stroke="rgba(120,240,225,${.55 + i * .08})" stroke-width="7" stroke-linecap="round"/>`).join('')}`,
    eel:`<path d="M84,286 q-30,-90 30,-130 q56,-38 40,-96" fill="none" stroke="url(#${u}r)" stroke-width="46" stroke-linecap="round"/>
      <path d="M84,286 q-30,-90 30,-130 q56,-38 40,-96" fill="none" stroke="rgba(190,255,246,.5)" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 26"/>
      <circle cx="162" cy="52" r="30" fill="url(#${u}r)"/>
      <path d="M178,40 l44,14 l-42,16 Z" fill="#c9d6c2"/>
      <path d="M186,52 l6,12 M200,54 l6,11 M214,56 l5,10" stroke="#fff" stroke-width="4"/>
      <circle cx="158" cy="44" r="6" fill="#ffd76b"/>
      <path d="M120,120 q-44,-8 -58,-44 q40,-4 62,26 Z" fill="rgba(57,211,192,.55)"/>`,
    gargoyle:`<path d="M96,140 q-70,-60 -84,-8 q34,10 40,40 q-26,0 -36,18 q46,26 84,4 Z" fill="#4a5560"/>
      <path d="M204,140 q70,-60 84,-8 q-34,10 -40,40 q26,0 36,18 q-46,26 -84,4 Z" fill="#4a5560"/>
      <path d="M150,96 q54,8 60,86 q4,58 20,98 l-160,0 q16,-40 20,-98 q6,-78 60,-86" fill="url(#${u}r)" stroke="rgba(0,0,0,.6)" stroke-width="3"/>
      <circle cx="150" cy="96" r="40" fill="#5d6b76"/>
      <path d="M116,72 q-14,-30 -34,-34 q4,26 20,42 M184,72 q14,-30 34,-34 q-4,26 -20,42" fill="#39434e"/>
      <circle cx="134" cy="92" r="6" fill="#8affe0"/><circle cx="166" cy="92" r="6" fill="#8affe0"/>
      <path d="M132,118 q18,12 36,0 M138,124 l4,12 M162,124 l-4,12" stroke="#e8e2d2" stroke-width="4" fill="none"/>
      <path d="M134,104 q-4,26 2,44 M166,104 q4,26 -2,44" stroke="rgba(120,220,255,.8)" stroke-width="4" fill="none"/>
      <path d="M104,196 q46,22 92,0" stroke="rgba(0,0,0,.45)" stroke-width="6" fill="none"/>`,
    leviathan:`<path d="M36,214 q30,-96 128,-104 q96,-8 128,60 q-40,66 -128,72 q-92,6 -128,-28" fill="url(#${u}r)" stroke="rgba(0,0,0,.55)" stroke-width="3"/>
      <path d="M250,150 l44,-44 q6,52 -22,84 Z" fill="#2c5a6e"/>
      <path d="M96,128 q10,-44 52,-58 l6,34 q-30,4 -44,32 Z" fill="#c99b4a" stroke="#6b4c1c" stroke-width="3"/>
      <path d="M108,118 q34,-14 68,0" stroke="rgba(46,32,8,.7)" stroke-width="5" fill="none"/>
      <circle cx="222" cy="168" r="9" fill="#ffd76b"/><circle cx="222" cy="168" r="4" fill="#140d06"/>
      <path d="M196,208 q34,16 66,2 M210,216 l4,14 M232,218 l4,13 M252,214 l3,12" stroke="#e8e2d2" stroke-width="4" fill="none"/>
      <path d="M70,196 q60,26 130,18 M84,226 q54,20 116,12" stroke="rgba(190,255,246,.4)" stroke-width="4" fill="none"/>
      <path d="M120,246 q-8,34 -34,44 q34,10 58,-16 Z" fill="#2c5a6e"/>`,
    mother:`<path d="M150,286 q-64,-30 -58,-104 q4,-62 58,-96" fill="none" stroke="url(#${u}r)" stroke-width="52" stroke-linecap="round"/>
      <path d="M196,286 q56,-40 40,-104" fill="none" stroke="url(#${u}r)" stroke-width="34" stroke-linecap="round" opacity=".8"/>
      <circle cx="158" cy="72" r="38" fill="url(#${u}r)"/>
      <path d="M182,58 l52,16 l-50,20 Z" fill="#d8c8e8"/>
      <path d="M192,72 l7,14 M208,76 l7,13 M224,79 l6,11" stroke="#fff" stroke-width="4"/>
      <circle cx="152" cy="62" r="7" fill="#ff9ad5"/>
      <path d="M112,120 q-52,-16 -64,-58 q48,-2 72,34 Z" fill="rgba(220,160,255,.5)"/>
      <circle cx="96" cy="216" r="13" fill="rgba(255,200,240,.75)"/><circle cx="210" cy="238" r="10" fill="rgba(255,200,240,.6)"/>`,
  };
  const cols = {crab:['#c65b3e','#7a2f1c'], gull:['#9fb4c0','#5d7684'], jelly:['rgba(120,230,220,.85)','rgba(40,130,150,.85)'],
    eel:['#3f9d7d','#175c44'], gargoyle:['#6b7a86','#39434e'], leviathan:['#3d7d96','#173d4f'], mother:['#8a5fb0','#46286b']}[kind];
  return `<svg width="${h}" height="${h}" viewBox="0 0 300 300">
    <defs><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${cols[0]}"/><stop offset="100%" stop-color="${cols[1]}"/></linearGradient>
      <radialGradient id="${u}a" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="rgba(140,240,225,.30)"/><stop offset="100%" stop-color="rgba(140,240,225,0)"/></radialGradient></defs>
    <circle cx="150" cy="150" r="146" fill="url(#${u}a)"/>
    <ellipse cx="150" cy="284" rx="96" ry="13" fill="rgba(0,0,0,.55)"/>
    ${bodies[kind]}
    <path d="M56,284 q26,-12 52,0 t52,0 t52,0 t52,0" fill="none" stroke="rgba(95,242,221,.75)" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

export function enemyArt(kind, h = 250) {
  return ['crab', 'gull', 'jelly', 'eel', 'gargoyle', 'leviathan', 'mother'].includes(kind)
    ? beast(kind, h) : robed(kind, h);
}

export function heroArt(h = 250) {
  const u = U();
  return `<svg width="${h}" height="${h}" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8a6428"/><stop offset="55%" stop-color="#5e4318"/><stop offset="100%" stop-color="#33240a"/></linearGradient>
      <radialGradient id="${u}a" cx="50%" cy="40%" r="56%">
        <stop offset="0%" stop-color="rgba(255,226,160,.5)"/><stop offset="100%" stop-color="rgba(255,226,160,0)"/></radialGradient>
    </defs>
    <circle cx="150" cy="148" r="147" fill="url(#${u}a)"/>
    <ellipse cx="150" cy="284" rx="90" ry="13" fill="rgba(0,0,0,.55)"/>
    <path d="M150,70 q50,10 60,82 q10,72 24,128 l-168,0 q14,-56 24,-128 q10,-72 60,-82" fill="url(#${u}r)"
      stroke="rgba(0,0,0,.6)" stroke-width="3"/>
    <path d="M150,70 q50,10 60,82 q10,72 24,128 l-168,0 q14,-56 24,-128 q10,-72 60,-82" fill="none" stroke="#e8c476" stroke-width="2" opacity=".6"/>
    <path d="M150,44 q40,4 46,48 l-92,0 q6,-44 46,-48" fill="#241a0c" stroke="#e8c476" stroke-width="2.5"/>
    <circle cx="150" cy="94" r="31" fill="#120c06"/>
    <circle cx="138" cy="92" r="4.5" fill="#ffe9b8"/><circle cx="162" cy="92" r="4.5" fill="#ffe9b8"/>
    <circle cx="138" cy="92" r="10" fill="rgba(255,220,150,.3)"/><circle cx="162" cy="92" r="10" fill="rgba(255,220,150,.3)"/>
    <path d="M116,140 q34,18 68,0 l4,44 q-38,16 -76,0 Z" fill="#173d4f" stroke="#39d3c0" stroke-width="2"/>
    <line x1="244" y1="276" x2="228" y2="112" stroke="#6b4c1c" stroke-width="8" stroke-linecap="round"/>
    <path d="M228,112 q-19,-4 -21,-29 q21,-13 38,0 q-2,25 -17,29" fill="#c99b4a" stroke="#6b4c1c" stroke-width="3"/>
    <path d="M212,96 q16,7 32,0" fill="none" stroke="rgba(46,32,8,.65)" stroke-width="3.5"/>
    <circle cx="228" cy="120" r="8" fill="#8a6428"/>
    <path d="M98,158 q-30,38 -26,86 l28,6 q2,-48 16,-78 Z" fill="#4a3413"/>
    <path d="M118,202 h64" stroke="#e8c476" stroke-width="5"/>
    <circle cx="150" cy="202" r="11" fill="none" stroke="#e8c476" stroke-width="3.5"/>
    <path d="M150,194 q7,8 0,16 q-7,-8 0,-16" fill="#39d3c0"/>
    <path d="M72,280 q26,-12 52,0 t52,0 t52,0" fill="none" stroke="rgba(95,242,221,.8)" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

// Card art panel: hue-tinted scene + big emblem per icon.
const EMBLEM = {
  bell:'<path d="M60,26 q-8,10 -10,22 q-24,8 -28,36 q-4,22 -10,30 l96,0 q-6,-8 -10,-30 q-4,-28 -28,-36 q-2,-12 -10,-22 Z"/><circle cx="60" cy="122" r="8"/>',
  bells:'<path d="M38,44 q-18,6 -22,28 l-6,18 l56,0 l-6,-18 q-4,-22 -22,-28 Z"/><path d="M86,30 q-16,6 -19,25 l-5,16 l48,0 l-5,-16 q-3,-19 -19,-25 Z"/><circle cx="38" cy="98" r="6"/><circle cx="86" cy="79" r="6"/>',
  shield:'<path d="M60,18 l40,12 v38 q0,36 -40,52 q-40,-16 -40,-52 v-38 Z"/><path d="M60,34 l24,7 v27 q0,24 -24,36 q-24,-12 -24,-36 v-27 Z" fill="rgba(0,0,0,.35)"/>',
  note:'<circle cx="44" cy="100" r="15"/><rect x="56" y="30" width="7" height="72"/><path d="M56,30 q34,4 30,34 q-14,-18 -30,-18 Z"/>',
  hammer:'<rect x="24" y="26" width="62" height="30" rx="7"/><rect x="66" y="50" width="13" height="64" rx="6" transform="rotate(18 72 82)"/>',
  blade:'<path d="M84,14 q6,44 -26,76 l-14,-14 q30,-34 40,-62 Z"/><rect x="34" y="84" width="30" height="9" rx="4" transform="rotate(45 49 88)"/><rect x="22" y="98" width="26" height="10" rx="5" transform="rotate(45 35 103)"/>',
  rope:'<path d="M60,14 v44" stroke-width="9"/><circle cx="60" cy="86" r="27" fill="none" stroke-width="10"/><circle cx="60" cy="86" r="11" fill="none" stroke-width="7"/>',
  wave:'<path d="M8,86 q18,-40 44,-34 q22,5 16,26 q-5,16 -22,12 q14,-16 2,-24 q-20,-8 -28,20 Z"/><path d="M6,108 q18,-12 36,0 t36,0 t36,0" fill="none" stroke-width="7"/>',
  crack:'<path d="M66,12 l-20,38 l22,8 l-30,52" fill="none" stroke-width="9"/><path d="M46,50 l-26,10 M58,72 l28,4" fill="none" stroke-width="6"/>',
  gull:'<path d="M60,66 q-40,-34 -56,-16 q26,6 32,20 q-20,-2 -28,6 q30,20 52,10 Z"/><path d="M60,66 q40,-34 56,-16 q-26,6 -32,20 q20,-2 28,6 q-30,20 -52,10 Z"/><ellipse cx="60" cy="92" rx="17" ry="24"/><path d="M60,84 l-6,20 l6,5 l6,-5 Z"/>',
  anchor:'<circle cx="60" cy="26" r="12" fill="none" stroke-width="8"/><path d="M60,38 v66 M34,58 h52" stroke-width="9"/><path d="M22,78 q4,34 38,38 q34,-4 38,-38 l-14,4 q-2,20 -24,22 q-22,-2 -24,-22 Z"/>',
  lungs:'<path d="M56,24 q-34,10 -36,52 q-1,30 22,32 q16,1 18,-24 l-2,-60 Z"/><path d="M64,24 q34,10 36,52 q1,30 -22,32 q-16,1 -18,-24 l2,-60 Z"/><rect x="55" y="12" width="10" height="26"/>',
  moon:'<path d="M84,16 q-44,16 -44,50 q0,38 44,52 q-58,6 -72,-34 q-12,-44 30,-62 q20,-8 42,-6 Z"/>',
  candle:'<rect x="46" y="58" width="28" height="56" rx="5"/><path d="M60,18 q16,18 0,34 q-16,-16 0,-34"/><path d="M46,66 q14,10 28,0 v-8 h-28 Z" fill="rgba(0,0,0,.3)"/>',
  choir:'<circle cx="34" cy="52" r="15"/><circle cx="62" cy="40" r="17"/><circle cx="90" cy="52" r="15"/><path d="M14,116 q4,-34 20,-34 q16,0 20,34 M40,116 q4,-40 22,-40 q18,0 22,40 M70,116 q4,-34 20,-34 q16,0 20,34"/>',
  mist:'<path d="M14,48 h92 M26,72 h84 M10,96 h76" stroke-width="11" stroke-linecap="round" fill="none" opacity=".85"/>',
  coin:'<circle cx="60" cy="66" r="44"/><circle cx="60" cy="66" r="33" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="4"/><path d="M60,44 q12,12 0,24 q-12,-12 0,-24 M60,72 v14" fill="rgba(0,0,0,.4)"/>',
  chain:'<rect x="18" y="44" width="48" height="30" rx="15" fill="none" stroke-width="10"/><rect x="54" y="60" width="48" height="30" rx="15" fill="none" stroke-width="10"/>',
  storm:'<path d="M66,10 l-34,58 h24 l-16,52 l46,-64 h-26 Z"/>',
  glass:'<path d="M60,24 q-8,10 -10,22 q-24,8 -28,36 q-4,22 -10,30 l96,0 q-6,-8 -10,-30 q-4,-28 -28,-36 q-2,-12 -10,-22 Z" opacity=".75"/><path d="M44,60 l14,16 l-10,18 M74,54 l-8,20 l16,14" stroke="rgba(255,255,255,.85)" stroke-width="4" fill="none"/>',
  keel:'<path d="M14,44 q46,52 92,0 l-12,44 q-34,22 -68,0 Z"/><rect x="55" y="14" width="10" height="44"/>',
  wind:'<path d="M12,48 h64 q18,0 16,-16 q-2,-14 -18,-12 M12,78 h84 q18,0 16,16 q-2,14 -18,12 M12,106 h48" fill="none" stroke-width="9" stroke-linecap="round"/>',
  scroll:'<rect x="30" y="22" width="60" height="88" rx="8"/><path d="M42,46 h36 M42,64 h36 M42,82 h24" stroke="rgba(0,0,0,.45)" stroke-width="6"/><circle cx="60" cy="98" r="8" fill="rgba(0,0,0,.35)"/>',
  vest:'<path d="M38,20 q22,14 44,0 l14,26 l-12,8 v60 h-48 v-60 l-12,-8 Z"/><path d="M60,36 v78" stroke="rgba(0,0,0,.4)" stroke-width="5"/>',
  shell:'<path d="M60,112 q-48,-16 -46,-58 q2,-34 46,-40 q44,6 46,40 q2,42 -46,58 Z"/><path d="M60,112 v-84 M60,112 l-34,-72 M60,112 l34,-72" stroke="rgba(0,0,0,.35)" stroke-width="5"/>',
  echo:'<circle cx="44" cy="66" r="12"/><path d="M66,40 q26,26 0,52 M86,26 q40,40 0,80" fill="none" stroke-width="9" stroke-linecap="round"/>',
  whale:'<path d="M10,80 q16,-44 62,-44 q38,0 42,30 q-16,26 -54,28 q-36,2 -50,-14 Z"/><path d="M104,52 l14,-22 q4,26 -8,38 Z"/><circle cx="88" cy="70" r="5" fill="rgba(0,0,0,.6)"/><path d="M26,96 q18,-10 36,0 t36,0" fill="none" stroke-width="6"/>',
  gate:'<path d="M22,116 v-72 q38,-30 76,0 v72 h-16 v-64 q-22,-18 -44,0 v64 Z"/><path d="M48,116 v-52 M72,116 v-52" stroke-width="7"/>',
  heart:'<path d="M60,112 q-52,-34 -44,-68 q6,-26 32,-22 q12,2 12,14 q0,-12 12,-14 q26,-4 32,22 q8,34 -44,68 Z"/>',
  sun:'<circle cx="60" cy="66" r="26"/><path d="M60,14 v16 M60,102 v16 M8,66 h16 M96,66 h16 M24,30 l11,11 M85,91 l11,11 M96,30 l-11,11 M35,91 l-11,11" stroke-width="8" stroke-linecap="round"/>',
  wall:'<rect x="14" y="34" width="92" height="74"/><path d="M14,58 h92 M14,84 h92 M44,34 v24 M76,34 v24 M30,58 v26 M60,58 v26 M90,58 v26 M44,84 v24 M76,84 v24" stroke="rgba(0,0,0,.45)" stroke-width="5"/>',
};
export function cardArt(card) {
  const u = U(), h = card.hue;
  return `<svg viewBox="0 0 176 104" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(${h},62%,34%)"/><stop offset="60%" stop-color="hsl(${h},58%,18%)"/>
      <stop offset="100%" stop-color="hsl(${h},64%,10%)"/></linearGradient>
      <radialGradient id="${u}g" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stop-color="hsla(${h},95%,78%,.85)"/><stop offset="100%" stop-color="hsla(${h},95%,78%,0)"/></radialGradient></defs>
    <rect width="176" height="104" fill="url(#${u})"/>
    <circle cx="88" cy="46" r="58" fill="url(#${u}g)"/>
    <path d="M14,104 V40 Q44,8 74,40 V104 M102,104 V40 Q132,8 162,40 V104" fill="none"
      stroke="hsla(${h},80%,82%,.4)" stroke-width="4"/>
    <g transform="translate(28,-8) scale(1.0)" fill="hsl(${h},78%,74%)" stroke="hsl(${h},78%,74%)">
      ${EMBLEM[card.icon] || EMBLEM.bell}</g>
    <path d="M0,96 q22,-9 44,0 t44,0 t44,0 t44,0 V104 H0 Z" fill="rgba(20,120,130,.55)"/>
    <circle cx="30" cy="24" r="2.4" fill="rgba(255,255,255,.8)"/><circle cx="146" cy="18" r="2" fill="rgba(255,255,255,.7)"/>
    <circle cx="128" cy="70" r="1.8" fill="rgba(255,255,255,.6)"/>
  </svg>`;
}
export const NODE_ICON = {battle:'⚔️', elite:'👑', rest:'🔥', shop:'🛒', event:'❓', treasure:'💎', boss:'🔔'};
export const NODE_NAME = {battle:'Battle', elite:'Elite', rest:'Rest Site', shop:'Shop', event:'Unknown', treasure:'Treasure', boss:'The Drowned Abbot'};
