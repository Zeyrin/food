# Product Marketing Context — FFFood

**Document version:** v1
**Last updated:** 2026-12-11

> Lu par les skills marketing de `.claude/skills/` (copywriting, social, aso, paywalls, programmatic-seo…).
> Rédigé à partir du dépôt (README, LANCEMENT.md, docs/CONCEPTION.md, STORES.md, docs/GUIDES.md, docs/TUNNEL.md) et des décisions déjà prises dans le projet. Les lignes marquées **À confirmer** sont des hypothèses : corrigez-les.
> Ce dépôt est public : aucun chiffre d'audience ni de revenu n'est écrit ici.

## Product Overview
**One-liner:** Qu'est-ce qu'on mange ce soir ? Décidé. — choisir les repas de la semaine, en tirer la liste de courses, cuisiner, à deux, sans compte, même sans réseau au magasin.
**What it does:** On pioche ses dîners dans un catalogue de 138 recettes écrites à la main (ou on ajoute les siennes). La liste de courses se fait seule : ingrédients additionnés, rangés par rayon, après une passe de quinze secondes « ce que j'ai déjà ». En magasin on coche hors ligne ; en cuisine, mode étape par étape avec minuteurs.
**Product category:** Planificateur de repas / liste de courses (« menu de la semaine », « liste de courses appli », « idée repas »).
**Product type:** PWA grand public (fffood.fr) + apps Android/iOS (Capacitor, `fr.fffood.app`). Français d'abord, anglais disponible.
**Business model:** Freemium par foyer. Gratuit partout : catalogue, panier, liste, cuisson, rejoindre un foyer. **FFFood+** (apps des stores uniquement, RevenueCat) : ajouter ses propres recettes (lien, IA, à la main) + inviter quelqu'un dans son foyer. 3,99 €/mois, 24,99 €/an (essai 7 jours), à vie 59,99 € en option. Le site reste entièrement gratuit.

## Target Audience
**Cible :** foyers francophones de 2 à 4 personnes qui cuisinent le soir en semaine et font une grosse course hebdomadaire (couples, colocs, jeunes parents). **À confirmer.**
**Qui décide :** la personne qui fait les menus et la liste — souvent seule à porter la charge mentale du « on mange quoi », et qui veut la partager.
**Primary use case :** décider les dîners de la semaine et sortir une liste de courses juste, en une fois.
**Jobs to be done:**
- « Arrête de me faire décider tous les soirs ce qu'on mange. »
- « Donne-moi une liste où rien ne manque et rien n'est en double, rangée comme le magasin. »
- « Que l'autre puisse faire les courses sans m'appeler depuis le rayon. »
**Use cases:**
- Dimanche soir : 5 dîners choisis, liste partagée, courses le lundi.
- En magasin sans réseau (sous-sol, zone blanche) : la liste marche quand même.
- Envoyer « le menu de la semaine » à un proche par lien : il remplit son panier d'un geste.
- 18 h 30 sans idée : rangée « Vite fait ce soir », dîners en 20 minutes.

## Personas
B2C : une seule persona principale, deux rôles dans le foyer.
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| L'organisateur·rice | Ne plus décider seul·e chaque soir, ne rien oublier | Charge mentale, liste à refaire à la main | Semaine décidée en 30 secondes, liste qui se fait seule |
| Le·la partenaire qui fait les courses | Savoir quoi prendre sans appeler | Liste floue, SMS en rayon | Même liste cochée en temps réel, par rayon, hors ligne |

## Problems & Pain Points
**Core problem:** « On mange quoi ce soir ? » revient tous les jours, et la liste de courses qui va avec se refait à la main chaque semaine.
**Why alternatives fall short:**
- Apps de recettes (Marmiton, 750g) : des milliers de recettes, aucune liste agrégée par rayon ; on choisit encore seul.
- Apps de menus (Jow) : liées à un drive et à un compte ; on achète chez leurs partenaires.
- Apps de listes (Bring!, AnyList, Listonic) : la liste est partagée mais il faut la remplir soi-même ; aucune recette derrière.
- Mealime, Paprika : anglophones, compte ou achat, pas pensées pour le rayon français.
**What it costs them :** 20-30 min de liste par semaine, des oublis (second passage au magasin), du gaspillage, des dîners « pâtes encore ».
**Emotional tension :** lassitude, sentiment de tout porter seul·e, culpabilité du repas pas équilibré.

## Competitive Landscape
**Direct:** Jow — falls short because il faut un compte et le panier est pensé pour leurs drives partenaires.
**Direct:** Mealime / Paprika — anglophones, compte ou achat, catalogue non francophone.
**Secondary:** Bring!, AnyList, Listonic — partage de liste, mais aucune recette ni agrégation.
**Secondary:** Marmiton, 750g, comptes TikTok/Instagram de recettes — l'idée, pas la liste.
**Indirect:** papier sur le frigo, note partagée, groupe WhatsApp du foyer, « on verra au magasin ».

## Differentiation
**Key differentiators:**
- Corpus écrit à la main : chaque recette y est parce qu'on veut la manger.
- Liste agrégée et rangée par rayon, avec la passe « Chez moi » au lieu d'un inventaire.
- Sans compte : un code de 6 caractères ou un lien suffit pour partager le foyer.
- Hors ligne d'abord : la liste marche en magasin sans réseau.
**How we do it differently:** un ingrédient = un nom canonique, ce qui permet d'additionner les quantités entre recettes ; le partage est une capacité (qui a le lien a la liste).
**Why that's better:** de la décision au caddie en une seule app, à deux, sans inscription.
**Why customers choose us:** **À confirmer par des retours réels** — hypothèse : « c'est rapide » et « mon/ma partenaire voit la même liste ».

## Objections
| Objection | Response |
|-----------|----------|
| « Encore une appli de recettes » | Le catalogue est court et choisi ; la valeur est la liste qui se fait seule. Montrer la liste, pas les recettes. |
| « Je ne veux pas créer de compte » | Il n'y en a pas. |
| « 138 recettes, c'est peu » | Ajoutez les vôtres (lien, à la main, IA) ; le catalogue grossit chaque semaine. |
| « Pourquoi payer ? » | Tout l'usage de base est gratuit ; FFFood+ paie l'ajout de recettes perso et l'invitation dans le foyer. |

**Anti-persona:** qui veut un planning jour par jour, un suivi de calories ou un inventaire du placard ; qui veut la livraison/drive intégrée ; qui cherche des milliers de recettes.

## Switching Dynamics
**Push:** la liste refaite à la main, les oublis, l'appel depuis le rayon.
**Pull:** la liste qui se fait seule, partagée sans compte, hors ligne.
**Habit:** la note du téléphone, le même tour de plats, Marmiton en favori.
**Anxiety:** « encore une app à configurer », « mes recettes à moi n'y sont pas », « mes données ».

## Customer Language
**How they describe the problem:** **À collecter** (commentaires TikTok, retours des foyers testeurs). Requêtes réelles visées par les guides : « menu de la semaine », « que manger ce soir », « repas pas cher pour une famille », « idées de dîner léger ».
**How they describe us:** **À collecter.**
**Words to use:** ce soir, la semaine, décidé, la liste, le rayon, à deux, le foyer, chez moi, hors ligne, sans compte.
**Words to avoid:** « planifier ses repas » (ne distingue rien), « meal prep », « révolutionner », « IA » en tête de message, « inventaire », toute promesse santé ou prix chiffrée non vérifiée.
**Glossary:**
| Term | Meaning |
|------|---------|
| Foyer | Le groupe qui partage panier, liste et recettes (code ou lien) |
| Proposer / Panier / Liste / Cuisson | Les 4 écrans du parcours |
| Chez moi | La passe « ce que j'ai déjà » avant le magasin |
| FFFood+ | L'abonnement des apps (recettes perso + inviter) |
| Patate & Mémé Poêle | Les personnages de la BD TikTok « Les galères de Patate » |

## Brand Values
**1. Pas de compte, jamais.** Vous ouvrez l'app, vous êtes chez vous.
*Costs us:* pas d'e-mail à relancer, pas de liste de diffusion, pas de reciblage ; la rétention ne peut passer que par le produit.

**2. Ça marche dans le magasin.** Votre liste ne dépend pas du réseau.
*Costs us:* tout le corpus est embarqué au build ; pas de contenu chargé à la volée, mises à jour du catalogue par release.

**3. Écrit à la main.** Chaque recette est là parce qu'on veut la manger.
*Costs us:* catalogue qui grossit lentement ; un guide SEO est sauté s'il n'y a pas 4 vraies recettes pour le remplir.

**4. On dit ce qu'on ne fait pas.** Pas de calendrier, pas de stock, pas de calories.
*Costs us:* on refuse les fonctionnalités les plus demandées de la catégorie.

**5. On ne gate pas l'essentiel.** Choisir, lister, cuisiner, rejoindre son foyer restent gratuits.
*Costs us:* le paywall ne peut porter que sur l'ajout de recettes et l'invitation ; pas de bannière pub, pas de recette sponsorisée.

**Where each one is enforced:**
1. Sessions Supabase anonymes, table `membres` (`supabase/migration-01-appartenance.sql`) ; LANCEMENT.md « pas de LTD, pas de compte ».
2. `src/data/recipes.json` embarqué, IndexedDB (`idb-keyval`), PWA Workbox.
3. `npm run lint:recipes` ; règle des 4 cartes dans `docs/GUIDES.md`.
4. docs/CONCEPTION.md § « Ce qui n'est pas fait ».
5. `src/hooks/usePlus.tsx` (`exiger('recettes' | 'foyer')`), STORES.md § FFFood+.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Décidé | Phrases courtes, on tranche | Sec ou autoritaire | « Qu'est-ce qu'on mange ce soir ? **Décidé.** » |
| Concret | Des gestes, des durées, des objets | Du jargon produit | « Quinze secondes devant le frigo ouvert. » |
| Complice | On parle au foyer, à deux | Familier à l'excès | « À deux, sans compte. » |
| Drôle sur les réseaux | Vraies chutes, absurde, Mémé pince-sans-rire | Blague qui remplace l'astuce | BD « Les galères de Patate » : l'astuce reste au cœur |

**Tone by context:**
- Support : direct, on dit ce qui marche et ce qui ne marche pas.
- Launch : sobre, on montre l'écran plutôt que des superlatifs.
- Errors : on explique la cause en une phrase, on propose l'action.
- Sales (paywall) : exactement ce qu'on obtient, ce qui reste gratuit, prix et période du store.
- Social : humour (Patate), une astuce utile par post, CTA vers fffood.fr.
**Terms we own:** « Décidé. », « Chez moi », « le foyer », « Vite fait ce soir ».
**Never use (and why):** « révolutionnaire », « intelligent », « meal planner » (vide et anglais) ; « gratuit à vie » (FFFood+ existe) ; prix ou stats inventés (règle des guides).

## Proof Points
**Metrics:** 138 recettes écrites à la main ; 9 guides SEO (`/guides/`) ; une page HTML par recette.
**Customers:** aucun témoignage collecté. **À faire.**
**Testimonials:** —
**Value themes:**
| Theme | Proof |
|-------|-------|
| Liste qui se fait seule | Agrégation par nom canonique, rangement par rayon (captures README) |
| Partage sans compte | Code 6 caractères / lien `#/f/<uuid>` |
| Hors ligne | PWA + IndexedDB |

## Goals
**Business goal:** des foyers qui reviennent chaque semaine, puis des abonnés FFFood+ dans les apps.
**Conversion action:** une liste générée puis cochée en magasin (`liste_generee`), et une deuxième semaine (`retour` semaine=1). Côté apps : démarrage d'essai FFFood+.
**Current metrics:** suivis dans Rybbit (événements et lecture : `docs/TUNNEL.md`). Chiffres hors dépôt.

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-09 | Les BD Patate doivent être drôles à chaque slide (vraies chutes), pas seulement un twist final | Retour direct (projet) | social, image | active |
| 2026-12-08 | Chaque épisode finit sur un twist absurde + « raconte la suite en commentaire » | Décision projet | social | active |
| 2026-11-13 | Paywall : payant = ajouter ses recettes + inviter ; rejoindre reste gratuit | Décision projet (carte de décision) | paywalls, pricing, aso | active |
| 2026-11-13 | Les vidéos qui montrent l'app ont fait plus de vues que les carrousels d'astuces seuls | TikTok août vs oct-nov, un seul compte | social, video | watch |
| 2025-11-14 | Pas de compte, pas de LTD, pas d'AppSumo, pas d'avis Trustpilot | LANCEMENT.md | pricing, launch, referrals | active |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v1 (2026-12-11) — Initial context, auto-rédigé depuis le dépôt et les décisions du projet.
