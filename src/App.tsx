import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import corpus from './data/recipes.json'
import type { BasketEntry, ListState, Onglet, Recipe, Verdict } from './types'
import { buildList, redimensionnerRecette } from './lib/aggregate'
import { appliquerPiment, reglageDe } from './lib/piment'
import { mettreAJourDepuisCorpus } from './lib/corpus'
import { cuisineRecemment, tousLesTags, type Historique } from './lib/propose'
import { estFavorite, favoris } from './lib/favoris'
import {
  ecrireBasket,
  ecrireCatalogue,
  lireBasket,
  lireCatalogue,
  lireCodeFoyer,
  lireFoyer,
  lireFoyerPrecedent,
  lireHistorique,
  lirePrenom,
  ecrirePrenom,
  marquerCuisine,
  oublierFoyerPrecedent,
  quitterFoyer,
  rejoindreFoyer,
  type FoyerPrecedent,
} from './lib/local'
import {
  ajouterRecette,
  ecrireHistoriqueFoyer,
  envoyerPatchListe,
  lireHistoriqueFoyer,
  lireListe,
  lireRecettes,
  appliquerMiseAJourCorpus,
  modifierRecette,
  semerCorpusInitial,
  supabase,
  supprimerRecette,
  suivreHistorique,
  suivreListe,
  suivreRecettes,
} from './lib/sync'
import { creerFoyerAvecCode, reclamerFoyer, reprendreFoyer, resoudreCode } from './lib/foyer'
import { mouvementReduit } from './lib/mouvement'
import { appliquerPatch, diffListe, ecrireAttente, fusionnerPatchs, lireAttente, type PatchListe } from './lib/patchListe'
import DetailRecette from './screens/DetailRecette'
import Propose from './screens/Propose'
import Panier from './screens/Panier'
import Liste from './screens/Liste'
import Cuisson from './screens/Cuisson'
import CuissonListe from './screens/CuissonListe'
import ModifierRecette from './screens/ModifierRecette'
import Bienvenue from './screens/Bienvenue'
import TourGuide from './components/TourGuide'
import BandeauMinuteur from './components/BandeauMinuteur'
import BandeauMiseAJour from './components/BandeauMiseAJour'
import InvitationMaison, { type EtatInvitation } from './components/InvitationMaison'
import MenuRecu from './components/MenuRecu'
import { ajouterMenu, lireMenu, type MenuRecu as Menu } from './lib/menuPartage'
import { lirePartage } from './lib/partageRecu'
import { lireInvitation, type Invitation } from './lib/invitation'
import BandeauIntegre from './components/BandeauIntegre'
import PanneauMinuteurs from './components/PanneauMinuteurs'
import { useMinuteurs } from './hooks/useMinuteurs'
import { ecouterClicNotification } from './lib/minuteurs'
import { NATIF, ecouterBoutonRetour, ecouterClicNotificationNative, suivreTailleTexteSysteme } from './lib/natif'
import { useMagasins } from './hooks/useMagasins'
import Reglages from './screens/Reglages'
import { usePlus } from './hooks/usePlus'
import Profil from './screens/Profil'
import Logo from './components/Logo'
import Icone from './components/Icone'
import { useEnLigne } from './hooks/useEnLigne'
import { useEtatSynchro } from './hooks/useEtatSynchro'
import { useMiseAJour } from './hooks/useMiseAJour'
import { useDecalageBarreOutils } from './hooks/useDecalageBarreOutils'
import { useEnteteDefilee } from './hooks/useEnteteDefilee'
import { useLangue } from './lib/i18n'
import { mesurer, suivreParcours } from './lib/mesure'
import { titreRecette } from './lib/traduireRecette'

const CORPUS: Recipe[] = corpus as Recipe[]

/**
 * Les recettes du corpus que ce foyer a déjà reçues, sur cet appareil.
 * Sert à ne pas remettre une recette que le foyer a supprimée (voir
 * mettreAJourDepuisCorpus). `null` : jamais noté ici.
 */
const cleCorpusVu = (foyer: string) => `fffood:corpus-vu:${foyer}`
function corpusVu(foyer: string): Set<string> | null {
  try {
    const brut = localStorage.getItem(cleCorpusVu(foyer))
    return brut ? new Set(JSON.parse(brut) as string[]) : null
  } catch {
    return null
  }
}
function memoriserCorpusVu(foyer: string, recettes: Recipe[]) {
  try {
    localStorage.setItem(cleCorpusVu(foyer), JSON.stringify(recettes.map((r) => r.id)))
  } catch {
    /* stockage plein ou refusé : on réessaiera au prochain lancement */
  }
}

/**
 * Un seul écran affiché à la fois, mais empilé plutôt que dans des
 * flags séparés : « reculer » devient « dépiler », que ce soit via un
 * bouton de l'appli ou le bouton retour du téléphone/navigateur. Sans
 * ça, l'appli n'a qu'une seule page dans l'historique du navigateur —
 * retour en sort directement au lieu de reculer d'un écran.
 */
type Vue =
  | { type: 'onglet'; onglet: Onglet }
  | { type: 'detail'; recipeId: string }
  | { type: 'edition'; recette: Recipe }
  | { type: 'cuisson'; recipeId: string }
  | { type: 'reglages' }
  | { type: 'profil' }

/**
 * Le nom d'un écran tel qu'il part dans la mesure : une valeur fixe par
 * type de vue, jamais l'identifiant de la recette ouverte.
 */
function nomEcran(vue: Vue): string {
  if (vue.type === 'onglet') return vue.onglet
  if (vue.type === 'detail') return 'fiche'
  if (vue.type === 'cuisson') return 'cuisson_recette'
  return vue.type
}

const ETAT_VIDE: ListState = { coche: {}, dejaPossede: {} }
const PILE_INITIALE: Vue[] = [{ type: 'onglet', onglet: 'propose' }]
const CLE_PILE = 'courses:pile'
// Par appareil, pas par foyer : une présentation déjà vue ici ne doit pas
// se redéclencher parce qu'on a rejoint un nouveau foyer sur ce téléphone.
const CLE_ONBOARDING_VU = 'fffood:onboarding-vu'

/**
 * Pull-to-refresh (Android/Chrome) et rechargement manuel restent
 * possibles — on ne bloque pas le geste. Mais un vrai rechargement
 * redémarre React de zéro : sans ça, on retomberait sur l'accueil à
 * chaque refresh. `sessionStorage` survit au rechargement (pas à la
 * fermeture de l'onglet, ce qui est très bien : une vraie nouvelle
 * session repart de l'accueil).
 */
function lirePileSauvegardee(): Vue[] {
  try {
    const brut = sessionStorage.getItem(CLE_PILE)
    if (!brut) return PILE_INITIALE
    const pile = (JSON.parse(brut) as Vue[]).filter(
      // « ajout » était un écran à lui seul ; il vit maintenant dans
      // « Proposer ». Une session rechargée après la mise à jour ne doit
      // pas rester bloquée sur une vue qui ne s'affiche plus.
      (vue) => (vue as { type?: string }).type !== 'ajout',
    )
    return Array.isArray(pile) && pile.length > 0 ? pile : PILE_INITIALE
  } catch {
    return PILE_INITIALE
  }
}

export default function App() {
  const { t, langue } = useLangue()
  useDecalageBarreOutils()
  useEnteteDefilee()
  const [pile, setPile] = useState<Vue[]>(lirePileSauvegardee)
  const vueActuelle = pile[pile.length - 1]!

  /**
   * Défilement mémorisé par profondeur de pile. Une SPA garde la
   * position de la page entre deux écrans : ouvrir une recette depuis
   * le bas de la grille arrivait au milieu de sa fiche, et revenir
   * repartait du haut du catalogue — deux fois le mauvais endroit.
   * Avancer remet donc en haut, reculer rend la place qu'on occupait.
   */
  const positions = useRef<number[]>([])

  /**
   * Deux passes : au moment où React vient de commiter, la hauteur du
   * document est encore parfois celle de l'écran qu'on quitte, et le
   * navigateur rogne le défilement demandé à ce maximum-là (revenir au
   * bas d'un long catalogue depuis une fiche courte atterrissait au
   * milieu). La seconde passe, une frame plus tard, tombe juste.
   */
  /**
   * La profondeur vit déjà dans l'état d'historique : on s'en sert comme
   * index plutôt que de lire `pile`, pour pouvoir noter la position
   * *avant* la navigation, hors de l'updater React. Le faire dedans
   * marchait par accident — sans `startViewTransition` (navigateur qui
   * ne l'a pas, ou « réduire les animations »), l'updater est différé et
   * s'exécutait après le retour en haut de page : on mémorisait zéro.
   */
  const profondeurActuelle = () =>
    (history.state as { profondeur?: number } | null)?.profondeur ?? 1

  const defilerVers = useCallback((y: number) => {
    window.scrollTo(0, y)
    if (y > 0) requestAnimationFrame(() => window.scrollTo(0, y))
  }, [])

  useEffect(() => {
    try {
      sessionStorage.setItem(CLE_PILE, JSON.stringify(pile))
    } catch {
      /* stockage plein ou navigation privée stricte : tant pis, juste pas de reprise au refresh */
    }
  }, [pile])

  // Transition d'écran native (View Transitions API) : zéro dépendance,
  // se désactive toute seule sur les navigateurs qui ne la supportent
  // pas (retombe sur `appliquer()` direct, comportement d'avant) et sur
  // « réduire les animations » (le CSS `prefers-reduced-motion` ne
  // couvre pas les pseudo-éléments ::view-transition-*, donc la garde
  // se fait ici). `flushSync` force le commit React synchrone attendu
  // par `startViewTransition` — sans lui, l'API capture l'ancien DOM
  // des deux côtés, avant que React n'ait appliqué le changement.
  const avecTransition = useCallback((direction: 'avant' | 'arriere', appliquer: () => void) => {
    const demarrer = (document as Document & { startViewTransition?: (cb: () => void) => void })
      .startViewTransition
    if (mouvementReduit() || !demarrer) {
      appliquer()
      return
    }
    document.documentElement.dataset.navDir = direction
    demarrer.call(document, () => flushSync(appliquer))
  }, [])

  // Avancer pousse une entrée dans l'historique du navigateur, avec la
  // profondeur qu'elle représente ; reculer (bouton de l'appli ou
  // bouton physique/navigateur) resynchronise `pile` sur cette
  // profondeur via `popstate` ci-dessous. Un seul chemin pour les
  // deux, jamais de pop direct de `pile` ailleurs — sinon la pile
  // React et l'historique du navigateur désynchronisent. La
  // profondeur (plutôt qu'un simple « dépiler un cran ») encaisse
  // aussi un retour qui saute plusieurs crans d'un coup — menu
  // d'historique en appui long sur Android, geste de bord iOS.
  const irVers = useCallback(
    (vue: Vue) => {
      positions.current[profondeurActuelle() - 1] = window.scrollY
      avecTransition('avant', () => {
        setPile((p) => {
          const suivante = [...p, vue]
          history.pushState({ profondeur: suivante.length }, '')
          return suivante
        })
        defilerVers(0)
      })
    },
    [avecTransition, defilerVers],
  )

  const reculer = useCallback(() => {
    history.back()
  }, [])

  useEffect(() => {
    const surRetour = (e: PopStateEvent) => {
      const profondeur = Math.max(1, (e.state as { profondeur?: number } | null)?.profondeur ?? 1)
      avecTransition('arriere', () => {
        setPile((p) => (profondeur < p.length ? p.slice(0, profondeur) : p))
        defilerVers(positions.current[profondeur - 1] ?? 0)
      })
    }
    window.addEventListener('popstate', surRetour)
    return () => window.removeEventListener('popstate', surRetour)
  }, [avecTransition, defilerVers])

  // Dans l'app Android, le bouton retour du téléphone recule dans la
  // pile au lieu de fermer l'app (voir `ecouterBoutonRetour`).
  useEffect(() => (NATIF ? ecouterBoutonRetour() : undefined), [])

  // iOS : la taille de texte choisie dans les réglages du téléphone.
  useEffect(() => {
    if (!NATIF) return
    void suivreTailleTexteSysteme()
    const auRetour = () => document.visibilityState === 'visible' && void suivreTailleTexteSysteme()
    document.addEventListener('visibilitychange', auRetour)
    return () => document.removeEventListener('visibilitychange', auRetour)
  }, [])

  const changerOnglet = useCallback(
    (cle: Onglet) => {
      if (vueActuelle.type === 'onglet' && vueActuelle.onglet === cle) return
      if (vueActuelle.type === 'onglet') {
        // Entre onglets, l'historique ne garde qu'un cran : « Proposer »,
        // puis l'onglet ouvert. Chaque bascule s'empilait, et le bouton
        // retour d'Android rejouait toutes les bascules avant de quitter.
        // Comme dans les apps Android à onglets : retour depuis un onglet
        // ramène à Proposer, et retour depuis Proposer quitte.
        const dessous = pile[pile.length - 2]
        if (cle === 'propose' && dessous?.type === 'onglet' && dessous.onglet === 'propose') {
          reculer()
          return
        }
        if (vueActuelle.onglet === 'propose') {
          irVers({ type: 'onglet', onglet: cle })
          return
        }
        // Sinon, l'onglet ouvert est remplacé (plus bas), sans nouveau cran.
      }
      // Depuis un écran plein page (détail, ajout, réglages…), le rail
      // desktop reste visible et ses boutons cliquables : basculer
      // d'onglet doit alors remplacer cet écran plutôt que l'empiler,
      // sinon « précédent » y ramènerait au lieu de reculer vers ce qui
      // était ouvert avant.
      avecTransition('avant', () => {
        setPile((p) => {
          const suivante = [...p.slice(0, -1), { type: 'onglet' as const, onglet: cle }]
          history.replaceState({ profondeur: suivante.length }, '')
          return suivante
        })
        defilerVers(0)
      })
    },
    [vueActuelle, pile, irVers, reculer, avecTransition, defilerVers],
  )

  /**
   * Ajouter une recette n'est plus un écran : c'est une section de
   * « Proposer », ouverte ici pour que le bouton du Panier puisse
   * changer d'onglet et la déplier du même geste.
   */
  const [ajoutOuvert, setAjoutOuvert] = useState(false)
  // Ajouter ses recettes est l'un des deux gestes de FFFood+ (voir usePlus).
  const { exiger } = usePlus()
  const ouvrirAjout = useCallback(() => {
    exiger('recettes', () => {
      setAjoutOuvert(true)
      changerOnglet('propose')
    })
  }, [changerOnglet, exiger])
  const basculerAjout = useCallback(
    (ouvert: boolean) => (ouvert ? exiger('recettes', () => setAjoutOuvert(true)) : setAjoutOuvert(false)),
    [exiger],
  )

  // Bascule d'onglet sans empiler d'entrée d'historique — utilisée par
  // la visite guidée pour amener le bon écran derrière chaque repère.
  // Une vraie navigation (`changerOnglet`) ferait reculer l'utilisateur
  // d'un cran par étape au lieu de refermer la visite.
  const forcerOnglet = useCallback((cle: Onglet) => {
    setPile((p) => {
      const dernier = p[p.length - 1]
      if (dernier?.type === 'onglet' && dernier.onglet === cle) return p
      return [...p.slice(0, -1), { type: 'onglet', onglet: cle }]
    })
  }, [])

  // Stockage refusé (cookies bloqués, certaines vues web) : la lecture lève
  // une exception, et l'app s'arrêtait à chaque lancement.
  const [onboardingVu, setOnboardingVu] = useState(() => {
    try {
      return localStorage.getItem(CLE_ONBOARDING_VU) === '1'
    } catch {
      return false
    }
  })
  const terminerOnboarding = useCallback(() => {
    try {
      localStorage.setItem(CLE_ONBOARDING_VU, '1')
    } catch {
      /* stockage plein ou navigation privée stricte : tant pis, la présentation se redéclenchera */
    }
    setOnboardingVu(true)
  }, [])
  // Rouvre la visite depuis Réglages sans toucher au drapeau déjà
  // enregistré : à la fin, `terminerOnboarding` le réécrit simplement à
  // la même valeur. On repart de l'onglet Proposer — la visite y
  // commence toujours — plutôt que de laisser l'écran Réglages ouvert
  // dessous. Retour en haut au passage, comme toute navigation : la
  // visite gèle le défilement, et repartir d'un écran Réglages défilé
  // laisserait le premier repère hors de vue sans moyen d'y descendre.
  const revoirOnboarding = useCallback(() => {
    setPile([{ type: 'onglet', onglet: 'propose' }])
    defilerVers(0)
    setOnboardingVu(false)
  }, [defilerVers])

  /**
   * Au clavier ou au lecteur d'écran, changer d'écran ne déplaçait pas
   * le focus : il restait sur le bouton d'un écran désormais démonté,
   * donc renvoyé au début du document, et la lecture ne disait pas où
   * on venait d'arriver. On le pose sur le titre de l'écran — pas
   * pendant la visite guidée, dont la carte a ses propres boutons.
   */
  const premierRendu = useRef(true)
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false
      return
    }
    if (!onboardingVu) return
    const titre = document.querySelector('h1')
    if (!titre) return
    titre.tabIndex = -1
    titre.focus({ preventScroll: true })
  }, [vueActuelle, onboardingVu])

  const [historique, setHistorique] = useState<Historique>({ derniereFois: {}, verdicts: {} })
  const [foyer, setFoyer] = useState<string | null>(null)
  const [codeFoyer, setCodeFoyer] = useState<string | null>(null)
  const [foyerCharge, setFoyerCharge] = useState(false)
  // La maison quittée sur cet appareil : lue à l'amorçage comme le reste,
  // elle n'est offerte que par l'écran d'accueil.
  const [foyerPrecedent, setFoyerPrecedent] = useState<FoyerPrecedent | null>(null)

  // Un écran vu par changement d'écran : l'adresse ne bouge pas (voir
  // lib/mesure.ts), c'est donc le seul moyen de savoir où l'on va. Rien
  // tant qu'on est sur l'accueil (déjà compté par `accueil_vu`) ni
  // pendant la visite guidée, qui fait défiler les onglets elle-même.
  const ecran = nomEcran(vueActuelle)
  const ecranPrecedent = useRef<string | null>(null)
  useEffect(() => {
    if (!foyer || !onboardingVu || ecranPrecedent.current === ecran) return
    mesurer('ecran_vu', { ecran, depuis: ecranPrecedent.current ?? 'ouverture' })
    ecranPrecedent.current = ecran
  }, [ecran, foyer, onboardingVu])
  // Arrivé par un lien d'invitation : de quoi dire où l'on est, ou
  // demander avant de quitter sa maison (voir InvitationMaison).
  const [invitation, setInvitation] = useState<(Invitation & { etat: EtatInvitation }) | null>(null)
  // Un menu reçu par lien (`#/m/…`, voir lib/menuPartage.ts), en attente
  // du geste qui le met dans le panier.
  const [menuRecu, setMenuRecu] = useState<Menu | null>(null)
  // Une recette partagée vers FFFood depuis une autre app (voir
  // lib/partageRecu.ts) : l'adresse, ou une chaîne vide quand le partage
  // n'en contenait pas. Elle vit le temps que la section d'ajout reste ouverte.
  const [lienPartage, setLienPartage] = useState<string | null>(null)
  const [prenom, setPrenom] = useState('')
  const [etatListe, setEtatListe] = useState<ListState>(ETAT_VIDE)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  // Le catalogue à l'écran vient-il du foyer, ou n'est-ce qu'une
  // amorce (copie locale, corpus embarqué) en attendant Supabase ?
  // Porte le foyer concerné, pas un simple booléen : au changement de
  // maison, le rendu qui suit a encore les plats de la précédente.
  const [catalogueDe, setCatalogueDe] = useState<string | null>(null)
  const catalogueConfirme = foyer !== null && catalogueDe === foyer
  const enLigne = useEnLigne()
  const { etat: etatSynchro } = useEtatSynchro()
  // L'en-tête s'agrandit pour loger la pastille « hors ligne » ou « synchro
  // bloquée » (styles.css) au lieu de la laisser recouvrir le titre.
  useEffect(() => {
    document.documentElement.dataset.horsLigne = !enLigne || etatSynchro === 'refuse' ? 'true' : 'false'
  }, [enLigne, etatSynchro])

  // Le service worker garde l'app utilisable hors ligne, mais fige la
  // version installée : sans ce qui suit, un déploiement ne se voyait
  // qu'après avoir vidé les données du navigateur.
  const miseAJour = useMiseAJour()
  const [majRepoussee, setMajRepoussee] = useState(false)

  /**
   * Les minuteurs vivent ici, pas dans l'écran de cuisson : on en lance
   * un précisément pour aller faire autre chose, et jusqu'ici quitter
   * cet écran les effaçait tous. Ils suivent donc l'app entière — un
   * bandeau les rappelle sur tous les écrans, et ils survivent au
   * rechargement (voir lib/minuteurs.ts).
   */
  const minuteurs = useMinuteurs()

  // Les magasins du foyer : combien d'arrêts, et quel rayon dans lequel.
  // Un seul magasin par défaut — la liste n'est alors qu'une suite de
  // rayons (voir lib/magasins.ts).
  const magasins = useMagasins()
  const [panneauMinuteurs, setPanneauMinuteurs] = useState(false)

  // Quand ça sonne, le panneau s'ouvre tout seul, où qu'on soit dans
  // l'app. Sur `.length` et non sur le tableau : refermer le panneau
  // pendant que ça sonne encore ne doit pas le rouvrir aussitôt.
  const nombreQuiSonnent = minuteurs.sonnent.length
  useEffect(() => {
    if (nombreQuiSonnent > 0) setPanneauMinuteurs(true)
  }, [nombreQuiSonnent])

  // Toucher la notification d'un minuteur ramène ici : le service worker
  // focalise la fenêtre (ou la rouvre), et nous dit d'ouvrir le panneau —
  // y compris s'il avait été refermé pendant que ça sonnait encore.
  useEffect(() => {
    const ouvrir = () => setPanneauMinuteurs(true)
    return NATIF ? ecouterClicNotificationNative(ouvrir) : ecouterClicNotification(ouvrir)
  }, [])

  // Le panier n'a pas d'état à lui : il fait partie de la liste du foyer.
  // Une seule source de vérité, une seule écriture réseau — impossible que
  // le panier et les cases cochées partent chacun de leur côté.
  const basket = etatListe.panier ?? []

  // Amorçage : local d'abord, réseau ensuite. L'app est utilisable
  // avant que Supabase ait répondu. Sans foyer connu (premier
  // lancement sur cet appareil, ni lien ni stockage local), on ne
  // crée plus de foyer en douce — l'écran Bienvenue le demande
  // explicitement, pour éviter les foyers orphelins créés par
  // inadvertance (un par appareil/navigateur ouvert sans lien).
  // `foyerCharge` distingue « pas encore lu » de « vraiment absent »,
  // pour ne pas flasher Bienvenue le temps que IndexedDB réponde.
  useEffect(() => {
    // La provenance se lit sur l'adresse d'arrivée, avant que les
    // `replaceState` plus bas n'en effacent l'invitation ou le menu.
    void suivreParcours(location.href, document.referrer)
    void (async () => {
      try {
        const panier = await lireBasket()
        setEtatListe((prec) => ({ ...prec, panier }))
        setHistorique(await lireHistorique())
        setPrenom(await lirePrenom())
        const invite = lireInvitation(location.hash)
        const partage = lirePartage(location.pathname, location.search)
        if (partage) {
          // `/partage/` n'est qu'une porte d'entrée : on revient à l'adresse
          // de l'app, sans la requête — un rechargement ne doit pas relancer
          // l'import.
          history.replaceState(history.state, '', '/')
          // Importer une recette, c'est en ajouter une : réservé à FFFood+
          // dans les apps des stores (ouvert partout ailleurs).
          exiger('recettes', () => {
            setLienPartage(partage.url ?? '')
            setAjoutOuvert(true)
          })
          mesurer('partage_recu', { adresse: partage.url ? 1 : 0 })
        }
        const menu = lireMenu(location.hash)
        if (menu) {
          // Comme une invitation : lu une fois, puis retour à l'adresse de
          // l'app. `/menu/` n'existe que pour l'aperçu du lien.
          history.replaceState(history.state, '', location.pathname.replace(/^\/menu\/?/, '/') + location.search)
          setMenuRecu(menu)
          mesurer('menu_ouvert', { plats: menu.plats.length })
        }
        const { foyer: lu, arrivee } = await lireFoyer(invite?.foyer ?? null)
        setFoyer(lu)
        if (invite) {
          // Lu une fois pour toutes : un rechargement, ou un départ de la
          // maison plus tard, ne doit pas y ramener par ce vieux fragment.
          // `/rejoindre/` n'existe que pour l'aperçu du lien : on revient à
          // l'adresse de l'app.
          history.replaceState(history.state, '', location.pathname.replace(/^\/rejoindre\/?/, '/') + location.search)
          if (arrivee === 'nouvelle') {
            setInvitation({ ...invite, etat: 'bienvenue' })
            mesurer('foyer_rejoint', { voie: 'invitation' })
          } else if (arrivee === 'autreMaison') {
            setInvitation({ ...invite, etat: 'confirmer' })
          }
        }
        setCodeFoyer(await lireCodeFoyer())
        setFoyerPrecedent(await lireFoyerPrecedent())
      } finally {
        // Quoi qu'il arrive à la lecture locale : sans ce `finally`,
        // un seul rejet laissait `foyerCharge` à `false`, et le
        // `return null` plus bas devenait un écran blanc définitif.
        // `lib/local.ts` neutralise déjà l'absence de stockage ; ceci
        // couvre le reste — l'app démarre, quitte à ne rien retrouver.
        setFoyerCharge(true)
      }
    })()
  }, [])

  const creer = useCallback(async () => {
    const { id, code } = await creerFoyerAvecCode()
    await rejoindreFoyer(id, code)
    setFoyer(id)
    setCodeFoyer(code)
    mesurer('foyer_cree')
  }, [])

  const rejoindre = useCallback(async (code: string) => {
    const id = await resoudreCode(code)
    if (!id) return false
    await rejoindreFoyer(id, code)
    setFoyer(id)
    setCodeFoyer(code)
    // `rejoindreFoyer` vient peut-être de noter la maison qu'on quitte
    // (bascule depuis Réglages) ou d'effacer la note (retour dans celle
    // d'où l'on venait) : on relit plutôt que de deviner.
    setFoyerPrecedent(await lireFoyerPrecedent())
    mesurer('foyer_rejoint', { voie: 'code' })
    return true
  }, [])

  /**
   * Entrer par un lien de partage collé dans l'écran d'accueil. Le code
   * court reste inconnu : la table `foyers` n'est pas lisible et aucune
   * fonction ne le rend depuis un UUID. Réglages n'affichera donc pas de
   * code à partager — exactement comme pour un foyer ouvert en suivant le
   * lien `#/f/<uuid>`, qui n'en rapportait pas davantage.
   */
  const rejoindreParLien = useCallback(async (id: string) => {
    if (!(await reclamerFoyer(id))) return false
    await rejoindreFoyer(id)
    setFoyer(id)
    setCodeFoyer(null)
    setFoyerPrecedent(await lireFoyerPrecedent())
    mesurer('foyer_rejoint', { voie: 'lien' })
    return true
  }, [])

  const reprendre = useCallback(async () => {
    if (!foyerPrecedent) return false
    const id = await reprendreFoyer(foyerPrecedent)
    if (!id) return false
    // `rejoindreFoyer` efface la note de reprise quand on rentre là d'où
    // l'on venait ; l'état local suit.
    await rejoindreFoyer(id, foyerPrecedent.code ?? undefined)
    setFoyer(id)
    setCodeFoyer(foyerPrecedent.code)
    setFoyerPrecedent(await lireFoyerPrecedent())
    mesurer('foyer_rejoint', { voie: 'reprise' })
    return true
  }, [foyerPrecedent])

  const oublierPrecedent = useCallback(() => {
    setFoyerPrecedent(null)
    void oublierFoyerPrecedent()
  }, [])

  const quitter = useCallback(async () => {
    await quitterFoyer()
    // Écrite par `quitterFoyer` juste au-dessus : sans cette relecture,
    // l'écran d'accueil qui suit ne proposerait de revenir qu'au
    // prochain lancement.
    setFoyerPrecedent(await lireFoyerPrecedent())
    setFoyer(null)
    setCodeFoyer(null)
    setRecipes([])
    setCatalogueDe(null)
    // Sans ça, la liste et le panier de l'ancien foyer restent en mémoire
    // et seraient réécrits dans le prochain foyer rejoint.
    setEtatListe(ETAT_VIDE)
    setHistorique({ derniereFois: {}, verdicts: {} })
    // Reset direct plutôt que `reculer()` : on quitte le foyer entier,
    // pas juste l'écran réglages — l'écran Bienvenue qui suit ne fait
    // de toute façon pas partie de cette pile.
    setPile([{ type: 'onglet', onglet: 'propose' }])
  }, [])

  const rejoindreDepuisReglages = useCallback(
    async (code: string) => {
      const ok = await rejoindre(code)
      if (ok) reculer()
      return ok
    },
    [rejoindre, reculer],
  )

  const rejoindreLienDepuisReglages = useCallback(
    async (id: string) => {
      const ok = await rejoindreParLien(id)
      if (ok) reculer()
      return ok
    },
    [rejoindreParLien, reculer],
  )

  // Le panier arrive avec la liste. Tant que le foyer n'en a pas publié
  // un (ligne `listes` créée avant que le panier ne soit partagé), on
  // garde celui d'ici : sinon rejoindre un foyer viderait le panier en
  // cours de constitution.
  /**
   * Ce qui n'est pas encore arrivé dans Supabase (voir lib/patchListe.ts) :
   * `attente` attend le réseau, `enVol` est parti sans réponse encore.
   * Tout état reçu de l'autre téléphone est réappliqué sous les deux —
   * sans ça, une case cochée hors ligne disparaissait dès que l'autre
   * touchait à quoi que ce soit, et ne lui parvenait jamais.
   */
  const attente = useRef<PatchListe | null>(null)
  const enVol = useRef<PatchListe | null>(null)
  const etatComplet = useRef<ListState>(ETAT_VIDE)
  etatComplet.current = etatListe

  const appliquerDistant = useCallback((distant: ListState) => {
    let etat = distant
    if (enVol.current) etat = appliquerPatch(etat, enVol.current)
    if (attente.current) etat = appliquerPatch(etat, attente.current)
    setEtatListe((local) => ({ ...etat, panier: etat.panier ?? local.panier }))
  }, [])

  const vider = useCallback(async () => {
    if (!foyer || enVol.current || !attente.current) return
    const patch = attente.current
    enVol.current = patch
    attente.current = null
    ecrireAttente(foyer, null)
    const ok = await envoyerPatchListe(foyer, patch, etatComplet.current)
    enVol.current = null
    if (!ok) {
      // Remis devant ce qui a pu s'accumuler pendant l'envoi.
      attente.current = attente.current ? fusionnerPatchs(patch, attente.current) : patch
      ecrireAttente(foyer, attente.current)
    } else if (attente.current) {
      void vider()
    }
  }, [foyer])

  const envoyerListe = useCallback(
    (patch: PatchListe) => {
      if (!foyer) return
      attente.current = fusionnerPatchs(attente.current, patch)
      ecrireAttente(foyer, attente.current)
      void vider()
    },
    [foyer, vider],
  )

  /**
   * Relire ce qui a pu changer pendant qu'on n'écoutait pas. Le temps réel
   * ne rejoue pas les changements faits pendant que le téléphone dormait
   * ou que le réseau était coupé : sans cette relecture, on retrouvait en
   * magasin la liste d'il y a dix minutes.
   */
  const relire = useCallback(async () => {
    if (!foyer) return
    await vider()
    const distant = await lireListe(foyer)
    if (distant) appliquerDistant(distant)
    const historiqueDistant = await lireHistoriqueFoyer(foyer)
    if (historiqueDistant) setHistorique(historiqueDistant)
  }, [foyer, vider, appliquerDistant])

  useEffect(() => {
    if (!foyer) return
    attente.current = lireAttente(foyer)
    // `null` = lecture refusée (voir lib/sync.ts). On ne l'applique pas :
    // écraser la liste locale avec un état vide décocherait tout à
    // l'écran, et la prochaine case cochée publierait ce vide.
    void relire()
    return suivreListe(foyer, appliquerDistant)
  }, [foyer, relire, appliquerDistant])

  useEffect(() => {
    const auRetour = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void relire()
    }
    document.addEventListener('visibilitychange', auRetour)
    window.addEventListener('online', auRetour)
    return () => {
      document.removeEventListener('visibilitychange', auRetour)
      window.removeEventListener('online', auRetour)
    }
  }, [relire])

  // Copie hors ligne du panier : au rayon sans réseau, la liste doit
  // quand même pouvoir se calculer. On n'écrit qu'une fois le local
  // relu, sinon le premier rendu (panier vide) l'effacerait.
  useEffect(() => {
    if (foyerCharge) void ecrireBasket(basket)
  }, [foyerCharge, basket])

  // Le catalogue vit entièrement dans Supabase. Un foyer tout neuf
  // (aucune ligne dans `recettes`) est peuplé une fois avec le corpus
  // de départ ; les foyers déjà semés se contentent de le lire. Sans
  // Supabase configuré, on retombe sur le corpus en mémoire — l'app
  // reste utilisable, juste sans synchro.
  //
  // Attendre Supabase avant d'afficher quoi que ce soit laissait l'écran
  // vide plusieurs secondes à chaque lancement. On amorce donc tout de
  // suite : la dernière copie reçue sur cet appareil, ou à défaut le
  // corpus embarqué (premier lancement sur ce foyer). La réponse du
  // réseau remplace l'amorce, quelle qu'elle soit, dès qu'elle arrive.
  useEffect(() => {
    if (!foyer) return
    if (!supabase) {
      setRecipes(CORPUS)
      return
    }
    let recu = false
    let annule = false
    const recevoir = (recettes: Recipe[]) => {
      if (annule) return
      recu = true
      setRecipes(recettes)
      setCatalogueDe(foyer)
    }
    setRecipes(CORPUS)
    void lireCatalogue(foyer).then((copie) => {
      if (copie && copie.length > 0 && !recu && !annule) setRecipes(copie)
    })
    void (async () => {
      try {
        const existantes = await lireRecettes(foyer)
        if (existantes.length === 0) {
          recevoir(await semerCorpusInitial(foyer, CORPUS))
          memoriserCorpusVu(foyer, CORPUS)
          return
        }
        // Foyer déjà semé : sa copie du corpus date du jour de sa
        // création. On lui apporte ce qui a changé depuis, sans toucher
        // aux recettes qu'il a retouchées (voir lib/corpus.ts).
        const maj = mettreAJourDepuisCorpus(existantes, CORPUS, corpusVu(foyer))
        recevoir(maj.catalogue)
        if (maj.aModifier.length > 0 || maj.aAjouter.length > 0) {
          await appliquerMiseAJourCorpus(foyer, maj.aModifier, maj.aAjouter)
        }
        memoriserCorpusVu(foyer, CORPUS)
      } catch (e) {
        // Lecture ou semis refusé (policy, réseau) : on garde l'amorce
        // plutôt qu'un catalogue vide. L'app reste entièrement
        // utilisable — proposer, panier, liste, cuisson — et rien n'est
        // écrit dans le foyer tant que la lecture ne repasse pas.
        console.warn(`Catalogue du foyer indisponible, copie locale ou corpus embarqué affiché : ${e}`)
      }
    })()
    const desabonner = suivreRecettes(foyer, recevoir)
    return () => {
      annule = true
      desabonner()
    }
  }, [foyer])

  // Ce qui vient du foyer (lecture, temps réel, ajouts et retouches faits
  // ici) devient la copie du prochain lancement. Jamais l'amorce : le
  // corpus embarqué n'est pas le catalogue de ce foyer.
  useEffect(() => {
    if (foyer && catalogueConfirme) void ecrireCatalogue(foyer, recipes)
  }, [foyer, catalogueConfirme, recipes])

  /**
   * `/#/r/<id>` ouvre directement une fiche. C'est le lien que portent
   * les pages prérendues du catalogue (`scripts/prerender.mjs`) : sans
   * lui, quelqu'un qui arrive sur « Mapo tofu » depuis un moteur de
   * recherche atterrissait dans l'app sur la grille entière, à
   * rechercher le plat qu'il venait de lire.
   *
   * On passe par `irVers` plutôt que par la pile initiale pour que
   * l'entrée d'historique existe — le bouton retour doit ramener au
   * catalogue, pas sortir de l'app. D'où l'attente du catalogue chargé,
   * puis le nettoyage du fragment : un rechargement ne doit pas
   * rouvrir la fiche par-dessus l'écran où on en était.
   */
  const detailOuvertDepuisUrl = useRef(false)
  useEffect(() => {
    if (detailOuvertDepuisUrl.current || recipes.length === 0) return
    const recipeId = location.hash.match(/^#\/r\/([a-z0-9-]+)$/i)?.[1]
    if (!recipeId) return
    // Une recette absente de l'amorce peut encore arriver avec le
    // catalogue du foyer : on n'abandonne qu'une fois celui-ci reçu.
    // Sans Supabase, le corpus embarqué est le catalogue définitif.
    if (supabase && !catalogueConfirme && !recipes.some((r) => r.id === recipeId)) return
    detailOuvertDepuisUrl.current = true
    history.replaceState(history.state, '', location.pathname + location.search)
    if (recipes.some((r) => r.id === recipeId)) {
      mesurer('fiche_ouverte', { source: 'lien' })
      irVers({ type: 'detail', recipeId })
    } else {
      // Recette supprimée par le foyer, ou lien abîmé : on le dit, plutôt
      // que d'atterrir sur le catalogue sans un mot.
      setFicheIntrouvable(true)
    }
  }, [recipes, catalogueConfirme, irVers])
  const [ficheIntrouvable, setFicheIntrouvable] = useState(false)
  useEffect(() => {
    if (!ficheIntrouvable) return
    const minuterie = setTimeout(() => setFicheIntrouvable(false), 6000)
    return () => clearTimeout(minuterie)
  }, [ficheIntrouvable])

  // L'historique suit le même chemin que la liste : il vit dans le
  // foyer. Le local sert d'amorce hors ligne et de repli tant que
  // Supabase n'a pas répondu.
  useEffect(() => {
    if (!foyer) return
    void lireHistoriqueFoyer(foyer).then((distant) => {
      if (distant) setHistorique(distant)
    })
    return suivreHistorique(foyer, setHistorique)
  }, [foyer])

  const rejoindreMinuteur = useCallback(
    (recipeId: string) => {
      setPanneauMinuteurs(false)
      // Déjà sur ce plat : refermer suffit, empiler un second écran de
      // cuisson du même plat n'apporterait qu'un « précédent » de plus.
      if (vueActuelle.type === 'cuisson' && vueActuelle.recipeId === recipeId) return
      irVers({ type: 'cuisson', recipeId })
    },
    [vueActuelle, irVers],
  )

  const majListe = useCallback(
    (suivant: ListState) => {
      const patch = diffListe(etatListe, suivant)
      setEtatListe(suivant)
      etatComplet.current = suivant
      if (patch) envoyerListe(patch)
    },
    [etatListe, envoyerListe],
  )

  const majBasket = useCallback(
    (suivant: BasketEntry[]) => majListe({ ...etatListe, panier: suivant }),
    [etatListe, majListe],
  )

  /**
   * Vider le panier vide aussi la liste : ce sont les deux faces de la
   * même décision de foyer (« on mange ça » → « il faut acheter ça ») : ils repartent
   * de zéro ensemble, en une seule écriture réseau. Les cases cochées
   * comptent autant que le panier — leur clé est le nom de
   * l'ingrédient, stable d'une semaine à l'autre, donc les garder
   * ferait démarrer la liste suivante à moitié cochée.
   *
   * `panier: []` explicite plutôt que `ETAT_VIDE` : l'application d'un
   * état distant garde le panier local quand le champ est absent (une
   * ligne `listes` d'avant le partage du panier), donc un panier
   * simplement omis ne se viderait pas sur l'autre téléphone.
   */
  const viderPanier = useCallback(() => {
    mesurer('panier_vide', { plats: basket.length })
    majListe({ coche: {}, dejaPossede: {}, items: [], panier: [] })
  }, [majListe, basket.length])

  const ajouter = useCallback(
    async (recette: Recipe) => {
      if (!foyer) throw new Error(t('app.foyerNonInitialiseReessayez'))
      await ajouterRecette(foyer, recette)
      mesurer('recette_collee', { ingredients: recette.ingredients.length, etapes: recette.etapes.length })
      setRecipes((prec) => [...prec, recette])
    },
    [foyer],
  )

  const modifier = useCallback(
    async (recette: Recipe) => {
      if (!foyer) throw new Error(t('app.foyerNonInitialise'))
      await modifierRecette(foyer, recette)
      mesurer('recette_modifiee')
      setRecipes((prec) => prec.map((r) => (r.id === recette.id ? recette : r)))
    },
    [foyer],
  )

  const supprimer = useCallback(
    async (recipeId: string) => {
      if (!foyer) return
      await supprimerRecette(foyer, recipeId)
      mesurer('recette_supprimee')
      setRecipes((prec) => prec.filter((r) => r.id !== recipeId))
      majBasket(basket.filter((e) => e.recipeId !== recipeId))
      reculer()
    },
    [foyer, basket, majBasket, reculer],
  )

  const verdict = useCallback(
    async (recipeId: string, v: Verdict) => {
      mesurer('cuisson_terminee', { verdict: v })
      const suivant = await marquerCuisine(recipeId, v)
      setHistorique(suivant)
      if (foyer) void ecrireHistoriqueFoyer(foyer, suivant)
    },
    [foyer],
  )

  // `recipes` compte autant que `basket` : le catalogue arrive après coup
  // (lecture Supabase, puis temps réel). Sans lui dans les dépendances, la
  // liste reste celle calculée sur un catalogue vide au premier rendu.
  const items = useMemo(() => buildList(basket, recipes), [basket, recipes])

  // Les photos ne sont plus toutes préchargées (voir vite.config.ts) :
  // celles des plats de la semaine se chargent dès qu'ils entrent au
  // panier, pour être là en cuisine même sans réseau.
  useEffect(() => {
    if (!navigator.onLine) return
    for (const e of basket) {
      const image = recipes.find((r) => r.id === e.recipeId)?.image
      if (image) new Image().src = image
    }
  }, [basket, recipes])

  // Lecture d'IndexedDB : quelques dizaines de millisecondes en général,
  // beaucoup plus sur un vieux téléphone qui sort de veille. Rendre `null`
  // laissait un cadre crème vide sans rien dire. Le repère ne se montre
  // qu'au bout d'un quart de seconde (retard porté par le CSS) : en deçà,
  // il ne ferait que clignoter au lancement.
  if (!foyerCharge) {
    return (
      <div className="attente" role="status" aria-label={t('app.chargement')}>
        <Logo className="accueil-sceau" taille={68} />
      </div>
    )
  }

  if (!foyer) {
    // Arrivé par le bouton « Ouvrir dans FFFood » d'une page recette :
    // le fragment `#/r/<id>` est encore là (il ne se nettoie qu'une fois
    // le catalogue chargé, voir plus haut), et l'accueil peut promettre
    // ce plat-là plutôt qu'un catalogue en général.
    const idAttendu = location.hash.match(/^#\/r\/([a-z0-9-]+)$/i)?.[1]
    const attendue = idAttendu ? CORPUS.find((r) => r.id === idAttendu) : undefined
    return (
      <Bienvenue
        recetteAttendue={attendue ? titreRecette(attendue, langue) : null}
        menuAttendu={menuRecu && { plats: menuRecu.plats.length, de: menuRecu.de }}
        onCreer={creer}
        onRejoindre={rejoindre}
        onRejoindreLien={rejoindreParLien}
        precedent={foyerPrecedent}
        onReprendre={reprendre}
        onOublierPrecedent={oublierPrecedent}
      />
    )
  }

  const panneau = panneauMinuteurs && minuteurs.liste.length > 0 && (
    <PanneauMinuteurs
      liste={minuteurs.liste}
      maintenant={minuteurs.maintenant}
      onFermer={() => setPanneauMinuteurs(false)}
      onRetirer={minuteurs.retirer}
      onToutRetirer={() => {
        minuteurs.toutRetirer()
        setPanneauMinuteurs(false)
      }}
      onRejoindre={rejoindreMinuteur}
    />
  )

  if (vueActuelle.type === 'cuisson') {
    const recette = recipes.find((r) => r.id === vueActuelle.recipeId)
    if (recette) {
      // Les doses suivent les parts retenues dans le panier, pas celles
      // écrites au catalogue — sinon la liste de courses et le mode
      // cuisson racontent deux quantités différentes pour le même plat.
      const entree = basket.find((e) => e.recipeId === recette.id)
      const portionsCible = entree?.portions ?? recette.portions
      // Le piquant aussi : la dose choisie sur la fiche est celle qu'on cuisine.
      const { recette: aCuisiner, piment } = appliquerPiment(
        redimensionnerRecette(recette, portionsCible),
        reglageDe(entree),
      )
      return (
        <>
          <Cuisson
            recette={aCuisiner}
            pimentAPart={piment?.aPart ? piment : undefined}
            minuteurs={minuteurs}
            onOuvrirMinuteurs={() => setPanneauMinuteurs(true)}
            onVerdict={async (v) => {
              await verdict(recette.id, v)
              reculer()
            }}
            onQuitter={reculer}
          />
          {panneau}
        </>
      )
    }
  }

  const onglet = vueActuelle.type === 'onglet' ? vueActuelle.onglet : 'propose'
  const estOnglet = vueActuelle.type === 'onglet'

  // Écrans plein page (détail, ajout/édition, profil) : sur mobile ils
  // restent immersifs comme avant (le CSS masque le rail en dessous de
  // 900px via `data-sous-ecran`), mais sur desktop le rail d'onglets et
  // les repères globaux (réglages, hors ligne) sont le squelette
  // permanent de l'appli — les perdre en ouvrant « Ajouter une recette »
  // se lisait comme un plantage plutôt qu'une navigation normale.
  let ecranPleinePage: React.ReactNode = null
  if (vueActuelle.type === 'edition') {
    const { recette } = vueActuelle
    ecranPleinePage = (
      <ModifierRecette
        recette={recette}
        titresExistants={recipes.map((r) => r.titre)}
        tagsConnus={tousLesTags(recipes)}
        onEnregistrer={modifier}
        onQuitter={reculer}
      />
    )
  } else if (vueActuelle.type === 'detail') {
    const recette = recipes.find((r) => r.id === vueActuelle.recipeId)
    if (recette) {
      ecranPleinePage = (
        <DetailRecette
          recette={recette}
          portions={basket.find((e) => e.recipeId === recette.id)?.portions ?? recette.portions}
          dansPanier={basket.some((e) => e.recipeId === recette.id)}
          favori={estFavorite(recette, historique)}
          piment={reglageDe(basket.find((e) => e.recipeId === recette.id))}
          onBasculerPanier={(portions, piment) =>
            majBasket(
              basket.some((e) => e.recipeId === recette.id)
                ? basket.filter((e) => e.recipeId !== recette.id)
                : [...basket, { recipeId: recette.id, portions, ...(piment ? { piment } : {}) }],
            )
          }
          onPiment={(piment) =>
            majBasket(
              basket.map((e) => {
                if (e.recipeId !== recette.id) return e
                const { piment: _ancien, ...reste } = e
                return piment ? { ...reste, piment } : reste
              }),
            )
          }
          onPortions={(portions) =>
            majBasket(basket.map((e) => (e.recipeId === recette.id ? { ...e, portions } : e)))
          }
          onCuisiner={() => irVers({ type: 'cuisson', recipeId: recette.id })}
          onModifier={() => irVers({ type: 'edition', recette })}
          onSupprimer={() => supprimer(recette.id)}
          onFermer={reculer}
        />
      )
    }
  } else if (vueActuelle.type === 'profil') {
    ecranPleinePage = (
      <Profil
        prenom={prenom}
        onPrenom={(p) => {
          setPrenom(p)
          void ecrirePrenom(p)
        }}
        collection={favoris(recipes, historique)}
        historique={historique}
        onDetail={(recipeId) => {
          mesurer('fiche_ouverte', { source: 'profil' })
          irVers({ type: 'detail', recipeId })
        }}
        onAjouter={ouvrirAjout}
        onFermer={reculer}
      />
    )
  } else if (vueActuelle.type === 'reglages') {
    ecranPleinePage = (
      <Reglages
        magasins={magasins.config}
        onMagasins={magasins.definir}
        codeFoyer={codeFoyer}
        foyer={foyer}
        prenom={prenom}
        miseAJour={miseAJour}
        onRejoindre={rejoindreDepuisReglages}
        onRejoindreLien={rejoindreLienDepuisReglages}
        onQuitter={quitter}
        onFermer={reculer}
        onRevoirPresentation={revoirOnboarding}
      />
    )
  }

  // Réglages fait exception : ce n'est pas un écran immersif mais un
  // lieu de l'app comme un autre, d'où l'on doit pouvoir repartir vers
  // n'importe quel onglet sans passer par « retour ».
  const sousEcran = ecranPleinePage !== null && vueActuelle.type !== 'reglages'
  // Les plats du menu reçu que ce catalogue connaît : le lien ne porte
  // que des recettes du corpus, mais une maison a pu en supprimer.
  const platsMenu = menuRecu?.plats.filter((p) => recipes.some((r) => r.id === p.recipeId)) ?? []
  // Arrivé par un menu, la visite attend : sa première étape demande de
  // choisir un plat, alors que le bandeau du menu en propose déjà cinq.
  // Accepter le menu fait ce que la visite apprend (un panier, donc une
  // liste) et la clôt ; la refuser la laisse se jouer normalement.
  // Même chose pour une recette partagée depuis une autre app : la visite
  // couvrirait l'import qu'on vient de demander.
  const visiteEnCours = !onboardingVu && estOnglet && platsMenu.length === 0 && lienPartage === null

  return (
    <div
      data-sous-ecran={sousEcran ? 'true' : undefined}
      data-minuteur={minuteurs.liste.length > 0 ? 'true' : undefined}
    >
      {vueActuelle.type !== 'reglages' && vueActuelle.type !== 'profil' && (
        <button
          className="bouton-rond-discret bouton-profil-global"
          onClick={() => irVers({ type: 'profil' })}
          aria-label={t('app.profil')}
        >
          <Icone nom="profil" taille={20} />
        </button>
      )}
      {vueActuelle.type !== 'reglages' && (
        <button
          className="bouton-rond-discret bouton-reglages-global"
          onClick={() => irVers({ type: 'reglages' })}
          aria-label={t('app.reglages')}
          data-tour="reglages"
        >
          <Icone nom="menu" taille={20} />
        </button>
      )}

      {/* Deux pannes, une seule pastille — elles ne peuvent pas être vraies
          en même temps de façon utile, et deux bandeaux empilés en haut
          d'écran se marchent dessus. Hors ligne d'abord : c'est le cas
          normal en magasin, et il explique à lui seul pourquoi rien ne
          remonte. Le refus de synchro, lui, survient réseau présent et ne
          se rattrapera pas tout seul. */}
      {!enLigne ? (
        <p className="pastille-hors-ligne" role="status">
          <Icone nom="alerte" taille={16} /> {t('app.horsLigne')}
        </p>
      ) : (
        etatSynchro === 'refuse' && (
          <button
            className="pastille-hors-ligne pastille-synchro"
            onClick={() => irVers({ type: 'reglages' })}
          >
            <Icone nom="alerte" taille={16} /> {t('app.synchroRefusee')}
          </button>
        )
      )}

      {ficheIntrouvable && (
        <p className="avis-flottant" role="status" onClick={() => setFicheIntrouvable(false)}>
          {t('app.ficheIntrouvable')}
        </p>
      )}

      {/* La visite guidée est modale et couvre l'écran : le bandeau y
          serait visible mais pas cliquable. Elle ne se joue de toute
          façon qu'à la première ouverture, sur une version fraîche. */}
      {miseAJour.disponible && !majRepoussee && !visiteEnCours && (
        <BandeauMiseAJour
          onAppliquer={miseAJour.appliquer}
          onPlusTard={() => setMajRepoussee(true)}
        />
      )}

      {invitation && !visiteEnCours && (
        <InvitationMaison
          etat={invitation.etat}
          de={invitation.de}
          onRejoindre={async () => {
            const ok = await rejoindreParLien(invitation.foyer)
            if (ok) setInvitation(null)
            return ok
          }}
          onFermer={() => {
            if (invitation.etat === 'confirmer') mesurer('invitation_refusee')
            setInvitation(null)
          }}
        />
      )}

      {menuRecu && platsMenu.length > 0 && !visiteEnCours && (
        <MenuRecu
          de={menuRecu.de}
          titres={platsMenu.map((p) => {
            const r = recipes.find((x) => x.id === p.recipeId)
            return r ? titreRecette(r, langue) : ''
          })}
          onAjouter={() => {
            const suivant = ajouterMenu(basket, platsMenu)
            mesurer('menu_ajoute', { plats: platsMenu.length, nouveaux: suivant.length - basket.length })
            majBasket(suivant)
            setMenuRecu(null)
            if (!onboardingVu) terminerOnboarding()
            changerOnglet('panier')
          }}
          onFermer={() => {
            mesurer('menu_refuse')
            setMenuRecu(null)
          }}
        />
      )}

      {ecranPleinePage ?? (
        <>
          {onglet === 'propose' && (
            <Propose
              recipes={recipes}
              historique={historique}
              basket={basket}
              onBasket={majBasket}
              onDetail={(recipeId) => {
                mesurer('fiche_ouverte', { source: 'catalogue' })
                irVers({ type: 'detail', recipeId })
              }}
              onAjouterRecette={ajouter}
              ajoutOuvert={ajoutOuvert}
              onAjoutOuvert={(ouvert) => {
                basculerAjout(ouvert)
                if (!ouvert) setLienPartage(null)
              }}
              lienPartage={lienPartage}
              onVersPanier={() => changerOnglet('panier')}
              // Pas pendant la visite guidée : elle mesure la position du
              // premier plat, et un bandeau qui s'insère au-dessus la
              // décalerait. Il apparaît juste après.
              bandeau={!visiteEnCours && <BandeauIntegre foyer={foyer} />}
            />
          )}

          {onglet === 'panier' && (
            <Panier
              recipes={recipes}
              basket={basket}
              historique={historique}
              onBasket={majBasket}
              onVersPropose={() => changerOnglet('propose')}
              onDetail={(recipeId) => {
                mesurer('fiche_ouverte', { source: 'panier' })
                irVers({ type: 'detail', recipeId })
              }}
              onVersListe={() => changerOnglet('liste')}
              onAjouterRecette={ouvrirAjout}
              onViderPanier={viderPanier}
              prenom={prenom}
            />
          )}

          {onglet === 'liste' && (
            <Liste
              items={items}
              etat={etatListe}
              onEtat={majListe}
              // Le premier plat qui reste à faire, pas le premier du
              // panier : une fois le curry cuisiné lundi, l'annoncer
              // encore mercredi comme « prochaine cuisson » est faux.
              prochaineCuisson={
                basket
                  .map((e) => recipes.find((r) => r.id === e.recipeId))
                  .find((r): r is Recipe => !!r && !cuisineRecemment(historique, r.id)) ?? null
              }
              magasins={magasins.config}
              onVersCuisson={() => changerOnglet('cuisson')}
              onVersReglages={() => irVers({ type: 'reglages' })}
              onVersPropose={() => changerOnglet('propose')}
              foyer={foyer}
              prenom={prenom}
            />
          )}

          {onglet === 'cuisson' && (
            <CuissonListe
              recipes={recipes}
              basket={basket}
              historique={historique}
              onCuisiner={(recipeId) => irVers({ type: 'cuisson', recipeId })}
              onVersPropose={() => changerOnglet('propose')}
            />
          )}
        </>
      )}

      {/* Hors mode cuisson : le minuteur reste sous les yeux, au-dessus
          de la barre d'onglets. Les boutons flottants des écrans lui
          cèdent la place (voir `[data-minuteur]` dans styles.css). */}
      <BandeauMinuteur
        liste={minuteurs.liste}
        maintenant={minuteurs.maintenant}
        sonne={minuteurs.sonnent.length > 0}
        onOuvrir={() => setPanneauMinuteurs(true)}
        variante="global"
      />

      {panneau}

      <nav className="onglets">
        {(
          [
            ['propose', 'etoile', t('app.proposer')],
            ['panier', 'panier', t('panier.titre')],
            ['liste', 'liste', t('app.liste')],
            ['cuisson', 'marmite', t('app.cuisson')],
          ] as const
        ).map(([cle, icone, label]) => (
          <button
            key={cle}
            data-tour={`nav-${cle}`}
            onClick={() => changerOnglet(cle)}
            aria-current={estOnglet && onglet === cle ? 'page' : undefined}
            // Le nombre de plats passe du libellé à une pastille sur
            // l'icône ; le nom accessible, lui, le garde en toutes lettres.
            aria-label={cle === 'panier' && basket.length ? t('app.panier', { n: basket.length }) : undefined}
          >
            {/* L'icône vit dans sa propre pastille : c'est elle que la
                sélection colore, pas le bouton entier (voir styles.css). */}
            <span className="onglet-pastille">
              <Icone nom={icone} taille={22} />
              {cle === 'panier' && basket.length > 0 && (
                // La clé change avec le nombre : React remonte la
                // pastille, et son animation de rebond rejoue à chaque
                // plat ajouté ou retiré, où qu'on soit dans l'app.
                <span className="onglet-compteur" key={basket.length} aria-hidden="true">
                  {basket.length}
                </span>
              )}
            </span>
            {label}
          </button>
        ))}
      </nav>

      {visiteEnCours && (
        <TourGuide
          ongletActuel={onglet}
          nbPanier={basket.length}
          onOnglet={forcerOnglet}
          onTerminer={terminerOnboarding}
        />
      )}
    </div>
  )
}
