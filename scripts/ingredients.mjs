#!/usr/bin/env node
/**
 * Les pages « Que faire avec… » : une page par ingrédient courant, servie sur
 * `/ingredient/<slug>/` et écrite au build par `prerender.mjs`.
 *
 * La recherche réelle n'est pas toujours le nom d'un plat. Quelqu'un qui a
 * trois courgettes dans le bac à légumes tape « que faire avec des
 * courgettes », pas « tian provençal ». Ces pages répondent à cette question
 * avec les recettes du corpus, rien d'autre.
 *
 * Ce qui empêche ces pages d'être des portes creuses :
 * - la liste est choisie à la main ci-dessous, avec une intro écrite pour
 *   chaque ingrédient ; aucun nom n'est ajouté automatiquement ;
 * - une page n'existe que si au moins `MINIMUM` vraies recettes la remplissent
 *   (la même règle des quatre cartes que les guides) ;
 * - le reste vient du corpus : les recettes, les quantités par personne et les
 *   ingrédients qui reviennent avec. Rien n'est inventé.
 *
 * Lancé seul, le script valide la liste (`npm run lint:ingredients`).
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')

export const MINIMUM = 4

/**
 * Ingrédients jamais proposés dans « Ça va bien avec » : ils sont partout,
 * donc ils n'apprennent rien.
 */
const TROP_COURANTS = new Set(['ail', 'oignon', 'échalote'])

/**
 * `noms` : les noms canoniques du corpus regroupés sous la page (« poulet »
 * couvre le blanc et la cuisse). `avec` : la forme qui suit « Que faire
 * avec ». `intro` : écrite à la main, des conseils de cuisine sans chiffre
 * qu'on ne pourrait pas vérifier.
 */
export const INGREDIENTS = [
  {
    slug: 'oeuf',
    noms: ['œuf'],
    nom: 'Œufs',
    avec: 'des œufs',
    intro:
      "Il en reste toujours quelques-uns au fond du frigo, et c'est tant mieux : l'œuf lie une pâte, épaissit une sauce, se poche sur un plat de légumes ou fait un dîner à lui seul. Voici les recettes du catalogue qui en demandent, des plus rapides aux plus mijotées.",
  },
  {
    slug: 'pomme-de-terre',
    noms: ['pomme de terre'],
    nom: 'Pommes de terre',
    avec: 'des pommes de terre',
    intro:
      "Le filet de pommes de terre se garde longtemps au frais et dans le noir, ce qui en fait la base des soirs sans courses. Au four, en purée, sautées ou dans un plat mijoté : les recettes ci-dessous les utilisent toutes.",
  },
  {
    slug: 'carotte',
    noms: ['carotte'],
    nom: 'Carottes',
    avec: 'des carottes',
    intro:
      "Râpées crues, rôties au four ou fondues dans un plat mijoté, les carottes tiennent bien au bac à légumes et se glissent presque partout. Voici les plats du catalogue où elles ont un vrai rôle.",
  },
  {
    slug: 'courgette',
    noms: ['courgette'],
    nom: 'Courgettes',
    avec: 'des courgettes',
    intro:
      "En été elles arrivent toutes en même temps. La courgette rend de l'eau à la cuisson : saisie vite à feu vif, elle reste ferme ; cuite longtemps, elle fond dans la sauce. Les recettes ci-dessous jouent l'un ou l'autre.",
  },
  {
    slug: 'poireau',
    noms: ['poireau'],
    nom: 'Poireaux',
    avec: 'des poireaux',
    intro:
      "Le poireau garde souvent de la terre entre ses feuilles : fendez-le en deux sur la longueur et rincez-le sous l'eau avant de l'émincer. Fondu doucement au beurre, il devient la base d'une tarte, d'une soupe ou d'une sauce à la crème.",
  },
  {
    slug: 'champignon',
    noms: ['champignon de Paris'],
    nom: 'Champignons',
    avec: 'des champignons',
    intro:
      "Les champignons de Paris se brossent ou s'essuient plutôt qu'ils ne trempent : gorgés d'eau, ils bouillent au lieu de dorer. Poêlés dans une poêle bien chaude et sans les serrer, ils prennent la couleur qui fait le goût.",
  },
  {
    slug: 'poivron',
    noms: ['poivron'],
    nom: 'Poivrons',
    avec: 'des poivrons',
    intro:
      "Cru il croque, rôti il devient sucré et fondant. Le poivron donne de la couleur à un wok, à une poêlée ou à un plat mijoté, et se garde plusieurs jours au bac à légumes.",
  },
  {
    slug: 'brocoli',
    noms: ['brocoli'],
    nom: 'Brocoli',
    avec: 'du brocoli',
    intro:
      "Le brocoli supporte mal la cuisson trop longue, qui le rend terne et mou. Quelques minutes à la vapeur, à la poêle ou au four suffisent pour qu'il reste vert et légèrement croquant. La tige se mange aussi, épluchée et coupée en dés.",
  },
  {
    slug: 'haricots-verts',
    noms: ['haricots verts'],
    nom: 'Haricots verts',
    avec: 'des haricots verts',
    intro:
      "Frais ou surgelés, les haricots verts se préparent en quelques minutes et accompagnent aussi bien une viande qu'un plat complet. Plongés dans l'eau froide juste après la cuisson, ils gardent leur couleur.",
  },
  {
    slug: 'pois-chiches',
    noms: ['pois chiches'],
    nom: 'Pois chiches',
    avec: 'des pois chiches',
    intro:
      "Une boîte de pois chiches au placard, c'est un dîner végétarien qui tient au corps : en curry, rôtis au four, en salade ou mixés. Pensez à les rincer pour retirer le jus de la boîte, sauf si la recette le demande.",
  },
  {
    slug: 'lait-de-coco',
    noms: ['lait de coco'],
    nom: 'Lait de coco',
    avec: 'du lait de coco',
    intro:
      "Le lait de coco adoucit le piment et lie une sauce sans crème. Une fois la brique ou la boîte ouverte, il se garde peu de temps au frais : autant prévoir deux plats qui en utilisent dans la même semaine.",
  },
  {
    slug: 'poulet',
    noms: ['blanc de poulet', 'cuisse de poulet'],
    nom: 'Poulet',
    avec: 'du poulet',
    intro:
      "Le blanc cuit vite et sèche si on l'oublie ; la cuisse supporte les cuissons longues et reste moelleuse. Les recettes ci-dessous précisent laquelle prendre, ce qui évite de rentrer du marché avec le mauvais morceau.",
  },
  {
    slug: 'lardons',
    noms: ['lardons'],
    nom: 'Lardons',
    avec: 'des lardons',
    intro:
      "Une barquette de lardons donne du goût à un plat de pâtes, une quiche ou des légumes. Faites-les revenir sans matière grasse : ils rendent leur propre gras, dans lequel on peut ensuite cuire le reste.",
  },
  {
    slug: 'jambon',
    noms: ['jambon blanc'],
    nom: 'Jambon',
    avec: 'du jambon',
    intro:
      "Le jambon blanc dépanne les soirs pressés : dans un croque, un gratin, un cake ou une galette. Voici les recettes du catalogue qui en demandent.",
  },
  {
    slug: 'saumon',
    noms: ['saumon frais'],
    nom: 'Saumon',
    avec: 'du saumon',
    intro:
      "Le pavé de saumon se cuit vite, côté peau d'abord, et reste meilleur un peu rosé à cœur. Au four, à la poêle ou en papillote, voici les plats du catalogue construits autour de lui.",
  },
  {
    slug: 'crevettes',
    noms: ['crevettes'],
    nom: 'Crevettes',
    avec: 'des crevettes',
    intro:
      "Les crevettes cuisent en deux ou trois minutes : elles sont prêtes dès qu'elles deviennent roses et opaques. Au-delà, elles durcissent. Ajoutez-les en dernier dans un wok, un curry ou une poêlée.",
  },
  {
    slug: 'thon-en-boite',
    noms: ['thon en boîte'],
    nom: 'Thon en boîte',
    avec: 'du thon en boîte',
    intro:
      "La boîte de thon fait partie des réserves qui sauvent un soir sans courses. Égoutté, il se mélange à des pâtes, du riz ou une salade composée en quelques minutes.",
  },
  {
    slug: 'creme-liquide',
    noms: ['crème liquide'],
    nom: 'Crème liquide',
    avec: 'de la crème liquide',
    intro:
      "Une brique de crème entamée attend souvent au frigo. Elle lie une sauce, adoucit une soupe ou nappe un gratin : voici les recettes qui permettent de la finir avant qu'elle ne tourne.",
  },
  {
    slug: 'avocat',
    noms: ['avocat'],
    nom: 'Avocats',
    avec: 'des avocats',
    intro:
      "Un avocat est mûr quand il cède légèrement sous le doigt. Trop ferme, laissez-le quelques jours à température ambiante ; une fois coupé, un filet de citron l'empêche de noircir trop vite.",
  },
  {
    slug: 'concombre',
    noms: ['concombre'],
    nom: 'Concombre',
    avec: 'du concombre',
    intro:
      "Frais et croquant, le concombre se mange cru : en salade, dans un bowl ou pour rafraîchir un plat épicé. Épépiné, il rend moins d'eau dans l'assiette.",
  },
  {
    slug: 'tomates-cerises',
    noms: ['tomate cerise'],
    nom: 'Tomates cerises',
    avec: 'des tomates cerises',
    intro:
      "En salade, dans un bowl ou un bouillon thaï, les tomates cerises donnent du sucre et de l'acidité. Gardez-les hors du frigo si vous les mangez dans les jours qui viennent : elles y perdent du goût.",
  },
  {
    slug: 'comte',
    noms: ['comté'],
    nom: 'Comté',
    avec: 'du comté',
    intro:
      "Fondu dans un croque, gratiné sur une soupe à l'oignon ou monté dans un soufflé, le comté apporte un goût de noisette. Les recettes ci-dessous en mettent assez pour que ça compte.",
  },
  {
    slug: 'riz',
    noms: ['riz blanc', 'riz jasmin'],
    nom: 'Riz',
    avec: 'du riz',
    intro:
      "Le paquet de riz est au placard de presque tous les foyers. Voici les plats du catalogue qui le servent, en accompagnement ou au cœur de la recette. Pour un reste de riz déjà cuit, voyez aussi le guide dédié.",
    guide: 'restes-de-riz',
  },
]

/** Les recettes d'une page, les plus rapides d'abord. */
export function recettesDe(ing, recipes) {
  const noms = new Set(ing.noms)
  return recipes
    .filter((r) => r.ingredients.some((i) => noms.has(i.nom)))
    .sort((a, b) => a.temps - b.temps || a.titre.localeCompare(b.titre, 'fr'))
}

export function validerIngredients(ingredients, recipes) {
  const erreurs = []
  const connus = new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.nom)))
  const slugs = new Set()
  for (const ing of ingredients) {
    if (!/^[a-z0-9-]+$/.test(ing.slug)) erreurs.push(`${ing.slug} : slug invalide`)
    if (slugs.has(ing.slug)) erreurs.push(`${ing.slug} : slug en double`)
    slugs.add(ing.slug)
    for (const n of ing.noms) if (!connus.has(n)) erreurs.push(`${ing.slug} : « ${n} » n'est pas un nom du corpus`)
    const n = recettesDe(ing, recipes).length
    if (n < MINIMUM) erreurs.push(`${ing.slug} : ${n} recette(s), il en faut au moins ${MINIMUM}`)
    if (!ing.intro || ing.intro.length < 80) erreurs.push(`${ing.slug} : intro manquante ou trop courte`)
  }
  return erreurs
}

/**
 * Combien en prévoir par personne, d'après les recettes elles-mêmes. Rendu
 * seulement si toutes les recettes de la page comptent dans la même unité :
 * mélanger grammes et pièces ne dirait rien.
 */
export function quantiteParPersonne(ing, recettes) {
  const noms = new Set(ing.noms)
  const lignes = recettes.flatMap((r) =>
    r.ingredients.filter((i) => noms.has(i.nom) && i.quantite > 0).map((i) => ({ unite: i.unite, q: i.quantite / r.portions })),
  )
  if (lignes.length < MINIMUM) return null
  const unite = lignes[0].unite
  if (!lignes.every((l) => l.unite === unite)) return null
  const qs = lignes.map((l) => l.q).sort((a, b) => a - b)
  return { unite, min: qs[0], max: qs[qs.length - 1], mediane: qs[Math.floor(qs.length / 2)] }
}

/** Les ingrédients qui reviennent le plus souvent dans les mêmes recettes. */
export function vontAvec(ing, recettes, n = 6) {
  const exclus = new Set(ing.noms)
  const compte = new Map()
  for (const r of recettes) {
    const vus = new Set()
    for (const i of r.ingredients) {
      if (i.placard || exclus.has(i.nom) || TROP_COURANTS.has(i.nom) || vus.has(i.nom)) continue
      vus.add(i.nom)
      compte.set(i.nom, (compte.get(i.nom) ?? 0) + 1)
    }
  }
  return [...compte]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'))
    .slice(0, n)
    .map(([nom, fois]) => ({ nom, fois }))
}

// --- Lancé seul : validation ------------------------------------------------

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const recipes = JSON.parse(readFileSync(join(racine, 'src/data/recipes.json'), 'utf8'))
  const erreurs = validerIngredients(INGREDIENTS, recipes)
  for (const e of erreurs) console.error(`✗ ${e}`)
  if (erreurs.length) process.exit(1)
  console.log(`Ingrédients : ${INGREDIENTS.length} pages valides.`)
}
