// Accessoires supplémentaires (épisodes 4 à 10)
const A = require('./art');
const K = '#2B201B', SW = 7;
const st = `stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
// visage simple autonome
function mini(x, y, s = 1, ex = 'normal', m = 'smile', brow = '') {
  const eye = (cx) => {
    if (ex === 'happy') return `<path d="M${cx - 9} 3 Q${cx} -9 ${cx + 9} 3" fill="none"/>`;
    if (ex === 'closed') return `<path d="M${cx - 9} -1 Q${cx} 6 ${cx + 9} -1" fill="none"/>`;
    if (ex === 'panic') return `<circle cx="${cx}" cy="0" r="12" fill="#fff" stroke-width="4"/><circle cx="${cx}" cy="1" r="4" fill="${K}" stroke="none"/>`;
    if (ex === 'cry') return `<path d="M${cx - 9} -1 Q${cx} 6 ${cx + 9} -1" fill="none"/><path d="M${cx - 2} 6 Q${cx - 7} 26 ${cx} 40" stroke="#4FB6E8" stroke-width="7" fill="none"/>`;
    if (ex === 'star') return `<path transform="translate(${cx},0) scale(.4)" d="M0 -30 L9 -9 L30 -9 L13 5 L19 27 L0 14 L-19 27 L-13 5 L-30 -9 L-9 -9Z" fill="#FFD84D" stroke-width="7"/>`;
    return `<ellipse cx="${cx}" cy="0" rx="6.5" ry="9.5" fill="${K}" stroke="none"/><circle cx="${cx + 2}" cy="-4" r="2.5" fill="#fff" stroke="none"/>`;
  };
  const mo = {
    smile: `<path d="M-15 12 Q0 28 15 12" fill="none"/>`,
    grin: `<path d="M-17 10 Q0 36 17 10Z" fill="#7A1F2B"/>`,
    o: `<ellipse cx="0" cy="18" rx="8" ry="11" fill="#7A1F2B"/>`,
    wavy: `<path d="M-16 17 q4 -5 8 0 q4 5 8 0 q4 -5 8 0 q4 5 8 0" fill="none"/>`,
    frown: `<path d="M-13 24 Q0 12 13 24" fill="none"/>`,
    flat: `<path d="M-11 18 L11 18"/>`,
    smirk: `<path d="M-13 18 Q2 26 15 12" fill="none"/>`,
  }[m] || '';
  const br = brow === 'worried' ? `<path d="M-27 -15 L-12 -21 M12 -21 L27 -15" />` : brow === 'angry' ? `<path d="M-27 -21 L-12 -15 M12 -15 L27 -21"/>` : '';
  return `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="-30" cy="12" rx="8" ry="5" fill="#FF8C7A" opacity=".6" stroke="none"/><ellipse cx="30" cy="12" rx="8" ry="5" fill="#FF8C7A" opacity=".6" stroke="none"/>${br}${eye(-18)}${eye(18)}${mo}</g>`;
}

// légumes
const carrot = (x, y, s = 1, rot = 0, f = ['normal', 'smile'], roast = false) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-30 -50 C-10 -70 30 -60 38 -40 L10 90 C5 100 -5 100 -10 90Z" fill="${roast ? '#E0701F' : '#FF9A3C'}"/><path d="M0 -60 L-10 -95 M5 -62 L10 -98 M10 -58 L28 -88" stroke="#5FA034" stroke-width="9"/>${roast ? '<g fill="#8A3E12" stroke="none" opacity=".6"><ellipse cx="-5" cy="-10" rx="10" ry="5"/><ellipse cx="10" cy="40" rx="8" ry="4"/></g>' : ''}${mini(4, -18, .9, ...f)}</g>`;
const broco = (x, y, s = 1, rot = 0, f = ['normal', 'smile'], roast = false) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-16 20 L-20 80 L20 80 L16 20Z" fill="#9CCB6A"/><circle cx="-38" cy="-5" r="34" fill="${roast ? '#4F8A2B' : '#5FA034'}"/><circle cx="38" cy="-5" r="34" fill="${roast ? '#4F8A2B' : '#5FA034'}"/><circle cx="0" cy="-28" r="40" fill="${roast ? '#4F8A2B' : '#5FA034'}"/><circle cx="0" cy="10" r="36" fill="${roast ? '#4F8A2B' : '#5FA034'}"/>${roast ? '<g fill="#2C4A14" stroke="none"><circle cx="-40" cy="-20" r="7"/><circle cx="20" cy="-45" r="6"/><circle cx="40" cy="5" r="6"/></g>' : ''}${mini(0, 2, .85, ...f)}</g>`;
const courgette = (x, y, s = 1, f = ['normal', 'smile'], roast = false) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><circle r="44" fill="#4E8A2E"/><circle r="34" fill="${roast ? '#F2C46D' : '#EAF3B5'}" stroke-width="4"/>${roast ? '<path d="M-20 -10 L10 20 M5 -22 L22 0" stroke="#B5651D" stroke-width="6"/>' : ''}${mini(0, -2, .7, ...f)}</g>`;
const tray = (x, y, w = 700, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M${-w / 2} 0 L${w / 2} 0 L${w / 2 - 30} 70 L${-w / 2 + 30} 70Z" fill="#B9BCC6"/><rect x="${-w / 2 - 10}" y="-14" width="${w + 20}" height="24" rx="10" fill="#D5D8E0"/></g>`;

// marmite (casserole) avec eau
function pot(x, y, s = 1, { water = '#9ED8F5', inner = '', flames = 1, boil = true, face: f } = {}) {
  let g = `<g transform="translate(${x},${y}) scale(${s})" ${st}>`;
  if (flames) {
    const fl = (fx, h) => `<path d="M${fx} 245 C${fx - 26} ${245 - h * .4} ${fx - 8} ${245 - h * .75} ${fx} ${245 - h} C${fx + 8} ${245 - h * .75} ${fx + 26} ${245 - h * .4} ${fx} 245Z" fill="#FF7A1A"/>`;
    g += [-150, -75, 0, 75, 150].map(fx => fl(fx, 70)).join('') + `<rect x="-250" y="240" width="500" height="26" rx="10" fill="#2E2E34"/>`;
  }
  g += `<rect x="-245" y="20" width="40" height="26" rx="10" fill="#2E2E34"/><rect x="205" y="20" width="40" height="26" rx="10" fill="#2E2E34"/>`;
  g += `<path d="M-210 0 L-200 210 Q-195 240 -160 240 L160 240 Q195 240 200 210 L210 0Z" fill="#C9CBD3"/>`;
  g += `<path d="M-170 40 L-165 200" stroke="#fff" stroke-opacity=".6" stroke-width="12"/>`;
  g += `<ellipse cx="0" cy="0" rx="210" ry="48" fill="#E4E6EC"/><ellipse cx="0" cy="4" rx="190" ry="38" fill="${water}" stroke-width="5"/>`;
  g += inner;
  if (boil) g += [[-110, -2], [-40, 10], [60, -4], [120, 8], [10, -12]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#fff" stroke-width="3"/>`).join('');
  if (f) g += mini(0, 130, 1.6, ...f);
  return g + `</g>`;
}
const oilBottle = (x, y, rot = 0, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><rect x="-38" y="-60" width="76" height="150" rx="22" fill="#E8C23A"/><rect x="-16" y="-100" width="32" height="44" rx="6" fill="#E8C23A"/><rect x="-20" y="-118" width="40" height="22" rx="6" fill="#5FA034"/><rect x="-30" y="-10" width="60" height="50" rx="8" fill="#FFF8EF" stroke-width="4"/><path d="M-18 15 Q0 0 18 15" fill="none" stroke="#5FA034" stroke-width="5"/></g>`;
const oilDrop = (x, y, s = 1, f = ['normal', 'smirk']) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><ellipse rx="56" ry="24" fill="#F7C531"/><path d="M-30 -8 Q-10 -16 10 -12" stroke="#fff" stroke-width="5" fill="none" stroke-opacity=".7"/>${mini(0, -2, .6, ...f)}</g>`;
const sauceBlob = (x, y, s = 1, f = ['panic', 'o']) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M-60 0 C-62 -45 -20 -60 0 -55 C30 -65 65 -40 60 0 C70 30 30 50 0 45 C-30 55 -70 35 -60 0Z" fill="#E2482F"/><circle cx="-25" cy="-30" r="6" fill="#7FB04A" stroke="none"/>${mini(0, -4, .8, ...f)}</g>`;
const penne = (x, y, rot = 0, s = 1, col = '#F4D06F') => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-40 -14 L32 -20 L42 16 L-30 22Z" fill="${col}"/><path d="M-20 -14 L-12 20 M0 -16 L8 18 M20 -18 L28 17" stroke="#C99A3A" stroke-width="4"/></g>`;
const falafel = (x, y, s = 1, f = ['normal', 'smile'], kind = 'gold') => {
  const col = kind === 'gold' ? '#B86A22' : kind === 'pale' ? '#C9A46A' : '#A07A3F';
  return `<g transform="translate(${x},${y}) scale(${s})" ${st}><circle r="50" fill="${col}"/><g fill="${kind === 'gold' ? '#8A4A14' : '#B0894E'}" stroke="none"><circle cx="-25" cy="-20" r="5"/><circle cx="22" cy="-28" r="4"/><circle cx="30" cy="20" r="5"/><circle cx="-30" cy="25" r="4"/></g>${kind === 'soggy' ? '<path d="M-20 48 q-6 18 0 30 M18 46 q6 16 0 28" stroke="#F7C531" stroke-width="10" fill="none"/>' : ''}${mini(0, 0, .8, ...f)}</g>`;
};
const woodSpoon = (x, y, rot = 0, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><rect x="-10" y="-230" width="20" height="230" rx="10" fill="#C28A50"/><ellipse cx="0" cy="-250" rx="28" ry="38" fill="#C28A50"/></g>`;
const bubblesAround = (x, y, n = 8, r = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r * .5}" r="7" fill="#fff" stroke="${K}" stroke-width="3"/>`; }).join('');

const chiliBowl = (x, y, s = 1) => A.bowl(x, y, s, '#2F7FD1', `<path d="M-160 4 C-150 -40 -80 -70 0 -72 C80 -70 150 -40 160 4Z" fill="#A8321E"/>` + [[-90, -25], [-30, -45], [40, -35], [100, -20], [0, -15]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="15" ry="10" fill="#5B1E14" stroke-width="4"/>`).join('') + `<g fill="#FFD84D" stroke="none"><circle cx="-60" cy="-40" r="7"/><circle cx="70" cy="-50" r="7"/></g><path d="M20 -60 q10 -10 25 -5" stroke="#7FB04A" stroke-width="7" fill="none"/>`);
const bean = (x, y, s = 1, rot = 0, f = ['happy', 'grin']) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-40 -20 C-40 -50 10 -50 30 -35 C55 -15 50 30 20 35 C0 38 -5 20 -20 22 C-40 24 -40 5 -40 -20Z" fill="#8B2A1E"/>${mini(4, -6, .7, ...f).replace(/stroke="#2B201B"/, 'stroke="#FFF8EF"')}</g>`;
const spice = (x, y, s = 1, col = '#C98A2B', f = ['happy', 'grin'], rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><ellipse rx="34" ry="44" fill="${col}"/><path d="M-10 -30 L-10 30 M10 -30 L10 30" stroke="#00000033" stroke-width="4"/>${mini(0, 0, .6, ...f)}</g>`;
const fridge = (x, y, w = 600, h = 780) => `<g transform="translate(${x},${y})" ${st}><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="24" fill="#EAF6FF"/><rect x="${-w / 2 + 30}" y="30" width="${w - 60}" height="${h - 60}" rx="12" fill="#CFEAFB"/><path d="M${-w / 2 + 30} ${h * .55} L${w / 2 - 30} ${h * .55}" stroke-width="8"/><circle cx="${w / 2 - 60}" cy="70" r="18" fill="#FFF27A" stroke-width="4"/></g>`;
const cheeseBag = (x, y, s = 1, f = ['smirk', 'smirk'], rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-110 -150 L110 -150 L120 150 Q0 170 -120 150Z" fill="#3B7DD8"/><rect x="-110" y="-170" width="220" height="30" rx="6" fill="#2A5EAE"/><rect x="-80" y="-110" width="160" height="70" rx="10" fill="#FFF8EF" stroke-width="5"/><text x="0" y="-62" text-anchor="middle" font-family="Bangers" font-size="44" fill="${K}" stroke="none">RÂPÉ</text><ellipse cx="0" cy="60" rx="80" ry="55" fill="#FFF1B8" stroke-width="5"/>${mini(0, 55, 1.1, ...f)}</g>`;
const shred = (x, y, rot = 0, powder = false) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-26" y="-7" width="52" height="14" rx="6" fill="#FFE08A" stroke="${K}" stroke-width="4"/>${powder ? '<g fill="#fff" stroke="none"><circle cx="-14" cy="-2" r="3"/><circle cx="2" cy="2" r="3"/><circle cx="16" cy="-1" r="3"/></g>' : ''}</g>`;
const grater = (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-70 -150 L70 -150 L95 150 L-95 150Z" fill="#D5D8E0"/><rect x="-35" y="-200" width="70" height="56" rx="20" fill="none" stroke-width="12"/>${[-90, -40, 10, 60, 110].map(yy => [-40, 0, 40].map(xx => `<ellipse cx="${xx}" cy="${yy}" rx="12" ry="6" fill="#8D909A" stroke-width="3"/>`).join('')).join('')}</g>`;
const cheeseBlock = (x, y, s = 1, f = ['happy', 'smile'], rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-90 -40 L60 -60 L100 -20 L100 60 L-90 60Z" fill="#FFE08A"/><path d="M-90 -40 L60 -60 L100 -20 L-50 0Z" fill="#FFEFB0"/><path d="M-50 0 L-50 60 M-50 0 L100 -20" fill="none" stroke-width="5"/>${mini(20, 26, .8, ...f)}</g>`;
function gratinDish(x, y, s = 1, kind = 'gold') {
  const top = kind === 'gold' ? '#F2B441' : '#F4E3A8';
  let g = `<g transform="translate(${x},${y}) scale(${s})" ${st}><rect x="-260" y="-30" width="520" height="130" rx="40" fill="#E05A3A"/><rect x="-290" y="0" width="40" height="30" rx="12" fill="#E05A3A"/><rect x="250" y="0" width="40" height="30" rx="12" fill="#E05A3A"/>`;
  g += `<ellipse cx="0" cy="-30" rx="250" ry="56" fill="${top}"/>`;
  if (kind === 'gold') g += `<g fill="#C9761E" stroke="none" opacity=".85">${[[-150, -40], [-60, -20], [40, -50], [130, -25], [-10, -45], [180, -45]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="26" ry="11"/>`).join('')}</g><path d="M60 -10 Q70 40 50 80 M90 -12 Q105 40 95 70" stroke="#FFE08A" stroke-width="8" fill="none"/>`;
  else g += Array.from({ length: 22 }, (_, i) => shred(-200 + (i * 41) % 400, -55 + (i * 23) % 50, (i * 53) % 180, true)).join('');
  return g + `<path d="M-200 40 Q0 70 200 40" stroke="#fff" stroke-opacity=".4" stroke-width="10" fill="none"/></g>`;
}
const pokeBowl = (x, y, s = 1, good = true) => A.bowl(x, y, s, '#2E2E34', `<path d="M-160 4 C-150 -50 -80 -90 0 -95 C80 -90 150 -50 160 4Z" fill="#FBFBF5"/>` +
  (good ? `<g>${[[-90, -40], [-60, -55], [-30, -45]].map(([a, b]) => `<rect x="${a - 22}" y="${b - 18}" width="44" height="34" rx="8" fill="#FF8A5B" stroke-width="5"/><path d="M${a - 14} ${b - 10} L${a + 14} ${b + 8}" stroke="#fff" stroke-width="4"/>`).join('')}</g>` +
    `<g>${[[40, -60], [80, -40]].map(([a, b]) => `<path d="M${a - 30} ${b} Q${a} ${b - 40} ${a + 30} ${b} Q${a} ${b + 14} ${a - 30} ${b}Z" fill="#8CC152" stroke-width="5"/><path d="M${a - 20} ${b - 2} Q${a} ${b - 26} ${a + 20} ${b - 2}" fill="#D9EE9A" stroke="none"/>`).join('')}</g>` +
    `<g>${[[110, -15], [-120, -10], [0, -20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="16" fill="#9ED36A" stroke-width="5"/>`).join('')}</g><g fill="${K}" stroke="none">${[[-20, -70], [10, -80], [60, -85], [-50, -75]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="4" ry="2.5"/>`).join('')}</g>` : '') +
  `<g fill="#E8E8DE" stroke="none">${Array.from({ length: 30 }, (_, i) => `<ellipse cx="${-130 + (i * 37) % 260}" cy="${-8 - (i * 29) % 70}" rx="6" ry="3.5"/>`).join('')}</g>`);
const riceGrain = (x, y, s = 1, f = ['closed', 'flat'], rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><ellipse rx="40" ry="62" fill="#FBFBF5"/>${mini(0, 0, .75, ...f)}</g>`;
const vinegarDrop = (x, y, s = 1, f = ['panic', 'o']) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M0 -60 C20 -25 40 0 40 20 A40 40 0 0 1 -40 20 C-40 0 -20 -25 0 -60Z" fill="#F3E6B8"/>${mini(0, 18, .7, ...f)}</g>`;
const dahlBowl = (x, y, s = 1, tadka = true) => A.bowl(x, y, s, '#F2B441', `<path d="M-160 4 C-150 -40 -80 -70 0 -72 C80 -70 150 -40 160 4Z" fill="#F0A33A"/>` +
  (tadka ? `<path d="M-90 -40 C-60 -60 -20 -30 20 -50 C60 -66 90 -40 110 -30" stroke="#C0391B" stroke-width="16" fill="none" stroke-opacity=".8"/>` + [[-80, -40], [-40, -48], [0, -40], [40, -55], [80, -42], [-20, -25], [60, -28]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="3" fill="#3B2412" stroke="none"/>`).join('') + `<g fill="#3E8E2E" stroke="none"><circle cx="-60" cy="-30" r="7"/><circle cx="90" cy="-25" r="6"/></g>` : ''));

module.exports = { mini, carrot, broco, courgette, tray, pot, oilBottle, oilDrop, sauceBlob, penne, falafel, woodSpoon, bubblesAround, chiliBowl, bean, spice, fridge, cheeseBag, shred, grater, cheeseBlock, gratinDish, pokeBowl, riceGrain, vinegarDrop, dahlBowl };
