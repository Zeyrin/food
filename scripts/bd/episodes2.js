const A = require('./art');
const B = require('./art2');
const EP = require('./episodes');

const tipCard = (why, steps, note) => `<h2>L'ASTUCE DE MÉMÉ POÊLE</h2><div class="why">${why}</div><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>${note ? `<div class="note">${note}</div>` : ''}`;
const tipSlide = (why, steps, note, bubble, footer, bw = 620) => ({ bg: '#EEFBD0', tiles: false, counter: 2000,
  card: { y: 34, html: tipCard(why, steps, note), art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
  bubbles: [{ x: 25, y: 865, w: bw, h: 175, t: bubble, tail: [680, 920], fs: 42 }], footer });
const brand = (r, l2 = 'La liste de courses se fait toute seule.') => `${r} dans fffood.<br>${l2}`;
const steamy = (x, y, s = 1) => `<g opacity=".95">${A.steam(x, y, s).replace(/#fff/g, '#ffffff')}</g>`;
const plate = (x, y, s = 1, inner = '') => `<g transform="translate(${x},${y}) scale(${s})" stroke="#141414" stroke-width="7"><ellipse rx="230" ry="62" fill="#fff"/><ellipse rx="170" ry="42" fill="#F3F3EE" stroke-width="4"/>${inner}</g>`;

// ÉP. 4 — légumes au four
const crowd = (f, roast = false) => B.courgette(-150, -40, 1, f, roast) + B.carrot(-60, -70, .9, -20, f, roast) + B.broco(40, -70, .85, 10, f, roast) + B.courgette(140, -40, 1, f, roast) + B.carrot(-110, -10, .8, 70, f, roast) + B.broco(-10, -10, .75, -10, f, roast) + B.courgette(80, 0, .9, f, roast) + B.carrot(200, -20, .8, -60, f, roast);
EP[4] = { slug: 'ep4-legumes', name: 'Les légumes entassés', slides: [
  { title: ['TES LÉGUMES RÔTIS', 'SONT TOUT MOUS ?'], bg: '#FFF1C9',
    art: `<g transform="translate(600,830)">${B.tray(0, 0, 640)}<g transform="translate(0,-10) scale(.9)">${crowd(['cry', 'frown'])}</g></g>` + A.steam(600, 690, .9) +
      A.patate({ x: 200, y: 770, s: 1.05, eyes: 'normal', mouth: 'wavy', brow: 'worried', drops: true }),
    bubbles: [{ x: 560, y: 320, w: 410, h: 190, t: 'Ils devaient être croustillants…', tail: [330, 540], fs: 48 }],
    footer: 'Épisode 4 · les légumes entassés' },
  { bg: '#FFF1C9',
    art: `<g transform="translate(470,840)">${B.tray(0, 0, 680)}<g transform="translate(0,-10)">${crowd(['panic', 'o'])}</g></g>` +
      A.patate({ x: 860, y: 760, s: .8, eyes: 'happy', mouth: 'grin', brow: 'up' }),
    caps: [{ x: 24, y: 24, w: 620, t: 'Pour gagner du temps, Patate met tout sur une seule plaque.' }],
    bubbles: [{ x: 25, y: 300, w: 300, h: 140, t: 'J’étouffe !', tail: [300, 690], fs: 50 }, { x: 345, y: 200, w: 320, h: 140, t: 'Pousse-toi !', tail: [430, 680], fs: 50 },
      { x: 650, y: 340, w: 320, h: 170, t: 'Plus on est de fous…', tail: [840, 500], fs: 46 }],
    footer: 'Tous ensemble, serrés.' },
  { bg: '#FFE3B5',
    art: `<g transform="translate(520,860) scale(1.25)">${B.tray(0, 0, 680)}<ellipse cx="0" cy="-8" rx="260" ry="20" fill="#9ED8F5" stroke="#141414" stroke-width="5"/><g transform="translate(0,-10)">${crowd(['cry', 'wavy'])}</g></g>` + A.steam(380, 650, 1.2) + A.steam(680, 640, 1.1) +
      A.memeUp({ x: 135, y: 520, s: .55, eyes: 'open', mouth: 'flat', brow: 'up', rot: -8 }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Au four, trop serrés, ils rendent leur eau et cuisent à la vapeur.' }],
    bubbles: [{ x: 590, y: 200, w: 370, h: 150, t: 'C’est un hammam, ici !', tail: [640, 620], fs: 46 }, { x: 30, y: 210, w: 360, h: 150, t: 'Ça, c’est pas rôtir.', tail: [130, 400], fs: 46 }],
    footer: 'Mous et pâlots.' },
  tipSlide('Serrés, les légumes <b>cuisent dans leur propre vapeur</b>. Avec de l’espace, l’air chaud circule et ils dorent.',
    ['Une seule couche, avec un peu d’espace entre les morceaux.', 'Trop de légumes ? Prends deux plaques.', 'Four bien chaud (200-220 °C), un filet d’huile, et retourne-les à mi-cuisson.'], '',
    'Les légumes aussi ont besoin d’espace perso.', 'De l’air, et ça dore.', 650),
  { bg: '#FFF1C9',
    art: `<g transform="translate(470,860)">${B.tray(0, 0, 700)}${B.courgette(-240, -45, .9, ['happy', 'grin'], true)}${B.carrot(-130, -70, .85, -15, ['happy', 'smile'], true)}${B.broco(0, -75, .8, 0, ['happy', 'grin'], true)}${B.courgette(120, -45, .9, ['happy', 'smile'], true)}${B.carrot(240, -70, .85, 15, ['happy', 'grin'], true)}</g>` +
      A.sparkle(150, 640, .8) + A.sparkle(780, 620, .7) + A.patate({ x: 820, y: 680, s: .8, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, -60], r: [170, -60] } }),
    bubbles: [{ x: 30, y: 160, w: 430, h: 180, t: 'Croustillants ! Enfin !', tail: [450, 720], fs: 52 }, { x: 560, y: 120, w: 390, h: 160, t: 'On respire !', tail: [800, 420], fs: 50 }],
    brand: brand('Le <b>bowl quinoa & légumes rôtis</b> est') },
] };

// ÉP. 5 — pas d'huile dans l'eau des pâtes
const penneIn = (n, col) => Array.from({ length: n }, (_, i) => B.penne(-150 + (i * 47) % 300, -5 + (i * 13) % 20, (i * 67) % 180, .55, col)).join('');
EP[5] = { slug: 'ep5-huile-pates', name: 'L’huile dans l’eau des pâtes', slides: [
  { title: ['TU METS DE L’HUILE', 'DANS L’EAU DES PÂTES ?'], bg: '#E3F4FF',
    art: B.pot(630, 600, .95) + `<path d="M470 470 Q520 520 560 600" stroke="#141414" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M470 470 Q520 520 560 600" stroke="#F7C531" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      A.patate({ x: 210, y: 790, s: 1.0, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, 90], r: [175, -150] } }) + B.oilBottle(420, 420, 125, .8),
    bubbles: [{ x: 25, y: 330, w: 380, h: 170, t: 'Comme ça, elles collent pas !', tail: [200, 520], fs: 46 }],
    footer: 'Épisode 5 · l’huile dans l’eau des pâtes' },
  { bg: '#E3F4FF',
    art: B.pot(495, 560, 1.55, { inner: `<g>${penneIn(6, '#F4D06F')}</g>` + B.oilDrop(-110, -6, .75) + B.oilDrop(20, 8, .65, ['happy', 'smirk']) + B.oilDrop(120, -10, .7) }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Problème : l’huile flotte à la surface. Les pâtes ne la touchent presque pas.' }],
    bubbles: [{ x: 560, y: 190, w: 400, h: 160, t: 'Nous, on reste en haut.', tail: [560, 520], fs: 46 }],
    footer: 'L’huile ne se mélange pas à l’eau.' },
  { bg: '#D6EDFB',
    art: A.bowl(470, 800, 1.1, '#FF5A36', `<path d="M-160 4 C-150 -50 -80 -90 0 -95 C80 -90 150 -50 160 4Z" fill="#F4D06F"/>` + Array.from({ length: 9 }, (_, i) => B.penne(-110 + (i * 53) % 220, -20 - (i * 29) % 60, (i * 41) % 180, .7)).join('') + `<path d="M-60 -60 Q-40 -50 -20 -62" stroke="#fff" stroke-width="6" fill="none"/>`) +
      B.sauceBlob(720, 690, 1.1) + A.motion(800, 600, 3, 60, 40) + `<path d="M650 740 q20 40 0 80" stroke="#E2482F" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      A.patate({ x: 140, y: 830, s: .7, eyes: 'panic', mouth: 'o', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Et ce qui reste rend les pâtes glissantes : la sauce n’accroche plus.' }],
    bubbles: [{ x: 600, y: 300, w: 340, h: 150, t: 'Je glisse !', tail: [720, 620], fs: 54 }],
    footer: 'La sauce finit au fond de l’assiette.' },
  tipSlide('Les pâtes collent quand elles <b>manquent d’eau ou qu’on ne les remue pas</b>. L’huile n’y change rien.',
    ['Beaucoup d’eau bien salée, à gros bouillons.', 'Remue bien pendant les 2 premières minutes.', 'Ne les rince pas : mélange-les direct avec la sauce et un peu d’eau de cuisson.'], '',
    'Garde l’huile pour la sauce !', 'Moins d’huile, plus de sauce.'),
  { bg: '#E3F4FF',
    art: A.patate({ x: 320, y: 680, s: 1.2, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) +
      A.bowl(320, 850, .95, '#FF5A36', `<path d="M-160 4 C-150 -50 -80 -90 0 -95 C80 -90 150 -50 160 4Z" fill="#E2482F"/>` + Array.from({ length: 10 }, (_, i) => B.penne(-110 + (i * 53) % 220, -20 - (i * 29) % 60, (i * 41) % 180, .7, '#F08A4B')).join('')) +
      A.sparkle(90, 600, .9) + A.sparkle(570, 560, .7) + B.sauceBlob(800, 800, .9, ['happy', 'grin']) + B.penne(870, 850, -20, .8),
    bubbles: [{ x: 30, y: 80, w: 470, h: 180, t: 'Elle accroche !', tail: [300, 360], fs: 56 }, { x: 600, y: 360, w: 360, h: 160, t: 'On est inséparables.', tail: [790, 720], fs: 46 }],
    brand: brand('Les <b>pâtes au thon et légumineuses</b> sont') },
] };

// ÉP. 6 — température de l'huile (falafels)
const oilSurface = (warm) => `<ellipse rx="205" ry="64" fill="${warm ? '#F7D774' : '#F7C531'}"/>`;
EP[6] = { slug: 'ep6-falafels', name: 'Les falafels éponges', slides: [
  { title: ['TES FALAFELS BOIVENT', 'TOUTE L’HUILE ?'], bg: '#FFE9D6',
    art: A.patate({ x: 300, y: 770, s: 1.2, eyes: 'panic', mouth: 'wavy', brow: 'worried', drops: true, arms: { l: [-170, 100], r: [175, -60] }, hold: B.falafel(190, -130, .9, ['cry', 'wavy'], 'soggy') }) +
      `<g fill="#F7C531" stroke="#141414" stroke-width="4">${[[520, 720], [540, 800], [505, 860]].map(([a, b]) => `<path d="M${a} ${b - 20} C${a + 10} ${b - 5} ${a + 12} ${b + 5} ${a} ${b + 10} C${a - 12} ${b + 5} ${a - 10} ${b - 5} ${a} ${b - 20}Z"/>`).join('')}</g>`,
    bubbles: [{ x: 590, y: 340, w: 380, h: 170, t: 'Éponge ou falafel ?', tail: [560, 560], fs: 52 }],
    footer: 'Épisode 6 · les falafels éponges' },
  { bg: '#FFE9D6',
    art: A.memeFlat({ x: 610, y: 660, s: 1.1, eyes: 'open', mouth: 'flat', brow: 'worried', flames: 1, content: oilSurface(true) + B.falafel(-90, -5, .75, ['closed', 'smile'], 'pale') + B.falafel(30, 10, .75, ['closed', 'smile'], 'pale') + B.falafel(130, -15, .7, ['closed', 'smile'], 'pale') }) +
      A.patate({ x: 170, y: 740, s: .9, eyes: 'happy', mouth: 'grin', brow: 'up' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Patate est pressé : l’huile est encore tiède quand il plonge les falafels.' }],
    bubbles: [{ x: 560, y: 210, w: 400, h: 160, t: 'C’est un bain tiède ?', tail: [600, 600], fs: 48 },
      { x: 30, y: 260, w: 400, h: 170, t: 'J’ai même pas eu le temps de chauffer…', tail: [500, 790], fs: 42 }],
    footer: 'Pas de grésillement. Mauvais signe.' },
  { bg: '#FFDCC2',
    art: plate(495, 760, 1.5, `<ellipse cx="0" cy="10" rx="150" ry="30" fill="#F7C531" stroke="none" opacity=".8"/>` + B.falafel(-90, -20, .9, ['cry', 'frown'], 'soggy') + B.falafel(40, -10, .85, ['cry', 'wavy'], 'soggy') + `<g fill="#A07A3F" stroke="#141414" stroke-width="4"><circle cx="120" cy="10" r="14"/><circle cx="150" cy="-5" r="10"/><circle cx="135" cy="22" r="8"/></g>`) +
      A.patate({ x: 860, y: 820, s: .7, eyes: 'cry', mouth: 'frown', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Résultat : ils boivent l’huile, ramollissent et se défont.' }],
    bubbles: [{ x: 60, y: 250, w: 420, h: 160, t: 'On a trop bu…', tail: [380, 690], fs: 52 }],
    footer: 'Gras et tout mous.' },
  tipSlide('Dans une huile bien chaude, <b>l’extérieur saisit tout de suite</b> : une croûte se forme et garde l’huile dehors.',
    ['Chauffe l’huile à 170-180 °C.', 'Pas de thermomètre ? Plonge le manche d’une cuillère en bois : des petites bulles tout autour, c’est prêt.', 'Quelques falafels à la fois, sinon l’huile refroidit.'], '',
    'Chauffe-moi d’abord, plonge ensuite.', 'Le test de la cuillère en bois.', 640),
  { bg: '#FFE9D6',
    art: A.memeFlat({ x: 610, y: 700, s: 1.1, eyes: 'happy', mouth: 'grin', flames: 1, content: oilSurface(false) + B.falafel(-90, -5, .75, ['happy', 'grin']) + B.falafel(30, 10, .75, ['happy', 'smile']) + B.falafel(130, -15, .7, ['happy', 'grin']) + B.bubblesAround(-90, 15, 8, 70) + B.bubblesAround(60, 25, 8, 80) }) +
      A.sparkle(450, 560, .8) + A.sparkle(820, 560, .7) + A.patate({ x: 170, y: 740, s: .95, eyes: 'happy', mouth: 'grin', brow: 'up' }),
    bubbles: [{ x: 25, y: 110, w: 470, h: 210, t: 'Croustillants dehors, moelleux dedans !', tail: [190, 450], fs: 46 }, { x: 570, y: 230, w: 380, h: 150, t: 'Là, on se comprend.', tail: [640, 600], fs: 46 }],
    sfx: [{ x: 760, y: 900, t: 'TSSSS !', r: -6, fs: 70 }],
    brand: brand('Le <b>falafel bowl</b> est') },
] };

// ÉP. 7 — chili meilleur le lendemain
EP[7] = { slug: 'ep7-chili', name: 'Le chili du lendemain', slides: [
  { title: ['TON CHILI EST MEILLEUR', 'LE LENDEMAIN ?'], bg: '#FFE0D9',
    art: A.patate({ x: 320, y: 700, s: 1.15, eyes: 'panic', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [110, 140] } }) + B.chiliBowl(320, 860, .9) + A.sparkle(110, 560, .9) + A.sparkle(560, 600, .7),
    bubbles: [{ x: 570, y: 330, w: 400, h: 210, t: 'Pourquoi il est meilleur réchauffé ?!', tail: [480, 520], fs: 46 }],
    footer: 'Épisode 7 · le chili du lendemain' },
  { bg: '#FFE0D9',
    art: B.pot(670, 620, .85, { water: '#A8321E', boil: false }) + A.patate({ x: 220, y: 760, s: .95, eyes: 'normal', mouth: 'flat', arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) + B.chiliBowl(220, 900, .7),
    caps: [{ x: 24, y: 24, t: 'Lundi soir, tout juste cuit.' }],
    bubbles: [{ x: 25, y: 170, w: 420, h: 170, t: 'Bof. C’est bon, sans plus.', tail: [220, 470], fs: 48 }],
    footer: 'Pas mal, sans plus.' },
  { bg: '#BFE3F7', tiles: false, counter: 2000,
    art: B.fridge(495, 150, 760, 880) + `<g>${B.bean(300, 500, 1.7, -15)}${B.spice(495, 480, 1.5, '#C98A2B', ['happy', 'grin'], 10)}${B.bean(690, 505, 1.7, 20, ['closed', 'grin'])}${B.spice(300, 800, 1.4, '#B8371E', ['happy', 'smile'], -10)}${B.bean(495, 810, 1.6, 5, ['happy', 'smile'])}${B.spice(690, 800, 1.4, '#7A5230', ['closed', 'grin'], 12)}</g>` +
      `<g fill="#141414">${[[250, 380], [720, 400], [260, 700], [740, 700]].map(([a, b]) => `<g transform="translate(${a},${b})"><ellipse cx="0" cy="30" rx="16" ry="12"/><rect x="12" y="-20" width="6" height="52"/><path d="M14 -20 q20 6 24 24" stroke="#141414" stroke-width="6" fill="none"/></g>`).join('')}</g>`,
    caps: [{ x: 24, y: 24, t: 'La nuit, au frigo…' }],
    bubbles: [{ x: 560, y: 170, w: 400, h: 150, t: 'On se mélange ?', tail: [510, 430], fs: 50 }, { x: 40, y: 905, w: 380, h: 130, t: 'Avec plaisir !', tail: [300, 870], fs: 50 }],
    footer: 'Les saveurs font connaissance.' },
  tipSlide('En reposant, <b>les épices diffusent dans toute la sauce</b>, qui épaissit un peu. Les saveurs ont le temps de se mélanger.',
    ['Prépare-le la veille, ou le matin pour le soir.', 'Laisse tiédir, puis au frigo dans les 2 heures, couvert (3 jours max).', 'Réchauffe doucement avec un fond d’eau.'], '',
    'Les bonnes choses prennent leur temps.', 'Le meilleur ami du batch cooking.', 640),
  { bg: '#FFE0D9',
    art: A.patate({ x: 320, y: 690, s: 1.2, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) + B.chiliBowl(320, 860, .95) +
      A.sparkle(90, 600, .9) + A.sparkle(570, 570, .7) + B.bean(810, 820, 1.2, -10) + B.spice(900, 760, .8, '#C98A2B', ['happy', 'smile'], 15),
    bubbles: [{ x: 25, y: 70, w: 500, h: 210, t: 'Cuisiner une fois, manger deux fois !', tail: [300, 370], fs: 48 }, { x: 600, y: 380, w: 350, h: 150, t: 'On a bossé, cette nuit.', tail: [810, 740], fs: 44 }],
    brand: brand('Le <b>chili sin carne</b> est', 'Parfait à préparer la veille.') },
] };

// ÉP. 8 — râper son fromage
EP[8] = { slug: 'ep8-fromage-rape', name: 'Le fromage râpé', slides: [
  { title: ['TON FROMAGE RÂPÉ', 'FOND MAL ?'], bg: '#FFF4D6',
    art: B.gratinDish(630, 890, .9, 'pale') + A.patate({ x: 200, y: 770, s: 1.05, eyes: 'normal', mouth: 'wavy', brow: 'worried', drops: true }),
    bubbles: [{ x: 560, y: 330, w: 410, h: 190, t: 'Il a fondu… à moitié ?', tail: [330, 540], fs: 50 }],
    footer: 'Épisode 8 · le fromage râpé' },
  { bg: '#FFF4D6',
    art: B.cheeseBag(660, 640, 1.15) + Array.from({ length: 6 }, (_, i) => B.shred(560 + i * 40, 880 + (i % 2) * 30, i * 37, true)).join('') +
      A.patate({ x: 190, y: 800, s: .8, eyes: 'panic', mouth: 'o', brow: 'worried' }),
    caps: [{ x: 24, y: 24, t: 'Le secret du sachet :' }],
    bubbles: [{ x: 25, y: 150, w: 470, h: 230, t: 'Nos brins sont enrobés de poudre pour ne pas coller.', tail: [580, 650], fs: 44 }],
    footer: 'Pratique… mais pas pour fondre.' },
  { bg: '#FFE9B8',
    art: B.gratinDish(495, 720, 1.45, 'pale') + `<g>${[[330, 600], [640, 610]].map(([a, b]) => `<g transform="translate(${a},${b}) scale(2.2)">${B.shred(0, 0, 0, true)}</g>${B.mini(a, b - 2, .6, 'cry', 'frown')}`).join('')}</g>` +
      A.patate({ x: 860, y: 880, s: .6, eyes: 'normal', mouth: 'frown', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Au four, la poudre empêche les brins de fondre ensemble.' }],
    bubbles: [{ x: 280, y: 220, w: 460, h: 180, t: 'On fond… chacun de notre côté.', tail: [380, 580], fs: 46 }],
    footer: 'Granuleux au lieu de filant.' },
  tipSlide('Le râpé en sachet est enrobé d’<b>amidon ou de cellulose</b> pour ne pas coller. Ça l’empêche aussi de bien fondre.',
    ['Prends un morceau d’emmental, de comté ou de gruyère.', 'Râpe-le juste avant, à la grosse râpe.', 'Bonus : au kilo, c’est souvent moins cher.'], '',
    'Une minute de râpe, et ça change tout.', '1 minute de râpe.', 640),
  { bg: '#FFF4D6',
    art: B.gratinDish(560, 860, .9, 'gold') + A.steam(560, 760, .8) + A.sparkle(200, 640, .8) + A.sparkle(900, 640, .7) +
      A.patate({ x: 200, y: 640, s: .9, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-180, -40], r: [180, -40] }, hold: `<g transform="translate(-210,-140) scale(.8)">${B.grater(0, 0, 1, -15)}</g><g transform="translate(240,-110) scale(.85)">${B.cheeseBlock(0, 0, 1)}</g>` }),
    bubbles: [{ x: 480, y: 160, w: 470, h: 190, t: 'Ça gratine comme il faut !', tail: [330, 420], fs: 50 }],
    brand: brand('Le <b>gratin chou-fleur & jambon</b> est') },
] };

// ÉP. 9 — vinaigrer le riz chaud
EP[9] = { slug: 'ep9-riz-poke', name: 'Le riz du poke', slides: [
  { title: ['LE RIZ DE TON POKE', 'EST FADE ?'], bg: '#E5F7EE',
    art: B.pokeBowl(640, 840, .9) + A.patate({ x: 220, y: 770, s: 1.05, eyes: 'normal', mouth: 'flat', brow: 'worried', arms: { l: [-170, 90], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }),
    bubbles: [{ x: 560, y: 330, w: 400, h: 170, t: 'Il a goût de… rien.', tail: [330, 530], fs: 52 }],
    footer: 'Épisode 9 · le riz du poke' },
  { bg: '#E5F7EE',
    art: `<g>${[[300, 760], [400, 740], [500, 770], [600, 745], [700, 765], [350, 850], [460, 860], [570, 850], [680, 860]].map(([a, b], i) => B.riceGrain(a, b, .95, ['closed', 'flat'], (i * 23) % 40 - 20)).join('')}</g>` +
      B.vinegarDrop(380, 560, .9) + B.vinegarDrop(560, 520, .9, ['panic', 'wavy']) + A.motion(420, 470, 3, 40, 90) + A.motion(600, 430, 3, 40, 90) +
      `<g transform="translate(830,300)">${B.oilBottle(0, 0, 150, .8).replace(/#E8C23A/g, '#F3E6B8')}</g>`,
    caps: [{ x: 24, y: 24, w: 640, t: 'Patate verse le vinaigre sur du riz froid, sorti du frigo.' }],
    bubbles: [{ x: 25, y: 170, w: 360, h: 150, t: 'Ouvrez-nous !', tail: [360, 500], fs: 50 }, { x: 600, y: 560, w: 360, h: 150, t: 'Fermé. Revenez demain.', tail: [690, 720], fs: 44 }],
    footer: 'Froid, le riz est fermé.' },
  { bg: '#D3F0E1',
    art: A.bowl(495, 640, 1.6, '#CFEAFBcc', `<path d="M-160 4 C-150 -50 -80 -90 0 -95 C80 -90 150 -50 160 4Z" fill="#FBFBF5"/>`) + `<ellipse cx="495" cy="790" rx="170" ry="34" fill="#F3E6B8" stroke="#141414" stroke-width="5"/>` + B.mini(495, 785, 1.1, 'cry', 'frown') +
      A.patate({ x: 150, y: 860, s: .65, eyes: 'normal', mouth: 'frown', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Froid, le riz n’absorbe plus : le vinaigre finit au fond du bol.' }],
    bubbles: [{ x: 560, y: 820, w: 400, h: 160, t: 'Je suis tout seul en bas…', tail: [600, 800], fs: 44 }],
    footer: 'Riz fade, fond du bol acide.' },
  tipSlide('Chaud, le riz <b>absorbe l’assaisonnement</b>. Froid, il le laisse filer au fond.',
    ['Mélange vinaigre de riz, un peu de sucre et de sel.', 'Verse-le sur le riz encore chaud, juste après la cuisson.', 'Mélange délicatement et laisse tiédir avant de garnir.'], '',
    'Le riz, faut lui parler quand il est chaud.', 'Le bon moment, c’est tout de suite.', 640),
  { bg: '#E5F7EE',
    art: A.patate({ x: 320, y: 690, s: 1.2, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) + B.pokeBowl(320, 860, .95) +
      A.sparkle(90, 600, .9) + A.sparkle(570, 570, .7) + B.riceGrain(820, 790, 1.1, ['happy', 'grin'], 10),
    bubbles: [{ x: 25, y: 80, w: 480, h: 190, t: 'Il a du goût, ce riz !', tail: [300, 370], fs: 54 }, { x: 590, y: 420, w: 360, h: 150, t: 'J’ai tout absorbé.', tail: [810, 700], fs: 46 }],
    brand: brand('Le <b>poke bowl saumon avocat</b> est') },
] };

// ÉP. 10 — le tadka à la fin
EP[10] = { slug: 'ep10-tadka', name: 'Le dahl sans peps', slides: [
  { title: ['TON DAHL MANQUE', 'DE PEPS ?'], bg: '#FFF0D1',
    art: B.dahlBowl(640, 840, .9, false) + A.patate({ x: 220, y: 770, s: 1.05, eyes: 'normal', mouth: 'wavy', brow: 'worried', arms: { l: [-170, 90], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }),
    bubbles: [{ x: 540, y: 320, w: 430, h: 200, t: 'J’ai mis toutes les épices, pourtant…', tail: [330, 530], fs: 46 }],
    footer: 'Épisode 10 · le dahl sans peps' },
  { bg: '#FFF0D1',
    art: B.pot(470, 590, 1.2, { water: '#F0A33A', inner: B.spice(-100, -14, 1.05, '#C98A2B', ['cry', 'o']) + B.spice(10, -8, 1.05, '#B8371E', ['panic', 'o']) + B.spice(115, -18, 1, '#7A5230', ['cry', 'wavy']) }) +
      A.patate({ x: 868, y: 800, s: .65, eyes: 'happy', mouth: 'smile', brow: 'up' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Patate a tout mis dans la casserole dès le début.' }],
    bubbles: [{ x: 25, y: 170, w: 420, h: 160, t: 'Au secours, on se noie !', tail: [400, 520], fs: 48 }, { x: 590, y: 300, w: 370, h: 160, t: 'Elles vont bien infuser…', tail: [840, 560], fs: 44 }],
    footer: 'Noyées, les épices perdent leur parfum.' },
  { bg: '#FFE3B0',
    art: A.memeFlat({ x: 495, y: 640, s: 1.45, eyes: 'happy', mouth: 'grin', flames: 1, content: `<ellipse rx="205" ry="64" fill="#F7C531"/>` + B.spice(-110, -5, .85, '#C98A2B', ['happy', 'grin'], -15) + B.spice(0, 10, .85, '#3B2412', ['happy', 'grin'], 10) + B.spice(110, -10, .85, '#E8C23A', ['closed', 'grin'], -5) + B.bubblesAround(0, 0, 10, 150) }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Le tadka : les épices grésillent 1 minute dans l’huile chaude.' }],
    bubbles: [{ x: 560, y: 180, w: 400, h: 150, t: 'Ça, c’est un spa !', tail: [560, 560], fs: 48 }, { x: 40, y: 200, w: 420, h: 160, t: 'Enfin, on a besoin de moi !', tail: [430, 800], fs: 44 }],
    sfx: [{ x: 700, y: 920, t: 'TSSSS !', r: -6, fs: 76 }],
    footer: 'Ça grésille, ça sent bon.' },
  tipSlide('Les arômes des épices <b>se libèrent dans le gras chaud</b>. Versées à la fin, elles gardent tout leur parfum.',
    ['Dans une petite poêle, chauffe 2 c. à soupe d’huile ou de ghee.', 'Ajoute cumin, graines de moutarde, ail : 30 s à 1 min, jusqu’à ce que ça grésille.', 'Verse tout sur le dahl juste avant de servir.'], '',
    'Ma minute de gloire.', 'Le tadka, c’est à la fin.', 520),
  { bg: '#FFF0D1',
    art: A.patate({ x: 320, y: 690, s: 1.2, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [110, 140] } }) + B.dahlBowl(320, 860, .95, true) +
      A.sparkle(90, 600, .9) + A.sparkle(570, 570, .7) + A.memeUp({ x: 810, y: 720, s: .82, eyes: 'happy', mouth: 'smile', rot: 6 }),
    bubbles: [{ x: 25, y: 80, w: 490, h: 200, t: 'Ça sent bon jusque dans l’escalier !', tail: [300, 370], fs: 48 }, { x: 610, y: 300, w: 340, h: 140, t: 'Je sais.', tail: [790, 500], fs: 54 }],
    brand: brand('Le <b>dahl de lentilles corail</b> est') },
] };

module.exports = EP;
