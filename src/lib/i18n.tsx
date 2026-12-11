import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Langue = 'fr' | 'en'

const CLE_LANGUE = 'fffood:langue'

export type Dico = { [cle: string]: string | Dico | Dico[] }

const fr: Dico = {
  plus: {
    titre: 'Votre cuisine, votre maison',
    fermer: "Fermer l'offre",
    raison: {
      recettes: 'Ajoutez vos recettes à côté des nôtres',
      foyer: 'Faites les courses à deux, sur la même liste',
    },
    avantage: {
      recettes: {
        titre: 'Vos propres recettes',
        texte:
          "Ajoutez-en autant que vous voulez, depuis un lien, une IA ou à la main. Elles rejoignent le catalogue, le panier et la liste comme les autres.",
      },
      foyer: {
        titre: 'Le foyer partagé',
        texte:
          "Invitez qui fait les courses avec vous : une seule liste, cochée en direct sur chaque téléphone. Les personnes invitées rejoignent gratuitement.",
      },
    },
    toujoursGratuit:
      'Toujours gratuit, sans abonnement : toutes les recettes du catalogue, le panier, la liste de courses, la cuisson pas à pas et les minuteurs.',
    chargement: 'Chargement des formules…',
    indisponible: "Les formules n'ont pas pu être chargées depuis le store. Vérifiez la connexion.",
    reessayer: 'Réessayer',
    formules: 'Formules',
    formule: { annuelle: 'Annuel', mensuelle: 'Mensuel', aVie: 'À vie', autre: 'Abonnement' },
    economie: '−{{pct}} %',
    periode: { DAY: '/ jour', WEEK: '/ semaine', MONTH: '/ mois', YEAR: '/ an', LIFETIME: 'une fois' },
    duree: { DAY: '{{n}} jours', WEEK: '{{n}} semaine(s)', MONTH: '{{n}} mois', YEAR: '{{n}} an(s)' },
    essaiInclus: '{{duree}} gratuits pour commencer',
    commencerEssai: "Essayer gratuitement {{duree}}",
    sAbonner: "S'abonner — {{prix}}",
    acheterAVie: 'Acheter à vie — {{prix}}',
    conditionsAVie:
      "{{prix}}, payé une seule fois sur votre compte du store. Pas d'abonnement : rien ne se renouvelle, FFFood+ reste ouvert sur ce compte.",
    achatEnCours: 'Paiement en cours…',
    resumeEssai: 'Gratuit {{duree}}, puis {{prix}}. Résiliable à tout moment.',
    resumePrix: '{{prix}}. Résiliable à tout moment.',
    conditionsEssai:
      "Gratuit pendant {{duree}}, puis {{prix}}, prélevé sur votre compte du store à la fin de l'essai. Résiliez avant la fin de l'essai pour ne rien payer.",
    conditions: '{{prix}}, prélevé sur votre compte du store à la confirmation.',
    resiliation:
      "L'abonnement se renouvelle automatiquement sauf résiliation au moins 24 h avant la fin de la période en cours. Gérez-le ou résiliez-le à tout moment dans les réglages de votre compte App Store ou Google Play.",
    enAttente: "Achat en attente d'approbation. FFFood+ s'activera dès qu'il sera validé.",
    sansDroit: "Le paiement est passé, mais FFFood+ ne s'est pas encore activé. Touchez « Restaurer mes achats » dans un instant.",
    erreurAchat: "L'achat n'a pas abouti. Rien n'a été prélevé ; vous pouvez réessayer.",
    rienARestaurer: 'Aucun abonnement actif trouvé sur ce compte du store.',
    erreurRestauration: 'La restauration a échoué. Vérifiez la connexion et réessayez.',
    restaurer: 'Restaurer mes achats',
    restaurationEnCours: 'Restauration…',
    cgu: "Conditions d'utilisation",
    confidentialite: 'Confidentialité',
  },
  foyer: {
    sessionImpossible:
      "Impossible d'ouvrir une session avec le serveur. Si vous administrez ce site : activez les connexions anonymes dans Supabase (Authentication → Providers → Anonymous sign-ins).",
    creationImpossible: "La maison n'a pas pu être créée.",
  },
  reglages: {
    plusTitre: 'FFFood+',
    plusActif: 'Votre abonnement FFFood+ est actif : vos recettes et le foyer partagé sont ouverts. Merci !',
    plusInactif: 'Ajoutez vos propres recettes et invitez qui partage la maison.',
    plusVoirOffre: "Voir l'offre FFFood+",
    plusGerer: 'Gérer mon abonnement',
    codeReserve: 'Partager la maison avec quelqu\'un fait partie de FFFood+.',
    conditionsTitre: "Conditions d'utilisation",
    conditionsTexte: "Ce que l'app fait, ce que couvre FFFood+ et comment résilier.",
    conditionsLien: 'Lire les conditions',
    effacerTitre: 'Effacer mes données',
    effacerTexte:
      "Retire cet appareil du foyer, efface du serveur les données du foyer si vous en êtes le dernier membre, et remet l'app à zéro. Un abonnement FFFood+ n'est pas résilié pour autant : il se gère dans votre compte App Store ou Google Play.",
    effacerBouton: 'Effacer mes données…',
    effacerConfirmation:
      "Tout effacer ? La liste, le panier, les recettes ajoutées et l'historique disparaissent de cet appareil, et du serveur si personne d'autre n'est dans le foyer. C'est définitif.",
    effacerConfirmer: 'Tout effacer',
    effacerEnCours: 'Effacement…',
    effacerErreur: "L'effacement sur le serveur a échoué : rien n'a été retiré. Vérifiez la connexion et réessayez.",
    donneesTitre:
      "Données & vie privée",
    donneesTexte:
      "Ce qui reste sur ce téléphone, ce qui est partagé dans le foyer, et ce que voit la mesure d'audience.",
    donneesLien:
      "Lire la page",
    synchroTitre:
      'Synchro bloquée',
    synchroTexte:
      "Le réseau répond, mais le serveur refuse les écritures : cet appareil garde tout en local, l'autre téléphone ne voit rien. À vérifier côté Supabase — les policies de la table, la réplication temps réel, et que la clé du fichier .env est la bonne.",
    titre: 'Réglages',
    fermer: 'Fermer les réglages',
    langue: 'Langue',
    installerTitre: 'Installer sur le téléphone',
    installerTexte:
      "Installée, l'app garde vos recettes et votre liste accessibles sans réseau — au rayon surgelés, c'est la différence entre une liste et un écran blanc.",
    installerBouton: 'Installer FFFood',
    installerOrdinateur: "Sur ordinateur : l'icône d'installation dans la barre d'adresse.",
    partager: 'Partager',
    ecranAccueil: "Sur l'écran d'accueil",
    ajouterEcranAndroid: "Installer l'application",
    magasinsTitre: 'Vos magasins',
    magasinsTexte:
      "La liste suit les rayons du magasin. Si vous prenez vos légumes au marché et le reste au supermarché, ajoutez un second magasin : la liste se coupe en deux, un arrêt après l'autre, dans l'ordre où vous les faites.",
    magasinPrincipal: 'Mon magasin',
    magasinSansNom: 'Autre magasin',
    nomDuMagasin: 'Nom du magasin {{n}}',
    ajouterMagasin: 'Ajouter un magasin',
    supprimerMagasin: 'Supprimer {{nom}}',
    monterMagasin: 'Faire {{nom}} plus tôt',
    routageTitre: 'Où prenez-vous quoi ?',
    routageTexte: 'Les rayons non réglés vont au premier magasin.',
    ouPrendreRayon: 'Magasin pour le rayon {{rayon}}',
    decouvrirTitre: "Découvrir l'app",
    decouvrirTexte: 'Revoir la présentation des fonctionnalités et comment les utiliser.',
    revoirPresentation: 'Revoir la présentation',
    votreFoyer: 'Votre foyer',
    codeAPartager: 'Code à partager',
    codeAPartagerAide:
      "Donnez-le à qui partage cette maison : il l'entre sur son écran d'accueil, et vous tenez la même liste.",
    copierCode: 'Copier le code',
    codeCopie: 'Copié',
    inviter: "Inviter quelqu'un",
    inviterAide: 'Envoyez le lien de la maison par message : un toucher suffit pour partager la même liste.',
    lienCopie: 'Lien copié',
    partageInactif:
      "Le partage n'est pas configuré sur cette installation : l'app fonctionne seule sur cet appareil.",
    rejoindreAutreFoyer: 'Rejoindre un autre foyer',
    rejoindreAutreFoyerTexte:
      'Change la maison que vous partagez — vos recettes et votre liste actuelles resteront accessibles avec leur propre code.',
    codeLabel: 'Code du foyer à rejoindre',
    codeIndice: "Six caractères, ou collez le lien de partage qu'on vous a envoyé.",
    codeErreurIntrouvable: 'Code introuvable, vérifiez-le.',
    codeErreurReseau: 'La recherche a échoué. Vérifiez votre connexion et réessayez.',
    lienSansFoyer: 'Ce lien ne mène à aucune maison. Collez-le en entier.',
    lienIntrouvable: 'Ce lien ne mène à aucune maison connue : elle a peut-être été supprimée.',
    confirmerCode: 'Rejoindre la maison {{code}} ?',
    confirmerLien: 'Rejoindre la maison de ce lien ?',
    confirmerGarde:
      "Vos recettes et votre liste actuelles resteront accessibles avec leur propre code, que l'écran d'accueil proposera pour y revenir.",
    recherche: 'Recherche…',
    rejoindre: 'Rejoindre',
    quitterFoyer: 'Quitter ce foyer',
    quitterConfirmation: 'Quitter ce foyer sur cet appareil ? {{code}}',
    quitterConfirmationCode:
      "Son code ({{code}}) restera proposé sur l'écran d'accueil pour y revenir.",
    annuler: 'Annuler',
    quitter: 'Quitter',
    quitterTexte: 'Retour à l\'écran d\'accueil, pour en créer un nouveau ou en rejoindre un autre par code.',
    quitterFoyerBouton: 'Quitter le foyer',
    aPropos: 'À propos',
    versionTitre: "Version de l'app",
    versionTexte:
      "L'app se met à jour toute seule : au démarrage, elle vérifie s'il y a du neuf et l'installe. Ce bouton force la vérification tout de suite.",
    versionInstallee: 'Version installée',
    majInstaller: 'Installer la nouvelle version',
    majVerification: 'Vérification…',
    majAJour: 'Vous avez la dernière version',
    majVerifier: 'Vérifier les mises à jour',
    reinstallerLien: "Un souci d'affichage ? Réinstaller la dernière version",
    reinstallerLabel: 'Confirmer la réinstallation',
    reinstallerConfirmation:
      "Recharger l'app depuis le réseau ? Vos recettes, votre panier et votre liste sont conservés.",
    reinstallerBouton: 'Recharger',
    creditsPhoto: 'Crédits photo',
    creditsPhotoTexte: 'Les photos des plats sont de leurs auteurs, sous licence Creative Commons ou Unsplash.',
    voirListe: 'Voir la liste',
  },
  bienvenue: {
    partageInactif:
      "Le partage n'est pas configuré sur cette installation : l'app fonctionne seule sur cet appareil.",
    // Le problème du soir, biffé plutôt que résolu à coups d'arguments :
    // la question ne se pose plus, elle est raturée. `reponse` porte le
    // ton (« réglé », pas « nous proposons des solutions »).
    question: "Qu'est-ce qu'on mange ce soir ?",
    reponse: 'Décidé.',
    intro: 'Décider les repas de la semaine, en tirer la liste, et cuisiner. À deux, sans compte.',
    // Trois gestes, dans l'ordre où l'app les propose (voir la barre
    // d'onglets) : choisir des plats, s'en servir pour la liste de
    // courses, puis cuisiner. Nouveau venu, on ne sait pas encore que
    // « Proposer » cache un panier ou que « Liste » sort du panier.
    commentTitre: 'Comment ça marche',
    etapeProposerTitre: 'Choisissez des plats',
    etapeProposerTexte: 'Piochez dans le catalogue, ou collez vos propres recettes.',
    etapeListeTitre: 'La liste se fait seule',
    etapeListeTexte: 'Les ingrédients de vos plats, regroupés par rayon.',
    etapeCuisineTitre: 'Cuisinez, étape par étape',
    etapeCuisineTexte: 'Minuteurs intégrés, et une note pour retrouver ce que vous avez aimé.',
    ou: 'ou',
    creation: 'Création…',
    // L'action principale ne parle pas de « maison » : un visiteur venu
    // d'une vidéo veut voir des plats, pas fonder un foyer. Elle crée la
    // maison quand même — c'est elle qui porte le panier et la liste —,
    // le mot arrive plus tard, là où il sert (le partage).
    voirLesRecettes: 'Voir les recettes',
    catalogue: 'Parcourir le catalogue sans créer de maison',
    voirLaRecette: 'Voir la recette',
    recetteAttendue: 'Votre recette vous attend : {{titre}}',
    ctaNote: 'Gratuit, sans compte, sans pub.',
    jaiUnCode: "On m'a donné un code",
    navigateurIntegre:
      "Vous êtes dans le navigateur de l'app {{app}}. Tout marche ici, mais pour retrouver votre semaine plus tard, ouvrez FFFood dans Safari ou Chrome (menu ⋯ puis « Ouvrir dans le navigateur »).",
    creerMaMaison: 'Créer ma maison',
    creerAide: 'Une maison neuve, avec un code à donner à qui la partagera.',
    creerErreur: "La maison n'a pas pu être créée. Vérifiez votre connexion et réessayez.",
    rejoindreAvecCode: 'Rejoindre une maison',
    rejoindreAide: 'Celle de quelqu\'un d\'autre : sa liste, ses recettes, son historique.',
    codeLabel: 'Code du foyer à rejoindre',
    codeIndice: 'Six caractères, ou collez le lien de partage qu\'on vous a envoyé.',
    codeErreurIntrouvable: 'Code introuvable, vérifiez-le.',
    codeErreurReseau: 'La recherche a échoué. Vérifiez votre connexion et réessayez.',
    lienSansFoyer: 'Ce lien ne mène à aucune maison. Collez-le en entier.',
    lienIntrouvable: "Ce lien ne mène à aucune maison connue : elle a peut-être été supprimée.",
    recherche: 'Recherche…',
    rejoindre: 'Rejoindre',
    repriseTitre: 'Votre maison précédente',
    repriseSansCode: 'Ouverte par lien',
    repriseAide:
      'Vous l\'avez quittée, mais elle existe toujours : vos recettes et votre liste vous y attendent.',
    repriseBouton: 'Y revenir',
    repriseEnCours: 'Retour…',
    repriseOublier: 'Oublier cette maison',
    repriseIntrouvable: "Cette maison est introuvable : elle a peut-être été supprimée.",
    repriseErreur: 'Le retour a échoué. Vérifiez votre connexion et réessayez.',
  },
  integre: {
    // Bandeau posé dans l'app quand elle tourne dans la vue web d'une app
    // sociale (voir lib/navigateurIntegre.ts) : ce qu'on y fait n'existe
    // pas dans Safari ou Chrome. Le lien de la maison est la seule chose
    // qui traverse — le copier, c'est emporter sa semaine.
    texte: "Vous êtes dans {{app}} : votre semaine reste ici. Pour la retrouver dans Safari ou Chrome, emportez le lien de votre maison.",
    copier: 'Copier le lien',
    copie: 'Lien copié, collez-le dans votre navigateur',
    fermer: 'Masquer',
  },
  invitation: {
    // Arrivée par un lien d'invitation (voir components/InvitationMaison.tsx).
    bienvenueDe: 'Bienvenue dans la maison de {{de}} !',
    bienvenue: 'Bienvenue dans cette maison partagée !',
    bienvenueTexte: 'La liste de courses, le panier et les recettes sont les mêmes pour tous ceux qui y sont : cochez un produit, il est coché chez les autres.',
    compris: 'Compris',
    confirmerDe: '{{de}} vous invite dans sa maison.',
    confirmer: 'Ce lien vous invite dans une autre maison.',
    confirmerTexte: "Vous y partagerez sa liste de courses. Votre maison actuelle n'est pas supprimée, vous pourrez y revenir.",
    rejoindre: 'Rejoindre',
    rester: 'Rester dans la mienne',
  },
  inviter: {
    titre: 'Rejoins ma maison FFFood',
    messageDe: "{{de}} t'invite à partager sa liste de courses sur FFFood : on choisit les repas de la semaine, la liste se fait toute seule et se coche à plusieurs. Gratuit, sans compte : {{lien}}",
    message: "Je t'invite à partager ma liste de courses sur FFFood : on choisit les repas de la semaine, la liste se fait toute seule et se coche à plusieurs. Gratuit, sans compte : {{lien}}",
    copierAMain: "Lien d'invitation à copier",
  },
  menu: {
    // Le menu du panier envoyé à quelqu'un (voir lib/menuPartage.ts).
    titrePartage: 'Mon menu de la semaine',
    messageDe: "{{de}} te propose son menu de la semaine sur FFFood : {{plats}}. Ouvre le lien, les plats arrivent dans ton panier et la liste de courses se fait toute seule. Gratuit, sans compte : {{lien}}",
    message: "Mon menu de la semaine sur FFFood : {{plats}}. Ouvre le lien, les plats arrivent dans ton panier et la liste de courses se fait toute seule. Gratuit, sans compte : {{lien}}",
    etAutres: ' et {{n}} autre{{s}}',
    copierAMain: 'Lien du menu à copier',
    envoyer: 'Envoyer ce menu à quelqu\'un',
    envoyerTexte: 'Ces plats arrivent dans son panier, avec la liste de courses qui va avec.',
    lienCopie: 'Lien du menu copié',
    // Arrivée par un lien de menu (voir components/MenuRecu.tsx).
    recuDe: '{{de}} vous propose son menu : {{n}} plat{{s}}.',
    recu: 'On vous propose un menu : {{n}} plat{{s}}.',
    ajouter: 'Ajouter à mon panier',
    nonMerci: 'Non merci',
    attenduDe: '{{de}} vous a envoyé son menu : {{n}} plat{{s}}',
    attendu: 'Un menu de {{n}} plat{{s}} vous attend',
    voirLeMenu: 'Voir le menu',
  },
  placeholders: {
    // La légende de l'assiette dessinée qui remplace une photo absente
    // (voir `VignettePlaceholder`). Un clin d'œil au dessin et une
    // invitation à cuisiner, jamais une moquerie : les anciennes
    // formules riaient du plat (« en cours de digestion », « se
    // resservir » avec les mains) ou s'excusaient de la photo ratée —
    // pas ce qu'on veut lire sous une recette, ni voir sur une capture.
    // Courtes : la légende tient sur une ligne. Chacune reste attachée à
    // la même recette d'un rendu à l'autre (voir `phraseRecette` dans
    // lib/identite.ts). Objet plutôt que tableau : `i18n.test.ts` traite
    // un tableau comme une liste de sous-dictionnaires (voir
    // `onboarding`), pas de simples chaînes.
    sansPhoto: {
      '0': 'Croquée à la main.',
      '1': 'Dessinée ici, dégustée chez vous.',
      '2': 'Sa photo, ce sera la vôtre.',
      '3': 'Elle sera plus belle dans la vôtre.',
      '4': 'Le vrai rendu : chez vous, ce soir.',
      '5': 'Servie au crayon, en attendant.',
      '6': 'Son portrait arrive bientôt.',
      '7': 'Une assiette à imaginer.',
      '8': 'Dessinée avec gourmandise.',
      '9': 'Au crayon ici, à table chez vous.',
      '10': 'La photo attend son tour.',
      '11': 'Un avant-goût, en couleurs.',
    },
  },
  propose: {
    titre: 'Proposer',
    rechercheLabel: 'Chercher un plat ou un ingrédient',
    recherchePlaceholder: 'Un plat, un ingrédient…',
    effacerRecherche: 'Effacer la recherche',
    filtres: 'Filtres',
    toutEffacer: 'Tout effacer',
    barrePanierUn: '1 plat',
    rangeeRapide: 'Vite fait ce soir',
    rangeeRapideSous: '30 min ou moins',
    rangeeFavoris: 'Vos favoris',
    toutLeCatalogue: 'Tout le catalogue',
    barrePanier: '{{n}} plats',
    barrePanierParts: '{{n}} parts',
    voirPanier: 'Voir le panier',
    favoris: 'Favoris',
    favori: 'Favori',
    aucunFavori:
      "Pas encore de favori. Une recette y entre quand vous l'ajoutez vous-même, ou quand vous répondez « À refaire » après l'avoir cuisinée.",
    minutesMax: '≤ {{n}} min',
    temps: 'Temps',
    tempsTous: 'Tous',
    plusDeFiltres: 'Plus de filtres',
    moinsDeFiltres: 'Moins de filtres',
    groupesTags: {
      envie: 'Envie',
      plat: 'Type de plat',
      cuisine: 'Cuisine',
      cuisson: 'Cuisson',
      autres: 'Autres',
    },
    aucuneRecette: 'Aucune recette ne correspond.',
    catalogueVide: "Votre catalogue est vide : la première recette s'ajoute ici.",
    effacerFiltres: 'Effacer les filtres',
    contient: 'contient {{motif}}',
    retirerDuPanier: 'Retirer {{titre}} du panier',
    ajouterAuPanier: 'Ajouter {{titre}} au panier',
    minutes: '{{n}} min',
  },
  panier: {
    titre: 'Panier',
    retireDuPanier: '« {{titre}} » retiré du panier.',
    annuler: 'Annuler',
    viderLePanier: 'Vider le panier',
    viderConfirmation:
      'Vider les {{n}} plat{{s}} du panier ? La liste de courses part avec, cases cochées comprises. Le catalogue de recettes, lui, ne bouge pas.',
    vider: 'Vider',
    viderTexte: "Courses faites et plats cuisinés ? Repartez d'un panier et d'une liste vides.",
    completerSemaine: 'Compléter ma semaine',
    ajouterPlatRapide: 'Ajouter un plat rapide',
    nouvelleRecette: 'Nouvelle recette',
    videTexte: 'Rien pour l\'instant. Choisissez des recettes dans « Proposer ».',
    apercuSemaine: 'Aperçu semaine',
    plats: '{{n}} plat{{s}}',
    semaine: 'Semaine {{n}} · {{parts}} part{{s}}',
    tempsCuisine: '{{temps}} de cuisine',
    toutCuisine: 'Tout est cuisiné',
    aCuisiner: '{{n}} à cuisiner',
    selectionnes: 'Sélectionnés',
    retirerPlat: 'Retirer {{titre}} du panier',
    ouvrirRecette: 'Ouvrir la recette : {{titre}}',
    moinsDeParts: 'Moins de parts pour {{titre}}',
    plusDeParts: 'Plus de parts pour {{titre}}',
    portions: 'Portions',
    genererListe: 'Générer la liste de courses',
    minutes: '{{n}} min',
    heures: '{{h}} h{{reste}}',
  },
  liste: {
    titre: 'Liste',
    articlePlaceholder: 'Papier toilette, café…',
    articleLabel: "Nom de l'article à ajouter",
    ajouter: 'Ajouter à la liste',
    fermerAjout: "Fermer l'ajout d'article",
    ajouterArticle: 'Ajouter un article',
    videTexte: 'La liste se remplit à partir du panier de la semaine.',
    modeTri: 'Chez moi',
    modeCourses: 'Au magasin',
    etapeSur: 'Étape {{n}} sur 2',
    triTitre: "Qu'avez-vous déjà ?",
    triTexte: 'Touchez ce qui est déjà dans le frigo ou le placard. Tout le reste part sur la liste de courses.',
    aAcheter: 'à acheter',
    dejaChezMoi: 'chez moi',
    chezMoi: 'Chez moi',
    placardNote: 'Sel, huile, épices : déjà retirés, on les a toujours au placard.',
    choisirDesPlats: 'Choisir des plats',
    passerAuxCourses: 'Passer aux courses · {{n}}',
    dansLeCaddie: 'Dans le caddie ({{n}})',
    progression: 'Progression',
    prochaineCuisson: 'Prochaine cuisson',
    rienAAcheter: 'Rien à acheter',
    coursesTerminees: 'Courses terminées',
    rienAAcheterTexte: 'Tout ce qu\'il faut est déjà dans vos placards.',
    coursesTermineesTexte: 'Les {{n}} produits sont dans le panier.',
    passerALaCuisson: 'Passer à la cuisson',
    listeCopiee: 'Liste copiée !',
    envoyerListe: 'Envoyer la liste',
    envoyer: 'Envoyer',
    partageRefuse: 'Ce navigateur refuse le partage et la copie. Sélectionnez le texte ci-dessous.',
    copierAMain: 'Liste de courses à copier à la main',
    pourPlats: 'Pour {{liste}}',
    retirer: 'Retirer {{nom}}',
    revoirLeTri: 'Revoir le tri',
    cuisson: 'Cuisson',
    listeDeCourses: 'Liste de courses — semaine {{n}}',
    titrePartage: 'Liste de courses',
    signature: 'Liste faite avec FFFood, gratuit et sans compte : {{lien}}',
    inviterQuestion: "Quelqu'un d'autre fait les courses ?",
    inviter: 'Invitez-le dans la maison.',
    lienCopie: 'Lien copié !',
    magasinSansNom: 'Autre magasin',
    plusieursMagasins: 'Vous faites plusieurs magasins ?',
    reglerMagasins: 'Dites lesquels.',
  },
  cuisson: {
    // Les compteurs entre parenthèses : le titre dit de quoi il s'agit,
    // le nombre reste un détail qu'on lit en second, jamais un mot.
    retour: 'Retour',
    titreIngredients: 'Ingrédients ({{n}})',
    titreEtapes: 'Étapes ({{n}})',
    reprendre: 'Reprendre (étape {{n}} sur {{total}})',
    repartirDuDebut: 'Repartir du début',
    commencer: 'Commencer ({{total}} étape{{s}})',
    cetaitComment: "C'était comment ?",
    finTexte: 'Bon appétit ! Votre réponse affine les prochaines propositions.',
    aRefaire: 'À refaire',
    jamais: 'Plus jamais',
    retourAuMenu: 'Retour au menu',
    quitterModeCuisson: 'Quitter le mode cuisson',
    etapeSur: 'Étape {{n}} sur {{total}}',
    allerAEtape: "Aller à l'étape {{n}}",
    astuceGlisser: "Glissez pour changer d'étape",
    lancer: 'Minuteur ({{duree}})',
    dosesDeLEtape: 'Pour cette étape',
    precedent: 'Précédent',
    suivant: 'Suivant',
    termine: 'Terminé',
  },
  cuissonListe: {
    titre: 'Cuisson',
    videTexte: 'Ajoutez des recettes au panier pour pouvoir les cuisiner.',
    tousFaits: "Tous les plats de la semaine sont cuisinés — rien n'empêche d'en refaire un.",
    restants: 'À cuisiner cette semaine ({{restants}} sur {{total}}).',
    dejaCuisine: 'Déjà cuisiné',
    ensuite: 'À cuisiner ensuite',
    aussi: 'Aussi cette semaine',
    cuisiner: 'Cuisiner',
    parts: '{{n}} part{{s}}',
    minutes: '{{n}} min',
  },
  piment: {
    titre: 'Piquant',
    sousTitre: 'Bien dosé, ça plaît à tout le monde.',
    telQuel: 'Tel quel',
    sans: 'Sans',
    niveaux: { doux: 'Doux', moyen: 'Moyen', releve: 'Relevé', 'tres-fort': 'Très fort' },
    choisirNiveau: 'Niveau de piquant',
    aPart: 'Piment à part',
    aPartAide: 'La marmite reste douce, seule l’assiette de qui aime le piquant est pimentée.',
    pourAssiettes: '{{dose}} pour {{n}} assiette{{s}}',
    dansLePlat: '{{dose}} dans le plat',
    pieces: '{{n}} piment{{s}}',
    aPartIngredient: 'à part',
    consigneTitre: 'Pimenter à part',
    consigne: {
      espelette: 'Ne mettez pas de piment dans la cuisson. Au moment de servir, saupoudrez le piment d’Espelette sur l’assiette de qui aime le piquant.',
      harissa: 'Gardez la cuisson sans piment. Délayez la harissa dans une louche de bouillon ou de sauce chaude et servez-la dans un petit bol : on en ajoute à sa part.',
      alep: 'Gardez la cuisson sans piment. Parsemez le piment d’Alep sur l’assiette concernée, avec un filet d’huile d’olive.',
      'piment-frais': 'Gardez la cuisson sans piment. Émincez le piment, faites-le revenir 1 min dans un peu d’huile dans une petite poêle, puis versez-le sur l’assiette de qui aime le piquant.',
      'piment-oiseau': 'Gardez la cuisson sans piment. Émincez le piment dans un ramequin avec 2 c. à s. de nuoc-mâm et un trait de citron vert : on en arrose sa part à table, comme en Thaïlande.',
      'piment-seche': 'Gardez la cuisson sans piment. Faites griller le piment 30 s à sec dans une poêle et servez-le en coupelle : on en parsème sa part.',
      gochugaru: 'Gardez la cuisson sans piment. Mélangez le gochugaru avec un peu d’huile de sésame et une pincée de sucre, et servez en coupelle.',
      'huile-pimentee': 'Rien à changer à la cuisson. Posez le pot sur la table : une cuillère sur l’assiette de qui aime le piquant.',
      shichimi: 'Rien à changer à la cuisson. Posez le shichimi sur la table : on en saupoudre sa part.',
      jalapenos: 'Gardez la cuisson sans piment. Servez les rondelles de jalapeño en coupelle : on garnit sa part.',
      cayenne: 'Gardez la cuisson sans piment. Faites chauffer une cuillère d’huile, ajoutez le piment hors du feu, 10 s, et versez sur l’assiette concernée.',
      flocons: 'Gardez la cuisson sans piment. Chauffez un filet d’huile d’olive avec les flocons 30 s et versez-le sur l’assiette de qui aime le piquant.',
    },
  },
  detail: {
    source: 'Recette de {{site}}',
    retour: 'Retour',
    favori: 'Favori',
    moinsDeParts: 'Moins de parts',
    plusDeParts: 'Plus de parts',
    part: 'Part{{s}}',
    revenirA: 'revenir à {{n}}',
    temps: 'Temps',
    portions: 'Portions',
    ingredients: 'Ingrédients',
    etapes: 'Étapes',
    retirerDuPanier: 'Retirer du panier',
    ajouterAuPanier: 'Ajouter au panier',
    cuisiner: 'Cuisiner',
    modifier: 'Modifier',
    supprimerConfirmation:
      'Supprimer « {{titre}} » du catalogue ? Les autres appareils du foyer la perdront aussi.',
    annuler: 'Annuler',
    supprimer: 'Supprimer',
    suppressionEnCours: 'Suppression…',
    suppressionEchouee: 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
    supprimerDuCatalogue: 'Supprimer du catalogue',
    minutes: '{{n}} min',
    partager: 'Partager la recette',
    lienCopie: 'Lien copié',
  },
  import: {
    texte:
      "Collez l'adresse d'une recette (Marmiton, 750g, Ricardo, un blog…). L'app lit la page, puis vous laisse tout relire avant d'ajouter.",
    champ: 'Adresse de la recette',
    bouton: 'Importer la recette',
    lecture: 'Lecture de la page…',
    adresseInvalide: "Ce n'est pas une adresse web valide. Exemple : https://www.marmiton.org/…",
    erreurReseau: "Impossible de joindre le serveur d'import. Vérifiez votre connexion — ou ajoutez la recette à la main.",
    erreurServeur: "L'import a échoué. Essayez un autre lien, ou ajoutez la recette à la main.",
    aRelire:
      "Recette lue sur la page. Vérifiez les quantités, les unités et les rayons : ils sont déduits du texte et peuvent être à corriger.",
    autreLien: 'Essayer un autre lien',
    serveur: {
      adresseNonValide: 'Adresse non valide.',
      adresseInterdite: 'Adresse non autorisée.',
      siteIntrouvable: 'Site introuvable.',
      siteMuet: 'Le site ne répond pas.',
      redirectionInvalide: 'Redirection invalide.',
      statut: 'Le site a répondu {{statut}}.',
      pasUnePage: "Cette adresse n'est pas une page web.",
      pageVide: 'Page vide.',
      pageTropLourde: 'Page trop volumineuse.',
      tropDeRedirections: 'Trop de redirections.',
      methode: 'Méthode non autorisée.',
      aucuneRecette:
        "Aucune recette lisible sur cette page. Essayez l'adresse de la recette elle-même, ou ajoutez-la à la main.",
      inattendu: 'Erreur inattendue.',
    },
  },
  profil: {
    titre: 'Mon profil',
    fermer: 'Fermer le profil',
    prenom: 'Prénom',
    prenomPlaceholder: 'Votre prénom',
    statCollection: 'dans la collection',
    statCuisines: 'plats cuisinés',
    statImportees: 'importées',
    collectionTitre: 'Ma collection de recettes',
    collectionVide:
      "Votre collection se remplit toute seule : les recettes que vous ajoutez (à la main, par un lien ou avec une IA) et les plats notés « À refaire ».",
    ajouter: 'Ajouter une recette',
    filtres: 'Filtrer la collection',
    filtre: {
      toutes: 'Toutes',
      importees: 'Importées',
      maison: 'Écrites',
      refaire: 'À refaire',
    },
    aRefaire: 'à refaire',
  },
  ajouter: {
    // La section « Ajouter une recette » de l'écran Proposer.
    sectionTitre: 'Ajouter une recette',
    sectionSousTitre: 'Écrivez-la vous-même, ou faites-la écrire par une IA.',
    fermerSection: "Fermer l'ajout de recette",
    titreEdition: 'Modifier la recette',

    choixTitre: "Comment voulez-vous l'ajouter ?",
    choixMainTitre: "Je l'écris moi-même",
    choixMainTexte: 'Nom, ingrédients, étapes : un formulaire guidé.',
    choixIaTitre: "Une IA l'écrit pour moi",
    choixIaTexte: 'ChatGPT ou Claude l\'écrit, vous collez sa réponse.',
    choixLienTitre: "J'ai un lien",
    choixLienTexte: 'Marmiton, 750g, un blog… l\'app remplit tout.',
    retourAuChoix: 'Changer de méthode',

    // Le formulaire, champ par champ.
    blocPlat: 'Le plat',
    champNom: 'Nom du plat',
    champNomPlaceholder: 'Dahl de lentilles corail',
    champTemps: 'Temps total (min)',
    champPortions: 'Nombre de parts',
    champPortionsAide:
      "Les quantités ci-dessous valent pour ce nombre de parts — l'app les recalcule ensuite selon le nombre de convives.",
    champDescription: 'Une phrase qui donne envie (facultatif)',
    champDescriptionPlaceholder: 'Doux, épicé, prêt en une demi-heure.',
    blocTags: 'Les étiquettes',
    tagsAide: 'Elles servent à filtrer le catalogue : végé, rapide, four, asiatique…',
    tagNouveau: 'Nouvelle étiquette',
    tagAjouter: "Ajouter l'étiquette",
    blocIngredients: 'Les ingrédients',
    ingredientsAide:
      "Un ingrédient par ligne, avec sa quantité et son rayon. C'est le rayon qui range la liste de courses dans l'ordre du magasin.",
    ingredientNom: "Nom de l'ingrédient {{n}}",
    ingredientNomPlaceholder: 'lentilles corail',
    ingredientQuantite: 'Quantité',
    ingredientUnite: 'Unité',
    ingredientRayon: 'Rayon',
    ingredientPlacard: 'Toujours dans le placard (sel, huile, épices)',
    ingredientSupprimer: "Supprimer l'ingrédient {{n}}",
    ingredientAjouter: 'Ajouter un ingrédient',
    blocEtapes: 'Les étapes',
    etapesAide:
      "Une étape par bloc, dans l'ordre : en cuisine, elles défilent une à une. Un ingrédient entre accolades — « cuire les {{exemple}} » — s'affiche avec sa dose.",
    etapeNumero: 'Étape {{n}}',
    etapePlaceholder: "Émincer l'oignon et le faire revenir dans l'huile…",
    etapeAstuce: 'Tour de main (facultatif)',
    etapeAstuceLabel: "Tour de main de l'étape {{n}}",
    etapeSupprimer: "Supprimer l'étape {{n}}",
    etapeAjouter: 'Ajouter une étape',
    erreurNom: 'Donnez un nom au plat.',
    erreurDoublon: '« {{titre}} » est déjà au catalogue.',
    erreurTemps: 'Indiquez le temps total, en minutes.',
    erreurPortions: 'Indiquez pour combien de parts, au moins une.',
    erreurIngredients: 'Ajoutez au moins un ingrédient.',
    erreurIngredientNom: 'Ingrédient {{n}} : il manque son nom.',
    erreurIngredientQuantite: '« {{nom}} » : il manque sa quantité.',
    erreurEtapes: 'Ajoutez au moins une étape.',

    // Le chemin « une IA écrit la recette », en trois gestes.
    iaEtape1Titre: 'Dites ce que vous voulez manger',
    iaEtape1Texte:
      "L'app en fait un message complet, qui contient déjà le format qu'elle sait relire. Laissez vide pour une recette au choix.",
    iaEtape2Titre: 'Collez ce message dans une IA',
    iaEtape2Texte:
      'Ouvrez ChatGPT ou Claude, collez, envoyez. Copiez ensuite toute sa réponse — le bloc de code, les phrases autour, peu importe.',
    iaEtape3Titre: 'Recollez sa réponse ici',
    iaEtape3Texte: "L'app en extrait la ou les recettes, et les vérifie avant de les ajouter.",
    demandePlaceholder: "Ex : 5 recettes d'été, végé, en moins de 20 minutes",
    copie: 'Copié !',
    copierLePrompt: "Copier le message pour l'IA",
    copieRefusee:
      'Ce navigateur refuse la copie automatique. Sélectionnez le texte ci-dessous et copiez-le à la main.',
    promptAMain: 'Message à copier à la main',
    reponsePlaceholder: "Collez ici la réponse de l'IA…",
    dejaAuCatalogue: 'Déjà au catalogue, {{mot}} de côté : {{titres}}.',
    laissee: 'laissée',
    laissees: 'laissées',
    resteLaisseDeCote: 'Le reste a été laissé de côté :',
    recetteAjoutee: '{{n}} recette{{s}} ajoutée{{s}}.',
    rienAAjouter: "Rien à ajouter dans ce collage : vérifiez d'avoir copié toute la réponse de l'IA.",
    echecAjout: "Échec de l'ajout.",

    // Fin de parcours.
    succesUne: '« {{titre}} » est au catalogue.',
    succesPlusieurs: '{{n}} recettes sont au catalogue.',
    succesTexte: 'Elles rejoignent les autres, sur cet appareil comme sur celui de votre foyer.',
    enAjouterUneAutre: 'Ajouter une autre recette',
    voirLeCatalogue: 'Revenir au catalogue',

    ajoutEnCours: 'Ajout…',
    enregistrer: 'Enregistrer',
    ajouterAuCatalogue: 'Ajouter au catalogue',
    terminer: 'Terminer',
    annuler: 'Annuler',
  },
  tour: {
    passer: 'Passer',
    etapesLabel: 'Étapes de la visite',
    etapeLabel: 'Étape {{n}} sur {{total}} : {{titre}}',
    retour: 'Retour',
    commencer: 'Commencer',
    suivant: 'Suivant',
    dialogueLabel: 'Visite guidée de FFFood',
  },
  bandeauMinuteur: {
    label: '{{n}} minuteur{{s}} en cours, ouvrir la gestion',
    termine: 'Terminé',
  },
  panneauMinuteurs: {
    fermer: 'Fermer les minuteurs',
    titre: 'Minuteurs ({{n}})',
    dialogueLabel: 'Minuteurs en cours',
    termine: 'Terminé',
    revenirA: 'Revenir à {{titre}}',
    supprimer: 'Supprimer le minuteur {{nom}}',
    toutSupprimer: 'Tout supprimer',
  },
  notificationMinuteur: {
    // Elle part du service worker, hors de tout composant : traduite par
    // `traduire()` plutôt que par `t`, mais traduite quand même — elle
    // sortait en français en dur, même app réglée en anglais.
    corps: "{{titre}} — c'est prêt.",
  },
  app: {
    profil: 'Mon profil',
    synchroRefusee: 'Synchro bloquée',
    ficheIntrouvable: "Cette recette n'est plus dans le catalogue de la maison.",
    chargement: 'Chargement…',
    reglages: 'Réglages',
    horsLigne: 'Hors ligne — vos changements se synchroniseront au retour du réseau',
    proposer: 'Proposer',
    panier: 'Panier ({{n}})',
    liste: 'Liste',
    cuisson: 'Cuisson',
    foyerNonInitialiseReessayez: 'Foyer non initialisé, réessayez dans un instant.',
    foyerNonInitialise: 'Foyer non initialisé.',
  },
  onboarding: [
    {
      titre: 'Choisissez un plat',
      texte: 'Touchez + pour le mettre dans le panier de la semaine. Vous choisirez les autres juste après.',
    },
    {
      titre: 'La liste se fait toute seule',
      texte:
        "Les ingrédients de vos plats, additionnés et rangés par rayon. Cochez ce que vous avez déjà, et en magasin il ne reste qu'à suivre.",
    },
    {
      titre: 'Puis on cuisine',
      texte:
        "Étape par étape, minuteurs compris. Pour tout partager à deux, invitez quelqu'un depuis le menu ☰.",
    },
  ],
  rayons: {
    'fruits-legumes': 'Fruits & légumes',
    'viande-poisson': 'Viande & poisson',
    cremerie: 'Crèmerie & frais',
    boulangerie: 'Pain & pâtisserie',
    epicerie: 'Épicerie',
    surgeles: 'Surgelés',
    boissons: 'Boissons',
    autre: 'Ajouté à la main',
  },
  /**
   * Le nom d'un minuteur est découpé dans l'étape (`lib/duree.ts`).
   * Quand elle n'offre rien à lire — « Laisser 20 min » et rien
   * d'autre —, il reste ce libellé.
   */
  duree: {
    minuteurSansNom: 'Minuteur {{duree}}',
  },
  /**
   * Noms d'unité et séparateur décimal, pour le formulaire de recette
   * comme pour `lib/aggregate.ts` — qui n'est pas un composant : sans
   * dictionnaire, une liste de courses en anglais annonçait
   * « 2 c. à s. » et « 0,5 pincée ».
   *
   * Un seul bloc : il y en avait deux, et le second masquait
   * silencieusement le premier (même clé dans le même objet). Le
   * formulaire n'avait donc plus aucun libellé et retombait sur les
   * codes bruts — « piece » au lieu de « pièce ».
   */
  unites: {
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    cl: 'cl',
    l: 'l',
    cs: 'c. à s.',
    cc: 'c. à c.',
    pincee: 'pincée',
    pincees: 'pincées',
    piece: 'pièce',
    botte: 'botte',
    bottes: 'bottes',
    separateurDecimal: ',',
  },
  sync: {
    partageNonConfigureAjout: "Le partage n'est pas configuré : impossible d'enregistrer la recette.",
    partageNonConfigureModification:
      "Le partage n'est pas configuré : impossible d'enregistrer la modification.",
    partageNonConfigureSuppression:
      "Le partage n'est pas configuré : impossible de supprimer la recette.",
  },
  collage: {
    aucunJson: 'Aucun JSON trouvé dans le texte collé.',
    jsonMalForme:
      "Le JSON est incomplet ou mal formé — souvent une réponse d'IA coupée en route. Redemandez-la, ou collez-la en entier.",
    listeVide: 'La liste collée est vide.',
    recetteNumero: 'Recette #{{n}}',
  },
  erreur: {
    titre: "L'app s'est arrêtée",
    texte:
      "Rien n'est perdu : vos recettes, votre panier et votre liste sont enregistrés. Rechargez pour repartir de l'accueil.",
    recharger: "Recharger l'app",
    details: 'Détail technique',
  },
  validation: {
    pasUnObjet: "Ce n'est pas un objet JSON valide.",
    titreManquant: '« titre » manquant.',
    tempsInvalide: '« temps » doit être un nombre de minutes positif.',
    portionsInvalide: '« portions » doit être un nombre ≥ 1.',
    tagsInvalide: '« tags » doit être une liste (peut être vide).',
    etapesInvalide: '« etapes » doit être une liste non vide de texte.',
    ingredientsInvalide: '« ingredients » doit être une liste non vide.',
    ingredientN: 'ingrédient #{{n}}',
    ingredientPasObjet: "{{oi}} : n'est pas un objet.",
    ingredientNomManquant: '{{oi}} : « nom » manquant.',
    ingredientQuantiteInvalide: '{{oi}} : « quantite » doit être un nombre positif.',
    ingredientUniteInvalide: "{{oi}} : « unite » doit être l'une de : {{liste}}.",
    ingredientRayonInvalide: "{{oi}} : « rayon » doit être l'un de : {{liste}}.",
    imageInvalide:
      "« image » doit désigner une photo livrée avec l'app (/plats/<nom>.webp). Omettez le champ pour utiliser la vignette.",
  },
  miseAJour: {
    disponible: 'Nouvelle version disponible',
    plusTard: 'Plus tard',
    appliquer: 'Mettre à jour',
  },
}

const en: Dico = {
  plus: {
    titre: 'Your kitchen, your household',
    fermer: 'Close the offer',
    raison: {
      recettes: 'Add your own recipes next to ours',
      foyer: 'Shop together, on the same list',
    },
    avantage: {
      recettes: {
        titre: 'Your own recipes',
        texte:
          'Add as many as you like, from a link, an AI or by hand. They join the catalogue, the basket and the list like all the others.',
      },
      foyer: {
        titre: 'Shared household',
        texte:
          'Invite whoever shops with you: one list, ticked off live on every phone. People you invite join for free.',
      },
    },
    toujoursGratuit:
      'Always free, no subscription: every recipe in the catalogue, the basket, the shopping list, step-by-step cooking and timers.',
    chargement: 'Loading plans…',
    indisponible: 'Plans could not be loaded from the store. Check your connection.',
    reessayer: 'Try again',
    formules: 'Plans',
    formule: { annuelle: 'Yearly', mensuelle: 'Monthly', aVie: 'Lifetime', autre: 'Subscription' },
    economie: '−{{pct}}%',
    periode: { DAY: '/ day', WEEK: '/ week', MONTH: '/ month', YEAR: '/ year', LIFETIME: 'one-time' },
    duree: { DAY: '{{n}} days', WEEK: '{{n}} week(s)', MONTH: '{{n}} month(s)', YEAR: '{{n}} year(s)' },
    essaiInclus: '{{duree}} free to start',
    commencerEssai: 'Try free for {{duree}}',
    sAbonner: 'Subscribe — {{prix}}',
    acheterAVie: 'Buy lifetime — {{prix}}',
    conditionsAVie:
      '{{prix}}, paid once to your store account. No subscription: nothing renews, FFFood+ stays unlocked on this account.',
    achatEnCours: 'Processing payment…',
    resumeEssai: 'Free for {{duree}}, then {{prix}}. Cancel anytime.',
    resumePrix: '{{prix}}. Cancel anytime.',
    conditionsEssai:
      'Free for {{duree}}, then {{prix}}, charged to your store account when the trial ends. Cancel before the trial ends to pay nothing.',
    conditions: '{{prix}}, charged to your store account on confirmation.',
    resiliation:
      'The subscription renews automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel it anytime in your App Store or Google Play account settings.',
    enAttente: 'Purchase awaiting approval. FFFood+ will turn on as soon as it is approved.',
    sansDroit: 'The payment went through, but FFFood+ has not turned on yet. Tap "Restore purchases" in a moment.',
    erreurAchat: 'The purchase did not go through. Nothing was charged; you can try again.',
    rienARestaurer: 'No active subscription found on this store account.',
    erreurRestauration: 'Restore failed. Check your connection and try again.',
    restaurer: 'Restore purchases',
    restaurationEnCours: 'Restoring…',
    cgu: 'Terms of use',
    confidentialite: 'Privacy',
  },
  foyer: {
    sessionImpossible:
      "Could not open a session with the server. If you administer this site: enable anonymous sign-ins in Supabase (Authentication → Providers → Anonymous sign-ins).",
    creationImpossible: 'The home could not be created.',
  },
  reglages: {
    plusTitre: 'FFFood+',
    plusActif: 'Your FFFood+ subscription is active: your recipes and the shared household are unlocked. Thank you!',
    plusInactif: 'Add your own recipes and invite whoever shares your home.',
    plusVoirOffre: 'See the FFFood+ offer',
    plusGerer: 'Manage my subscription',
    codeReserve: 'Sharing your household with someone is part of FFFood+.',
    conditionsTitre: 'Terms of use',
    conditionsTexte: 'What the app does, what FFFood+ covers, and how to cancel.',
    conditionsLien: 'Read the terms',
    effacerTitre: 'Delete my data',
    effacerTexte:
      'Removes this device from the household, deletes the household data from the server if you are its last member, and resets the app. An FFFood+ subscription is not cancelled by this: manage it in your App Store or Google Play account.',
    effacerBouton: 'Delete my data…',
    effacerConfirmation:
      'Delete everything? The list, basket, added recipes and history are removed from this device, and from the server if nobody else is in the household. This cannot be undone.',
    effacerConfirmer: 'Delete everything',
    effacerEnCours: 'Deleting…',
    effacerErreur: 'Deleting from the server failed: nothing was removed. Check your connection and try again.',
    donneesTitre:
      "Data & privacy",
    donneesTexte:
      "What stays on this phone, what is shared within the household, and what the audience measurement sees.",
    donneesLien:
      "Read the page",
    synchroTitre:
      'Sync blocked',
    synchroTexte:
      'The network responds, but the server refuses writes: this device keeps everything locally and the other phone sees nothing. Check on the Supabase side — the table policies, realtime replication, and that the key in .env is the right one.',
    titre: 'Settings',
    fermer: 'Close settings',
    langue: 'Language',
    installerTitre: 'Install on your phone',
    installerTexte:
      "Installed, the app keeps your recipes and list available without a network — in the frozen aisle, that's the difference between a list and a blank screen.",
    installerBouton: 'Install FFFood',
    installerOrdinateur: 'On a computer: the install icon in the address bar.',
    partager: 'Share',
    ecranAccueil: 'Add to Home Screen',
    ajouterEcranAndroid: 'Install app',
    magasinsTitre: 'Your shops',
    magasinsTexte:
      'The list follows the aisles of a shop. If you get your vegetables at the market and the rest at the supermarket, add a second shop: the list splits in two, one stop after the other, in the order you do them.',
    magasinPrincipal: 'My shop',
    magasinSansNom: 'Other shop',
    nomDuMagasin: 'Name of shop {{n}}',
    ajouterMagasin: 'Add a shop',
    supprimerMagasin: 'Remove {{nom}}',
    monterMagasin: 'Do {{nom}} earlier',
    routageTitre: 'Where do you get what?',
    routageTexte: 'Aisles you leave alone go to the first shop.',
    ouPrendreRayon: 'Shop for the {{rayon}} aisle',
    decouvrirTitre: 'Discover the app',
    decouvrirTexte: 'See the feature tour again and how to use them.',
    revoirPresentation: 'See the tour again',
    votreFoyer: 'Your household',
    codeAPartager: 'Code to share',
    codeAPartagerAide:
      'Hand it to whoever shares this household: they enter it on their welcome screen, and you hold the same list.',
    copierCode: 'Copy the code',
    codeCopie: 'Copied',
    inviter: 'Invite someone',
    inviterAide: 'Send the household link in a message: one tap and you share the same list.',
    lienCopie: 'Link copied',
    partageInactif:
      'Sharing is not configured on this install: the app works on this device alone.',
    rejoindreAutreFoyer: 'Join another household',
    rejoindreAutreFoyerTexte:
      'Switch the household you share — your current recipes and list will stay reachable with their own code.',
    codeLabel: 'Household code to join',
    codeIndice: 'Six characters, or paste the share link you were sent.',
    codeErreurIntrouvable: 'Code not found, please check it.',
    codeErreurReseau: 'The search failed. Check your connection and try again.',
    lienSansFoyer: 'That link leads to no household. Paste all of it.',
    lienIntrouvable: 'That link leads to no known household: it may have been deleted.',
    confirmerCode: 'Join household {{code}}?',
    confirmerLien: 'Join the household this link points to?',
    confirmerGarde:
      'Your current recipes and list will stay reachable with their own code, which the welcome screen will offer to take you back to.',
    recherche: 'Searching…',
    rejoindre: 'Join',
    quitterFoyer: 'Leave this household',
    quitterConfirmation: 'Leave this household on this device? {{code}}',
    quitterConfirmationCode:
      'Its code ({{code}}) will stay offered on the welcome screen to come back to.',
    annuler: 'Cancel',
    quitter: 'Leave',
    quitterTexte: 'Back to the welcome screen, to create a new one or join another by code.',
    quitterFoyerBouton: 'Leave the household',
    aPropos: 'About',
    versionTitre: 'App version',
    versionTexte:
      'The app updates itself: on startup it checks for something new and installs it. This button forces the check right now.',
    versionInstallee: 'Installed version',
    majInstaller: 'Install the new version',
    majVerification: 'Checking…',
    majAJour: 'You have the latest version',
    majVerifier: 'Check for updates',
    reinstallerLien: 'Display trouble? Reinstall the latest version',
    reinstallerLabel: 'Confirm the reinstall',
    reinstallerConfirmation:
      'Reload the app from the network? Your recipes, your basket and your list are kept.',
    reinstallerBouton: 'Reload',
    creditsPhoto: 'Photo credits',
    creditsPhotoTexte: 'Dish photos belong to their authors, under Creative Commons or Unsplash license.',
    voirListe: 'See the list',
  },
  bienvenue: {
    partageInactif:
      "Sharing is not configured on this install: the app works on this device alone.",
    question: 'What are we eating tonight?',
    reponse: 'Sorted.',
    intro: 'Decide the week\'s meals, turn them into a list, and cook. Together, no account.',
    commentTitre: 'How it works',
    etapeProposerTitre: 'Pick some dishes',
    etapeProposerTexte: 'Browse the catalog, or paste in your own recipes.',
    etapeListeTitre: 'The list builds itself',
    etapeListeTexte: 'Every ingredient from your dishes, grouped by aisle.',
    etapeCuisineTitre: 'Cook, step by step',
    etapeCuisineTexte: 'Built-in timers, and a note to remember what you liked.',
    ou: 'or',
    creation: 'Creating…',
    voirLesRecettes: 'See the recipes',
    catalogue: 'Browse the catalog without an account (in French)',
    voirLaRecette: 'See the recipe',
    recetteAttendue: 'Your recipe is waiting: {{titre}}',
    ctaNote: 'Free, no account, no ads.',
    jaiUnCode: "I've been given a code",
    navigateurIntegre:
      "You're in the {{app}} app's browser. Everything works here, but to find your week again later, open FFFood in Safari or Chrome (⋯ menu, then \"Open in browser\").",
    creerMaMaison: 'Create my household',
    creerAide: 'A fresh household, with a code to hand to whoever shares it.',
    creerErreur: 'The household could not be created. Check your connection and try again.',
    rejoindreAvecCode: 'Join a household',
    rejoindreAide: 'Someone else\'s: their list, their recipes, their history.',
    codeLabel: 'Household code to join',
    codeIndice: 'Six characters, or paste the share link you were sent.',
    codeErreurIntrouvable: 'Code not found, please check it.',
    codeErreurReseau: 'The search failed. Check your connection and try again.',
    lienSansFoyer: 'That link leads to no household. Paste all of it.',
    lienIntrouvable: 'That link leads to no known household: it may have been deleted.',
    recherche: 'Searching…',
    rejoindre: 'Join',
    repriseTitre: 'Your previous household',
    repriseSansCode: 'Opened from a link',
    repriseAide:
      'You left it, but it still exists: your recipes and your list are waiting there.',
    repriseBouton: 'Go back to it',
    repriseEnCours: 'Going back…',
    repriseOublier: 'Forget this household',
    repriseIntrouvable: 'That household cannot be found: it may have been deleted.',
    repriseErreur: 'Going back failed. Check your connection and try again.',
  },
  integre: {
    texte: "You're inside {{app}}: your week stays here. To find it in Safari or Chrome, take your household link with you.",
    copier: 'Copy link',
    copie: 'Link copied, paste it into your browser',
    fermer: 'Hide',
  },
  invitation: {
    bienvenueDe: "Welcome to {{de}}'s household!",
    bienvenue: 'Welcome to this shared household!',
    bienvenueTexte: 'The shopping list, basket and recipes are the same for everyone in it: tick an item and it is ticked for the others too.',
    compris: 'Got it',
    confirmerDe: '{{de}} invites you to their household.',
    confirmer: 'This link invites you to another household.',
    confirmerTexte: "You'll share their shopping list. Your current household isn't deleted, you can go back to it.",
    rejoindre: 'Join',
    rester: 'Stay in mine',
  },
  inviter: {
    titre: 'Join my FFFood household',
    messageDe: "{{de}} invites you to share their shopping list on FFFood: pick the week's meals, the list builds itself and you tick it off together. Free, no account: {{lien}}",
    message: "Join my shopping list on FFFood: pick the week's meals, the list builds itself and we tick it off together. Free, no account: {{lien}}",
    copierAMain: 'Invite link to copy',
  },
  menu: {
    titrePartage: 'My menu for the week',
    messageDe: "{{de}} is sharing their menu for the week on FFFood: {{plats}}. Open the link, the dishes land in your basket and the shopping list writes itself. Free, no account: {{lien}}",
    message: "My menu for the week on FFFood: {{plats}}. Open the link, the dishes land in your basket and the shopping list writes itself. Free, no account: {{lien}}",
    etAutres: ' and {{n}} other{{s}}',
    copierAMain: 'Menu link to copy',
    envoyer: 'Send this menu to someone',
    envoyerTexte: 'These dishes land in their basket, with the shopping list that goes with them.',
    lienCopie: 'Menu link copied',
    recuDe: '{{de}} is sharing their menu: {{n}} recipe{{s}}.',
    recu: "Here's a menu for you: {{n}} recipe{{s}}.",
    ajouter: 'Add to my basket',
    nonMerci: 'No thanks',
    attenduDe: '{{de}} sent you their menu: {{n}} recipe{{s}}',
    attendu: 'A menu of {{n}} recipe{{s}} is waiting for you',
    voirLeMenu: 'See the menu',
  },
  placeholders: {
    sansPhoto: {
      '0': 'Hand-drawn, still delicious.',
      '1': 'Drawn here, tasted at yours.',
      '2': 'Its photo will be yours.',
      '3': "It'll look even better on your plate.",
      '4': 'The real thing: your kitchen, tonight.',
      '5': 'Served in pencil, for now.',
      '6': 'Portrait coming soon.',
      '7': 'A plate to imagine.',
      '8': 'Drawn with an appetite.',
      '9': 'Pencil here, plated at yours.',
      '10': 'The photo is waiting its turn.',
      '11': 'A little foretaste, in colour.',
    },
  },
  propose: {
    titre: 'Suggest',
    rechercheLabel: 'Search for a dish or an ingredient',
    recherchePlaceholder: 'A dish, an ingredient…',
    effacerRecherche: 'Clear search',
    filtres: 'Filters',
    toutEffacer: 'Clear all',
    barrePanierUn: '1 dish',
    rangeeRapide: 'Quick tonight',
    rangeeRapideSous: '30 min or less',
    rangeeFavoris: 'Your favourites',
    toutLeCatalogue: 'All recipes',
    barrePanier: '{{n}} dishes',
    barrePanierParts: '{{n}} servings',
    voirPanier: 'View basket',
    favoris: 'Favorites',
    favori: 'Favorite',
    aucunFavori:
      'No favorites yet. A recipe joins them when you add it yourself, or when you answer "Make again" after cooking it.',
    minutesMax: '≤ {{n}} min',
    temps: 'Time',
    tempsTous: 'Any',
    plusDeFiltres: 'More filters',
    moinsDeFiltres: 'Fewer filters',
    groupesTags: {
      envie: 'Mood',
      plat: 'Course',
      cuisine: 'Cuisine',
      cuisson: 'Cooking',
      autres: 'Other',
    },
    aucuneRecette: 'No recipe matches.',
    catalogueVide: 'Your catalog is empty: the first recipe goes in here.',
    effacerFiltres: 'Clear filters',
    contient: 'contains {{motif}}',
    retirerDuPanier: 'Remove {{titre}} from basket',
    ajouterAuPanier: 'Add {{titre}} to basket',
    minutes: '{{n}} min',
  },
  panier: {
    titre: 'Basket',
    retireDuPanier: '"{{titre}}" removed from basket.',
    annuler: 'Undo',
    viderLePanier: 'Empty the basket',
    viderConfirmation:
      'Empty the {{n}} dish{{s}} from the basket? The shopping list goes with it, checked boxes included. The recipe catalog itself won\'t change.',
    vider: 'Empty',
    viderTexte: 'Shopping done and dishes cooked? Start fresh with an empty basket and list.',
    completerSemaine: 'Complete my week',
    ajouterPlatRapide: 'Add a quick dish',
    nouvelleRecette: 'New recipe',
    videTexte: 'Nothing yet. Pick recipes from "Suggest".',
    apercuSemaine: 'Week overview',
    plats: '{{n}} dish{{s}}',
    semaine: 'Week {{n}} · {{parts}} serving{{s}}',
    tempsCuisine: '{{temps}} of cooking',
    toutCuisine: 'Everything is cooked',
    aCuisiner: '{{n}} left to cook',
    selectionnes: 'Selected',
    retirerPlat: 'Remove {{titre}} from basket',
    ouvrirRecette: 'Open the recipe: {{titre}}',
    moinsDeParts: 'Fewer servings for {{titre}}',
    plusDeParts: 'More servings for {{titre}}',
    portions: 'Servings',
    genererListe: 'Generate shopping list',
    minutes: '{{n}} min',
    heures: '{{h}} h{{reste}}',
  },
  liste: {
    titre: 'List',
    articlePlaceholder: 'Toilet paper, coffee…',
    articleLabel: 'Name of the item to add',
    ajouter: 'Add to the list',
    fermerAjout: 'Close item entry',
    ajouterArticle: 'Add an item',
    videTexte: 'The list fills up from this week\'s basket.',
    modeTri: 'At home',
    modeCourses: 'At the store',
    etapeSur: 'Step {{n}} of 2',
    triTitre: 'What do you already have?',
    triTexte: 'Tap what\'s already in the fridge or cupboard. Everything else goes on the shopping list.',
    aAcheter: 'to buy',
    dejaChezMoi: 'at home',
    chezMoi: 'At home',
    placardNote: 'Salt, oil, spices: already left out, they live in the cupboard.',
    choisirDesPlats: 'Pick some dishes',
    passerAuxCourses: 'Go shopping · {{n}}',
    dansLeCaddie: 'In the cart ({{n}})',
    progression: 'Progress',
    prochaineCuisson: 'Next to cook',
    rienAAcheter: 'Nothing to buy',
    coursesTerminees: 'Shopping done',
    rienAAcheterTexte: 'Everything you need is already in your cupboards.',
    coursesTermineesTexte: 'The {{n}} items are in the basket.',
    passerALaCuisson: 'Go to cooking',
    listeCopiee: 'List copied!',
    envoyerListe: 'Send the list',
    envoyer: 'Send',
    partageRefuse: 'This browser refuses sharing and copying. Select the text below.',
    copierAMain: 'Shopping list to copy by hand',
    pourPlats: 'For {{liste}}',
    retirer: 'Remove {{nom}}',
    revoirLeTri: 'Review sorting',
    cuisson: 'Cooking',
    listeDeCourses: 'Shopping list — week {{n}}',
    titrePartage: 'Shopping list',
    signature: 'List made with FFFood, free and no account: {{lien}}',
    inviterQuestion: 'Someone else doing the shopping?',
    inviter: 'Invite them to the household.',
    lienCopie: 'Link copied!',
    magasinSansNom: 'Other shop',
    plusieursMagasins: 'Shopping in more than one place?',
    reglerMagasins: 'Tell the app where.',
  },
  cuisson: {
    retour: 'Back',
    titreIngredients: 'Ingredients ({{n}})',
    titreEtapes: 'Steps ({{n}})',
    reprendre: 'Resume (step {{n}} of {{total}})',
    repartirDuDebut: 'Start over',
    commencer: 'Start ({{total}} step{{s}})',
    cetaitComment: 'How was it?',
    finTexte: 'Enjoy your meal! Your answer sharpens the next suggestions.',
    aRefaire: 'Make again',
    jamais: 'Never again',
    retourAuMenu: 'Back to menu',
    quitterModeCuisson: 'Quit cooking mode',
    etapeSur: 'Step {{n}} of {{total}}',
    allerAEtape: 'Go to step {{n}}',
    astuceGlisser: 'Swipe to change step',
    lancer: 'Timer ({{duree}})',
    dosesDeLEtape: 'For this step',
    precedent: 'Previous',
    suivant: 'Next',
    termine: 'Done',
  },
  cuissonListe: {
    titre: 'Cooking',
    videTexte: 'Add recipes to the basket to be able to cook them.',
    tousFaits: 'Every dish this week has been cooked — nothing stops you from making one again.',
    restants: 'To cook this week ({{restants}} of {{total}}).',
    dejaCuisine: 'Already cooked',
    ensuite: 'Up next',
    aussi: 'Also this week',
    cuisiner: 'Cook',
    parts: '{{n}} serving{{s}}',
    minutes: '{{n}} min',
  },
  piment: {
    titre: 'Heat',
    sousTitre: 'Well dosed, everyone can enjoy it.',
    telQuel: 'As written',
    sans: 'None',
    niveaux: { doux: 'Mild', moyen: 'Medium', releve: 'Hot', 'tres-fort': 'Very hot' },
    choisirNiveau: 'Heat level',
    aPart: 'Chilli on the side',
    aPartIngredient: 'on the side',
    aPartAide: 'The pot stays mild, only the plate of whoever loves heat gets the chilli.',
    pourAssiettes: '{{dose}} for {{n}} plate{{s}}',
    dansLePlat: '{{dose}} in the dish',
    pieces: '{{n}} chilli{{s}}',
    consigneTitre: 'Chilli on the side',
    consigne: {
      espelette: 'Leave the chilli out of the cooking. When serving, sprinkle the Espelette pepper over the plate of whoever loves heat.',
      harissa: 'Cook without chilli. Thin the harissa with a ladle of hot stock or sauce and serve it in a small bowl: everyone adds it to their own plate.',
      alep: 'Cook without chilli. Sprinkle the Aleppo pepper over the plate that wants it, with a drizzle of olive oil.',
      'piment-frais': 'Cook without chilli. Slice the chilli, fry it for 1 min in a little oil in a small pan, then pour it over the plate of whoever loves heat.',
      'piment-oiseau': 'Cook without chilli. Slice the chilli into a ramekin with 2 tbsp fish sauce and a squeeze of lime: spoon it over your plate at the table, the Thai way.',
      'piment-seche': 'Cook without chilli. Toast the chilli for 30 s in a dry pan and serve it in a small dish: everyone sprinkles their own plate.',
      gochugaru: 'Cook without chilli. Mix the gochugaru with a little sesame oil and a pinch of sugar, and serve it in a small dish.',
      'huile-pimentee': 'No change to the cooking. Put the jar on the table: a spoonful on the plate of whoever loves heat.',
      shichimi: 'No change to the cooking. Put the shichimi on the table: everyone sprinkles their own plate.',
      jalapenos: 'Cook without chilli. Serve the jalapeño slices in a small dish: everyone tops their own plate.',
      cayenne: 'Cook without chilli. Heat a spoonful of oil, add the cayenne off the heat for 10 s and pour it over the plate that wants it.',
      flocons: 'Cook without chilli. Warm a drizzle of olive oil with the flakes for 30 s and pour it over the plate of whoever loves heat.',
    },
  },
  detail: {
    source: 'Recipe from {{site}}',
    retour: 'Back',
    favori: 'Favorite',
    moinsDeParts: 'Fewer servings',
    plusDeParts: 'More servings',
    part: 'Serving{{s}}',
    revenirA: 'back to {{n}}',
    temps: 'Time',
    portions: 'Servings',
    ingredients: 'Ingredients',
    etapes: 'Steps',
    retirerDuPanier: 'Remove from basket',
    ajouterAuPanier: 'Add to basket',
    cuisiner: 'Cook',
    modifier: 'Edit',
    supprimerConfirmation:
      'Delete "{{titre}}" from the catalog? The household\'s other devices will lose it too.',
    annuler: 'Cancel',
    supprimer: 'Delete',
    suppressionEnCours: 'Deleting…',
    suppressionEchouee: 'Could not delete. Check your connection and try again.',
    supprimerDuCatalogue: 'Delete from catalog',
    minutes: '{{n}} min',
    partager: 'Share the recipe',
    lienCopie: 'Link copied',
  },
  import: {
    texte:
      'Paste the address of a recipe (a food site, a blog…). The app reads the page, then lets you review everything before adding.',
    champ: 'Recipe address',
    bouton: 'Import the recipe',
    lecture: 'Reading the page…',
    adresseInvalide: 'That is not a valid web address. Example: https://www.example.com/…',
    erreurReseau: 'Cannot reach the import server. Check your connection — or add the recipe by hand.',
    erreurServeur: 'The import failed. Try another link, or add the recipe by hand.',
    aRelire:
      'Recipe read from the page. Check the amounts, units and aisles: they are guessed from the text and may need fixing.',
    autreLien: 'Try another link',
    serveur: {
      adresseNonValide: 'Invalid address.',
      adresseInterdite: 'This address is not allowed.',
      siteIntrouvable: 'Site not found.',
      siteMuet: 'The site is not responding.',
      redirectionInvalide: 'Invalid redirect.',
      statut: 'The site answered {{statut}}.',
      pasUnePage: 'This address is not a web page.',
      pageVide: 'Empty page.',
      pageTropLourde: 'Page too large.',
      tropDeRedirections: 'Too many redirects.',
      methode: 'Method not allowed.',
      aucuneRecette:
        'No readable recipe on this page. Try the address of the recipe itself, or add it by hand.',
      inattendu: 'Unexpected error.',
    },
  },
  profil: {
    titre: 'My profile',
    fermer: 'Close profile',
    prenom: 'First name',
    prenomPlaceholder: 'Your first name',
    statCollection: 'in the collection',
    statCuisines: 'dishes cooked',
    statImportees: 'imported',
    collectionTitre: 'My recipe collection',
    collectionVide:
      'Your collection fills itself: the recipes you add (by hand, from a link or with an AI) and the dishes rated "Make again".',
    ajouter: 'Add a recipe',
    filtres: 'Filter the collection',
    filtre: {
      toutes: 'All',
      importees: 'Imported',
      maison: 'Written',
      refaire: 'Make again',
    },
    aRefaire: 'make again',
  },
  ajouter: {
    sectionTitre: 'Add a recipe',
    sectionSousTitre: 'Write it yourself, or have an AI write it.',
    fermerSection: 'Close recipe entry',
    titreEdition: 'Edit the recipe',

    choixTitre: 'How do you want to add it?',
    choixMainTitre: 'I write it myself',
    choixMainTexte: 'Name, ingredients, steps: a guided form.',
    choixIaTitre: 'An AI writes it for me',
    choixIaTexte: 'ChatGPT or Claude writes it, you paste the reply.',
    choixLienTitre: 'I have a link',
    choixLienTexte: 'From any recipe site: the app fills it all in.',
    retourAuChoix: 'Change method',

    blocPlat: 'The dish',
    champNom: 'Dish name',
    champNomPlaceholder: 'Red lentil dahl',
    champTemps: 'Total time (min)',
    champPortions: 'Number of servings',
    champPortionsAide:
      'The amounts below are for this number of servings — the app rescales them for however many people you cook for.',
    champDescription: 'One tempting sentence (optional)',
    champDescriptionPlaceholder: 'Mild, spiced, ready in half an hour.',
    blocTags: 'Tags',
    tagsAide: 'They filter the catalog: veggie, quick, oven, asian…',
    tagNouveau: 'New tag',
    tagAjouter: 'Add the tag',
    blocIngredients: 'Ingredients',
    ingredientsAide:
      'One ingredient per line, with its amount and its aisle. The aisle is what sorts the shopping list in the order of the shop.',
    ingredientNom: 'Name of ingredient {{n}}',
    ingredientNomPlaceholder: 'red lentils',
    ingredientQuantite: 'Amount',
    ingredientUnite: 'Unit',
    ingredientRayon: 'Aisle',
    ingredientPlacard: 'Always in the cupboard (salt, oil, spices)',
    ingredientSupprimer: 'Remove ingredient {{n}}',
    ingredientAjouter: 'Add an ingredient',
    blocEtapes: 'Steps',
    etapesAide:
      'One step per block, in order: while cooking they scroll one by one. An ingredient in braces — "cook the {{exemple}}" — shows its dose.',
    etapeNumero: 'Step {{n}}',
    etapePlaceholder: 'Slice the onion and soften it in the oil…',
    etapeAstuce: 'Tip (optional)',
    etapeAstuceLabel: 'Tip for step {{n}}',
    etapeSupprimer: 'Remove step {{n}}',
    etapeAjouter: 'Add a step',
    erreurNom: 'Give the dish a name.',
    erreurDoublon: '"{{titre}}" is already in the catalog.',
    erreurTemps: 'Give the total time, in minutes.',
    erreurPortions: 'Give a number of servings, at least one.',
    erreurIngredients: 'Add at least one ingredient.',
    erreurIngredientNom: 'Ingredient {{n}}: its name is missing.',
    erreurIngredientQuantite: '"{{nom}}": its amount is missing.',
    erreurEtapes: 'Add at least one step.',

    iaEtape1Titre: 'Say what you feel like eating',
    iaEtape1Texte:
      'The app turns it into a full message that already carries the format it knows how to read back. Leave it empty for a recipe of the AI\'s choosing.',
    iaEtape2Titre: 'Paste that message into an AI',
    iaEtape2Texte:
      'Open ChatGPT or Claude, paste, send. Then copy its whole reply — code block, surrounding sentences, it does not matter.',
    iaEtape3Titre: 'Paste its reply back here',
    iaEtape3Texte: 'The app pulls the recipes out of it and checks them before adding them.',
    demandePlaceholder: 'E.g. 5 summer recipes, vegetarian, under 20 minutes',
    copie: 'Copied!',
    copierLePrompt: 'Copy the message for the AI',
    copieRefusee:
      'This browser refuses automatic copying. Select the text below and copy it by hand.',
    promptAMain: 'Message to copy by hand',
    reponsePlaceholder: 'Paste the AI reply here…',
    dejaAuCatalogue: 'Already in the catalog, {{mot}} aside: {{titres}}.',
    laissee: 'left',
    laissees: 'left',
    resteLaisseDeCote: 'The rest was left aside:',
    recetteAjoutee: '{{n}} recipe{{s}} added.',
    rienAAjouter: 'Nothing to add from this paste: check that you copied the whole AI reply.',
    echecAjout: 'Failed to add.',

    succesUne: '"{{titre}}" is in the catalog.',
    succesPlusieurs: '{{n}} recipes are in the catalog.',
    succesTexte: 'They join the others, on this device and on your household\'s.',
    enAjouterUneAutre: 'Add another recipe',
    voirLeCatalogue: 'Back to the catalog',

    ajoutEnCours: 'Adding…',
    enregistrer: 'Save',
    ajouterAuCatalogue: 'Add to catalog',
    terminer: 'Done',
    annuler: 'Cancel',
  },
  tour: {
    passer: 'Skip',
    etapesLabel: 'Tour steps',
    etapeLabel: 'Step {{n}} of {{total}}: {{titre}}',
    retour: 'Back',
    commencer: 'Start',
    suivant: 'Next',
    dialogueLabel: 'FFFood guided tour',
  },
  bandeauMinuteur: {
    label: '{{n}} timer{{s}} running, open management',
    termine: 'Done',
  },
  panneauMinuteurs: {
    fermer: 'Close timers',
    titre: 'Timers ({{n}})',
    dialogueLabel: 'Running timers',
    termine: 'Done',
    revenirA: 'Back to {{titre}}',
    supprimer: 'Delete the timer {{nom}}',
    toutSupprimer: 'Delete all',
  },
  notificationMinuteur: {
    corps: "{{titre}} — it's ready.",
  },
  app: {
    profil: 'My profile',
    synchroRefusee: 'Sync blocked',
    ficheIntrouvable: 'This recipe is no longer in the household catalogue.',
    chargement: 'Loading…',
    reglages: 'Settings',
    horsLigne: 'Offline — your changes will sync when the network is back',
    proposer: 'Suggest',
    panier: 'Basket ({{n}})',
    liste: 'List',
    cuisson: 'Cooking',
    foyerNonInitialiseReessayez: 'Household not ready yet, try again in a moment.',
    foyerNonInitialise: 'Household not ready.',
  },
  onboarding: [
    {
      titre: 'Pick a dish',
      texte: "Tap + to put it in this week's basket. You'll pick the others right after.",
    },
    {
      titre: 'The list makes itself',
      texte: 'Your dishes\' ingredients, added up and sorted by aisle. Tick what you already have, and at the shop just follow along.',
    },
    {
      titre: 'Then you cook',
      texte: 'Step by step, timers included. To share it all with someone, invite them from the ☰ menu.',
    },
  ],
  rayons: {
    'fruits-legumes': 'Fruit & vegetables',
    'viande-poisson': 'Meat & fish',
    cremerie: 'Dairy & chilled',
    boulangerie: 'Bread & bakery',
    epicerie: 'Groceries',
    surgeles: 'Frozen',
    boissons: 'Drinks',
    autre: 'Added by hand',
  },
  duree: {
    minuteurSansNom: 'Timer {{duree}}',
  },
  unites: {
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    cl: 'cl',
    l: 'l',
    cs: 'tbsp',
    cc: 'tsp',
    pincee: 'pinch',
    pincees: 'pinches',
    piece: 'piece',
    botte: 'bunch',
    bottes: 'bunches',
    separateurDecimal: '.',
  },
  sync: {
    partageNonConfigureAjout: 'Sharing is not configured: the recipe cannot be saved.',
    partageNonConfigureModification: 'Sharing is not configured: the change cannot be saved.',
    partageNonConfigureSuppression: 'Sharing is not configured: the recipe cannot be deleted.',
  },
  collage: {
    aucunJson: 'No JSON found in the pasted text.',
    jsonMalForme:
      'The JSON is incomplete or malformed — often an AI answer cut off mid-way. Ask for it again, or paste it in full.',
    listeVide: 'The pasted list is empty.',
    recetteNumero: 'Recipe #{{n}}',
  },
  erreur: {
    titre: 'The app stopped',
    texte:
      'Nothing is lost: your recipes, basket and list are saved. Reload to start again from the home screen.',
    recharger: 'Reload the app',
    details: 'Technical detail',
  },
  validation: {
    pasUnObjet: 'This is not a valid JSON object.',
    titreManquant: '"titre" is missing.',
    tempsInvalide: '"temps" must be a positive number of minutes.',
    portionsInvalide: '"portions" must be a number ≥ 1.',
    tagsInvalide: '"tags" must be a list (can be empty).',
    etapesInvalide: '"etapes" must be a non-empty list of text.',
    ingredientsInvalide: '"ingredients" must be a non-empty list.',
    ingredientN: 'ingredient #{{n}}',
    ingredientPasObjet: '{{oi}}: is not an object.',
    ingredientNomManquant: '{{oi}}: "nom" is missing.',
    ingredientQuantiteInvalide: '{{oi}}: "quantite" must be a positive number.',
    ingredientUniteInvalide: '{{oi}}: "unite" must be one of: {{liste}}.',
    ingredientRayonInvalide: '{{oi}}: "rayon" must be one of: {{liste}}.',
    imageInvalide:
      '"image" must point to a photo shipped with the app (/plats/<name>.webp). Leave the field out to use the thumbnail.',
  },
  miseAJour: {
    disponible: 'New version available',
    plusTard: 'Later',
    appliquer: 'Update',
  },
}

/**
 * Exporté pour `i18n.test.ts`, qui vérifie que les deux colonnes
 * portent exactement les mêmes clés et les mêmes `{{variables}}`.
 * Le repli sur le français rend une traduction manquante invisible à
 * l'usage : c'est précisément pour ça qu'un test doit la voir.
 */
export const dictionnaires: Record<Langue, Dico> = { fr, en }

function resoudre(dico: Dico, chemin: string): string | undefined {
  const parts = chemin.split('.')
  let cur: Dico | string = dico
  for (const p of parts) {
    if (typeof cur !== 'object' || cur === null) return undefined
    cur = (cur as Dico)[p] as Dico | string
  }
  return typeof cur === 'string' ? cur : undefined
}

/**
 * Une clé, une langue, ses variables. Le français sert de filet : une
 * clé absente de `en` s'affiche en français plutôt que de laisser son
 * chemin technique à l'écran (`i18n.test.ts` veille à ce que le cas ne
 * se produise pas).
 */
export function traduireEn(
  langue: Langue,
  chemin: string,
  variables?: Record<string, string | number>,
): string {
  const brut = resoudre(dictionnaires[langue], chemin) ?? resoudre(dictionnaires.fr, chemin) ?? chemin
  if (!variables) return brut
  return brut.replace(/\{\{(\w+)\}\}/g, (_, cle: string) => String(variables[cle] ?? ''))
}

export function etapesOnboarding(langue: Langue) {
  return dictionnaires[langue].onboarding as unknown as { titre: string; texte: string }[]
}

/** Les formules pour une recette sans photo, voir `phraseRecette`. */
export function phrasesSansPhoto(langue: Langue): string[] {
  const dico = (dictionnaires[langue].placeholders as unknown as { sansPhoto: Record<string, string> })
    .sansPhoto
  return Object.keys(dico)
    .sort((a, b) => Number(a) - Number(b))
    .map((cle) => dico[cle]!)
}

/**
 * La langue à la première ouverture. On ne présumait rien et on
 * servait du français à tout le monde, alors que l'anglais est traduit
 * de bout en bout : `navigator.language` répond à la question sans
 * jamais rien demander. Un choix déjà fait dans les réglages prime,
 * évidemment — c'est la seule valeur qu'on écrit.
 */
function lireLangueSauvegardee(): Langue {
  try {
    const v = localStorage.getItem(CLE_LANGUE)
    if (v === 'fr' || v === 'en') return v
  } catch {
    /* stockage indisponible : on continue avec la langue du navigateur */
  }
  // `window` et non `navigator` : Node en expose un, avec sa propre
  // locale (« en-US »), et les tests basculeraient en anglais sans le
  // vouloir. La détection n'a de sens que dans un navigateur.
  if (typeof window !== 'undefined') {
    // `startsWith` plutôt qu'une égalité : « en-GB », « en-US » et
    // « en » désignent la même colonne du dictionnaire.
    if (window.navigator?.language?.toLowerCase().startsWith('en')) return 'en'
  }
  return 'fr'
}

/**
 * La langue courante, hors React. `aggregate.ts`, `validerRecette.ts`
 * et `collerRecettes.ts` produisent du texte lu par un humain — des
 * unités (« c. à s. »), des messages de validation — sans être des
 * composants : ils n'ont ni contexte ni hook à leur disposition. Une
 * app n'affiche qu'une langue à la fois, donc un module en suffit à
 * la porter, et `FournisseurLangue` la tient à jour.
 */
let langueActive: Langue = lireLangueSauvegardee()

/** Traduction hors composant. Sous React, préférer `useLangue().t`. */
export const traduire = (chemin: string, variables?: Record<string, string | number>) =>
  traduireEn(langueActive, chemin, variables)

interface ContexteLangue {
  langue: Langue
  definirLangue: (l: Langue) => void
  t: (chemin: string, variables?: Record<string, string | number>) => string
}

const Contexte = createContext<ContexteLangue | null>(null)

export function FournisseurLangue({ children }: { children: ReactNode }) {
  const [langue, setLangue] = useState<Langue>(lireLangueSauvegardee)

  // Pendant le rendu, pas dans l'effet : les fonctions pures appelées
  // par les composants d'en dessous (formatQuantite, notamment) lisent
  // `langueActive` au cours de ce même rendu. La mettre à jour après
  // coup afficherait une fois les unités de l'ancienne langue.
  langueActive = langue

  useEffect(() => {
    try {
      localStorage.setItem(CLE_LANGUE, langue)
    } catch {
      /* stockage plein ou navigation privée stricte : tant pis, pas de mémorisation */
    }
    document.documentElement.lang = langue
  }, [langue])

  const t = (chemin: string, variables?: Record<string, string | number>) =>
    traduireEn(langue, chemin, variables)

  return <Contexte.Provider value={{ langue, definirLangue: setLangue, t }}>{children}</Contexte.Provider>
}

export function useLangue() {
  const ctx = useContext(Contexte)
  if (!ctx) throw new Error('useLangue doit être utilisé sous FournisseurLangue')
  return ctx
}
