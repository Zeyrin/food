const A = require('./art');
const B = require('./art2');
const C = require('./art3');
const EP = require('./episodes2');

const tipCard = (why, steps) => `<h2>L'ASTUCE DE MÉMÉ POÊLE</h2><div class="why">${why}</div><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
const tipSlide = (why, steps, bubble, footer, bw = 620) => ({ bg: '#EEFBD0', tiles: false, counter: 2000,
  card: { y: 34, html: tipCard(why, steps), art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
  bubbles: [{ x: 25, y: 865, w: bw, h: 175, t: bubble, tail: [680, 920], fs: 42 }], footer });
const cta = (q) => ({ x: 40, y: 24, w: 910, r: -1.5, cls: 'cta', t: `<b>À SUIVRE…</b>${q}<br>Ton scénario en commentaire 👇 le plus drôle sera dessiné !` });
const brand = (r) => `${r} dans fffood.<br>La liste de courses se fait toute seule.`;

// ÉP. 11 — la quiche au fond mou (cuisson à blanc)
// Fil rouge : Patate est jaloux de tout ce qui est croustillant… jusqu'à le devenir.
EP[11] = { slug: 'ep11-quiche', name: 'La quiche au fond mou', slides: [
  { title: ['TA QUICHE A LE FOND', 'TOUT MOU ?'], bg: '#FFF1C9',
    art: A.patate({ x: 230, y: 770, s: 1.05, eyes: 'normal', mouth: 'flat', brow: 'worried', arms: { l: [-170, 90], r: [180, -20] } }) + C.quicheSlice(520, 690, .85, true) +
      A.memeUp({ x: 860, y: 860, s: .55, eyes: 'open', mouth: 'flat', brow: 'up', rot: -6 }),
    bubbles: [{ x: 30, y: 330, w: 380, h: 160, t: 'Ma quiche fait la révérence.', tail: [210, 500], fs: 46 },
      { x: 600, y: 470, w: 370, h: 150, t: 'Non. Elle fait une dépression.', tail: [820, 760], fs: 42 }],
    footer: 'Épisode 11 · la quiche au fond mou' },
  { bg: '#FFF1C9',
    art: C.quiche(500, 820, 1.2, { raw: true, liquid: true, face: ['panic', 'o'] }) + `<path d="M300 520 Q340 620 420 760" stroke="#2B201B" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M300 520 Q340 620 420 760" stroke="#FFE9A0" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      A.patate({ x: 140, y: 600, s: .65, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, 60], r: [190, -60] } }),
    caps: [{ x: 24, y: 24, w: 620, t: 'Patate verse la garniture direct sur la pâte crue.' }],
    bubbles: [{ x: 560, y: 170, w: 410, h: 200, t: 'Attends ! Je suis pas cuite, j’ai même pas mon maillot !', tail: [540, 720], fs: 40 },
      { x: 25, y: 180, w: 380, h: 150, t: 'Tu vas apprendre à nager.', tail: [140, 400], fs: 42 }],
    footer: 'La pâte n’a rien demandé.' },
  { bg: '#FFE3B5',
    art: C.quicheSlice(380, 760, 1.25, true, ['cry', 'wavy']) + C.straw(470, 680, 25, 1) +
      A.patate({ x: 760, y: 760, s: .9, eyes: 'closed', mouth: 'flat', brow: 'worried', arms: { l: [-175, -60], r: [175, 90] } }) + A.memeUp({ x: 120, y: 470, s: .5, eyes: 'closed', mouth: 'frown', brow: 'worried', rot: -8 }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Au four, la pâte boit le liquide avant de cuire. Résultat :' }],
    bubbles: [{ x: 560, y: 180, w: 410, h: 150, t: 'Quiche… à boire.', tail: [700, 470], fs: 50 },
      { x: 30, y: 180, w: 380, h: 200, t: '40 ans de fonte. J’avais jamais vu ça.', tail: [130, 400], fs: 40 }],
    footer: 'Une première en cuisine.' },
  tipSlide('La garniture est liquide : si la pâte n’est pas cuite avant, <b>elle l’absorbe et reste molle</b>.',
    ['Pique le fond, couvre de papier cuisson et de légumes secs.', 'Enfourne 15 min à 180 °C : c’est la cuisson à blanc.', 'Retire les légumes secs, 5 min de plus, puis verse la garniture.'],
    'Pâte cuite d’abord. Sinon, c’est de la soupe en croûte.', 'La cuisson à blanc.', 640),
  { bg: '#24305E', tiles: false, counter: 2000,
    art: C.night() + `<path d="M-10 820 L1010 760 L1010 1080 L-10 1080Z" fill="#3E3E48" stroke="#2B201B" stroke-width="7"/><path d="M80 900 L200 893 M380 878 L500 871 M680 860 L800 853" stroke="#FFF27A" stroke-width="12" stroke-linecap="round"/>` +
      C.car(560, 790, 1.25, { eyes: 'panic', mouth: 'teeth', brow: 'angry' }),
    caps: [{ x: 24, y: 24, w: 600, t: 'Patate le prend TRÈS mal.' }],
    bubbles: [{ shape: 'shout', x: 300, y: 150, w: 660, h: 400, t: 'J’EN AI MARRE DU MOU !<br>JE PARS VIVRE AVEC<br>LES CROUSTILLANTS !', fs: 52 }],
    sfx: [{ x: 40, y: 560, t: 'VROOOM !', r: -8, fs: 96 }],
    footer: 'Il prend la voiture. Sans permis.' },
  { bg: '#24305E', tiles: false, counter: 2000,
    art: C.night(1010, 1080, true) + C.field(1010, 640) + C.harrow(260, 760, .75) + C.sign(140, 520, 'HERSE') +
      C.fries(560, 790, 1.15) + A.sparkle(420, 560, .6) + A.sparkle(720, 520, .6) + A.memeUp({ x: 870, y: 800, s: .5, eyes: 'open', mouth: 'flat', brow: 'up', rot: 6 }),
    caps: [cta('Patate peut-il redevenir une patate ?'), { x: 30, y: 300, r: 2, t: '3 secondes plus tard…' }],
    bubbles: [{ x: 620, y: 330, w: 350, h: 170, t: 'Je suis… CROUSTILLANT ! 😭', tail: [580, 560], fs: 40 },
      { x: 640, y: 905, w: 340, h: 130, t: 'Enfin un truc pas mou.', tail: [840, 860], fs: 38 }],
    sfx: [{ x: 40, y: 880, t: 'CRRRAC !', r: -6, fs: 70 }],
    brand: brand('La <b>quiche courgette & chèvre</b> est') },
] };

// ÉP. 12 — le tofu en purée (blanchir le tofu)
EP[12] = { slug: 'ep12-tofu', name: 'Le tofu en purée', slides: [
  { title: ['TON TOFU SE DÉFAIT', 'DANS LA SAUCE ?'], bg: '#FFE0D9',
    art: A.patate({ x: 240, y: 770, s: 1.05, eyes: 'normal', mouth: 'flat', brow: 'worried', arms: { l: [-170, 90], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) + C.mapoBowl(640, 840, .9, true),
    bubbles: [{ x: 540, y: 320, w: 430, h: 180, t: 'J’avais des cubes. J’ai un smoothie.', tail: [330, 530], fs: 46 }],
    footer: 'Épisode 12 · le tofu en purée' },
  { bg: '#FFE0D9',
    art: A.memeFlat({ x: 520, y: 690, s: 1.35, eyes: 'panic', mouth: 'o', brow: 'worried', flames: 1, content: C.mapoContent(5, false) }) + A.spatula(420, 610, -38, 1.05) + A.motion(250, 390, 3, 60, 38) + A.motion(330, 310, 3, 50, 38),
    caps: [{ x: 24, y: 24, w: 660, t: 'Patate remue le tofu comme s’il montait une mayo.' }],
    bubbles: [{ x: 540, y: 170, w: 420, h: 170, t: 'On est pas des œufs, mec !', tail: [560, 610], fs: 46 }],
    sfx: [{ x: 30, y: 470, t: 'SCHLAK !', r: -10, fs: 76 }, { x: 70, y: 590, t: 'SCHLAK !', r: 6, fs: 60 }],
    footer: 'Le tofu soyeux est fragile.' },
  { bg: '#FFD0C4',
    art: C.mapoBowl(470, 780, 1.4, true) + `<g stroke="#2B201B" stroke-width="7" stroke-linecap="round">${[[380, 600], [470, 585], [560, 600]].map(([a, b]) => `<path d="M${a} ${b - 40} L${a} ${b + 10} M${a - 18} ${b - 22} L${a + 18} ${b - 22}"/>`).join('')}</g>` +
      A.patate({ x: 870, y: 820, s: .65, eyes: 'closed', mouth: 'frown', brow: 'worried' }) + A.memeUp({ x: 110, y: 840, s: .5, eyes: 'closed', mouth: 'flat', brow: 'worried', rot: -6 }),
    caps: [{ x: 24, y: 24, t: 'Minute de silence.' }],
    bubbles: [{ x: 30, y: 140, w: 440, h: 170, t: 'Ils étaient jeunes. Ils étaient carrés.', tail: [200, 440], fs: 42 },
      { x: 570, y: 300, w: 390, h: 150, t: 'Ils étaient… mous ?', tail: [860, 640], fs: 44 },
      { x: 30, y: 440, w: 400, h: 140, t: 'Trop tôt, Patate.', tail: [120, 770], fs: 42 }],
    footer: 'Repose en purée.' },
  tipSlide('Un bain rapide dans l’eau salée <b>raffermit la surface du tofu</b> : il tient la cuisson.',
    ['Coupe le tofu en cubes.', 'Plonge-les 1 à 2 min dans de l’eau salée frémissante, puis égoutte.', 'Ajoute-les en fin de cuisson et mélange doucement, sans écraser.'],
    'Le tofu, c’est comme moi : fragile à l’intérieur.', 'Un petit bain, et il tient.', 640),
  { bg: '#FFE0D9',
    art: A.patate({ x: 360, y: 720, s: 1.3, eyes: 'closed', mouth: 'teeth', brow: 'worried', drops: true, arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }).replace('fill="#EDBE73"', 'fill="#F08A5D"') + C.earsSmoke(360, 560, 1.2) + C.mapoBowl(360, 880, .85, false) +
      C.jar(820, 880, .9, 25),
    caps: [{ x: 24, y: 24, w: 660, t: 'Pour se consoler, Patate ajoute « un peu » de poivre du Sichuan.' }],
    bubbles: [{ x: 600, y: 230, w: 370, h: 170, t: 'Ça picote… à peine…', tail: [560, 520], fs: 44 }],
    sfx: [{ x: 640, y: 560, t: 'PFIOUUU', r: 8, fs: 76 }],
    footer: '3… 2… 1…' },
  { bg: '#24305E', tiles: false, counter: 2000,
    art: C.night(1010, 1080, false) + `<circle cx="760" cy="880" r="300" fill="#E8E2C8" stroke="#2B201B" stroke-width="7"/><circle cx="650" cy="780" r="40" fill="#D2CBAE" stroke="#2B201B" stroke-width="5"/><circle cx="880" cy="930" r="55" fill="#D2CBAE" stroke="#2B201B" stroke-width="5"/>` +
      C.earth(130, 860, 60) + C.flameTrail(345, 640, 1, 35) + A.patate({ x: 360, y: 500, s: .75, eyes: 'panic', mouth: 'big', brow: 'worried', arms: { l: [-170, -120], r: [170, -120] } }) +
      C.alien(790, 470, 1) + A.sparkle(150, 300, .6, '#FFF6C8'),
    caps: [cta('Comment Patate rentre-t-il sur Terre ?')],
    bubbles: [{ x: 30, y: 760, w: 380, h: 150, t: 'Houston… j’ai oublié le riz.', tail: [330, 640], fs: 40 },
      { x: 600, y: 230, w: 220, h: 120, t: 'Lait ?', tail: [760, 400], fs: 50 }],
    brand: brand('Le <b>mapo tofu</b> est') },
] };

module.exports = EP;
