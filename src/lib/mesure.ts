/**
 * Mesure d'usage : quels gestes sont réellement faits dans l'app.
 *
 * Le compteur de pages ne dit rien ici : l'app est une SPA d'une seule
 * URL, et les 391 « pages vues » relevées sur 51 sessions étaient toutes
 * `/` — un changement d'écran passe par `history.pushState`, que le script
 * compte comme une page. On mesure donc des gestes, pas des pages — et
 * chaque changement d'écran devient lui-même un geste, `ecran_vu`, avec
 * l'écran d'arrivée et celui d'où l'on vient (voir `nomEcran` dans App).
 *
 * Trois règles tenues par ce module :
 *
 * 1. Aucun contenu d'utilisateur ne sort. Jamais un titre de recette, un
 *    nom d'ingrédient, un code de foyer ni un UUID — que des compteurs et
 *    des valeurs choisies dans une liste fermée. Ce qu'on veut savoir,
 *    c'est « la liste a été générée », pas « les Dupont mangent du tofu ».
 * 2. L'absence du script n'est pas une erreur. Hors ligne, bloqueur de
 *    pub, script pas encore chargé : la fonction ne fait rien et n'émet
 *    aucun bruit dans la console.
 * 3. Un échec de mesure n'interrompt jamais un geste. Le `try` est là pour
 *    ça : cocher un produit en rayon ne peut pas échouer à cause d'une
 *    statistique.
 *
 * Chaque geste porte en plus, une fois le parcours lu (voir `parcours.ts`),
 * la provenance de l'appareil (`origine`, liste fermée) et la semaine
 * depuis sa première visite (`semaine`, 0 à 12). C'est ce qui permet de
 * répondre, dans Rybbit, à « les gens venus de TikTok génèrent-ils une
 * liste en 2e semaine ? » — l'empreinte de Rybbit, renouvelée chaque jour,
 * ne le peut pas.
 */

import { Capacitor } from '@capacitor/core'
import { ecrireParcours, lireParcours } from './local'
import type { Origine } from './parcours'
import { avancerParcours, jourLocal, lireOrigine, semaineDepuis } from './parcours'

type Valeur = string | number

interface Rybbit {
  event?: (nom: string, proprietes?: Record<string, Valeur>) => void
}

/** Les gestes qui valent d'être comptés, et eux seuls. */
export type Geste =
  | 'premiere_visite'
  | 'retour'
  | 'recette_importee'
  | 'accueil_vu'
  | 'ecran_vu'
  | 'creation_echouee'
  | 'foyer_cree'
  | 'foyer_rejoint'
  | 'invitation_envoyee'
  | 'invitation_refusee'
  | 'menu_partage'
  | 'menu_ouvert'
  | 'menu_ajoute'
  | 'menu_refuse'
  | 'partage_recu'
  | 'visite_terminee'
  | 'visite_passee'
  | 'fiche_ouverte'
  | 'piquant_choisi'
  | 'plat_ajoute_au_panier'
  | 'plat_retire_du_panier'
  | 'liste_generee'
  | 'tri_termine'
  | 'liste_envoyee'
  | 'courses_terminees'
  | 'cuisson_commencee'
  | 'cuisson_reprise'
  | 'cuisson_terminee'
  | 'minuteur_lance'
  | 'recette_collee'
  | 'offre_vue'
  | 'offre_fermee'
  | 'abonnement_pris'
  | 'achats_restaures'
  | 'donnees_effacees'
  | 'recette_modifiee'
  | 'recette_partagee'
  | 'recette_supprimee'
  | 'panier_vide'
  | 'langue_changee'

/** Ajouté à chaque geste une fois connu ; vide avant (premier rendu). */
let contexte: { origine: Origine; semaine: number } | null = null

export function fixerParcours(origine: Origine, semaine: number): void {
  contexte = { origine, semaine }
}

/**
 * Le script Rybbit est chargé en `defer` : les gestes de l'amorçage
 * (première visite, accueil) peuvent le précéder. On les garde alors
 * quelques secondes plutôt que de les perdre ; au-delà, tant pis — c'est
 * un bloqueur, ou l'appareil est hors ligne.
 */
const attente: [Geste, Record<string, Valeur> | undefined][] = []
const ATTENTE_MAX = 20
let relance: ReturnType<typeof setTimeout> | null = null
let essais = 0

function rybbit(): Rybbit | undefined {
  return (window as Window & { rybbit?: Rybbit }).rybbit
}

function vider(): void {
  relance = null
  const r = rybbit()
  if (r?.event) {
    for (const [geste, proprietes] of attente.splice(0)) r.event(geste, proprietes)
    return
  }
  if (++essais > 20) {
    attente.length = 0
    return
  }
  relance = setTimeout(vider, 500)
}

export function mesurer(geste: Geste, proprietes?: Record<string, Valeur>): void {
  try {
    const complet = contexte ? { ...contexte, ...proprietes } : proprietes
    const r = rybbit()
    if (r?.event && attente.length === 0) {
      r.event(geste, complet)
      return
    }
    if (attente.length < ATTENTE_MAX) attente.push([geste, complet])
    if (!relance && essais <= 20) relance = setTimeout(vider, 500)
  } catch {
    /* une statistique ne fait pas échouer un geste */
  }
}

/**
 * À chaque ouverture de l'app : lit le parcours de l'appareil, compte
 * `premiere_visite` ou `retour` (au plus un par jour), puis attache
 * provenance et semaine à tous les gestes qui suivent.
 */
export async function suivreParcours(adresse: string, referent: string): Promise<void> {
  try {
    const plateforme = Capacitor.getPlatform()
    const natif = plateforme === 'ios' || plateforme === 'android' ? plateforme : null
    const aujourdhui = jourLocal(new Date())
    const { etat, visite } = avancerParcours(await lireParcours(), aujourdhui, lireOrigine(adresse, referent, natif))
    fixerParcours(etat.origine, semaineDepuis(etat.premiere, aujourdhui))
    if (visite) {
      await ecrireParcours(etat)
      const { geste, ...proprietes } = visite
      mesurer(geste, proprietes)
    }
  } catch {
    /* une statistique ne fait pas échouer l'amorçage */
  }
}
