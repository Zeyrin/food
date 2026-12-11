# Lire le tunnel FFFood dans Rybbit

Ce document explique quoi regarder dans Rybbit pour savoir **où les gens
décrochent** et **si ceux qui arrivent de TikTok reviennent**. Le code est dans
`src/lib/mesure.ts` (les gestes) et `src/lib/parcours.ts` (provenance et semaine).

## Pourquoi « 1,2 session par visiteur » ne dit pas grand-chose

Rybbit reconnaît un visiteur par une empreinte (IP + navigateur) **renouvelée
chaque jour** — c'est ce que promet `public/donnees.html`. Quelqu'un qui revient
le lendemain compte donc comme un nouveau visiteur. Le chiffre « visiteurs » est
gonflé, « sessions par visiteur » est écrasé vers 1, et la page *Retention* de
Rybbit ne peut rien montrer d'utile.

C'est l'appareil qui le sait. Depuis cette version, l'app garde chez elle le jour
de la première visite et la provenance, et joint à **chaque geste** deux
propriétés :

| Propriété | Valeurs | Sens |
|---|---|---|
| `origine` | `tiktok`, `instagram`, `facebook`, `pinterest`, `reddit`, `youtube`, `google`, `bing`, `autre_moteur`, `guide`, `fiche_recette`, `invitation`, `menu_partage`, `liste_recue`, `app_ios`, `app_android`, `direct`, `autre_site` | d'où l'appareil est arrivé **la première fois** |
| `semaine` | `0` à `12` | semaines depuis la première visite (0 = la première) |

Aucune date, aucun identifiant ne sort.

## Les liens à mettre dans les bios

Une légende TikTok ou Instagram n'est pas cliquable : seul le lien de la bio
compte. Mettez-y ces adresses courtes, qui redirigent avec les bons paramètres :

| Où | Lien |
|---|---|
| Bio TikTok | `fffood.fr/tiktok` |
| Bio Instagram | `fffood.fr/insta` (ou `fffood.fr/ig`) |
| Pinterest | `fffood.fr/pinterest` |

Pour une campagne précise (un partenariat avec un créateur, par exemple), un lien
à la main marche aussi : `https://www.fffood.fr/?utm_source=tiktok&utm_campaign=createur-x`.
`utm_source` doit être un des noms ci-dessus (`tiktok`, `instagram`, `ig`,
`facebook`, `pinterest`, `reddit`, `youtube`…), sinon l'arrivée est rangée en
`autre_site`. `utm_campaign` apparaît dans Rybbit sur la session, pas sur les
gestes.

## Les étapes du tunnel

| Étape | Geste Rybbit | Propriétés utiles |
|---|---|---|
| Première ouverture | `premiere_visite` | `origine` |
| Écran d'accueil vu | `accueil_vu` | |
| Foyer créé | `foyer_cree` | |
| Foyer rejoint (partenaire) | `foyer_rejoint` | `voie` : `invitation`, `code`, `lien`, `reprise` |
| Plat ajouté à la semaine | `plat_ajoute_au_panier` | |
| Liste générée | `liste_generee` | |
| Liste envoyée | `liste_envoyee` | |
| Courses terminées en magasin | `courses_terminees` | |
| Invitation envoyée | `invitation_envoyee` | `voie` |
| Menu partagé | `menu_partage` | `voie` |
| Recette importée par lien | `recette_importee` | `resultat` : `lue`, `echec` |
| Offre FFFood+ vue (apps) | `offre_vue` | `raison` |
| Offre fermée sans achat (apps) | `offre_fermee` | `raison` |
| Abonnement pris (apps) | `abonnement_pris` | `formule` |
| Retour un autre jour | `retour` | `semaine`, `absence` (jours depuis la visite précédente, max 30) |

`premiere_visite` et `retour` sont comptés **au plus une fois par jour et par
appareil**.

## 1. Le tunnel du premier jour (page *Funnels*)

Dans Rybbit : **Funnels → New funnel** (offre Standard ou plus). Ajoutez ces
étapes, chacune de type **Event** :

1. `premiere_visite`
2. `foyer_cree`
3. `plat_ajoute_au_panier`
4. `liste_generee`
5. `courses_terminees`

Enregistrez-le sous « Premier jour ». Rybbit montre combien passent chaque
étape, donc où ça décroche.

Pour comparer les canaux, dupliquez-le (**Clone**) et ajoutez sur l'étape 1 un
filtre de propriété `origine` = `tiktok`. Refaites-en un pour `instagram`,
`google`, `guide`. Un tunnel Rybbit suit l'empreinte du jour : il mesure bien
**ce qui se passe le premier jour**, pas la semaine suivante — c'est la partie 2.

## 2. Est-ce qu'ils reviennent ? (page *Events*)

Ouvrez **Events**, cliquez sur `retour`, et regardez la répartition de la
propriété `semaine`, puis celle de `origine`.

Le chiffre à suivre chaque lundi, sur les 7 derniers jours :

> **Rétention semaine 1** = nombre de `retour` avec `semaine` = 1
> ÷ nombre de `premiere_visite` de la semaine d'avant

Faites-le une fois tous canaux confondus, puis en filtrant `origine` = `tiktok`.

Plus parlant encore que le retour : **l'usage en 2e semaine**. Cliquez sur
`liste_generee` (ou `courses_terminees`) et filtrez `semaine` = 1. C'est la
métrique de `LANCEMENT.md` : une liste cochée en magasin, puis une deuxième
semaine.

## 3. Le partage

`invitation_envoyee` puis `foyer_rejoint` avec `voie` = `invitation` : combien
d'invitations envoyées deviennent un vrai partenaire. Filtrez par `origine` pour
voir quels canaux amènent des foyers à deux.

## 4. L'envie de FFFood+

Dans les apps : `offre_vue` par `raison` (où le paywall s'est montré), puis
`abonnement_pris`. Le rapport des deux est le taux de conversion du paywall.

## Tableau de suivi conseillé

| Semaine | `premiere_visite` (dont TikTok) | `foyer_cree` | `liste_generee` | `retour` semaine 1 | `liste_generee` semaine 1 |
|---|---|---|---|---|---|
| | | | | | |

Les chiffres sont fiables à partir de la mise en ligne de cette version : les
appareils déjà venus avant n'ont pas de date de première visite et seront
comptés une première fois en `premiere_visite`, avec la provenance de ce
jour-là. Comptez deux semaines avant de lire la rétention.
