const A = require('./art');
const B = require('./art2');
const C = require('./art3');
const EP = require('./episodes3');
const K = '#2B201B';
const st = `stroke="${K}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;

const tipCard = (why, steps) => `<h2>L'ASTUCE DE MÉMÉ POÊLE</h2><div class="why">${why}</div><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
const tipSlide = (why, steps, bubble, footer, bw = 620) => ({ bg: '#EEFBD0', tiles: false, counter: 2000,
  card: { y: 34, html: tipCard(why, steps), art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
  bubbles: [{ x: 25, y: 865, w: bw, h: 175, t: bubble, tail: [680, 920], fs: 42 }], footer });
const cta = (q) => ({ x: 40, y: 24, w: 910, r: -1.5, cls: 'cta', t: `<b>À SUIVRE…</b>${q}<br>Ton scénario en commentaire 👇 le plus drôle sera dessiné !` });
const brand = (r) => `${r} dans fffood.<br>La liste de courses se fait toute seule.`;

// --- new props ---
const sheet = (x, y, s = 1, rot = 0, f = null, col = '#F4D58A') => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" ${st}><path d="M-120 -40 Q-60 -52 0 -40 T120 -40 L120 40 Q60 52 0 40 T-120 40Z" fill="${col}"/>${f ? B.mini(0, 0, .9, ...f) : ''}</g>`;
const blob = (x, y, s = 1, f = ['cry', 'wavy']) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M-200 40 C-230 -20 -150 -90 -60 -70 C0 -110 90 -100 150 -60 C230 -40 230 40 180 60 C100 90 -120 95 -200 40Z" fill="#EFCB7A"/><path d="M-150 -10 Q-60 10 40 -15 T190 0" stroke="#C99A3A" stroke-width="5" fill="none"/><path d="M-170 30 Q-60 50 60 25 T200 35" stroke="#C99A3A" stroke-width="5" fill="none"/>${B.mini(0, 10, 1.3, ...f)}</g>`;
const mattress = (x, y, s = 1) => { let g = `<g transform="translate(${x},${y}) scale(${s})" ${st}>`; const cols = ['#F4D58A', '#D9472B', '#FFF6DC', '#F4D58A', '#D9472B', '#F4D58A']; cols.forEach((c, i) => { g += `<path d="M-320 ${-i * 30} Q-160 ${-i * 30 - 12} 0 ${-i * 30} T320 ${-i * 30} L320 ${-i * 30 + 30} L-320 ${-i * 30 + 30}Z" fill="${c}"/>`; }); return g + '</g>'; };
const oven = (W = 1010, H = 1080) => `<rect x="-10" y="-10" width="${W}" height="${H}" fill="#3A2A22"/><rect x="40" y="40" width="${W - 80}" height="${H - 150}" rx="30" fill="#FF8A3D" stroke="${K}" stroke-width="7"/><g stroke="#FFD84D" stroke-width="12" stroke-linecap="round">${[160, 330, 500, 670, 840].map(x => `<path d="M${x} 80 q20 30 0 60 q-20 30 0 60"/>`).join('')}</g><g stroke="#2B201B" stroke-width="10">${[620, 760].map(y => `<path d="M60 ${y} L${W - 60} ${y}"/>`).join('')}</g>`;
const snow = (W = 1010, H = 1080) => `<rect x="-10" y="-10" width="${W}" height="${H}" fill="#BFE3F7"/><path d="M-10 760 Q300 720 600 750 T1010 740 L1010 1080 L-10 1080Z" fill="#FFFFFF" stroke="${K}" stroke-width="7"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${(i * 89) % 720}" r="${5 + (i % 3) * 3}" fill="#fff" stroke="${K}" stroke-width="2"/>`).join('');
const snowman = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><circle cx="0" cy="0" r="210" fill="#fff"/><circle cx="0" cy="-300" r="150" fill="#fff"/><circle cx="0" cy="-520" r="110" fill="#fff"/><rect x="-90" y="-700" width="180" height="40" rx="8" fill="#2E2E34"/><rect x="-60" y="-800" width="120" height="110" rx="8" fill="#2E2E34"/><circle cx="-40" cy="-545" r="12" fill="${K}"/><circle cx="40" cy="-545" r="12" fill="${K}"/><path d="M-40 -600 L-10 -585 M40 -600 L10 -585" stroke-width="9"/><path d="M-50 -470 Q0 -490 50 -470" fill="none"/>${[-330, -280, -230].map(yy => `<circle cx="0" cy="${yy}" r="12" fill="${K}"/>`).join('')}<path d="M-150 -320 L-300 -420 M-260 -395 L-290 -450 M150 -320 L300 -420 M260 -395 L300 -440" stroke="#7A4E2A" stroke-width="14"/><path d="M-120 -425 Q0 -390 120 -425 L130 -395 Q0 -360 -130 -395Z" fill="#D9472B"/>
<g transform="translate(5,-515) rotate(-80)"><path d="M-20 -20 C-5 -30 18 -25 22 -14 L6 110 C3 118 -3 118 -6 110Z" fill="#FF9A3C"/>${B.mini(0, 30, .7, 'normal', 'smirk')}</g></g>`;
const tooth = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" ${st}><path d="M-30 -30 Q0 -45 30 -30 Q38 10 20 40 L10 10 L0 30 L-10 10 L-20 40 Q-38 10 -30 -30Z" fill="#fff"/></g>`;

// ÉP. 13 — les lasagnes collées (pas de précuisson)
EP[13] = { slug: 'ep13-lasagnes', name: 'Les lasagnes collées', slides: [
  { title: ['TU PRÉCUIS TES', 'FEUILLES DE LASAGNES ?'], bg: '#FFE7C9',
    art: A.patate({ x: 230, y: 770, s: 1.05, eyes: 'normal', mouth: 'wavy', brow: 'worried', arms: { l: [-170, 90], r: [180, -30] } }) + blob(640, 760, .95) +
      A.memeUp({ x: 870, y: 930, s: .5, eyes: 'open', mouth: 'flat', brow: 'up', rot: -6 }),
    bubbles: [{ x: 30, y: 320, w: 410, h: 170, t: 'Mes lasagnes ont fusionné.', tail: [220, 500], fs: 46 },
      { x: 560, y: 380, w: 410, h: 160, t: 'C’est plus un plat, c’est un matelas.', tail: [820, 840], fs: 40 }],
    footer: 'Épisode 13 · les lasagnes collées' },
  { bg: '#FFE7C9',
    art: B.pot(560, 640, 1.05, { water: '#9ED8F5', inner: sheet(-60, 10, .7, -8, ['panic', 'o']) + sheet(70, 0, .7, 10, ['panic', 'big']) }) + A.patate({ x: 150, y: 700, s: .7, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, 60], r: [190, -60] } }),
    caps: [{ x: 24, y: 24, w: 660, t: 'Patate précuit les feuilles une par une. Pendant 45 minutes.' }],
    bubbles: [{ x: 560, y: 190, w: 410, h: 170, t: 'On colle ! On colle ! Lâche-moi !', tail: [520, 590], fs: 42 },
      { x: 25, y: 210, w: 360, h: 160, t: 'Comme un vrai chef.', tail: [150, 520], fs: 44 }],
    footer: 'Le chef a faim. Depuis 45 minutes.' },
  { bg: '#FFD9B0',
    art: B.gratinDish(480, 820, 1.1, 'pale') + blob(480, 700, .8, ['cry', 'frown']) +
      A.memeUp({ x: 120, y: 540, s: .5, eyes: 'closed', mouth: 'frown', brow: 'worried', rot: -8 }) + A.patate({ x: 860, y: 780, s: .75, eyes: 'closed', mouth: 'flat', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Précuites, puis recuites au four :' }],
    bubbles: [{ x: 30, y: 160, w: 440, h: 190, t: 'Elles étaient précuites. Là, elles sont pré-mortes.', tail: [140, 470], fs: 40 },
      { x: 600, y: 300, w: 370, h: 150, t: 'On peut la tartiner ?', tail: [830, 620], fs: 42 }],
    footer: 'Double cuisson, double peine.' },
  tipSlide('Les feuilles sèches <b>cuisent directement dans la sauce</b> au four. Inutile de les précuire.',
    ['Une sauce bien liquide : ajoute un verre d’eau à ta bolo.', 'Feuilles crues, et de la sauce partout, bords compris.', 'Couvre d’alu 30 min à 180 °C, puis 15 min sans pour gratiner.'],
    'Les feuilles boivent la sauce. Toi, tu bois un verre.', 'Zéro précuisson.', 640),
  { bg: '#24305E', tiles: false, counter: 2000,
    art: C.night() + mattress(500, 900, 1.1) + A.patate({ x: 500, y: 760, s: .8, eyes: 'closed', mouth: 'smile', brow: '', arms: { l: [-170, -40], r: [170, -40] } }) +
      `<text x="700" y="560" font-family="Bangers" font-size="70" fill="#fff" stroke="none">Z</text><text x="760" y="490" font-family="Bangers" font-size="90" fill="#fff" stroke="none">Z</text><text x="840" y="400" font-family="Bangers" font-size="110" fill="#fff" stroke="none">Z</text>`,
    caps: [{ x: 24, y: 24, w: 640, t: 'Vexé, Patate décide de dormir sur ses lasagnes ratées.' }],
    bubbles: [{ x: 30, y: 300, w: 420, h: 160, t: 'Au moins c’est moelleux…', tail: [420, 660], fs: 44 }],
    footer: 'Mémé, elle, préchauffe le four.' },
  { bg: '#3A2A22', tiles: false, counter: 2000,
    art: oven() + B.gratinDish(500, 880, 1.2, 'gold') + A.patate({ x: 500, y: 760, s: .7, eyes: 'panic', mouth: 'big', brow: 'worried', drops: true, arms: { l: [-170, -120], r: [170, -120] } }) +
      `<path d="M350 800 Q500 760 650 800 L640 840 Q500 810 360 840Z" fill="#FFF6DC" stroke="${K}" stroke-width="6"/>`,
    caps: [cta('Patate sortira-t-il du four ?'), { x: 30, y: 300, r: 2, t: '30 minutes à 180 °C plus tard…' }],
    bubbles: [{ x: 600, y: 380, w: 370, h: 160, t: 'Il fait chaud, non ?', tail: [580, 640], fs: 44 },
      { x: 30, y: 420, w: 360, h: 150, t: 'Gratiné à point.', tail: [0, 640], fs: 42 }],
    brand: brand('Les <b>lasagnes à la bolognaise</b> sont') },
] };

// ÉP. 14 — couscous : légumes par étapes
const potVeg = (fC, fZ, mush = false) => B.carrot(-90, -20, .6, 70, fC) + (mush ? `<ellipse cx="80" cy="0" rx="70" ry="18" fill="#B8C98A" stroke="${K}" stroke-width="5"/>${B.mini(80, -4, .6, ...fZ)}` : B.courgette(80, -10, .65, fZ));
EP[14] = { slug: 'ep14-couscous', name: 'Le couscous à deux vitesses', slides: [
  { title: ['LÉGUMES DU COUSCOUS :', 'CRUS OU EN PURÉE ?'], bg: '#FFF1C9',
    art: A.patate({ x: 230, y: 770, s: 1.05, eyes: 'normal', mouth: 'wavy', brow: 'worried', arms: { l: [-170, 90], r: [180, -30] }, hold: A.fork(175, -70, 10, .9) }) + B.carrot(600, 780, .9, 20, ['normal', 'smirk']) +
      `<ellipse cx="780" cy="860" rx="110" ry="26" fill="#B8C98A" stroke="${K}" stroke-width="6"/>${B.mini(780, 852, .8, 'cry', 'wavy')}` + A.memeUp({ x: 880, y: 600, s: .45, eyes: 'open', mouth: 'flat', brow: 'up', rot: 8 }),
    bubbles: [{ x: 30, y: 320, w: 430, h: 180, t: 'Ma carotte est crue et ma courgette a fondu.', tail: [220, 500], fs: 42 },
      { x: 560, y: 360, w: 410, h: 160, t: 'Les deux en même temps ? Un exploit.', tail: [860, 540], fs: 40 }],
    footer: 'Épisode 14 · le couscous à deux vitesses' },
  { bg: '#FFF1C9',
    art: B.pot(520, 660, 1.05, { water: '#E9A24B', inner: potVeg(['happy', 'smirk'], ['panic', 'o']) }) + A.patate({ x: 870, y: 640, s: .65, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, -60], r: [190, 60] } }),
    caps: [{ x: 24, y: 24, w: 660, t: 'Patate jette tous les légumes ensemble. 45 min.' }],
    bubbles: [{ x: 25, y: 190, w: 380, h: 170, t: 'Moi je suis dur. Rien ne m’atteint.', tail: [370, 600], fs: 40 },
      { x: 560, y: 200, w: 400, h: 150, t: 'Je me sens pas bien…', tail: [610, 600], fs: 44 }],
    footer: 'Pas tous la même endurance.' },
  { bg: '#FFE3B5',
    art: A.patate({ x: 380, y: 770, s: 1.1, eyes: 'panic', mouth: 'big', brow: 'worried', drops: true, arms: { l: [-120, 140], r: [175, -40] } }) + tooth(740, 520, 1.1) + B.carrot(760, 820, .9, -20, ['happy', 'grin']) +
      A.memeUp({ x: 120, y: 520, s: .5, eyes: 'open', mouth: 'flat', brow: 'up', rot: -8 }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Patate croque la carotte.' }],
    bubbles: [{ x: 560, y: 180, w: 410, h: 150, t: 'MA DENT !', tail: [440, 620], fs: 54 },
      { x: 30, y: 210, w: 380, h: 150, t: 'La carotte a gagné.', tail: [130, 420], fs: 44 }],
    sfx: [{ x: 560, y: 620, t: 'CRAC !', r: 8, fs: 80 }],
    footer: '1 – 0 pour la carotte.' },
  tipSlide('Les légumes <b>n’ont pas tous le même temps de cuisson</b>. On les ajoute par étapes.',
    ['Carottes et navets d’abord : 40 min dans le bouillon.', 'Pois chiches et oignons, 15 min après.', 'Courgettes en dernier : 15 min, pas plus.'],
    'Chacun son tour. Comme à la boulangerie.', 'Les durs d’abord, les tendres à la fin.', 640),
  { bg: '#BFE3F7', tiles: false, counter: 2000,
    art: snow() + A.patate({ x: 330, y: 760, s: 1.1, eyes: 'normal', mouth: 'teeth', brow: 'angry', arms: { l: [-170, 40], r: [170, -110] } }) + B.carrot(760, 800, .9, 0, ['normal', 'smirk']),
    caps: [{ x: 24, y: 24, w: 600, t: 'Patate veut sa revanche.' }],
    bubbles: [{ shape: 'shout', x: 300, y: 130, w: 660, h: 400, t: 'TOI, LA CAROTTE !<br>DUEL. ICI.<br>TOUT DE SUITE !', fs: 54 },
      { x: 560, y: 550, w: 380, h: 130, t: 'Ok. J’appelle mon grand frère.', tail: [760, 700], fs: 34 }],
    footer: 'Il aurait pas dû.' },
  { bg: '#BFE3F7', tiles: false, counter: 2000,
    art: snow() + snowman(640, 870, .95) + A.patate({ x: 190, y: 800, s: .7, eyes: 'panic', mouth: 'o', brow: 'worried', drops: true }),
    caps: [cta('Patate survivra-t-il à l’hiver ?')],
    bubbles: [{ x: 30, y: 400, w: 360, h: 170, t: 'Ah. C’est TA famille ?', tail: [190, 680], fs: 42 }],
    sfx: [{ x: 30, y: 900, t: 'BOUM… BOUM…', r: -6, fs: 60 }],
    brand: brand('Le <b>couscous aux légumes</b> est') },
] };

module.exports = EP;
