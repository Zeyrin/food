// Dessins vectoriels des personnages et accessoires (SVG)
const K = '#141414', SW = 7;
const CREAM = '#FFF8EF', LIME = '#C7FF4A', ORANGE = '#FF5A36';
let uid = 0; const id = p => `${p}${++uid}`;

function eye(kind, ex, ey, col = K) {
  switch (kind) {
    case 'happy': return `<path d="M${ex-17} ${ey+6} Q${ex} ${ey-18} ${ex+17} ${ey+6}" fill="none" stroke="${col}"/>`;
    case 'closed': return `<path d="M${ex-17} ${ey-2} Q${ex} ${ey+12} ${ex+17} ${ey-2}" fill="none" stroke="${col}"/>`;
    case 'panic': return `<circle cx="${ex}" cy="${ey}" r="25" fill="#fff" stroke-width="6"/><circle cx="${ex}" cy="${ey+2}" r="7" fill="${K}" stroke="none"/>`;
    case 'smug': return `<ellipse cx="${ex}" cy="${ey+5}" rx="14" ry="11" fill="${K}" stroke="none"/><path d="M${ex-20} ${ey-2} L${ex+20} ${ey-2}" stroke="${col}"/>`;
    case 'cry': return eye('closed', ex, ey, col) + `<path d="M${ex-4} ${ey+12} Q${ex-14} ${ey+60} ${ex-2} ${ey+100}" stroke="#4FB6E8" stroke-width="13" fill="none"/>`;
    case 'dot': return `<circle cx="${ex}" cy="${ey}" r="9" fill="${col}" stroke="none"/>`;
    default: return `<ellipse cx="${ex}" cy="${ey}" rx="13" ry="19" fill="${K}" stroke="none"/><circle cx="${ex+4}" cy="${ey-7}" r="5" fill="#fff" stroke="none"/>`;
  }
}
function mouth(kind, mx, my, col = K) {
  switch (kind) {
    case 'grin': return `<path d="M${mx-38} ${my-12} Q${mx} ${my+48} ${mx+38} ${my-12} Z" fill="#7A1F2B" stroke="${col}"/><ellipse cx="${mx}" cy="${my+12}" rx="14" ry="7" fill="#FF7A7A" stroke="none"/>`;
    case 'o': return `<ellipse cx="${mx}" cy="${my+4}" rx="16" ry="22" fill="#7A1F2B" stroke="${col}"/>`;
    case 'big': return `<ellipse cx="${mx}" cy="${my+8}" rx="30" ry="32" fill="#7A1F2B" stroke="${col}"/>`;
    case 'wavy': return `<path d="M${mx-36} ${my} q9 -10 18 0 q9 10 18 0 q9 -10 18 0 q9 10 18 0" fill="none" stroke="${col}"/>`;
    case 'flat': return `<path d="M${mx-24} ${my+4} L${mx+24} ${my+4}" stroke="${col}"/>`;
    case 'smirk': return `<path d="M${mx-30} ${my+6} Q${mx+4} ${my+22} ${mx+34} ${my-8}" fill="none" stroke="${col}"/>`;
    case 'frown': return `<path d="M${mx-28} ${my+18} Q${mx} ${my-8} ${mx+28} ${my+18}" fill="none" stroke="${col}"/>`;
    case 'teeth': return `<rect x="${mx-34}" y="${my-8}" width="68" height="30" rx="12" fill="#fff" stroke="${col}"/><path d="M${mx-34} ${my+7} L${mx+34} ${my+7}" stroke="${col}" stroke-width="4"/>`;
    default: return `<path d="M${mx-34} ${my-6} Q${mx} ${my+34} ${mx+34} ${my-6}" fill="none" stroke="${col}"/>`;
  }
}
function brows(kind, y, dx = 45, col = K) {
  if (kind === 'worried') return `<path d="M${-dx-20} ${y+6} L${-dx+16} ${y-8}" stroke="${col}"/><path d="M${dx-16} ${y-8} L${dx+20} ${y+6}" stroke="${col}"/>`;
  if (kind === 'angry') return `<path d="M${-dx-20} ${y-8} L${-dx+16} ${y+6}" stroke="${col}"/><path d="M${dx-16} ${y+6} L${dx+20} ${y-8}" stroke="${col}"/>`;
  if (kind === 'up') return `<path d="M${-dx-18} ${y} Q${-dx} ${y-16} ${-dx+18} ${y}" fill="none" stroke="${col}"/><path d="M${dx-18} ${y} Q${dx} ${y-16} ${dx+18} ${y}" fill="none" stroke="${col}"/>`;
  return '';
}
const sweat = (x, y, s = 1) => `<path transform="translate(${x},${y}) scale(${s})" d="M0 -26 C10 -8 16 2 16 10 A16 16 0 0 1 -16 10 C-16 2 -10 -8 0 -26Z" fill="#8FD3F4" stroke="${K}" stroke-width="5"/>`;

// PATATE : le héros, une patate chef un peu à côté de la plaque
function patate({ x, y, s = 1, eyes = 'normal', mouth: m = 'smile', brow = '', arms, flip = false, hold = '', drops = false, blush = true }) {
  const body = '#EDBE73', spot = '#CF9A4E';
  arms = arms === undefined ? { l: [-175, 95], r: [175, 95] } : arms;
  let g = `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})" stroke="${K}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">`;
  g += `<path d="M-48 140 L-56 200" fill="none"/><path d="M48 140 L56 200" fill="none"/>`;
  g += `<ellipse cx="-68" cy="206" rx="30" ry="14" fill="${K}"/><ellipse cx="68" cy="206" rx="30" ry="14" fill="${K}"/>`;
  if (arms === 'behind') g += `<path d="M-120 60 Q-150 100 -110 120" fill="none"/><path d="M120 60 Q150 100 110 120" fill="none"/>`;
  g += `<path d="M-10 -150 C80 -160 135 -90 130 0 C125 90 80 150 0 150 C-90 152 -135 90 -128 0 C-122 -90 -90 -145 -10 -150Z" fill="${body}"/>`;
  g += `<g stroke="none" fill="${spot}"><ellipse cx="72" cy="70" rx="12" ry="8"/><ellipse cx="-80" cy="85" rx="9" ry="6"/><ellipse cx="95" cy="-60" rx="7" ry="5"/><ellipse cx="-60" cy="120" rx="6" ry="4"/></g>`;
  // toque
  g += `<circle cx="-55" cy="-196" r="42" fill="#fff"/><circle cx="55" cy="-196" r="42" fill="#fff"/><circle cx="0" cy="-220" r="52" fill="#fff"/>`;
  g += `<rect x="-70" y="-186" width="140" height="50" rx="10" fill="#fff"/>`;
  g += `<path d="M-30 -186 L-30 -150 M10 -186 L10 -150" stroke="#E2E2E2" stroke-width="4"/>`;
  // visage
  if (blush) g += `<ellipse cx="-84" cy="14" rx="20" ry="12" fill="#FF8C7A" opacity=".6" stroke="none"/><ellipse cx="84" cy="14" rx="20" ry="12" fill="#FF8C7A" opacity=".6" stroke="none"/>`;
  g += brows(brow, -84);
  g += eye(eyes, -45, -38) + eye(eyes, 45, -38);
  g += mouth(m, 0, 28);
  if (drops) g += sweat(-130, -100, 1);
  // bras
  if (arms && arms !== 'behind') for (const [sx, k] of [[-118, 'l'], [118, 'r']]) {
    const [hx, hy] = arms[k]; const mx = (sx + hx) / 2 + (k === 'l' ? -18 : 18), my = (30 + hy) / 2 + 18;
    g += `<path d="M${sx} 30 Q${mx} ${my} ${hx} ${hy}" fill="none"/><circle cx="${hx}" cy="${hy}" r="19" fill="${body}"/>`;
  }
  g += hold + `</g>`;
  return g;
}

// MÉMÉ POÊLE : la poêle en fonte qui a tout vu. Pose debout (visage)
function memeUp({ x, y, s = 1, eyes = 'happy', mouth: m = 'smile', brow = '', rot = 0, drops = false }) {
  let g = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">`;
  g += `<g transform="rotate(42)"><rect x="118" y="-24" width="230" height="48" rx="24" fill="#9C6B3C"/><path d="M180 -10 L300 -10" stroke="#B9844F" stroke-width="5"/><circle cx="322" cy="0" r="9" fill="${CREAM}" stroke-width="5"/></g>`;
  g += `<circle cx="0" cy="-152" r="30" fill="#C9C9D1"/><path d="M-12 -160 q12 -14 24 0" fill="none" stroke-width="4"/>`;
  g += `<circle r="150" fill="#2E2E34"/><circle r="122" fill="#4A4A53" stroke-width="5"/>`;
  g += `<path d="M-95 -60 A110 110 0 0 1 -40 -108" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="10"/>`;
  // fleur
  g += `<g transform="translate(-108,-108)" stroke-width="5">${[0, 72, 144, 216, 288].map(a => `<circle cx="${16 * Math.cos(a * Math.PI / 180)}" cy="${16 * Math.sin(a * Math.PI / 180)}" r="13" fill="#FF9EC4"/>`).join('')}<circle r="10" fill="#FFD84D"/></g>`;
  g += `<ellipse cx="-78" cy="40" rx="20" ry="12" fill="#FF8C7A" opacity=".55" stroke="none"/><ellipse cx="78" cy="40" rx="20" ry="12" fill="#FF8C7A" opacity=".55" stroke="none"/>`;
  g += brows(brow, -62, 46, CREAM);
  const ec = CREAM;
  for (const ex of [-46, 46]) g += eyes === 'panic' ? `<circle cx="${ex}" cy="-10" r="16" fill="#fff" stroke="none"/><circle cx="${ex}" cy="-8" r="6" fill="${K}" stroke="none"/>` : eye(eyes === 'open' ? 'dot' : eyes, ex, -10, ec);
  g += `<circle cx="-46" cy="-12" r="32" fill="#ffffff18" stroke="#E9C46A" stroke-width="7"/><circle cx="46" cy="-12" r="32" fill="#ffffff18" stroke="#E9C46A" stroke-width="7"/><path d="M-14 -16 Q0 -26 14 -16" fill="none" stroke="#E9C46A" stroke-width="6"/>`;
  g += mouth(m, 0, 52, CREAM).replace(/#7A1F2B/g, '#1C1C20');
  if (drops) g += sweat(130, -110, 0.9);
  return g + `</g>`;
}

// MÉMÉ POÊLE posée sur le feu (vue de 3/4), contenu = SVG dessiné sur le fond
function memeFlat({ x, y, s = 1, eyes = 'happy', mouth: m = 'smile', brow = '', content = '', flames = 0, drops = false }) {
  const cid = id('pan');
  let g = `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">`;
  if (flames) {
    const fl = (fx, h, w) => `<path d="M${fx} 205 C${fx - w} ${205 - h * .4} ${fx - w * .3} ${205 - h * .75} ${fx} ${205 - h} C${fx + w * .3} ${205 - h * .75} ${fx + w} ${205 - h * .4} ${fx} 205Z" fill="#FF7A1A"/><path d="M${fx} 205 C${fx - w * .5} ${205 - h * .3} ${fx - w * .1} ${205 - h * .5} ${fx} ${205 - h * .62} C${fx + w * .1} ${205 - h * .5} ${fx + w * .5} ${205 - h * .3} ${fx} 205Z" fill="#FFD84D" stroke-width="4"/>`;
    const H = flames === 2 ? 260 : 90;
    g += [-200, -120, -40, 40, 120, 200].map((fx, i) => fl(fx, H * (i % 2 ? 1 : 0.8), flames === 2 ? 55 : 30)).join('');
    if (flames === 2) g += fl(-260, 230, 50) + fl(260, 240, 50);
    g += `<rect x="-300" y="200" width="600" height="26" rx="10" fill="#2E2E34"/>`;
  }
  g += `<g transform="rotate(-8 230 20)"><rect x="210" y="-6" width="250" height="46" rx="23" fill="#9C6B3C"/><circle cx="432" cy="17" r="8" fill="${CREAM}" stroke-width="5"/></g>`;
  g += `<path d="M-230 0 A230 80 0 0 0 230 0 L205 95 A205 65 0 0 1 -205 95Z" fill="#2E2E34"/>`;
  g += `<ellipse rx="230" ry="80" fill="#3B3B42"/><ellipse rx="205" ry="64" fill="#55555E" stroke-width="5"/>`;
  g += `<clipPath id="${cid}"><ellipse rx="203" ry="62"/></clipPath><g clip-path="url(#${cid})">${content}</g>`;
  // visage sur la paroi
  const fy = 112;
  g += `<ellipse cx="-92" cy="${fy + 22}" rx="16" ry="9" fill="#FF8C7A" opacity=".55" stroke="none"/><ellipse cx="92" cy="${fy + 22}" rx="16" ry="9" fill="#FF8C7A" opacity=".55" stroke="none"/>`;
  g += `<g transform="translate(0,${fy}) scale(.62)" stroke-width="9">`;
  for (const ex of [-52, 52]) g += eyes === 'panic' ? `<circle cx="${ex}" cy="0" r="15" fill="#fff" stroke="none"/><circle cx="${ex}" cy="2" r="6" fill="${K}" stroke="none"/>` : eye(eyes === 'open' ? 'dot' : eyes, ex, 0, CREAM);
  g += `<circle cx="-52" cy="-2" r="28" fill="none" stroke="#E9C46A"/><circle cx="52" cy="-2" r="28" fill="none" stroke="#E9C46A"/><path d="M-24 -4 Q0 -14 24 -4" fill="none" stroke="#E9C46A"/>`;
  g += brows(brow, -40, 52, CREAM);
  g += mouth(m, 0, 44, CREAM).replace(/#7A1F2B/g, '#1C1C20') + `</g>`;
  if (drops) g += sweat(250, -60, .9);
  return g + `</g>`;
}

const spaghetti = (col = '#F4D06F', n = 9, seed = 1) => {
  let out = '', r = seed;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const y0 = -55 + i * 13, a = 12 + rnd() * 10;
    let d = `M-220 ${y0}`;
    for (let x = -220; x < 220; x += 40) d += ` q20 ${rnd() > .5 ? a : -a} 40 0`;
    out += `<path d="${d}" fill="none" stroke="${K}" stroke-width="13"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7"/>`;
  }
  return out;
};

// fromage râpé qui tombe
const flakes = (x, y, n = 14, col = '#FFF1B8') => Array.from({ length: n }, (_, i) => {
  const fx = x + ((i * 37) % 90) - 45, fy = y + ((i * 53) % 150);
  return `<rect x="${fx}" y="${fy}" width="16" height="7" rx="3" transform="rotate(${(i * 47) % 180} ${fx} ${fy})" fill="${col}" stroke="${K}" stroke-width="3"/>`;
}).join('');

function cheeseClump(x, y, s = 1, face = true) {
  let g = `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">`;
  for (const [a, b, c, d] of [[-60, 10, -110, 90], [40, 20, 90, 100], [0, 30, 20, 120]]) g += `<path d="M${a} ${b} Q${(a + c) / 2 - 20} ${d - 20} ${c} ${d}" fill="none" stroke-width="11"/><path d="M${a} ${b} Q${(a + c) / 2 - 20} ${d - 20} ${c} ${d}" fill="none" stroke="#FFE9A8" stroke-width="5"/>`;
  g += `<path d="M-80 0 C-90 -50 -40 -70 -10 -60 C20 -85 80 -60 75 -20 C110 0 80 50 40 45 C10 70 -40 60 -55 40 C-95 45 -100 15 -80 0Z" fill="#FFE9A8"/>`;
  g += `<g fill="#F2C84B" stroke="none"><ellipse cx="-30" cy="-30" rx="12" ry="7"/><ellipse cx="40" cy="15" rx="10" ry="6"/></g>`;
  if (face) g += `<g stroke-width="5">${eye('closed', -28, 0)}${eye('closed', 22, 0)}${mouth('wavy', -3, 26)}</g>`;
  return g + `</g>`;
}

function parmesan(x, y, s = 1, ex = 'normal', m = 'smile', rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">
  <path d="M-110 70 L110 70 L60 -80 Z" fill="#FFE08A"/><path d="M60 -80 L110 70 L130 58 L78 -88Z" fill="#E9A93B"/>
  <g stroke="none" fill="#F2C84B"><circle cx="-40" cy="50" r="6"/><circle cx="40" cy="10" r="5"/><circle cx="5" cy="55" r="4"/></g>
  <g transform="scale(.7) translate(30,40)">${eye(ex, -36, -10)}${eye(ex, 36, -10)}${mouth(m, 0, 28)}</g></g>`;
}

function chicken(x, y, s = 1, { golden = false, ex = 'normal', m = 'smile', brow = '', rot = 0, torn = false } = {}) {
  const meat = golden ? '#D9893B' : '#F6DCC4';
  let g = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">`;
  g += `<rect x="70" y="-18" width="110" height="36" rx="14" fill="#FFF4E0"/><circle cx="182" cy="-20" r="20" fill="#FFF4E0"/><circle cx="182" cy="20" r="20" fill="#FFF4E0"/><rect x="150" y="-14" width="30" height="28" fill="#FFF4E0" stroke="none"/>`;
  g += `<path d="M-120 -10 C-130 -80 -40 -105 30 -80 C90 -60 105 -20 95 10 C85 60 20 95 -40 90 C-100 85 -115 40 -120 -10Z" fill="${meat}"/>`;
  if (golden) g += `<g fill="#B5651D" stroke="none" opacity=".7"><ellipse cx="-50" cy="-40" rx="18" ry="8"/><ellipse cx="30" cy="40" rx="20" ry="8"/><ellipse cx="-70" cy="45" rx="12" ry="6"/><ellipse cx="50" cy="-35" rx="10" ry="5"/></g><path d="M-80 -60 Q-40 -82 10 -76" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="8"/>`;
  if (torn) g += `<path d="M-40 -88 L-25 -60 L-5 -84 L12 -58 L30 -80" fill="none" stroke-width="5"/><path d="M-110 30 L-80 20 L-90 50 L-60 45" fill="none" stroke-width="5"/>`;
  g += `<g transform="translate(-15,5) scale(.8)">${brows(brow, -55, 38)}${eye(ex, -38, -14)}${eye(ex, 38, -14)}${mouth(m, 0, 30)}</g>`;
  return g + `</g>`;
}

function onion(x, y, s = 1, { ex = 'normal', m = 'smile', brow = '', glasses = false, towel = false, rot = 0 } = {}) {
  let g = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">`;
  g += `<path d="M-10 -118 C-12 -150 10 -170 22 -178 C14 -150 18 -130 14 -112Z" fill="#7FB04A"/>`;
  g += `<path d="M-30 112 L-38 135 M0 115 L0 140 M30 112 L38 135" fill="none" stroke-width="5"/>`;
  g += `<path d="M0 -120 C80 -120 125 -50 120 15 C115 80 65 118 0 118 C-65 118 -115 80 -120 15 C-125 -50 -80 -120 0 -120Z" fill="#8E3F8C"/>`;
  g += `<path d="M-60 -95 C-100 -40 -100 50 -55 100 M60 -95 C100 -40 100 50 55 100" fill="none" stroke="#B868B4" stroke-width="6"/>`;
  g += `<ellipse cx="-62" cy="30" rx="18" ry="10" fill="#FF8C7A" opacity=".6" stroke="none"/><ellipse cx="62" cy="30" rx="18" ry="10" fill="#FF8C7A" opacity=".6" stroke="none"/>`;
  g += brows(brow, -44, 36);
  if (glasses) g += `<path d="M-80 -20 L80 -20" /><rect x="-78" y="-26" width="64" height="40" rx="14" fill="${K}"/><rect x="14" y="-26" width="64" height="40" rx="14" fill="${K}"/><path d="M-66 -16 L-44 -16" stroke="#fff" stroke-width="5"/><path d="M26 -16 L48 -16" stroke="#fff" stroke-width="5"/>`;
  else g += eye(ex, -36, -8) + eye(ex, 36, -8);
  g += mouth(m, 0, 40);
  if (towel) g += `<path d="M-100 -60 C-110 -170 110 -170 100 -60 C60 -90 -60 -90 -100 -60Z" fill="#FFB3CF"/><path d="M-70 -100 Q0 -125 70 -100" fill="none" stroke="#fff" stroke-width="6"/><path d="M60 -130 C110 -150 130 -110 105 -90" fill="#FFB3CF"/>`;
  return g + `</g>`;
}

const onionRings = (x, y, n = 3, s = 1) => Array.from({ length: n }, (_, i) => {
  const cx = x + (i - (n - 1) / 2) * 60 * s, cy = y + (i % 2 ? 14 : -6) * s;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${38 * s}" ry="${16 * s}" fill="none" stroke="${K}" stroke-width="15"/><ellipse cx="${cx}" cy="${cy}" rx="${38 * s}" ry="${16 * s}" fill="none" stroke="#B868B4" stroke-width="8"/>`;
}).join('');

function bowl(x, y, s = 1, fill = ORANGE, inner = '') {
  return `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">${inner}<path d="M-170 0 L170 0 C165 95 95 140 0 140 C-95 140 -165 95 -170 0Z" fill="${fill}"/><path d="M-120 40 Q0 70 120 40" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="8"/><rect x="-60" y="135" width="120" height="22" rx="8" fill="${fill}"/></g>`;
}
const pastaMound = (creamy = true) => `<path d="M-160 4 C-150 -60 -80 -95 0 -98 C80 -95 150 -60 160 4Z" fill="${creamy ? '#FBE7A1' : '#F4D06F'}"/>` +
  [-110, -60, -10, 40, 90].map((x, i) => `<path d="M${x} ${-10 - (i % 2) * 20} q20 -30 40 0 q20 30 40 0" fill="none" stroke="#E2B94F" stroke-width="5"/>`).join('') +
  `<g stroke="none" fill="#FFD84D">${[[-70, -60], [-20, -80], [40, -55], [90, -35], [-110, -30], [10, -40]].map(([a, b]) => `<rect x="${a}" y="${b}" width="12" height="5" rx="2"/>`).join('')}</g>` +
  `<g fill="#7FB04A" stroke="none"><circle cx="-40" cy="-50" r="7"/><circle cx="60" cy="-70" r="6"/><circle cx="110" cy="-20" r="6"/></g>` +
  `<g transform="translate(70,-60) rotate(-20)"><circle r="34" fill="#FFE34D"/><circle r="24" fill="#FFF6B0" stroke-width="4"/><path d="M0 -24 L0 24 M-24 0 L24 0 M-17 -17 L17 17 M-17 17 L17 -17" stroke="#FFE34D" stroke-width="4"/></g>`;

const saladMound = (rings = true) => `<path d="M-160 4 C-150 -50 -80 -90 0 -95 C80 -90 150 -50 160 4Z" fill="#8CCB5E"/>` +
  `<g>${[[-110, -20], [-50, -60], [30, -70], [100, -30]].map(([a, b]) => `<path d="M${a - 30} ${b} q15 -30 30 0 q15 -30 30 0" fill="#A9DD74" stroke-width="5"/>`).join('')}</g>` +
  [[-70, -30], [60, -40], [10, -10]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="22" fill="#FF4B3E"/><path d="M${a - 6} ${b - 10} q6 -8 12 0" stroke="#7FB04A" stroke-width="5" fill="none"/>`).join('') +
  [[-110, -10], [110, -10], [-20, -60]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="24" ry="20" fill="#DFF5C0"/><ellipse cx="${a}" cy="${b}" rx="12" ry="10" fill="#B6E08F" stroke="none"/>`).join('') +
  `<g fill="#F4F0E6">${[[-40, -40], [80, -65]].map(([a, b]) => `<rect x="${a}" y="${b}" width="34" height="26" rx="6"/>`).join('')}</g>` +
  (rings ? onionRings(20, -48, 3, .85) : '');

const spatula = (x, y, rot = 0, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"><rect x="-10" y="-200" width="20" height="150" rx="10" fill="#9C6B3C"/><rect x="-6" y="-60" width="12" height="40" fill="#C9C9D1"/><rect x="-45" y="-25" width="90" height="85" rx="10" fill="#C9C9D1"/><path d="M-20 0 L-20 40 M0 0 L0 40 M20 0 L20 40" stroke-width="5"/></g>`;
const fork = (x, y, rot = 0, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><rect x="-8" y="0" width="16" height="130" rx="8" fill="#C9C9D1"/><path d="M-24 0 L-24 -50 M-8 0 L-8 -55 M8 0 L8 -55 M24 0 L24 -50" stroke-width="8"/><path d="M-24 0 Q0 18 24 0" fill="#C9C9D1"/></g>`;

const motion = (x, y, n = 3, len = 50, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})" stroke="${K}" stroke-width="6" stroke-linecap="round">${Array.from({ length: n }, (_, i) => `<path d="M0 ${i * 26} L${len - i * 10} ${i * 26}"/>`).join('')}</g>`;
const sparkle = (x, y, s = 1, col = '#FFD84D') => `<path transform="translate(${x},${y}) scale(${s})" d="M0 -40 Q6 -6 40 0 Q6 6 0 40 Q-6 6 -40 0 Q-6 -6 0 -40Z" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
const steam = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9">${[-40, 0, 40].map(dx => `<path d="M${dx} 0 q-20 -30 0 -60 q20 -30 0 -60"/>`).join('')}</g>`;
const fireBreath = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="6" stroke-linejoin="round"><path d="M0 0 C60 -60 140 -70 260 -40 C200 -20 230 0 300 10 C220 30 240 60 270 90 C160 80 70 60 0 0Z" fill="#FF7A1A"/><path d="M20 5 C80 -30 140 -35 210 -15 C170 0 180 15 220 30 C150 40 80 30 20 5Z" fill="#FFD84D" stroke-width="4"/></g>`;
const iceBowl = (x, y, s = 1, inner = '') => `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"><path d="M-190 0 C-185 110 -100 160 0 160 C100 160 185 110 190 0Z" fill="#fff"/><ellipse rx="190" ry="50" fill="#9ED8F5"/>${inner}<path d="M-150 60 Q0 100 150 60" fill="none" stroke="#9ED8F5" stroke-width="8"/></g>`;
const iceCube = (x, y, r = 0) => `<g transform="translate(${x},${y}) rotate(${r})" stroke="${K}" stroke-width="5"><rect x="-22" y="-22" width="44" height="44" rx="8" fill="#E8F8FF"/><path d="M-12 -12 L0 -12" stroke="#fff" stroke-width="5"/></g>`;
const board = (x, y, w = 420) => `<g transform="translate(${x},${y})" stroke="${K}" stroke-width="${SW}"><rect x="${-w / 2}" y="-20" width="${w}" height="44" rx="18" fill="#D9A066"/><circle cx="${w / 2 - 30}" cy="2" r="9" fill="#F7E3C8" stroke-width="5"/></g>`;
const knife = (x, y, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})" stroke="${K}" stroke-width="6" stroke-linejoin="round"><path d="M0 0 L150 0 Q140 40 0 34Z" fill="#E1E1E8"/><rect x="-90" y="2" width="96" height="30" rx="12" fill="#2E2E34"/></g>`;

module.exports = { K, CREAM, LIME, ORANGE, patate, memeUp, memeFlat, spaghetti, flakes, cheeseClump, parmesan, chicken, onion, onionRings, bowl, pastaMound, saladMound, spatula, fork, motion, sparkle, steam, fireBreath, iceBowl, iceCube, board, knife, sweat };
