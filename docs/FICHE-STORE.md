# Fiche App Store et Google Play

Textes prêts à coller dans App Store Connect et la Google Play Console, rédigés avec le
skill `aso` à partir de `.agents/product-marketing.md`. Les limites de caractères sont
vérifiées. Les prix ne s'écrivent pas ici : ils viennent des consoles (voir STORES.md).

L'app n'est pas encore publiée : il n'y a ni note, ni avis, ni chiffre de conversion à
auditer. Cette fiche est donc une **première version**, à réviser après 4 semaines de
données (vues de la fiche, installations, `offre_vue` / `abonnement_pris`).

## Les choix

- **Le nom porte les deux mots que les gens tapent** : « menus » et « courses ». Personne
  ne cherche « FFFood ».
- **Le sous-titre dit ce que les concurrents n'ont pas** : la liste rangée par rayon.
- **Les mots-clés Apple ne répètent aucun mot du nom ni du sous-titre** : Apple les
  combine déjà. Pas d'espace après les virgules, pas de nom de concurrent (refus 2.3.7).
- **Aucune promesse qu'on ne tient pas** : pas de « planning », pas de « calories »,
  pas d'« IA » en tête. Ce que la catégorie promet et que FFFood refuse (voir
  docs/CONCEPTION.md § Ce qui n'est pas fait) n'apparaît pas.
- **FFFood+ est annoncé dans la description**, avec ce qui reste gratuit. Apple et Google
  veulent que l'achat intégré soit clair avant l'installation.

## App Store (iOS)

| Champ | Texte | Car. |
|---|---|---|
| Nom (30) | `FFFood : menus et courses` | 25 |
| Sous-titre (30) | `Liste de courses par rayon` | 26 |
| Mots-clés (100) | `recette,repas,semaine,dîner,cuisine,partage,famille,couple,idée,frigo,magasin,minuteur,batch,cooking` | 100 |
| Catégorie principale | Cuisine et boissons | |
| Catégorie secondaire | Productivité | |

**Texte promotionnel (170)**, modifiable sans nouvelle version :

> Qu'est-ce qu'on mange ce soir ? Décidé. Choisissez vos dîners, la liste de courses se fait seule, rangée par rayon, et marche même sans réseau au magasin.

(154 caractères)

**Description** : la même que Google Play, ci-dessous. Apple ne l'indexe pas pour la
recherche, elle sert à convaincre : les trois premières lignes comptent le plus.

**Note au relecteur** (règle 4.2, « simple site emballé ») :

> FFFood fonctionne entièrement hors ligne : catalogue, liste de courses et mode cuisson sont embarqués dans l'app. Elle utilise des fonctions natives : notifications locales pour les minuteurs de cuisson, écran maintenu allumé pendant la cuisson, partage natif des listes et des menus. L'abonnement FFFood+ passe par les achats intégrés (RevenueCat / StoreKit). Aucun compte n'est nécessaire : pour tester le foyer partagé, créez une maison depuis l'écran d'accueil, puis rejoignez-la depuis un second appareil avec le code à six caractères affiché dans Réglages.

## Google Play (Android)

| Champ | Texte | Car. |
|---|---|---|
| Titre (30) | `FFFood : menus et courses` | 25 |
| Description courte (80) | `Menus de la semaine et liste de courses par rayon, à deux, sans compte.` | 71 |
| Catégorie | Cuisine et boissons | |
| Tags | Recettes, Liste de courses, Planification des repas | |

**Description complète** (indexée par Google Play, 1 857 caractères sur 4 000) :

```
Qu'est-ce qu'on mange ce soir ? Décidé.

FFFood choisit avec vous les repas de la semaine, en tire la liste de courses et vous guide en cuisine. À deux, sans compte, même sans réseau au magasin.

CHOISIR LES REPAS DE LA SEMAINE
• 138 recettes écrites à la main, testées, avec photo
• Des filtres sous le pouce : rapide, végé, pour quatre…
• Une rangée « Vite fait ce soir » pour les soirs sans idée

UNE LISTE DE COURSES QUI SE FAIT SEULE
• Les ingrédients de tous vos plats sont additionnés : 3 recettes avec des oignons, une seule ligne
• Rangée par rayon, comme le magasin
• Quinze secondes devant le frigo : touchez ce que vous avez déjà, le reste part sur la liste
• Cochez en magasin, même hors ligne, sous-sol ou zone blanche

À DEUX, SANS COMPTE
• Un code de six caractères suffit pour partager la maison
• Même panier, même liste cochée en temps réel sur chaque téléphone
• Envoyez le menu de la semaine par lien : on remplit son panier d'un geste

CUISINER PAS À PAS
• Une étape à la fois, en grand, l'écran reste allumé
• Les doses de l'étape affichées au-dessus
• Des minuteurs en un toucher, qui sonnent même si vous changez d'écran

FFFOOD+
Toujours gratuit : toutes les recettes du catalogue, le panier, la liste de courses, la cuisson pas à pas et les minuteurs. Rejoindre une maison sur invitation est gratuit aussi.

FFFood+ ajoute deux choses :
• Vos propres recettes, depuis un lien, à la main ou avec une IA
• Inviter quelqu'un dans votre maison

Abonnement mensuel ou annuel (essai gratuit sur l'annuel), ou achat à vie. Prix affichés dans l'app. L'abonnement se renouvelle automatiquement sauf résiliation au moins 24 h avant la fin de la période ; il se gère dans les réglages de votre compte Google Play.

Pas de compte, pas de pub. Vos données : https://www.fffood.fr/donnees.html
Conditions : https://www.fffood.fr/conditions.html
```

## Les captures (6, dans cet ordre)

La première capture compte presque autant que le nom : beaucoup ne vont pas plus loin.
On ouvre donc sur ce qui distingue l'app (la liste par rayon), pas sur un catalogue de
recettes comme tous les concurrents. Texte en haut, gros, 5 à 7 mots ; l'écran dessous.

| # | Écran (docs/captures/) | Légende |
|---|---|---|
| 1 | `magasin.png` | **La liste se fait seule, rangée par rayon** |
| 2 | `proposer.png` | **Vos dîners de la semaine en 30 secondes** |
| 3 | `chez-moi.png` | **Touchez ce que vous avez déjà** |
| 4 | liste partagée sur deux téléphones (à capturer) | **À deux, sur la même liste, sans compte** |
| 5 | `etape.png` | **Cuisinez une étape à la fois** |
| 6 | `magasin.png` en mode avion (à capturer) | **Même sans réseau au magasin** |

Formats : iPhone 6,9" (1320 × 2868) obligatoire ; Play Store 1080 × 1920 minimum, plus
une image de présentation 1024 × 500 (reprendre `public/og.jpg` recadrée).

## « Nouveautés » de la première version

```
Première version de FFFood sur les stores : les repas de la semaine, la liste de courses par rayon et la cuisson pas à pas, à deux et sans compte.
```

## À refaire après le lancement

- Après 4 semaines : comparer vues de fiche et installations par source (recherche,
  navigation, lien). Si la recherche domine, tester d'autres mots-clés ; sinon travailler
  les captures.
- Dès 10 avis : y relever les mots exacts des utilisateurs et les reporter dans
  `.agents/product-marketing.md` (Customer Language) puis dans cette fiche.
- Demander une note seulement après un geste réussi (une liste cochée jusqu'au bout),
  jamais au lancement, et par l'API native de chaque store.
