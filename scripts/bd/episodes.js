const A = require('./art');
const { slide } = require('./page');

const tipCard = (why, steps, note) => `<h2>L'ASTUCE DE MÉMÉ POÊLE</h2><div class="why">${why}</div><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>${note ? `<div class="note">${note}</div>` : ''}`;

const grease = [[-150, 10], [130, -20], [90, 40], [-60, 45], [160, 25]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="11" fill="#F7B733" stroke="#141414" stroke-width="4" opacity=".9"/>`).join('');
const skinBits = [[-40, -5, 1], [50, 15, .8], [-110, 20, .6]].map(([x, y, s]) => `<path transform="translate(${x},${y}) scale(${s})" d="M-40 -10 L-20 -22 L0 -12 L25 -24 L40 -6 L28 14 L0 8 L-30 16Z" fill="#F6DCC4" stroke="#141414" stroke-width="5" stroke-linejoin="round"/>`).join('');

const EP = {};

// ÉPISODE 1 — le parmesan hors du feu
EP[1] = { slug: 'ep1-parmesan', name: 'Le parmesan élastique', slides: [
  { title: ['TES PÂTES AU PARMESAN', 'FONT DES FILS ?'], bg: '#FFE3D3',
    art: A.patate({ x: 330, y: 770, s: 1.28, eyes: 'panic', mouth: 'wavy', brow: 'worried', drops: true, arms: { l: [-170, 100], r: [172, -30] },
      hold: A.fork(172, -60, 8, 1) + A.cheeseClump(182, -150, .62, false) }) +
      A.memeUp({ x: 830, y: 860, s: .78, eyes: 'open', mouth: 'flat', brow: 'up', rot: -6 }),
    bubbles: [{ x: 570, y: 320, w: 400, h: 220, t: "J'ai fait des pâtes… ou une semelle ?", tail: [560, 560], fs: 50 }],
    footer: 'Épisode 1 · le parmesan élastique' },
  { bg: '#FFE3D3',
    art: A.memeFlat({ x: 620, y: 660, s: 1.05, eyes: 'panic', mouth: 'o', brow: 'worried', flames: 2, drops: true, content: A.spaghetti() }) +
      A.patate({ x: 175, y: 730, s: .95, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-170, 90], r: [185, -120] },
        hold: `<g transform="translate(215,-150) rotate(105)">${A.bowl(0, 0, .38, '#fff', `<path d='M-150 4 C-120 -40 120 -40 150 4Z' fill='#FFF1B8'/>`)}</g>` }) + A.flakes(440, 560, 18),
    caps: [{ x: 24, y: 24, t: 'Mardi soir. Patate a faim.' }],
    bubbles: [{ x: 25, y: 140, w: 440, h: 210, t: 'Plus c’est chaud, plus ça fond. Logique !', tail: [170, 420], fs: 48 },
      { x: 560, y: 170, w: 400, h: 180, t: 'Mon petit… baisse le feu…', tail: [660, 560], fs: 48 }],
    sfx: [{ x: 700, y: 880, t: 'FSHHH !', r: -8, fs: 76 }],
    footer: 'Tout le paquet. Feu à fond.' },
  { bg: '#FFD4C2',
    art: A.memeFlat({ x: 520, y: 590, s: 1.5, eyes: 'closed', mouth: 'frown', brow: 'worried', flames: 1,
        content: A.spaghetti('#F4D06F', 9, 3) + grease + A.cheeseClump(-10, -8, .7, true) }) +
      A.patate({ x: 130, y: 880, s: .78, eyes: 'panic', mouth: 'o', brow: 'worried', arms: { l: [-175, 60], r: [175, -90] } }),
    caps: [{ x: 24, y: 24, w: 600, t: 'Résultat : une grosse boule élastique, et le gras qui s’échappe.' }],
    bubbles: [{ x: 600, y: 170, w: 360, h: 170, t: 'On s’est tous collés. Pardon.', tail: [560, 560], fs: 44 },
      { x: 640, y: 880, w: 320, h: 140, t: 'Je te l’avais dit.', tail: [600, 780] }],
    footer: 'Le drame.' },
  { bg: '#EEFBD0', tiles: false, counter: 2000,
    card: { y: 34, html: tipCard('Trop chaud, le parmesan panique : <b>ses protéines se serrent en boule</b> et le gras s’échappe.',
      ['Coupe le feu et attends 1 minute.', 'Garde une louche d’eau de cuisson : son amidon lie la sauce.', 'Ajoute le parmesan râpé fin, petit à petit, en remuant vite.']),
      art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
    bubbles: [{ x: 25, y: 860, w: 620, h: 175, t: 'Le fromage, c’est comme moi : pas de coup de chaud.', tail: [680, 920], fs: 46 }],
    footer: 'Retiens ça, et c’est gagné.' },
  { bg: '#FFE3D3',
    art: A.patate({ x: 320, y: 680, s: 1.22, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [110, 140] } }) +
      A.bowl(320, 850, .95, '#FF5A36', A.pastaMound(true)) + A.sparkle(80, 600, 1) + A.sparkle(570, 560, .8) +
      A.memeUp({ x: 810, y: 720, s: .82, eyes: 'happy', mouth: 'smile', rot: 6 }),
    bubbles: [{ x: 30, y: 60, w: 470, h: 190, t: 'Crémeux… et sans crème ?!', tail: [300, 360], fs: 54 },
      { x: 560, y: 250, w: 410, h: 210, t: 'L’eau des pâtes, c’est de l’or, mon petit.', tail: [790, 500], fs: 46 }],
    brand: 'Les <b>pâtes citron-parmesan</b> sont dans fffood.<br>La liste de courses se fait toute seule.' },
] };

// ÉPISODE 2 — ne pas bouger le poulet
EP[2] = { slug: 'ep2-poulet', name: 'Le poulet harcelé', slides: [
  { title: ['TON POULET COLLE', 'ET RESTE TOUT PÂLE ?'], bg: '#DCEFFF',
    art: A.memeFlat({ x: 620, y: 720, s: 1.08, eyes: 'open', mouth: 'flat', brow: 'worried', flames: 1,
        content: A.chicken(-40, 0, .52, { ex: 'normal', m: 'teeth', brow: 'angry' }) }) +
      A.patate({ x: 165, y: 745, s: .95, eyes: 'normal', mouth: 'smile', brow: 'up', arms: { l: [-170, 90], r: [188, -100] } }) +
      A.spatula(500, 710, -72, .95) + A.motion(400, 560, 3, 60, 18),
    bubbles: [{ x: 25, y: 320, w: 400, h: 170, t: 'Je vérifie juste qu’il cuit.', tail: [160, 480], fs: 46 }],
    sfx: [{ x: 700, y: 400, t: 'TOC !', r: 10, fs: 70 }, { x: 800, y: 480, t: 'TOC !', r: -8, fs: 60 }],
    footer: 'Épisode 2 · le poulet harcelé' },
  { bg: '#DCEFFF',
    art: A.memeFlat({ x: 495, y: 680, s: 1.5, eyes: 'panic', mouth: 'teeth', brow: 'worried', flames: 1,
        content: A.chicken(-10, -6, .72, { ex: 'normal', m: 'big', brow: 'angry' }) }) +
      A.spatula(430, 600, -38, 1.05) + A.motion(260, 380, 3, 60, 38) + A.motion(330, 300, 3, 50, 38),
    caps: [{ x: 24, y: 24, t: 'Toutes les 20 secondes :' }],
    bubbles: [{ x: 30, y: 150, w: 400, h: 180, t: 'Et là ? Il est prêt ? Et là ?', tail: [8, 420] },
      { shape: 'shout', x: 500, y: 150, w: 470, h: 290, t: 'LAISSE-MOI<br>CUIRE !', fs: 66 }],
    sfx: [{ x: 60, y: 520, t: 'TOC !', r: -12, fs: 70 }, { x: 820, y: 900, t: 'TOC !', r: 8, fs: 64 }],
    footer: 'Le harcèlement culinaire.' },
  { bg: '#CFE6FA',
    art: A.memeFlat({ x: 590, y: 760, s: 1.05, eyes: 'cry', mouth: 'frown', brow: 'worried', flames: 1, content: skinBits }) +
      A.patate({ x: 170, y: 720, s: .82, eyes: 'panic', mouth: 'o', brow: 'worried', arms: { l: [-170, 80], r: [223, -143] } }) +
      A.spatula(500, 500, -125, .9) + A.chicken(530, 410, .62, { ex: 'cry', m: 'frown', brow: 'worried', torn: true, rot: -6 }),
    caps: [{ x: 24, y: 24, w: 610, t: 'Résultat : la peau reste collée, et rien ne dore.' }],
    bubbles: [{ x: 690, y: 905, w: 290, h: 140, t: 'Il m’a laissé sa peau…', tail: [655, 880], fs: 40 }],
    footer: 'Pâle, déchiré, triste.' },
  { bg: '#EEFBD0', tiles: false, counter: 2000,
    card: { y: 34, html: tipCard('Chaque fois que tu le bouges, il refroidit et <b>la croûte n’a pas le temps de se former</b>. Pas de croûte, pas de goût.',
      ['Sèche-le avec du papier absorbant.', 'Poêle bien chaude, un filet d’huile, côté peau d’abord.', 'N’y touche plus pendant 5 à 6 minutes.'],
      'S’il colle, il n’est pas prêt. Bien doré, il se décolle tout seul.'),
      art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
    bubbles: [{ x: 25, y: 880, w: 600, h: 150, t: 'La patience, ça se mange.', tail: [680, 920], fs: 48 }],
    footer: 'Le secret, c’est de ne rien faire.' },
  { bg: '#DCEFFF',
    art: A.memeFlat({ x: 640, y: 740, s: 1.1, eyes: 'happy', mouth: 'grin', flames: 1,
        content: A.chicken(-10, -4, .55, { golden: true, ex: 'happy', m: 'smile' }) }) + A.sparkle(470, 560, .8) + A.sparkle(800, 580, .7) + A.steam(630, 610, .6) +
      A.patate({ x: 175, y: 740, s: 1.0, eyes: 'closed', mouth: 'wavy', brow: 'worried', arms: 'behind', drops: true }),
    bubbles: [{ x: 30, y: 120, w: 450, h: 200, t: 'Le plus dur, c’est de ne rien faire.', tail: [190, 450], fs: 48 },
      { x: 560, y: 220, w: 400, h: 170, t: 'Regarde-moi cette croûte !', tail: [640, 520] }],
    brand: 'Le <b>poulet basquaise</b> est dans fffood.<br>Pendant que ça dore, ta liste est prête.' },
] };

// ÉPISODE 3 — adoucir l'oignon rouge
EP[3] = { slug: 'ep3-oignon', name: 'L’oignon qui pique', slides: [
  { title: ['L’OIGNON ROUGE', 'T’ARRACHE LA BOUCHE ?'], bg: '#F0E2FA',
    art: A.onion(790, 755, .62, { glasses: true, m: 'smirk' }) + A.bowl(790, 860, .78, '#FF5A36', A.saladMound(false)) +
      A.patate({ x: 250, y: 760, s: 1.1, eyes: 'cry', mouth: 'big', brow: 'worried', arms: { l: [-175, 40], r: [175, 40] } }) + A.fireBreath(275, 790, 1.05),
    bubbles: [{ x: 700, y: 390, w: 270, h: 150, t: 'Surprise.', tail: [790, 640], fs: 54 }],
    footer: 'Épisode 3 · l’oignon qui pique' },
  { bg: '#F0E2FA',
    art: A.board(660, 810, 480) + A.onion(660, 640, 1.05, { glasses: true, m: 'smirk' }) +
      A.patate({ x: 185, y: 740, s: 1.0, eyes: 'cry', mouth: 'frown', brow: 'worried' }),
    caps: [{ x: 24, y: 24, w: 640, t: 'Le problème : cru, l’oignon rouge garde tout son piquant.' }],
    bubbles: [{ x: 520, y: 200, w: 440, h: 190, t: 'Moi, je pique. C’est ma personnalité.', tail: [660, 500], fs: 46 },
      { x: 25, y: 230, w: 380, h: 170, t: 'Mais je t’aimais bien, moi…', tail: [180, 430], fs: 46 }],
    footer: 'Il assume.' },
  { bg: '#EEFBD0', tiles: false, counter: 2000,
    card: { y: 34, html: tipCard('Son piquant vient de <b>composés soufrés qui partent dans l’eau</b>.',
      ['Émince-le très finement.', '10 minutes dans un bol d’eau bien froide, avec des glaçons si tu peux.', 'Égoutte et sèche bien.'],
      'Version express : un filet de vinaigre ou de citron et une pincée de sel, 10 minutes.'),
      art: A.memeUp({ x: 830, y: 900, s: .8, eyes: 'happy', mouth: 'smile', brow: 'up', rot: 4 }) },
    bubbles: [{ x: 25, y: 880, w: 620, h: 150, t: 'Pas besoin de moi pour celle-là !', tail: [680, 920], fs: 46 }],
    footer: 'Simple, mais personne ne le fait.' },
  { bg: '#E3F4FF',
    art: A.onion(440, 590, .9, { ex: 'happy', m: 'smile', towel: true }) +
      A.iceBowl(440, 700, 1.4, A.onionRings(-60, 10, 3, 1) + A.iceCube(-140, -5, 12) + A.iceCube(120, 5, -15) + A.iceCube(60, -20, 30)) +
      A.patate({ x: 850, y: 800, s: .72, eyes: 'normal', mouth: 'smile', brow: 'up' }),
    caps: [{ x: 24, y: 24, t: '10 minutes plus tard…' }],
    bubbles: [{ x: 40, y: 150, w: 400, h: 170, t: 'Ahhh… je lâche prise.', tail: [400, 470], fs: 48 },
      { x: 590, y: 330, w: 370, h: 150, t: 'Il a l’air… apaisé ?', tail: [830, 560], fs: 46 }],
    footer: 'Spa pour oignon.' },
  { bg: '#F0E2FA',
    art: A.patate({ x: 310, y: 680, s: 1.2, eyes: 'happy', mouth: 'grin', brow: 'up', arms: { l: [-110, 140], r: [175, -40] }, hold: A.fork(175, -70, 10, .9) }) +
      A.bowl(310, 850, .95, '#FF5A36', A.saladMound(true)) + A.sparkle(110, 560, .8) + A.sparkle(560, 560, .6) +
      A.onion(810, 800, .7, { ex: 'happy', m: 'smile', towel: true }),
    bubbles: [{ x: 30, y: 80, w: 480, h: 190, t: 'Ça croque, et ça pique plus !', tail: [300, 360], fs: 52 },
      { x: 590, y: 330, w: 380, h: 190, t: 'J’ai fait un gros travail sur moi.', tail: [800, 680], fs: 46 }],
    brand: 'La <b>salade méditerranéenne</b> est dans fffood.<br>La liste de courses se fait toute seule.' },
] };

module.exports = EP;
