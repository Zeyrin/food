#!/usr/bin/env node
/**
 * Le catalogue en HTML statique, écrit dans `dist/` après `vite build`.
 *
 * L'app est une SPA à une seule URL : les 137 recettes vivent dans une pile
 * d'écrans React, jamais dans une adresse. Personne ne peut donc arriver sur
 * « dahl de lentilles corail » depuis un moteur de recherche, ni envoyer un
 * plat précis à quelqu'un — le seul lien partageable est la racine.
 *
 * Ce script donne à chaque recette une page à elle, avec son contenu réel
 * (photo, ingrédients, étapes) et ses métadonnées. Ces pages sont autonomes :
 * pas de bundle, pas de React, rien à hydrater. Elles se lisent telles quelles
 * et renvoient vers l'app pour ce que l'app sait faire — ajuster les parts,
 * agréger la liste, lancer les minuteurs.
 *
 * Elles tournent après `vite build` à dessein : le service worker est généré
 * pendant le build, donc ces fichiers n'existent pas encore quand Workbox
 * calcule son manifeste. Les 137 pages restent hors du précache, et le poids
 * hors ligne de l'app ne bouge pas.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { lireGuides, validerGuides, recettesCitees, rendreCorps, lienMenu } from './guides.mjs'
import { INGREDIENTS, validerIngredients, recettesDe, quantiteParPersonne, vontAvec } from './ingredients.mjs'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(racine, 'dist')
const recipes = JSON.parse(readFileSync(join(racine, 'src/data/recipes.json'), 'utf8'))
const parId = new Map(recipes.map((r) => [r.id, r]))

const guides = lireGuides()
{
  const erreurs = validerGuides(guides, recipes)
  if (erreurs.length) throw new Error(`Guides invalides :\n${erreurs.join('\n')}`)
}
{
  const erreurs = validerIngredients(INGREDIENTS, recipes)
  if (erreurs.length) throw new Error(`Pages ingrédient invalides :\n${erreurs.join('\n')}`)
}

/** Doit rester identique au `canonical` de index.html et au sitemap. */
const SITE = 'https://www.fffood.fr'

/**
 * Le même identifiant de site que l'app : ces pages sont une porte d'entrée,
 * et on veut pouvoir répondre à « est-ce que quelqu'un arrive par là ».
 */
const ANALYTICS =
  '<script src="https://app.rybbit.io/api/script.js" data-site-id="4c5badb87633" defer></script>'

// --- Rendu des quantités ----------------------------------------------------

/**
 * Les suffixes d'unités, en français seulement. `formatQuantite`
 * (src/lib/aggregate.ts) fait la même chose dans l'app, mais en lisant la
 * langue courante — une notion qui n'existe pas au build, où chaque page est
 * écrite une fois pour toutes. Le corpus est écrit en français et le site est
 * servi sur un .fr : ces pages le sont aussi. `scripts/lint-recipes.mjs`
 * redéclare `UNITS` et `RAYONS` pour la même raison.
 */
const SUFFIXE = {
  cs: () => 'c. à s.',
  cc: () => 'c. à c.',
  pincee: (n) => (n > 1 ? 'pincées' : 'pincée'),
  botte: (n) => (n > 1 ? 'bottes' : 'botte'),
  piece: () => '',
}

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

function formatNombre(n) {
  const entier = Math.floor(n)
  const fraction = FRACTIONS[+(n - entier).toFixed(2)]
  if (fraction) return entier > 0 ? `${entier}${fraction}` : fraction
  return String(n).replace('.', ',')
}

function formatQuantite(ing) {
  const suffixe = SUFFIXE[ing.unite]?.(ing.quantite) ?? ing.unite
  return `${formatNombre(ing.quantite)} ${suffixe}`.trim()
}

/**
 * Les noms qui commencent par un h muet : « d'huile », mais « de haricots »
 * et « de harissa ». La règle ne se devine pas, on liste ceux du corpus.
 */
const H_MUET = /^(huile|herbes?)\b/i

/** « de » devant une consonne, « d' » devant une voyelle ou un h muet. */
function de(nom) {
  return /^[aeiouâàéèêîïôœù]/i.test(nom) || H_MUET.test(nom) ? `d'${nom}` : `de ${nom}`
}

/**
 * « 250 g de lentilles corail », « 1 c. à s. d'huile d'olive ». Une pièce
 * n'a pas d'unité écrite, donc pas de « de » : « 3 oignon ».
 */
function ligneIngredient(ing) {
  const quantite = formatQuantite(ing)
  if (!quantite) return ing.nom
  if (ing.unite === 'piece') return `${quantite} ${ing.nom}`
  return `${quantite} ${de(ing.nom)}`
}

/**
 * Les étapes du corpus marquent leurs ingrédients entre accolades
 * (« Lancer le {riz blanc} ») pour que le mode cuisson y accroche la dose.
 * Ici comme sur la fiche de l'app (`etapeEnTexte`, src/lib/aggregate.ts),
 * on garde le mot et on retire les accolades : elles s'affichaient telles
 * quelles sur une vingtaine de pages, et dans le balisage lu par Google.
 */
const etapeEnTexte = (texte) => texte.replace(/\{([^{}]+)\}/g, '$1')

// --- Échappement ------------------------------------------------------------

const ECHAPPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ECHAPPE[c])

// --- Métadonnées ------------------------------------------------------------

const DESCRIPTION_MAX = 160
const TITRE_MAX = 60

/**
 * « Mapo tofu — recette en 30 min | FFFood », sauf quand le plat a un nom
 * long : au-delà de ~60 caractères Google tronque le titre, et c'est la
 * marque qui disparaît en premier. La durée part avant le nom du plat.
 */
function titrePage(r) {
  const complet = `${r.titre} — recette en ${r.temps} min | FFFood`
  if (complet.length <= TITRE_MAX) return complet
  const court = `${r.titre} — recette | FFFood`
  return court.length <= TITRE_MAX ? court : `${r.titre} | FFFood`
}

/**
 * Une description qui dit ce qu'on va trouver. Les ingrédients principaux y
 * sont parce que c'est souvent par eux qu'on cherche un plat (« que faire avec
 * des lentilles corail »), et parce qu'ils distinguent deux currys là où
 * « recette de curry, 30 min » ne distingue rien.
 */
function description(r) {
  const tetes = r.ingredients
    .filter((i) => !i.placard)
    .slice(0, 4)
    .map((i) => i.nom)
  const debut = `${r.titre} : recette pour ${r.portions} ${r.portions > 1 ? 'personnes' : 'personne'}, prête en ${r.temps} min.`
  const fin = ' Ingrédients, quantités et étapes.'
  // Au-delà de ~160 caractères, Google coupe l'extrait au milieu d'un mot.
  // On retire des ingrédients plutôt que de tronquer, puis la phrase de fin.
  for (let n = tetes.length; n > 0; n--) {
    // Les noms canoniques sont en minuscules (« tofu soyeux ») ; en tête de
    // phrase, ça se lit comme une coquille dans un résultat de recherche.
    const liste = tetes.slice(0, n).join(', ').replace(/^./, (c) => c.toUpperCase())
    const texte = `${debut} ${liste}.${fin}`
    if (texte.length <= DESCRIPTION_MAX) return texte
    if (n === 1) return `${debut} ${liste}.`.length <= DESCRIPTION_MAX ? `${debut} ${liste}.` : debut
  }
  return `${debut}${fin}`
}

/** Les photos de `public/plats/` sont toutes en 800×600 ; l'affiche en 1200×630. */
const TAILLE_PHOTO = [800, 600]
const TAILLE_AFFICHE = [1200, 630]

const urlRecette = (r) => `${SITE}/recette/${r.id}/`
const urlImage = (r) => (r.image ? `${SITE}${r.image}` : `${SITE}/og.jpg`)

/**
 * Les tags du corpus qui disent quel moment du repas c'est. Le premier
 * trouvé gagne ; sans aucun, c'est un plat.
 */
const CATEGORIES = { dessert: 'Dessert', entrée: 'Entrée', soupe: 'Soupe' }

/** Les tags qui disent d'où vient le plat, au format qu'attend `recipeCuisine`. */
const CUISINES = {
  français: 'Française',
  italien: 'Italienne',
  thaïlandais: 'Thaïlandaise',
  japonais: 'Japonaise',
  mexicain: 'Mexicaine',
  asiatique: 'Asiatique',
  'moyen-orient': 'Moyen-Orient',
}

/**
 * Le balisage que les moteurs lisent pour afficher une recette autrement
 * qu'un lien bleu : durée, photo, nombre de parts, liste d'ingrédients.
 * C'est la seule raison pour laquelle une page de recette peut sortir en
 * résultat enrichi.
 */
function jsonLd(r) {
  const categorie = r.tags.map((t) => CATEGORIES[t]).find(Boolean) ?? 'Plat principal'
  const cuisine = r.tags.map((t) => CUISINES[t]).find(Boolean)
  const recette = {
    '@type': 'Recipe',
    name: r.titre,
    description: description(r),
    url: urlRecette(r),
    // Pas d'image de repli ici : l'affiche du site dans le balisage d'un
    // plat précis serait une photo trompeuse, et Google le sanctionne.
    ...(r.image ? { image: [urlImage(r)] } : {}),
    author: { '@type': 'Organization', name: 'FFFood', url: `${SITE}/` },
    totalTime: `PT${r.temps}M`,
    recipeYield: `${r.portions} portions`,
    recipeCategory: categorie,
    ...(cuisine ? { recipeCuisine: cuisine } : {}),
    keywords: r.tags.join(', '),
    recipeIngredient: r.ingredients.map(ligneIngredient),
    recipeInstructions: r.etapes.map((texte, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      text: etapeEnTexte(texte),
    })),
  }
  // Le fil d'Ariane remplace l'adresse brute sous le titre du résultat.
  const ariane = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'FFFood', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Recettes', item: `${SITE}/recette/` },
      { '@type': 'ListItem', position: 3, name: r.titre, item: urlRecette(r) },
    ],
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [recette, ariane] }).replace(
    /</g,
    '\\u003c',
  )
}

// --- Gabarit ----------------------------------------------------------------

/**
 * Le style est en ligne : une page de recette doit s'afficher en un aller-
 * retour réseau, et la feuille de l'app (`src/styles.css`) est écrite pour
 * des composants qui ne sont pas ici. Les couleurs et les polices, elles,
 * sont bien celles de l'app — on arrive chez FFFood, pas sur un document.
 */
const STYLE = `
:root{--papier:#fff8ef;--carte:#fff;--carte-basse:#fdf3da;--encre:#201b0c;--encre-douce:#43493c;--trait:#c3c9b8;--accent:#385e16;--accent-doux:#cefda3;--sur-accent:#fff;--rayon:24px}
@media (prefers-color-scheme:dark){:root{--papier:#16150f;--carte:#201e17;--carte-basse:#262319;--encre:#f3f0e6;--encre-douce:#b8bcae;--trait:#3a3d31;--accent:#a6d47e;--accent-doux:#2b5008;--sur-accent:#0c2000}}
@font-face{font-family:'Bricolage Grotesque';font-weight:700;font-display:swap;src:url('/fonts/bricolage-700.woff2') format('woff2')}
@font-face{font-family:'Hanken Grotesk';font-weight:400;font-display:swap;src:url('/fonts/hanken-400.woff2') format('woff2')}
@font-face{font-family:'Hanken Grotesk';font-weight:600;font-display:swap;src:url('/fonts/hanken-600.woff2') format('woff2')}
*{box-sizing:border-box}
body{margin:0;background:var(--papier);color:var(--encre);font-family:'Hanken Grotesk',ui-sans-serif,system-ui,sans-serif;font-size:17px;line-height:1.6}
main,header.site{max-width:44rem;margin:0 auto;padding:0 1.25rem}
header.site{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-top:1.25rem;padding-bottom:1.25rem}
header.site a.marque{font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:1.25rem;color:var(--encre);text-decoration:none}
h1{font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:clamp(1.9rem,6vw,2.6rem);line-height:1.15;margin:.5rem 0}
h2{font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:1.3rem;margin:2.5rem 0 .75rem}
a{color:var(--accent)}
.meta{color:var(--encre-douce);margin:0 0 1.25rem}
.tags{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0;margin:0 0 1.5rem}
.tags li{background:var(--carte-basse);border-radius:999px;padding:.2rem .75rem;font-size:.9rem;color:var(--encre-douce)}
img.plat{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:var(--rayon);background:var(--carte-basse)}
ul.ingredients{list-style:none;padding:0;margin:0}
ul.ingredients li{display:flex;justify-content:space-between;gap:1rem;padding:.6rem .9rem;border-bottom:1px solid var(--trait)}
ul.ingredients li:last-child{border-bottom:0}
ul.ingredients .q{color:var(--encre-douce);white-space:nowrap}
ul.ingredients li.placard .q::after{content:' · placard';font-size:.85em}
ol.etapes{padding-left:1.4rem;margin:0}
ol.etapes li{margin-bottom:1rem;padding-left:.25rem}
.cta{display:block;background:var(--accent);color:var(--sur-accent);text-decoration:none;text-align:center;font-weight:600;padding:1rem;border-radius:var(--rayon);margin:2.5rem 0 0}
.cta-haut{margin:1.25rem 0 0;padding:.8rem 1rem}
.cta span{display:block;font-weight:400;font-size:.9rem;opacity:.85;margin-top:.25rem}
ul.liens{list-style:none;padding:0;margin:0;display:grid;gap:.5rem}
ul.liens a{display:block;background:var(--carte);border:1px solid var(--trait);border-radius:16px;padding:.75rem 1rem;text-decoration:none;color:var(--encre)}
ul.liens .q{display:block;color:var(--encre-douce);font-size:.9rem}
article h2{margin-top:2.25rem}
article h3{font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:1.1rem;margin:1.75rem 0 .5rem}
article ul,article ol{padding-left:1.3rem}
article li{margin-bottom:.4rem}
a.carte{display:grid;grid-template-columns:7.5rem 1fr;gap:1rem;align-items:center;background:var(--carte);border:1px solid var(--trait);border-radius:20px;padding:.6rem;margin:1.25rem 0;text-decoration:none;color:var(--encre)}
a.carte img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:14px;background:var(--carte-basse)}
a.carte b{display:block;font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;font-size:1.05rem;line-height:1.25}
a.carte .q{display:block;color:var(--encre-douce);font-size:.9rem;margin-top:.15rem}
a.carte .d{display:block;font-size:.92rem;line-height:1.45;margin-top:.3rem}
nav.site{display:flex;gap:1rem}
footer{max-width:44rem;margin:0 auto;padding:3rem 1.25rem;color:var(--encre-douce);font-size:.9rem}
`.trim()

function page({ titre, desc, url, image, imageTaille, largeImage, corps, jsonld, robots = 'index, follow', ogType = 'article' }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#385e16">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robots}">
${url ? `<link rel="canonical" href="${esc(url)}">` : ''}
<link rel="preload" href="/fonts/hanken-400.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="FFFood">
<meta property="og:locale" content="fr_FR">
${url ? `<meta property="og:url" content="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="${imageTaille[0]}">
<meta property="og:image:height" content="${imageTaille[1]}">
<meta property="og:image:alt" content="${esc(titre)}">
<meta name="twitter:card" content="${largeImage ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(titre)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-192.png">
${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}
<style>${STYLE}</style>
${ANALYTICS}
</head>
<body>
<header class="site">
  <a class="marque" href="/">FFFood</a>
  <nav class="site"><a href="/recette/">Recettes</a><a href="/ingredient/">Ingrédients</a><a href="/guides/">Guides</a></nav>
</header>
${corps}
<footer>
  <p>FFFood — les repas de la semaine, la liste de courses et le mode cuisson.
  Sans compte, gratuit, utilisable hors ligne en magasin.</p>
  <p><a href="/recette/">Toutes les recettes</a> · <a href="/ingredient/">Que faire avec…</a> · <a href="/guides/">Guides</a> · <a href="/credits.html">Crédits photo</a></p>
</footer>
</body>
</html>
`
}

// --- Pages de recette -------------------------------------------------------

/**
 * Trois plats qui partagent un tag. Une page isolée que rien ne relie au reste
 * est une page que rien ne fait explorer — ni un robot, ni quelqu'un qui vient
 * d'arriver et à qui ce plat-là ne dit rien.
 *
 * Proches d'abord : deux tags en commun valent mieux qu'un (au-delà, on ne
 * départage plus). À proximité égale, on prend le plat qui a reçu le moins
 * de liens jusqu'ici : prendre les premiers du corpus renvoyait toutes les
 * pages vers les quatre mêmes plats, et laissait 115 recettes sans un seul
 * lien entrant. Le dernier départage est un hachage de la paire plutôt que
 * le hasard : tant que le corpus ne change pas, les liens ne bougent pas
 * d'un déploiement à l'autre.
 */
function calculerVoisines() {
  const recus = new Map(recipes.map((r) => [r.id, 0]))
  const voisines = new Map()
  for (const r of recipes) {
    const tags = new Set(r.tags)
    const choix = recipes
      .filter((autre) => autre.id !== r.id)
      .map((autre) => ({
        autre,
        proximite: Math.min(2, autre.tags.filter((t) => tags.has(t)).length),
        ordre: hachage(`${r.id}>${autre.id}`),
      }))
      .filter((v) => v.proximite > 0)
      .sort(
        (a, b) =>
          b.proximite - a.proximite ||
          recus.get(a.autre.id) - recus.get(b.autre.id) ||
          a.ordre - b.ordre,
      )
      .slice(0, 3)
      .map((v) => v.autre)
    for (const v of choix) recus.set(v.id, recus.get(v.id) + 1)
    voisines.set(r.id, choix)
  }
  return voisines
}

/** FNV-1a : assez pour mélanger des identifiants, sans dépendance. */
function hachage(texte) {
  let h = 0x811c9dc5
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

const VOISINES = calculerVoisines()

/** Pour chaque recette, les guides qui la citent : le lien retour. */
const GUIDES_PAR_RECETTE = new Map()
for (const g of guides)
  for (const id of recettesCitees(g)) GUIDES_PAR_RECETTE.set(id, [...(GUIDES_PAR_RECETTE.get(id) ?? []), g])

/** Pour chaque recette, les pages ingrédient qui la listent : le lien retour. */
const RECETTES_ING = new Map(INGREDIENTS.map((i) => [i.slug, recettesDe(i, recipes)]))
const INGREDIENTS_PAR_RECETTE = new Map()
for (const i of INGREDIENTS)
  for (const r of RECETTES_ING.get(i.slug)) INGREDIENTS_PAR_RECETTE.set(r.id, [...(INGREDIENTS_PAR_RECETTE.get(r.id) ?? []), i])

function pageRecette(r) {
  const proches = VOISINES.get(r.id)
  const citee = GUIDES_PAR_RECETTE.get(r.id) ?? []
  const pagesIng = INGREDIENTS_PAR_RECETTE.get(r.id) ?? []
  const corps = `<main>
  ${r.image ? `<img class="plat" src="${esc(r.image)}" width="800" height="600" alt="${esc(r.titre)}">` : ''}
  <h1>${esc(r.titre)}</h1>
  <p class="meta">${r.temps} min · ${r.portions} ${r.portions > 1 ? 'personnes' : 'personne'} · ${r.ingredients.length} ingrédients</p>
  <a class="cta cta-haut" href="/#/r/${esc(r.id)}">Mettre ce plat sur ma liste de courses →</a>
  ${
    r.tags.length > 0
      ? `<ul class="tags">${r.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
      : ''
  }

  <h2>Ingrédients</h2>
  <ul class="ingredients">
${r.ingredients
  .map((ing) => {
    const q = formatQuantite(ing)
    return `    <li${ing.placard ? ' class="placard"' : ''}><span>${esc(ing.nom)}</span><span class="q">${esc(q)}</span></li>`
  })
  .join('\n')}
  </ul>

  <h2>Préparation</h2>
  <ol class="etapes">
${r.etapes.map((e) => `    <li>${esc(etapeEnTexte(e))}</li>`).join('\n')}
  </ol>

  <a class="cta" href="/#/r/${esc(r.id)}">Ouvrir ${esc(r.titre)} dans FFFood
    <span>Ajustez les parts, ajoutez le plat à la liste de courses, cuisinez pas à pas.</span></a>
${
  proches.length > 0
    ? `
  <h2>Dans le même esprit</h2>
  <ul class="liens">
${proches
  .map(
    (a) =>
      `    <li><a href="/recette/${esc(a.id)}/">${esc(a.titre)}<span class="q">${a.temps} min · ${esc(a.tags.slice(0, 2).join(', '))}</span></a></li>`,
  )
  .join('\n')}
  </ul>`
    : ''
}${
  citee.length > 0
    ? `
  <h2>Ce plat dans nos guides</h2>
  <ul class="liens">
${citee.map((g) => `    <li><a href="/guides/${esc(g.slug)}/">${esc(g.titre)}</a></li>`).join('\n')}
  </ul>`
    : ''
}${
  pagesIng.length > 0
    ? `
  <h2>D'autres idées avec ces ingrédients</h2>
  <ul class="liens">
${pagesIng.map((i) => `    <li><a href="/ingredient/${esc(i.slug)}/">Que faire avec ${esc(i.avec)}<span class="q">${RECETTES_ING.get(i.slug).length} recettes</span></a></li>`).join('\n')}
  </ul>`
    : ''
}
</main>`

  return page({
    titre: titrePage(r),
    desc: description(r),
    url: urlRecette(r),
    // Sans photo, l'affiche du site plutôt que l'icône de l'app : un
    // aperçu de lien grand format se partage mieux qu'un carré de 512 px.
    image: urlImage(r),
    imageTaille: r.image ? TAILLE_PHOTO : TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: jsonLd(r),
  })
}

// --- Index du catalogue -----------------------------------------------------

function pageIndex() {
  const tries = [...recipes].sort((a, b) => a.titre.localeCompare(b.titre, 'fr'))
  const corps = `<main>
  <h1>Toutes les recettes</h1>
  <p class="meta">${tries.length} recettes, écrites à la main. Ingrédients, quantités et étapes.
  En panne d'idées ? Les <a href="/guides/">guides</a> composent des menus avec.</p>
  <ul class="liens">
${tries
  .map(
    (r) =>
      `    <li><a href="/recette/${esc(r.id)}/">${esc(r.titre)}<span class="q">${r.temps} min · ${r.portions} pers.${r.tags.length ? ` · ${esc(r.tags.slice(0, 3).join(', '))}` : ''}</span></a></li>`,
  )
  .join('\n')}
  </ul>
  <a class="cta" href="/">Ouvrir FFFood
    <span>Choisissez vos repas de la semaine, la liste de courses se remplit toute seule.</span></a>
</main>`

  return page({
    titre: `Toutes les recettes — ${tries.length} plats | FFFood`,
    desc: `Le catalogue FFFood : ${tries.length} recettes avec ingrédients, quantités et étapes. Choisissez vos repas de la semaine, la liste de courses s'en déduit.`,
    url: `${SITE}/recette/`,
    image: `${SITE}/og.jpg`,
    imageTaille: TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: null,
  })
}

// --- Page introuvable ------------------------------------------------------

/**
 * Vercel sert `404.html` pour toute adresse inconnue. Sans elle, une recette
 * renommée ou un lien mal copié tombait sur une page en texte brut, sans un
 * lien pour continuer.
 */
function page404() {
  const corps = `<main>
  <h1>Cette page n'existe pas</h1>
  <p class="meta">Le lien est peut-être incomplet, ou la recette a changé de nom.</p>
  <a class="cta" href="/recette/">Voir toutes les recettes</a>
</main>`
  return page({
    titre: 'Page introuvable | FFFood',
    desc: "Cette page n'existe pas. Retrouvez toutes les recettes FFFood.",
    url: null,
    image: `${SITE}/og.jpg`,
    imageTaille: TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: null,
    robots: 'noindex',
  })
}

// --- Guides -----------------------------------------------------------------

const urlGuide = (g) => `${SITE}/guides/${g.slug}/`

/** « 24 novembre 2026 » : la date lisible sous le titre. */
const dateLisible = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** La carte d'un plat dans le fil d'un guide : on doit pouvoir choisir sans cliquer. */
function carteRecette(id) {
  const r = parId.get(id)
  return `<a class="carte" href="/recette/${esc(r.id)}/">${
    r.image ? `<img src="${esc(r.image)}" width="800" height="600" alt="${esc(r.titre)}" loading="lazy">` : '<span></span>'
  }<span><b>${esc(r.titre)}</b><span class="q">${r.temps} min · ${r.portions} pers.</span><span class="d">${esc(r.description)}</span></span></a>`
}

function boutonMenu(g) {
  const n = g.menu.length
  return `<a class="cta" href="${esc(lienMenu(SITE, g.menu))}">Mettre ces ${n} plats dans mon panier FFFood
    <span>La liste de courses se fait toute seule, triée par rayon. Gratuit, sans compte.</span></a>`
}

function jsonLdGuide(g) {
  const ids = recettesCitees(g)
  const image = ids.map((id) => parId.get(id)).find((r) => r.image)
  const article = {
    '@type': 'Article',
    headline: g.titre,
    description: g.description,
    url: urlGuide(g),
    mainEntityOfPage: urlGuide(g),
    inLanguage: 'fr-FR',
    datePublished: g.publie,
    dateModified: g.misAJour,
    ...(image ? { image: [urlImage(image)] } : {}),
    author: { '@type': 'Organization', name: 'FFFood', url: `${SITE}/` },
    publisher: { '@type': 'Organization', name: 'FFFood', logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } },
  }
  // Les recettes du guide, dans l'ordre : c'est la liste que Google peut
  // afficher en carrousel sous le résultat.
  const liste = {
    '@type': 'ItemList',
    itemListElement: ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: urlRecette(parId.get(id)) })),
  }
  const ariane = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'FFFood', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}/guides/` },
      { '@type': 'ListItem', position: 3, name: g.titre, item: urlGuide(g) },
    ],
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [article, liste, ariane] }).replace(/</g, '\\u003c')
}

function pageGuide(g) {
  const autres = guides.filter((x) => x !== g).slice(0, 4)
  const ids = recettesCitees(g)
  const image = ids.map((id) => parId.get(id)).find((r) => r.image)
  const corps = `<main>
<article>
  <h1>${esc(g.titre)}</h1>
  <p class="meta">${
    g.misAJour !== g.publie ? `Mis à jour le ${dateLisible(g.misAJour)}` : `Publié le ${dateLisible(g.publie)}`
  } · ${ids.length} recettes</p>
${rendreCorps(g.corps, { carte: carteRecette, boutonMenu: () => boutonMenu(g) })}
</article>
${
  g.menu.length === 0
    ? `<a class="cta" href="/">Planifier mes repas avec FFFood
    <span>Choisissez les plats de la semaine, la liste de courses se fait toute seule. Gratuit, sans compte.</span></a>`
    : /\{\{menu\}\}$/.test(g.corps.trim())
      ? ''
      : boutonMenu(g)
}
${
  autres.length
    ? `
  <h2>D'autres guides</h2>
  <ul class="liens">
${autres.map((a) => `    <li><a href="/guides/${esc(a.slug)}/">${esc(a.titre)}</a></li>`).join('\n')}
  </ul>`
    : ''
}
</main>`
  return page({
    titre: g.titreSeo,
    desc: g.description,
    url: urlGuide(g),
    image: image ? urlImage(image) : `${SITE}/og.jpg`,
    imageTaille: image ? TAILLE_PHOTO : TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: jsonLdGuide(g),
  })
}

function pageIndexGuides() {
  const corps = `<main>
  <h1>Guides</h1>
  <p class="meta">Des menus et des idées de repas composés avec les recettes du catalogue,
  pour les soirs où la question « on mange quoi ? » n'a pas encore de réponse.</p>
  <ul class="liens">
${guides
  .map((g) => `    <li><a href="/guides/${esc(g.slug)}/">${esc(g.titre)}<span class="q">${esc(g.description)}</span></a></li>`)
  .join('\n')}
  </ul>
  <a class="cta" href="/recette/">Voir toutes les recettes</a>
</main>`
  return page({
    titre: 'Guides : menus de la semaine et idées repas | FFFood',
    desc: 'Menus de la semaine, idées de dîners rapides et repas pas chers, composés avec des recettes testées. Liste de courses en un clic.',
    url: `${SITE}/guides/`,
    image: `${SITE}/og.jpg`,
    imageTaille: TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: null,
    ogType: 'website',
  })
}

// --- Pages « Que faire avec… » ----------------------------------------------

/**
 * Une page par ingrédient courant (liste et intros : scripts/ingredients.mjs).
 * La page répond à « j'en ai, j'en fais quoi » : les plats les plus rapides
 * d'abord, combien en prévoir par personne d'après les recettes elles-mêmes,
 * ce qui revient avec, et un panier prêt à remplir.
 */
const urlIngredient = (i) => `${SITE}/ingredient/${i.slug}/`
const PAGE_ING_PAR_NOM = new Map(INGREDIENTS.flatMap((i) => i.noms.map((n) => [n, i])))
const PLATS_DANS_LE_MENU = 5

function titreIngredient(i, n) {
  const long = `Que faire avec ${i.avec} ? ${n} recettes faciles | FFFood`
  return long.length <= TITRE_MAX ? long : `Que faire avec ${i.avec} ? ${n} recettes`
}

function phraseQuantite(i, q) {
  if (!q) return ''
  // Grammes et centilitres seulement : « ½ par personne » sans le nom de la
  // pièce ne se lit pas, et le nom au singulier n'est pas dans le corpus.
  const arrondi = { g: (n) => Math.max(5, Math.round(n / 5) * 5), cl: (n) => Math.max(1, Math.round(n)) }[q.unite]
  if (!arrondi) return ''
  const f = (n) => `${formatNombre(arrondi(n))} ${q.unite}`
  const [min, med, max] = [q.min, q.mediane, q.max].map(f)
  return min === max
    ? `<p><b>Combien en prévoir ?</b> Dans ces recettes, on compte ${med} par personne.</p>`
    : `<p><b>Combien en prévoir ?</b> Dans ces recettes, on compte le plus souvent ${med} par personne, de ${min} à ${max} selon le plat.</p>`
}

function jsonLdIngredient(i, recettes) {
  const liste = {
    '@type': 'ItemList',
    name: `Que faire avec ${i.avec}`,
    itemListElement: recettes.map((r, k) => ({ '@type': 'ListItem', position: k + 1, url: urlRecette(r) })),
  }
  const ariane = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'FFFood', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Que faire avec…', item: `${SITE}/ingredient/` },
      { '@type': 'ListItem', position: 3, name: i.nom, item: urlIngredient(i) },
    ],
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [liste, ariane] }).replace(/</g, '\\u003c')
}

function pageIngredient(i) {
  const recettes = RECETTES_ING.get(i.slug)
  const rapides = recettes.filter((r) => r.temps <= 30)
  const autres = recettes.filter((r) => r.temps > 30)
  const avec = vontAvec(i, recettes)
  const menu = recettes.slice(0, PLATS_DANS_LE_MENU).map((r) => ({ id: r.id, portions: r.portions }))
  const image = recettes.find((r) => r.image)
  const guide = i.guide && guides.find((g) => g.slug === i.guide)
  const voisines = INGREDIENTS.filter((x) => x !== i && avec.some((a) => x.noms.includes(a.nom)))
  const suite = [...voisines, ...INGREDIENTS.filter((x) => x !== i && !voisines.includes(x))].slice(0, 6)
  const section = (titre, liste) =>
    liste.length ? `\n  <h2>${titre}</h2>\n  <div class="cartes">\n${liste.map((r) => `    ${carteRecette(r.id)}`).join('\n')}\n  </div>` : ''

  const corps = `<main>
<article>
  <h1>Que faire avec ${esc(i.avec)} ?</h1>
  <p class="meta">${recettes.length} recettes du catalogue FFFood${rapides.length ? `, dont ${rapides.length} en 30 minutes ou moins` : ''}</p>
  <p>${esc(i.intro)}</p>
  ${phraseQuantite(i, quantiteParPersonne(i, recettes))}
${section(rapides.length && autres.length ? 'Prêt en 30 minutes ou moins' : 'Les recettes', rapides.length && autres.length ? rapides : recettes)}${
  rapides.length && autres.length ? section('Quand on a plus de temps', autres) : ''
}
${
  avec.length
    ? `
  <h2>Ça va bien avec</h2>
  <p>Les ingrédients qu'on retrouve le plus souvent avec ${esc(i.avec)} dans ces recettes :</p>
  <ul class="tags">${avec
    .map((a) => {
      const p = PAGE_ING_PAR_NOM.get(a.nom)
      return `<li>${p ? `<a href="/ingredient/${esc(p.slug)}/">${esc(a.nom)}</a>` : esc(a.nom)}</li>`
    })
    .join('')}</ul>`
    : ''
}
</article>
<a class="cta" href="${esc(lienMenu(SITE, menu))}">Mettre ${menu.length} plats avec ${esc(i.avec)} dans mon panier
    <span>La liste de courses se fait toute seule, triée par rayon. Gratuit, sans compte.</span></a>
${guide ? `\n  <p>À lire aussi : <a href="/guides/${esc(guide.slug)}/">${esc(guide.titre)}</a></p>` : ''}
  <h2>Que faire avec…</h2>
  <ul class="liens">
${suite.map((x) => `    <li><a href="/ingredient/${esc(x.slug)}/">${esc(x.nom)}<span class="q">${RECETTES_ING.get(x.slug).length} recettes</span></a></li>`).join('\n')}
  </ul>
</main>`

  const desc = `${recettes.length} recettes avec ${i.avec}${
    rapides.length ? `, dont ${rapides.length} en 30 minutes ou moins` : ''
  }. Liste de courses triée par rayon en un clic, sans compte.`.slice(0, DESCRIPTION_MAX)

  return page({
    titre: titreIngredient(i, recettes.length),
    desc,
    url: urlIngredient(i),
    image: image ? urlImage(image) : `${SITE}/og.jpg`,
    imageTaille: image ? TAILLE_PHOTO : TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: jsonLdIngredient(i, recettes),
    ogType: 'website',
  })
}

function pageIndexIngredients() {
  const tries = [...INGREDIENTS].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  const corps = `<main>
  <h1>Que faire avec…</h1>
  <p class="meta">Il vous reste des courgettes, une boîte de pois chiches, du poulet ?
  Choisissez l'ingrédient, on vous montre les recettes du catalogue qui l'utilisent.</p>
  <ul class="liens">
${tries.map((i) => `    <li><a href="/ingredient/${esc(i.slug)}/">${esc(i.nom)}<span class="q">${RECETTES_ING.get(i.slug).length} recettes</span></a></li>`).join('\n')}
  </ul>
  <a class="cta" href="/recette/">Voir toutes les recettes</a>
</main>`
  return page({
    titre: 'Que faire avec… : recettes par ingrédient | FFFood',
    desc: "Des idées de repas à partir de ce que vous avez déjà : œufs, courgettes, poulet, pois chiches… Recettes testées et liste de courses en un clic.",
    url: `${SITE}/ingredient/`,
    image: `${SITE}/og.jpg`,
    imageTaille: TAILLE_AFFICHE,
    largeImage: true,
    corps,
    jsonld: null,
    ogType: 'website',
  })
}

// --- Sitemap ----------------------------------------------------------------

/**
 * Généré ici plutôt que posé dans `public/` : un sitemap écrit à la main
 * ignore les recettes ajoutées depuis, et se serait périmé au premier commit
 * de corpus.
 */
function sitemap() {
  const urls = [
    { loc: `${SITE}/`, priority: '1.0' },
    { loc: `${SITE}/recette/`, priority: '0.8' },
    { loc: `${SITE}/guides/`, priority: '0.8' },
    ...guides.map((g) => ({ loc: urlGuide(g), priority: '0.7', lastmod: g.misAJour })),
    { loc: `${SITE}/ingredient/`, priority: '0.7' },
    ...INGREDIENTS.map((i) => ({ loc: urlIngredient(i), priority: '0.6' })),
    ...recipes.map((r) => ({ loc: urlRecette(r), priority: '0.6' })),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <changefreq>weekly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
  )
  .join('\n')}
</urlset>
`
}

// --- Pages d'aperçu : invitation et menu ------------------------------------

/**
 * `/rejoindre/` et `/menu/` : l'app elle-même, sous une autre adresse, pour
 * que le lien d'invitation dans une maison (`/rejoindre/#/f/<uuid>`) et le
 * lien d'un menu (`/menu/#/m/<plats>`) aient chacun leur propre aperçu. Le
 * fragment ne part jamais au serveur ni aux robots d'aperçu : WhatsApp ou
 * iMessage ne voient que le chemin, et montraient jusqu'ici l'affiche
 * générique de l'accueil, qui ne dit ni qu'on vous invite ni qu'on vous
 * envoie un menu.
 *
 * Copie de `dist/index.html` dont seules les balises d'aperçu changent : le
 * même bundle démarre, lit le fragment et fait le reste. Chaque
 * remplacement est vérifié — une balise renommée dans index.html ne doit
 * pas laisser partir en silence une page qui annonce l'accueil.
 */
function pageApercu({ chemin, titre, desc, image, alt }) {
  const remplacements = [
    [/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(desc)}" />`],
    // Une page par lien, toutes identiques : rien à indexer.
    [/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, follow" />'],
    [/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE}${chemin}" />`],
    [/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(titre)}" />`],
    [/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(desc)}" />`],
    [/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`],
    [/<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${esc(alt)}" />`],
    [/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`],
    [/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(titre)}" />`],
    [/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(desc)}" />`],
    [/<title>[^<]*<\/title>/, `<title>${esc(titre)} · FFFood</title>`],
  ]
  let html = readFileSync(join(dist, 'index.html'), 'utf8')
  for (const [motif, valeur] of remplacements) {
    if (!motif.test(html)) throw new Error(`Page ${chemin} : balise introuvable dans index.html (${motif})`)
    html = html.replace(motif, valeur)
  }
  return html
}

function pageRejoindre() {
  const titre = 'On fait les courses ensemble ?'
  return pageApercu({
    chemin: '/rejoindre/',
    titre,
    desc: "Une seule liste de courses pour toute la maison : ce que l'un coche, l'autre le voit cocher. Gratuit, sans compte.",
    image: `${SITE}/og-invitation.jpg`,
    alt: `${titre} Une liste de courses cochée à deux. FFFood`,
  })
}

function pageMenu() {
  const titre = 'Mon menu de la semaine, liste de courses comprise'
  return pageApercu({
    chemin: '/menu/',
    titre,
    desc: 'Ouvrez le lien : les plats arrivent dans votre panier et la liste de courses se fait toute seule. Gratuit, sans compte.',
    image: `${SITE}/og-menu.jpg`,
    alt: `${titre}. Cinq plats de la semaine et leur liste de courses. FFFood`,
  })
}

/**
 * `/partage/` : là où le téléphone envoie ce qu'on partage vers FFFood
 * (`share_target` du manifeste, intent Android). L'app telle quelle, la
 * requête fait le reste (voir src/lib/partageRecu.ts). Sans ce fichier,
 * un téléphone qui n'a pas encore le service worker recevrait un 404 de
 * Vercel ; l'app Android, elle, sert ses fichiers locaux et le trouve ici.
 */
function pagePartage() {
  const html = readFileSync(join(dist, 'index.html'), 'utf8')
  const motif = /<meta name="robots" content="[^"]*" \/>/
  if (!motif.test(html)) throw new Error(`Page /partage/ : balise introuvable dans index.html (${motif})`)
  return html.replace(motif, '<meta name="robots" content="noindex, nofollow" />')
}

// --- Écriture ---------------------------------------------------------------

function ecrire(chemin, contenu) {
  const complet = join(dist, chemin)
  mkdirSync(dirname(complet), { recursive: true })
  writeFileSync(complet, contenu)
}

for (const r of recipes) ecrire(`recette/${r.id}/index.html`, pageRecette(r))
ecrire('recette/index.html', pageIndex())
for (const g of guides) ecrire(`guides/${g.slug}/index.html`, pageGuide(g))
ecrire('guides/index.html', pageIndexGuides())
for (const i of INGREDIENTS) ecrire(`ingredient/${i.slug}/index.html`, pageIngredient(i))
ecrire('ingredient/index.html', pageIndexIngredients())
ecrire('404.html', page404())
ecrire('sitemap.xml', sitemap())
ecrire('rejoindre/index.html', pageRejoindre())
ecrire('menu/index.html', pageMenu())
ecrire('partage/index.html', pagePartage())

console.log(
  `Prérendu : ${recipes.length} recettes, ${guides.length} guides, ${INGREDIENTS.length} pages ingrédient, les trois index, la page 404, les pages d'invitation, de menu et de partage, et le sitemap.`,
)
