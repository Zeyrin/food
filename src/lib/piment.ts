import type { BasketEntry, RayonId, Recipe, RecipeIngredient, Unit } from '../types'
import profils from '../data/piments.json'

/**
 * Le piment bien dosé.
 *
 * Le piment fait peur en France parce qu'on ne sait pas combien en
 * mettre : une recette écrit « 1 piment » et c'est trop pour l'un, rien
 * pour l'autre. On ne demande donc pas « piment ou pas », on donne une
 * échelle (doux → très fort) avec la dose exacte à chaque cran, rapportée
 * au nombre de parts, et le bon piment pour la cuisine du plat : Espelette
 * pour une piperade, harissa pour un couscous, piment oiseau pour un
 * curry thaï.
 *
 * Les profils vivent à côté du corpus (src/data/piments.json), indexés
 * par id de recette, et pas dans la recette elle-même : les foyers déjà
 * semés ont une copie du catalogue dans Supabase, qu'un nouveau champ de
 * recipes.json n'atteindrait jamais. Les ids, eux, sont conservés au semis
 * (voir sync.ts), donc le profil retrouve sa recette partout.
 */

export const NIVEAUX_PIMENT = ['doux', 'moyen', 'releve', 'tres-fort'] as const
export type NiveauPiment = (typeof NIVEAUX_PIMENT)[number]

/** Ce que le foyer a choisi pour un plat du panier. */
export interface ReglagePiment {
  niveau: NiveauPiment
  /**
   * La marmite reste douce, seule l'assiette de qui aime le piquant est
   * pimentée — pour les foyers où l'un adore et l'autre pas du tout.
   */
  aPart?: boolean
}

interface TypePiment {
  /** Nom canonique : clé d'agrégation de la liste, comme un ingrédient. */
  nom: string
  /** Nom affiché en anglais (le glossaire ne connaît que le corpus). */
  en: string
  unite: Unit
  rayon: RayonId
  /** Dose pour une part, du plus doux au plus fort. */
  parPart: readonly [number, number, number, number]
  /** Arrondi de la dose totale : on ne mesure pas ⅛ de c. à c. */
  pas: number
}

export const PIMENTS = {
  espelette: { nom: "piment d'Espelette", en: 'Espelette pepper', unite: 'cc', rayon: 'epicerie', parPart: [0.125, 0.25, 0.5, 1], pas: 0.25 },
  harissa: { nom: 'harissa', en: 'harissa', unite: 'cc', rayon: 'epicerie', parPart: [0.25, 0.5, 1, 2], pas: 0.25 },
  alep: { nom: "piment d'Alep", en: 'Aleppo pepper', unite: 'cc', rayon: 'epicerie', parPart: [0.125, 0.25, 0.5, 1], pas: 0.25 },
  'piment-frais': { nom: 'piment frais', en: 'fresh chilli', unite: 'piece', rayon: 'fruits-legumes', parPart: [0.125, 0.25, 0.5, 1], pas: 0.25 },
  'piment-oiseau': { nom: 'piment frais', en: 'fresh chilli', unite: 'piece', rayon: 'fruits-legumes', parPart: [0.25, 0.5, 1, 1.5], pas: 0.25 },
  'piment-seche': { nom: 'piment séché', en: 'dried chilli', unite: 'cc', rayon: 'epicerie', parPart: [0.125, 0.25, 0.5, 1], pas: 0.25 },
  gochugaru: { nom: 'gochugaru', en: 'gochugaru', unite: 'cc', rayon: 'epicerie', parPart: [0.25, 0.5, 1, 1.5], pas: 0.25 },
  'huile-pimentee': { nom: 'huile pimentée', en: 'chilli crisp', unite: 'cc', rayon: 'epicerie', parPart: [0.25, 0.5, 1, 2], pas: 0.25 },
  shichimi: { nom: 'shichimi togarashi', en: 'shichimi togarashi', unite: 'cc', rayon: 'epicerie', parPart: [0.125, 0.25, 0.5, 0.75], pas: 0.25 },
  jalapenos: { nom: 'jalapeños en rondelles', en: 'sliced jalapeños', unite: 'cs', rayon: 'epicerie', parPart: [0.25, 0.5, 1, 1.5], pas: 0.25 },
  cayenne: { nom: 'piment de Cayenne', en: 'cayenne pepper', unite: 'pincee', rayon: 'epicerie', parPart: [0.5, 1, 2, 3], pas: 1 },
  flocons: { nom: 'piment en flocons', en: 'chilli flakes', unite: 'pincee', rayon: 'epicerie', parPart: [0.5, 1, 2, 3], pas: 1 },
} as const satisfies Record<string, TypePiment>

export type PimentId = keyof typeof PIMENTS

export interface ProfilPiment {
  piment: PimentId
  /**
   * L'ingrédient piquant que la recette porte déjà (« 1 piment frais »).
   * Un niveau choisi le remplace : c'est lui qu'on dose, pas un second
   * piment par-dessus.
   */
  remplace?: string
}

const PROFILS = profils as Record<string, ProfilPiment>

/** Noms anglais des piments qu'aucune recette du corpus ne porte. */
export const NOMS_PIMENTS_EN: Record<string, string> = Object.fromEntries(
  Object.values(PIMENTS).map((p) => [p.nom, p.en]),
)

export function profilPiment(recette: Pick<Recipe, 'id'>): ProfilPiment | undefined {
  const profil = PROFILS[recette.id]
  return profil && profil.piment in PIMENTS ? profil : undefined
}

/** Dose totale, arrondie à ce qu'on sait mesurer, jamais nulle. */
export function dosePiment(piment: PimentId, niveau: NiveauPiment, parts: number): number {
  const type: TypePiment = PIMENTS[piment]
  const brute = type.parPart[NIVEAUX_PIMENT.indexOf(niveau)]! * parts
  return Math.max(type.pas, Math.round(brute / type.pas) * type.pas)
}

/**
 * À part, on ne pimente pas tout le plat : on compte la moitié des
 * assiettes, arrondie au-dessus. Pour un couple, c'est l'assiette de
 * celui ou celle qui aime le piquant ; pour 4 parts (deux repas), ses
 * deux assiettes.
 */
export const assiettesAPart = (parts: number) => Math.max(1, Math.ceil(parts / 2))

export function ingredientPiment(piment: PimentId, quantite: number): RecipeIngredient {
  const type: TypePiment = PIMENTS[piment]
  return { nom: type.nom, quantite, unite: type.unite, rayon: type.rayon }
}

export interface PimentApplique {
  piment: PimentId
  niveau: NiveauPiment
  /** Dose déjà calculée pour les parts (ou les assiettes, à part). */
  ingredient: RecipeIngredient
  aPart: boolean
  /** Nombre d'assiettes pimentées à part. */
  assiettes: number
}

/**
 * La recette telle qu'on la cuisine avec ce réglage. `recette` doit déjà
 * être à ses parts cibles (`redimensionnerRecette`). Sans réglage — ou
 * sur un plat sans profil — elle ressort intacte.
 *
 * Dans la marmite : le piment d'origine laisse sa place au piment dosé.
 * À part : la marmite n'en reçoit aucun, et le piment est rendu à côté
 * pour la liste de courses et la consigne de service.
 */
export function appliquerPiment(
  recette: Recipe,
  reglage: ReglagePiment | undefined,
): { recette: Recipe; piment?: PimentApplique } {
  const profil = profilPiment(recette)
  if (!profil || !reglage || !NIVEAUX_PIMENT.includes(reglage.niveau)) return { recette }

  const aPart = reglage.aPart === true
  const assiettes = aPart ? assiettesAPart(recette.portions) : recette.portions
  const ingredient = ingredientPiment(profil.piment, dosePiment(profil.piment, reglage.niveau, assiettes))
  const sansOrigine = recette.ingredients.filter((ing) => ing.nom !== profil.remplace)
  // Le piment d'origine peut porter le même nom que le piment dosé
  // (« piment frais ») : on l'a retiré, on remet la bonne dose à la place.
  const ingredients = aPart ? sansOrigine : [...sansOrigine, ingredient]

  return {
    recette: { ...recette, ingredients },
    piment: { piment: profil.piment, niveau: reglage.niveau, ingredient, aPart, assiettes },
  }
}

/** Le réglage d'un plat du panier, s'il en a un valide. */
export const reglageDe = (entree: BasketEntry | undefined): ReglagePiment | undefined =>
  entree?.piment && NIVEAUX_PIMENT.includes(entree.piment.niveau) ? entree.piment : undefined
