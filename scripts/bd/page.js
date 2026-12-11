const A = require('./art');
const fs = require('fs');
const { K, CREAM, LIME, ORANGE } = A;
const FD = '/tmp/fonts';
const PW = 990, PH = 1060;
const ICON = 'data:image/png;base64,' + fs.readFileSync('/home/user/food/public/icon-512.png').toString('base64');

const css = `
@font-face{font-family:Bangers;src:url(file://${FD}/bangers/package/files/bangers-latin-400-normal.woff)}
@font-face{font-family:Bangers;src:url(file://${FD}/bangers/package/files/bangers-latin-ext-400-normal.woff);unicode-range:U+0100-024F,U+2000-206F}
@font-face{font-family:Hand;src:url(file://${FD}/patrick-hand/package/files/patrick-hand-latin-400-normal.woff)}
@font-face{font-family:Baloo;font-weight:500;src:url(file://${FD}/baloo-2/package/files/baloo-2-latin-500-normal.woff)}
@font-face{font-family:Baloo;font-weight:700;src:url(file://${FD}/baloo-2/package/files/baloo-2-latin-700-normal.woff)}
@font-face{font-family:Baloo;font-weight:800;src:url(file://${FD}/baloo-2/package/files/baloo-2-latin-800-normal.woff)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Baloo,sans-serif;color:${K};
 background:radial-gradient(#2B201B12 2.2px,transparent 2.6px) 0 0/16px 16px,${CREAM}}
.hd{position:absolute;left:45px;right:45px;top:30px;height:70px;display:flex;align-items:center;gap:16px}
.brand{font-family:Bangers;font-size:50px;letter-spacing:2px;line-height:1}
.chip{background:${ORANGE};color:#fff;font-family:Bangers;font-size:30px;letter-spacing:1.5px;padding:6px 14px 2px;border:4px solid ${K};border-radius:10px;transform:rotate(-3deg)}
.num{margin-left:auto;font-weight:700;font-size:30px}
.panel{position:absolute;left:45px;top:115px;width:${PW}px;height:${PH}px;border:8px solid ${K};overflow:hidden;border-radius:18px 6px 22px 8px/8px 20px 6px 24px}
.panel>*{position:absolute}
.panel svg{left:-8px;top:-8px}
.b{display:flex;align-items:center;justify-content:center;text-align:center;background:#fff;border:6px solid ${K};font-family:Hand;line-height:1.08;padding:14px 30px}
.cap{background:${LIME};border:6px solid ${K};border-radius:4px 14px 6px 12px/12px 5px 14px 4px;font-weight:700;font-size:34px;line-height:1.15;padding:12px 22px;box-shadow:7px 7px 0 ${K}}
.cap.cta{background:#FFF27A;font-size:36px;text-align:center;line-height:1.2}.cap.cta b{font-family:Bangers;font-weight:400;font-size:62px;color:${ORANGE};-webkit-text-stroke:2px ${K};letter-spacing:2px;display:block;line-height:1}
.sfx{white-space:nowrap;font-family:Bangers;color:${ORANGE};-webkit-text-stroke:3px ${K};letter-spacing:2px;line-height:1}
.title{left:0;right:0;top:26px;text-align:center;font-family:Bangers;font-size:92px;line-height:1.02;letter-spacing:1.5px}
.title span{background:${LIME};padding:0 16px;border:6px solid ${K};display:inline-block;margin:6px 0;box-shadow:8px 8px 0 ${K}}
.title span:nth-child(2n){transform:rotate(-1.5deg)}
.title span:nth-child(2n+1){transform:rotate(1deg)}
.ft{position:absolute;left:45px;right:45px;top:1195px;height:120px;display:flex;align-items:center;gap:20px}
.ft .t{font-weight:700;font-size:36px;line-height:1.1}
.ft .arr{margin-left:auto;font-family:Bangers;font-size:54px;background:${ORANGE};color:#fff;border:5px solid ${K};border-radius:50px;padding:6px 30px 0;box-shadow:6px 6px 0 ${K};white-space:nowrap}
.ft.brandbar{background:${K};border-radius:22px;color:#fff;padding:0 26px}
.ft.brandbar img{width:78px;height:78px;border-radius:18px}
.ft.brandbar .t{font-size:28px;font-weight:500}
.ft.brandbar b{color:${LIME};font-weight:800}
.ft.brandbar .url{margin-left:auto;font-family:Bangers;font-size:46px;color:${LIME};letter-spacing:1px}
.card{background:#fff;border:7px solid ${K};box-shadow:10px 12px 0 ${K};border-radius:26px 12px 30px 14px/14px 28px 12px 30px;padding:34px 40px}
.card h2{font-family:Bangers;font-weight:400;font-size:78px;color:${ORANGE};-webkit-text-stroke:2px ${K};letter-spacing:2px;line-height:1}
.card .why{font-size:40px;font-weight:500;line-height:1.22;margin:18px 0 22px}
.card .why b{background:${LIME};padding:0 6px;font-weight:800}
.card ol{list-style:none}
.card li{display:flex;gap:20px;align-items:flex-start;font-size:40px;font-weight:700;line-height:1.16;margin:18px 0}
.card li i{flex:none;width:58px;height:58px;border-radius:50%;background:${K};color:${LIME};font-style:normal;font-family:Bangers;font-size:38px;display:flex;align-items:center;justify-content:center;padding-top:4px}
.card .note{margin-top:22px;font-size:34px;font-weight:500;background:#FFF1D6;border:4px dashed ${K};border-radius:12px;padding:10px 18px;line-height:1.2}
`;

function kitchen(bg, counter = 880, tiles = true) {
  let s = `<rect width="${PW + 20}" height="${PH + 20}" fill="${bg}"/>`;
  s += `<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.6" fill="#2B201B14"/></pattern><rect width="${PW + 20}" height="${counter}" fill="url(#dots)"/>`;
  if (tiles) for (let y = 120; y < counter; y += 120) s += `<path d="M0 ${y} L${PW + 20} ${y}" stroke="#2B201B10" stroke-width="3"/>`;
  if (counter < PH + 10) s += `<rect x="-10" y="${counter}" width="${PW + 40}" height="${PH + 20 - counter}" fill="#E9B57F" stroke="${K}" stroke-width="7"/><rect x="-10" y="${counter}" width="${PW + 40}" height="22" fill="#D29A5E" stroke="${K}" stroke-width="7"/>`;
  return s;
}

// bulle : {x,y,w,h,t,tail:[x,y],fs,shape}
const nb = t => t.replace(/ ([!?:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
function bubbleParts(b) {
  b = { ...b, t: nb(b.t) };
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  let under = '', over = '', html = '';
  const fsz = b.fs || 46;
  if (b.shape === 'shout') {
    const pts = []; const n = 22;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, r = i % 2 ? 1 : 1.2;
      pts.push(`${cx + Math.cos(a) * b.w / 2 * r * 0.92},${cy + Math.sin(a) * b.h / 2 * r * 0.92}`);
    }
    under += `<polygon points="${pts.join(' ')}" fill="${b.bg || '#FFF27A'}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
    html += `<div style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Bangers;font-size:${fsz}px;line-height:1;letter-spacing:1px;padding:0 40px">${b.t}</div>`;
    return { under, over, html };
  }
  if (b.tail) {
    const [tx, ty] = b.tail; let dx = tx - cx, dy = ty - cy; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
    const a = b.w / 2, bb = b.h / 2;
    const t = b.shape === 'rect' ? Math.min(Math.abs(a / (dx || 1e-6)), Math.abs(bb / (dy || 1e-6))) : 1 / Math.sqrt((dx / a) ** 2 + (dy / bb) ** 2);
    const bx = cx + (t - 34) * dx, by = cy + (t - 34) * dy, hw = 22;
    const p = `${bx - dy * hw},${by + dx * hw} ${tx},${ty} ${bx + dy * hw},${by - dx * hw}`;
    under += `<polygon points="${p}" fill="#fff" stroke="${K}" stroke-width="12" stroke-linejoin="round"/>`;
    over += `<polygon points="${p}" fill="#fff"/>`;
  }
  const rad = b.shape === 'rect' ? '36px' : '52% 48% 50% 50% / 55% 50% 50% 45%';
  html += `<div class="b" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;border-radius:${rad};font-size:${fsz}px">${b.t}</div>`;
  return { under, over, html };
}

function slide({ ep, n, total = 5, art = '', bg = '#FFE3D3', counter = 880, tiles = true, title, bubbles = [], caps = [], sfx = [], card, footer, brand }) {
  const parts = bubbles.map(bubbleParts);
  const svg = (inner, extra = '') => `<svg width="${PW + 16}" height="${PH + 16}" viewBox="-8 -8 ${PW + 16} ${PH + 16}" xmlns="http://www.w3.org/2000/svg" ${extra}>${inner}</svg>`;
  const rough = (id, sc, fq, seed) => `<defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${fq}" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  const seed = (Number(ep) * 7 + n) % 50;
  const grain = `<filter id="grn"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.17  0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0.5 0"/></filter>`;
  let p = svg(rough('rgh', 9, 0.022, seed) + rough('rgh2', 12, 0.03, seed + 17) + `<defs>${grain}</defs>` + `<g filter="url(#rgh)">${kitchen(bg, counter, tiles)}</g><g filter="url(#rgh2)" opacity=".28">${art}</g><g filter="url(#rgh)">${art}</g><rect x="-8" y="-8" width="${PW + 16}" height="${PH + 16}" filter="url(#grn)" opacity=".18"/>`);
  if (title) p += `<div class="title">${title.map(l => `<span>${l}</span>`).join('<br>')}</div>`;
  if (card) p += `<div class="card" style="left:${card.x || 40}px;top:${card.y || 40}px;width:${card.w || 905}px">${nb(card.html)}</div>`;
  if (card && card.art) p += svg(rough('rgc', 9, 0.022, 3) + `<g filter="url(#rgc)">${card.art}</g>`);
  p += svg(rough('rgb', 4, 0.02, 5) + `<g filter="url(#rgb)">${parts.map(x => x.under).join('')}</g>`);
  p += parts.map(x => x.html).join('');
  p += svg(parts.map(x => x.over).join(''));
  for (const c of caps) p += `<div class="cap ${c.cls || ''}" style="left:${c.x}px;top:${c.y}px;${c.w ? `width:${c.w}px;` : ''}transform:rotate(${c.r ?? -1.2}deg)">${nb(c.t)}</div>`;
  for (const s of sfx) p += `<div class="sfx" style="left:${s.x}px;top:${s.y}px;font-size:${s.fs || 80}px;transform:rotate(${s.r || 0}deg);${s.col ? `color:${s.col};` : ''}">${s.t}</div>`;
  let ft;
  if (brand) ft = `<div class="ft brandbar"><img src="${ICON}"><div class="t">${brand}</div><div class="url">fffood.fr</div></div>`;
  else ft = `<div class="ft"><div class="t">${footer || ''}</div><div class="arr">SUITE →</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="hd"><div class="brand">LES GALÈRES DE PATATE</div><div class="chip">ÉP. ${ep}</div><div class="num">${n}/${total}</div></div>
<div class="panel">${p}</div>${ft}</body></html>`;
}

module.exports = { slide };
