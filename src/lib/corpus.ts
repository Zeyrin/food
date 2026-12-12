import type { Recipe } from '../types'
import historique from '../data/empreintes-corpus.json'

/**
 * Faire arriver les nouveautés du corpus chez les foyers déjà créés.
 *
 * Un foyer reçoit une copie du corpus le jour où il est créé
 * (`semerCorpusInitial`), et c'est cette copie, dans Supabase, qu'il lit
 * ensuite. Tout ce qui a changé dans recipes.json depuis — photos,
 * descriptions, recettes ajoutées, étapes corrigées — n'atteignait donc
 * jamais les foyers existants : seuls les foyers tout neufs en
 * profitaient.
 *
 * La difficulté est de ne pas écraser ce que le foyer a retouché. On
 * garde pour cela l'empreinte de chaque version de chaque recette qui a
 * été livrée (src/data/empreintes-corpus.json, tenu à jour par
 * `npm run corpus:empreintes` et vérifié en CI). Une copie dont
 * l'empreinte figure dans cet historique est une version du corpus que
 * personne n'a touchée : on la remplace par la version courante. Une
 * copie inconnue a été modifiée par le foyer : on la garde telle quelle,
 * en lui ajoutant seulement la photo ou la description qui lui manquent.
 */

const HISTORIQUE = historique as Record<string, string[]>

/** JSON aux clés triées : jsonb ne garde pas l'ordre des clés. */
function canonique(valeur: unknown): string {
  if (Array.isArray(valeur)) return `[${valeur.map(canonique).join(',')}]`
  if (valeur && typeof valeur === 'object') {
    const entrees = Object.entries(valeur as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entrees.map(([k, v]) => `${JSON.stringify(k)}:${canonique(v)}`).join(',')}}`
  }
  return JSON.stringify(valeur)
}

/** cyrb53 : rapide, synchrone, assez large pour ne pas se télescoper. */
function hacher(texte: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < texte.length; i++) {
    const c = texte.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

export const empreinte = (recette: Recipe): string => hacher(canonique(recette))

/** La copie est-elle une version livrée du corpus, jamais retouchée ? */
export const estVersionDuCorpus = (copie: Recipe): boolean =>
  HISTORIQUE[copie.id]?.includes(empreinte(copie)) ?? false

export interface MiseAJourCorpus {
  /** Le catalogue tel qu'il doit s'afficher, nouveautés comprises. */
  catalogue: Recipe[]
  /** Copies existantes à réécrire dans le foyer. */
  aModifier: Recipe[]
  /** Recettes du corpus que le foyer n'a jamais eues. */
  aAjouter: Recipe[]
}

/**
 * `vus` : les ids du corpus que ce foyer a déjà reçus sur cet appareil.
 * Une recette du corpus absente du catalogue mais déjà vue a été
 * supprimée par le foyer : on ne la remet pas. `null` (premier passage
 * sur cet appareil) : on ne sait pas, et on ajoute ce qui manque — au
 * pire une recette supprimée revient une fois.
 */
export function mettreAJourDepuisCorpus(
  catalogue: Recipe[],
  corpus: Recipe[],
  vus: ReadonlySet<string> | null,
): MiseAJourCorpus {
  const parId = new Map(corpus.map((r) => [r.id, r]))
  const presents = new Set<string>()
  const aModifier: Recipe[] = []

  const misAJour = catalogue.map((copie) => {
    // Un id en double (deux téléphones qui ajoutent la même recette au
    // même instant) : seule la première copie est traitée.
    if (presents.has(copie.id)) return copie
    presents.add(copie.id)
    const courante = parId.get(copie.id)
    if (!courante) return copie

    let suivante: Recipe = copie
    if (estVersionDuCorpus(copie)) {
      suivante = courante
    } else {
      // Retouchée par le foyer : on ne réécrit rien de ce qu'il a écrit,
      // on complète seulement ce qu'il n'a jamais eu.
      const complements: Partial<Recipe> = {}
      if (!copie.image && courante.image) complements.image = courante.image
      if (!copie.description && courante.description) complements.description = courante.description
      if (Object.keys(complements).length > 0) suivante = { ...copie, ...complements }
    }

    if (suivante !== copie && empreinte(suivante) !== empreinte(copie)) {
      aModifier.push(suivante)
      return suivante
    }
    return copie
  })

  const aAjouter = corpus.filter((r) => !presents.has(r.id) && !vus?.has(r.id))
  return { catalogue: [...misAJour, ...aAjouter], aModifier, aAjouter }
}
