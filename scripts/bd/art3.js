// Décors et accessoires pour les twists (ép. 11+)
const A = require('./art');
const B = require('./art2');
const K = '#2B201B', SW = 7;
const st = `stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;

// ciel de nuit + étoiles + lune (fond de case)
const night = (W = 1010, H = 1080, moon = true) => `<rect x="-10" y="-10" width="${W}" height="${H}" fill="#24305E"/>` +
  Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % W}" cy="${(i * 83) % (H * .7)}" r="${2 + (i % 3)}" fill="#FFF6C8"/>`).join('') +
  (moon ? `<circle cx="820" cy="150" r="70" fill="#FFF1B0" stroke="${K}" stroke-width="6"/><circle cx="795" cy="130" r="12" fill="#EED88A"/><circle cx="840" cy="175" r="9" fill="#EED88A"/>` : '');

// voiture rouge vue de côté, avec Patate au volant
function car(x, y, s = 1, { eyes = 'panic', mouth: m = 'big', brow = 'angry' } = {}) {
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  const cid = 'carwin' + Math.round(x);
  g += `<g ${st}><path d="M-230 20 L-220 -40 Q-200 -70 -150 -75 L-90 -78 L-60 -140 Q-50 -160 -20 -160 L120 -160 Q150 -160 165 -130 L195 -75 L240 -65 Q270 -55 270 -20 L270 20 Z" fill="#E8432E"/>`;
  g += `<path d="M-50 -142 L-78 -80 L62 -80 L62 -147 Z" fill="#BFE6F7"/><path d="M80 -147 L80 -80 L182 -78 L157 -135 Z" fill="#BFE6F7"/></g>`;
  g += `<clipPath id="${cid}"><path d="M-50 -142 L-78 -80 L62 -80 L62 -147 Z"/></clipPath><g clip-path="url(#${cid})">${A.patate({ x: -5, y: -100, s: .42, eyes, mouth: m, brow, arms: null })}</g>`;
  g += `<g ${st}><path d="M-50 -142 L-78 -80 L62 -80 L62 -147 Z" fill="#ffffff" fill-opacity=".15"/>`;
  g += `<rect x="250" y="-45" width="26" height="18" rx="5" fill="#FFF27A"/><rect x="-236" y="-30" width="18" height="16" rx="4" fill="#C0391B"/>`;
  g += `<circle cx="-140" cy="25" r="48" fill="${K}"/><circle cx="-140" cy="25" r="20" fill="#C9C9D1"/><circle cx="170" cy="25" r="48" fill="${K}"/><circle cx="170" cy="25" r="20" fill="#C9C9D1"/>`;
  g += `<path d="M300 -38 L520 -90 L520 20 Z" fill="#FFF6C8" stroke="none" opacity=".35"/></g>`;
  g += A.motion(-420, -110, 4, 150, 0) + `<g fill="#D9D9DE" stroke="${K}" stroke-width="5"><circle cx="-280" cy="30" r="22"/><circle cx="-320" cy="10" r="16"/><circle cx="-350" cy="35" r="12"/></g>`;
  return g + `</g>`;
}

// herse agricole : barre + dents
const harrow = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><rect x="-220" y="-30" width="440" height="34" rx="6" fill="#4F8A2B"/><rect x="-220" y="-90" width="440" height="30" rx="6" fill="#4F8A2B"/><path d="M-200 -60 L-200 -30 M-100 -60 L-100 -30 M0 -60 L0 -30 M100 -60 L100 -30 M200 -60 L200 -30" stroke-width="10"/>` +
  Array.from({ length: 11 }, (_, i) => `<path d="M${-200 + i * 40} 4 L${-212 + i * 40} 70 L${-188 + i * 40} 4Z" fill="#C9CBD3"/>`).join('') + `</g>`;

const sign = (x, y, t1, t2) => `<g transform="translate(${x},${y})" ${st}><rect x="-8" y="0" width="16" height="160" fill="#9C6B3C"/><path d="M0 -100 L95 60 L-95 60Z" fill="#FFD84D"/><text x="0" y="30" text-anchor="middle" font-family="Bangers" font-size="54" fill="${K}" stroke="none">!</text><rect x="-120" y="70" width="240" height="60" rx="8" fill="#fff"/><text x="0" y="112" text-anchor="middle" font-family="Bangers" font-size="34" fill="${K}" stroke="none">${t1}</text></g>`;

const field = (W = 1010, y = 760) => `<path d="M-10 ${y} Q300 ${y - 30} 600 ${y - 5} T1010 ${y - 10} L1010 1080 L-10 1080Z" fill="#6E8F3A" stroke="${K}" stroke-width="7"/>` +
  Array.from({ length: 7 }, (_, i) => `<path d="M-10 ${y + 50 + i * 45} Q500 ${y + 20 + i * 45} 1010 ${y + 45 + i * 45}" stroke="#56742A" stroke-width="8" fill="none"/>`).join('');

// cornet de frites ; l'une d'elles est Patate (toque + yeux)
function fries(x, y, s = 1) {
  let g = `<g transform="translate(${x},${y}) scale(${s})" ${st}>`;
  const fr = [[-80, -170, -12], [-40, -200, -5], [0, -215, 2], [45, -195, 8], [85, -165, 14], [-60, -140, -8], [60, -140, 10]];
  g += fr.map(([fx, fy, r]) => `<rect x="${fx - 17}" y="${fy}" width="34" height="200" rx="8" fill="#F7C948" transform="rotate(${r} ${fx} ${fy + 100})"/>`).join('');
  g += `<path d="M-130 -60 L130 -60 L95 170 L-95 170Z" fill="#E8432E"/><path d="M-110 10 L110 10" stroke="#fff" stroke-width="12"/><text x="0" y="110" text-anchor="middle" font-family="Bangers" font-size="60" fill="#fff" stroke="none">FRITES</text>`;
  // la frite-Patate
  g += `<g transform="translate(0,-215)">${B.mini(0, 40, .9, 'panic', 'o')}<g transform="translate(0,-8) scale(.35)"><circle cx="-55" cy="-196" r="42" fill="#fff"/><circle cx="55" cy="-196" r="42" fill="#fff"/><circle cx="0" cy="-220" r="52" fill="#fff"/><rect x="-70" y="-186" width="140" height="50" rx="10" fill="#fff"/></g></g>`;
  return g + `</g>`;
}

// quiche entière ou part
function quiche(x, y, s = 1, { raw = false, liquid = false, face } = {}) {
  let g = `<g transform="translate(${x},${y}) scale(${s})" ${st}>`;
  g += `<ellipse cx="0" cy="30" rx="250" ry="80" fill="#C9C9D1"/>`;
  g += `<ellipse cx="0" cy="0" rx="240" ry="72" fill="${raw ? '#F6E7C8' : '#E9B45E'}"/>`;
  g += Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return `<circle cx="${Math.cos(a) * 238}" cy="${Math.sin(a) * 70}" r="14" fill="${raw ? '#F6E7C8' : '#E9B45E'}" stroke-width="4"/>`; }).join('');
  g += `<ellipse cx="0" cy="0" rx="205" ry="56" fill="${liquid ? '#FFE9A0' : raw ? '#EFDDB8' : '#F5C451'}" stroke-width="5"/>`;
  if (!raw && !liquid) g += [[-110, -10], [-40, 15], [40, -15], [110, 10], [0, -30]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="26" ry="12" fill="#7FB04A" stroke-width="4"/><ellipse cx="${a}" cy="${b}" rx="14" ry="6" fill="#DFF5C0" stroke="none"/>`).join('') + `<g fill="#fff" stroke="none"><circle cx="-70" cy="20" r="12"/><circle cx="70" cy="-25" r="11"/><circle cx="150" cy="-10" r="9"/></g>`;
  if (face) g += B.mini(0, 0, 1.4, ...face);
  return g + `</g>`;
}
function quicheSlice(x, y, s = 1, soggy = true, f = ['cry', 'frown']) {
  let g = `<g transform="translate(${x},${y}) scale(${s}) rotate(${soggy ? 8 : 0})" ${st}>`;
  g += `<path d="M-160 0 L160 0 L0 -260Z" fill="#F5C451"/><path d="M-160 0 L160 0 L160 50 L-160 50Z" fill="#F5C451"/>`;
  g += soggy ? `<path d="M-160 50 L160 50 Q170 90 120 80 Q90 120 60 82 Q20 110 -20 84 Q-60 120 -90 84 Q-140 110 -160 50Z" fill="#F3E4C0"/><path d="M-120 85 q-5 30 5 50 M40 90 q-4 25 4 45" stroke="#F3E4C0" stroke-width="14" fill="none"/>` : `<path d="M-160 50 L160 50 L160 80 L-160 80Z" fill="#D08B3A"/>`;
  g += [[-60, 20], [40, 15]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="24" ry="10" fill="#7FB04A" stroke-width="4"/>`).join('');
  g += B.mini(0, -60, 1.1, ...f);
  return g + `</g>`;
}
const pieWeights = (x, y) => `<g>${Array.from({ length: 22 }, (_, i) => `<circle cx="${x - 160 + (i * 61) % 320}" cy="${y - 25 + (i * 23) % 50}" r="13" fill="#B5651D" stroke="${K}" stroke-width="4"/>`).join('')}</g>`;

// cube de tofu
const tofu = (x, y, s = 1, f = ['normal', 'smile'], broken = false, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}>` +
  (broken ? `<path d="M-50 -30 L-10 -48 L20 -30 L50 -40 L45 10 L30 45 L-5 38 L-40 50 L-52 10Z" fill="#FBF8EC"/><path d="M-10 -48 L0 0 L-40 50 M0 0 L45 10" fill="none" stroke-width="4"/>` :
    `<path d="M-45 -25 L10 -45 L55 -25 L55 40 L0 60 L-45 40Z" fill="#FBF8EC"/><path d="M-45 -25 L0 -5 L55 -25 M0 -5 L0 60" fill="none" stroke-width="4"/>`) + B.mini(-20, 20, .6, ...f) + `</g>`;
const mapoContent = (n = 5, broken = false, faces = ['panic', 'o']) => `<ellipse rx="205" ry="64" fill="#C8341E"/><g fill="#8A1E10">${[[-120, -10], [60, 20], [130, -20], [-30, 30]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="18" ry="8"/>`).join('')}</g>` +
  Array.from({ length: n }, (_, i) => tofu(-140 + i * 70, -10 + (i % 2) * 22, .55, faces, broken, (i * 23) % 30)).join('') + `<g fill="#7FB04A">${[[-80, -30], [100, 0]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7"/>`).join('')}</g>`;
const mapoBowl = (x, y, s = 1, mush = false) => A.bowl(x, y, s, '#2E2E34', `<path d="M-160 4 C-150 -50 -80 -80 0 -82 C80 -80 150 -50 160 4Z" fill="#C8341E"/>` +
  (mush ? `<g fill="#FBF8EC" stroke="${K}" stroke-width="4">${Array.from({ length: 16 }, (_, i) => `<circle cx="${-110 + (i * 53) % 220}" cy="${-15 - (i * 31) % 55}" r="${8 + (i % 3) * 3}"/>`).join('')}</g>` + B.mini(0, -40, .9, 'cry', 'wavy')
    : [[-80, -40], [0, -60], [80, -35], [-30, -20], [50, -15]].map(([a, b]) => tofu(a, b, .55, ['happy', 'smile'])).join('')) + `<g fill="#7FB04A" stroke="none"><circle cx="-50" cy="-55" r="7"/><circle cx="90" cy="-50" r="6"/></g>`);
const earsSmoke = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#D9D9DE" stroke="${K}" stroke-width="5">${[[-170, -60], [-200, -100], [-215, -150], [170, -60], [200, -100], [215, -150]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${18 + (i % 3) * 8}"/>`).join('')}</g>`;
const flameTrail = (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M0 0 C-40 60 -30 160 0 260 C30 160 40 60 0 0Z" fill="#FF7A1A" transform="scale(1.5,1)"/><path d="M0 10 C-20 60 -15 130 0 190 C15 130 20 60 0 10Z" fill="#FFD84D" stroke-width="4"/></g>`;
const earth = (x, y, r = 70) => `<g ${st}><circle cx="${x}" cy="${y}" r="${r}" fill="#4FA3E0"/><path d="M${x - r * .6} ${y - r * .3} q${r * .3} -${r * .4} ${r * .6} -${r * .1} q${r * .1} ${r * .4} -${r * .3} ${r * .6}Z" fill="#7FB04A" stroke-width="4"/><path d="M${x + r * .2} ${y + r * .2} q${r * .4} -${r * .1} ${r * .5} ${r * .3} q-${r * .3} ${r * .3} -${r * .5} 0Z" fill="#7FB04A" stroke-width="4"/></g>`;

module.exports = { night, car, harrow, sign, field, fries, quiche, quicheSlice, pieWeights, tofu, mapoContent, mapoBowl, earsSmoke, flameTrail, earth };

const straw = (x, y, rot = -20, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><rect x="-12" y="-260" width="24" height="260" rx="8" fill="#FF9EC4"/><path d="M-12 -200 L12 -215 M-12 -140 L12 -155 M-12 -80 L12 -95" stroke="#fff" stroke-width="7"/><path d="M-12 -260 L-12 -300 L40 -330" fill="none" stroke-width="26"/><path d="M-12 -260 L-12 -300 L40 -330" fill="none" stroke="#FF9EC4" stroke-width="14"/></g>`;
const jar = (x, y, s = 1, rot = 0, label = 'SICHUAN') => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><rect x="-70" y="-120" width="140" height="190" rx="24" fill="#F6F1E4"/><rect x="-78" y="-150" width="156" height="40" rx="10" fill="#C0391B"/><rect x="-62" y="-60" width="124" height="70" rx="8" fill="#C0391B" stroke-width="4"/><text x="0" y="-14" text-anchor="middle" font-family="Bangers" font-size="30" fill="#fff" stroke="none">${label}</text><text x="0" y="50" text-anchor="middle" font-family="Bangers" font-size="22" fill="${K}" stroke="none">VIDE</text></g>`;
function alien(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M-25 -95 L-45 -150 M25 -95 L45 -150" fill="none"/><circle cx="-45" cy="-152" r="12" fill="#FFD84D"/><circle cx="45" cy="-152" r="12" fill="#FFD84D"/><ellipse cx="0" cy="-50" rx="62" ry="58" fill="#8EDB6A"/><path d="M-40 0 L-45 90 L45 90 L40 0Z" fill="#8EDB6A"/><path d="M-30 90 L-34 130 M30 90 L34 130" fill="none"/>` +
    `<ellipse cx="-22" cy="-58" rx="14" ry="20" fill="${K}"/><ellipse cx="22" cy="-58" rx="14" ry="20" fill="${K}"/><circle cx="-18" cy="-64" r="5" fill="#fff" stroke="none"/><circle cx="26" cy="-64" r="5" fill="#fff" stroke="none"/><path d="M-14 -22 Q0 -12 14 -22" fill="none" stroke-width="5"/>` +
    `<path d="M40 20 L95 -10" fill="none"/><g transform="translate(110,-30)"><path d="M-26 -40 L26 -40 L20 40 L-20 40Z" fill="#fff"/><path d="M-24 -15 L24 -15" stroke-width="4"/></g></g>`;
}
module.exports.straw = straw; module.exports.jar = jar; module.exports.alien = alien;
