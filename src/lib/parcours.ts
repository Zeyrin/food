/**
 * Le parcours d'un appareil : d'où il est arrivé la première fois, et
 * depuis combien de semaines il revient.
 *
 * Pourquoi ce n'est pas Rybbit qui le dit : Rybbit distingue les
 * visiteurs par une empreinte (IP + navigateur) renouvelée chaque jour
 * (voir `public/donnees.html`). Quelqu'un qui revient le lendemain y
 * compte comme un nouveau visiteur — le « 1,2 session par visiteur »
 * relevé en novembre ne dit donc pas si les gens reviennent, seulement
 * qu'une empreinte ne dure pas plus d'un jour. Et un retour d'Instagram
 * sur mobile change souvent d'IP, même dans la journée.
 *
 * L'appareil, lui, sait. Il garde trois choses, chez lui, à côté du
 * panier : le jour de la première visite, sa provenance, et le jour de
 * la dernière. Il n'en envoie que deux dérivées, toutes deux dans une
 * liste fermée : la provenance (« tiktok ») et la semaine depuis la
 * première visite (0, 1, 2…). Jamais une date, jamais un identifiant.
 *
 * Ce module est pur — ni `window`, ni stockage — pour être testé sous
 * Node. Le branchement est dans `mesure.ts` et `App.tsx`.
 */

/** Les provenances possibles, et elles seules. */
export const ORIGINES = [
  'tiktok',
  'instagram',
  'facebook',
  'pinterest',
  'reddit',
  'youtube',
  'google',
  'bing',
  'autre_moteur',
  'guide',
  'fiche_recette',
  'invitation',
  'menu_partage',
  'liste_recue',
  'app_ios',
  'app_android',
  'direct',
  'autre_site',
] as const

export type Origine = (typeof ORIGINES)[number]

/** Au-delà, une semaine de plus ne change plus la lecture. */
export const SEMAINE_MAX = 12

export interface EtatParcours {
  /** Jour local `AAAA-MM-JJ`. Ne quitte jamais l'appareil. */
  premiere: string
  origine: Origine
  /** Jour local `AAAA-MM-JJ` de la dernière visite comptée. */
  derniere: string
}

export type Visite =
  | { geste: 'premiere_visite'; origine: Origine }
  | { geste: 'retour'; origine: Origine; semaine: number; absence: number }
  | null

/** `utm_source` reconnus, en minuscules. Le reste est `autre_site`. */
const UTM: Record<string, Origine> = {
  tiktok: 'tiktok',
  tt: 'tiktok',
  instagram: 'instagram',
  ig: 'instagram',
  insta: 'instagram',
  facebook: 'facebook',
  fb: 'facebook',
  pinterest: 'pinterest',
  reddit: 'reddit',
  youtube: 'youtube',
  google: 'google',
  bing: 'bing',
  liste: 'liste_recue',
  guide: 'guide',
}

/** Domaine du référent → provenance. Testé sur la fin du nom d'hôte. */
const REFERENTS: [string, Origine][] = [
  ['tiktok.com', 'tiktok'],
  ['instagram.com', 'instagram'],
  ['facebook.com', 'facebook'],
  ['fb.com', 'facebook'],
  ['messenger.com', 'facebook'],
  ['pinterest.com', 'pinterest'],
  ['pinterest.fr', 'pinterest'],
  ['pin.it', 'pinterest'],
  ['reddit.com', 'reddit'],
  ['youtube.com', 'youtube'],
  ['youtu.be', 'youtube'],
  ['bing.com', 'bing'],
  ['duckduckgo.com', 'autre_moteur'],
  ['qwant.com', 'autre_moteur'],
  ['ecosia.org', 'autre_moteur'],
  ['search.yahoo.com', 'autre_moteur'],
]

function hote(adresse: string): string | null {
  try {
    return new URL(adresse).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

function finitPar(h: string, domaine: string): boolean {
  return h === domaine || h.endsWith('.' + domaine)
}

/**
 * La provenance d'une arrivée, lue dans l'adresse d'ouverture et le
 * référent. Dans l'ordre : l'app des stores, le lien lui-même (invitation,
 * menu, `utm_source`), puis le site d'où l'on vient.
 */
export function lireOrigine(adresse: string, referent: string, natif: 'ios' | 'android' | null = null): Origine {
  if (natif) return natif === 'ios' ? 'app_ios' : 'app_android'

  let url: URL
  try {
    url = new URL(adresse)
  } catch {
    return 'direct'
  }
  if (/^#\/f\//.test(url.hash)) return 'invitation'
  if (/^#\/m\//.test(url.hash)) return 'menu_partage'

  const utm = url.searchParams.get('utm_source')?.trim().toLowerCase()
  if (utm) return UTM[utm] ?? 'autre_site'

  const h = referent ? hote(referent) : null
  if (!h) return 'direct'

  // Venu d'une page du site lui-même : un guide ou une fiche prérendue.
  if (h === url.hostname.toLowerCase().replace(/^www\./, '')) {
    const chemin = new URL(referent).pathname
    if (chemin.startsWith('/guides')) return 'guide'
    if (chemin.startsWith('/recette')) return 'fiche_recette'
    return 'direct'
  }
  // google.fr, google.com, google.co.uk… et l'app Google sur Android.
  if (/(^|\.)google\.[a-z.]+$/.test(h) || h === 'com.google.android.googlequicksearchbox') return 'google'
  for (const [domaine, origine] of REFERENTS) if (finitPar(h, domaine)) return origine
  return 'autre_site'
}

/** Jour local au format `AAAA-MM-JJ`. */
export function jourLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Jours entiers entre deux jours `AAAA-MM-JJ` (heure d'été comprise). */
export function joursEntre(de: string, a: string): number {
  const utc = (jour: string) => {
    const [y = 0, m = 1, j = 1] = jour.split('-').map(Number)
    return Date.UTC(y, m - 1, j)
  }
  return Math.round((utc(a) - utc(de)) / 86_400_000)
}

/** Semaine depuis la première visite : 0 la première semaine, plafonnée. */
export function semaineDepuis(premiere: string, aujourdhui: string): number {
  return Math.min(SEMAINE_MAX, Math.max(0, Math.floor(joursEntre(premiere, aujourdhui) / 7)))
}

/**
 * Une ouverture de l'app. Au plus un geste par jour et par appareil :
 * `premiere_visite` la toute première fois, `retour` un autre jour.
 * L'absence (jours depuis la visite précédente) est plafonnée à 30.
 */
export function avancerParcours(
  etat: EtatParcours | null,
  aujourdhui: string,
  origine: Origine,
): { etat: EtatParcours; visite: Visite } {
  if (!etat) {
    return {
      etat: { premiere: aujourdhui, origine, derniere: aujourdhui },
      visite: { geste: 'premiere_visite', origine },
    }
  }
  if (etat.derniere === aujourdhui) return { etat, visite: null }
  return {
    etat: { ...etat, derniere: aujourdhui },
    visite: {
      geste: 'retour',
      origine: etat.origine,
      semaine: semaineDepuis(etat.premiere, aujourdhui),
      absence: Math.min(30, Math.max(1, joursEntre(etat.derniere, aujourdhui))),
    },
  }
}

/** Un état relu du stockage, s'il a la bonne forme. */
export function validerParcours(brut: unknown): EtatParcours | null {
  if (!brut || typeof brut !== 'object') return null
  const { premiere, origine, derniere } = brut as Record<string, unknown>
  const jour = /^\d{4}-\d{2}-\d{2}$/
  if (typeof premiere !== 'string' || !jour.test(premiere)) return null
  if (typeof derniere !== 'string' || !jour.test(derniere)) return null
  if (!ORIGINES.includes(origine as Origine)) return null
  return { premiere, origine: origine as Origine, derniere }
}
