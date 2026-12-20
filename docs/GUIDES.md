# Guides : règles d'écriture et mots-clés à traiter

Les guides (`src/data/guides/*.md`, rendus par `scripts/prerender.mjs`) font venir
sur fffood.fr des gens qui cherchent quoi cuisiner, et les amènent vers l'app.
Le format est décrit en tête de `scripts/guides.mjs`.

## Règles

- **Un guide = une requête** qu'on tape vraiment dans Google, notée dans `mot_cle`.
  Deux guides ne visent jamais la même (la validation le refuse) : on enrichit
  l'existant plutôt que d'en écrire un second.
- **Tout ce qu'on affirme se vérifie dans `src/data/recipes.json`** : temps,
  parts, quantités, ingrédients. Pas de prix, de calories ni de chiffres
  inventés. Si une donnée manque, on n'en parle pas.
- **Le guide apporte quelque chose qu'une liste de recettes n'apporte pas** :
  un ordre, une méthode, des ingrédients qui se partagent, des conseils de
  conservation, de vraies astuces de cuisson. Pas de remplissage, pas de
  phrases génériques.
- **Uniquement des recettes du catalogue**, avec au moins 4 cartes `{{recette …}}`.
  Un guide qui compose un menu a un champ `menu` (le bouton « mettre dans mon panier »).
- **Liens internes** : au moins un lien vers un autre guide quand c'est pertinent.
- Titre de page ≤ 60 caractères (`titre_seo`), description ≤ 160.
- Français, tutoiement exclu (on vouvoie, comme dans l'app).
- Avant de proposer : `npm run lint:guides` puis `npm run build`.

## Mots-clés à traiter

Cochés une fois publiés. Quand Google Search Console sera connecté, on
priorisera les requêtes où le site apparaît déjà sans être cliqué.

- [x] menu de la semaine
- [x] que manger ce soir
- [x] repas pas cher pour une famille
- [x] menu végétarien de la semaine
- [x] batch cooking de la semaine
- [x] menu de la semaine pour 2
- [x] que faire avec des restes de riz
- [x] plat mijoté facile pour le week-end
- [ ] recettes avec des lentilles (en attente : 3 recettes de lentilles au catalogue, il en faut au moins 4)
- [x] idées de dîner léger
- [x] menu de la semaine en hiver
- [x] recettes thaïes faciles à la maison
- [ ] que faire avec du chou-fleur (en attente : 3 recettes avec du chou-fleur au catalogue, il en faut au moins 4)
- [x] recettes avec des œufs pour le dîner
- [x] idées de repas avec du poisson
- [x] recettes de pommes de terre faciles
- [x] desserts faciles de grand-mère
- [x] entrées faciles pour recevoir
- [ ] plats du dimanche en famille
- [ ] repas sans four

## Pages « Que faire avec… » (`/ingredient/`)

À côté des guides, une page par ingrédient courant, générée au build depuis le corpus
(`scripts/ingredients.mjs`, rendue par `prerender.mjs`). Elle répond à la requête
« que faire avec des courgettes » : les plats qui en contiennent, les plus rapides
d'abord, combien en prévoir par personne (quand toutes les recettes comptent en g ou en
cl), les ingrédients qui reviennent avec, et un panier de 5 plats prêt à remplir.

- La liste est choisie à la main, avec une intro écrite pour chaque ingrédient. Rien
  n'est ajouté automatiquement.
- Même règle que les guides : au moins **4 vraies recettes**, sinon pas de page.
  `npm run lint:ingredients` le vérifie (et que chaque nom existe dans le corpus).
- Ajouter une page : une entrée dans `INGREDIENTS`, avec ses noms canoniques
  (« poulet » regroupe `blanc de poulet` et `cuisse de poulet`), la forme
  « avec des … » et une intro sans chiffre invérifiable.
- Quand un ingrédient passe à 4 recettes (les lentilles en ont 3), sa page peut naître.
