import { useEffect, useMemo, useRef, useState } from 'react'
import type { Recipe, Verdict } from '../types'
import { dosesDeLEtape, etapeEnTexte, formatQuantite } from '../lib/aggregate'
import { formatDuree, formatMinutes, minuteursDeLEtape } from '../lib/duree'
import { useWakeLock } from '../hooks/useWakeLock'
import type { Minuteurs } from '../hooks/useMinuteurs'
import { ecrireProgression, lireProgression, oublierProgression } from '../lib/progressionCuisson'
import { useLangue } from '../lib/i18n'
import { emojiIngredient } from '../lib/emojiIngredient'
import { nomIngredient, recetteAffichee } from '../lib/traduireRecette'
import BandeauMinuteur from '../components/BandeauMinuteur'
import { mesurer } from '../lib/mesure'
import Icone from '../components/Icone'
import ImageRecette from '../components/ImageRecette'
import AssietteRecette from '../components/AssietteRecette'
import VignettePlaceholder from '../components/VignettePlaceholder'
import { teinteRecette } from '../lib/identite'
import type { PimentApplique } from '../lib/piment'
import { ConsigneAPart } from '../components/ReglagePiquant'

/**
 * Les confettis de fin de recette : positions, teintes et délais fixés
 * une fois pour toutes plutôt que tirés au hasard, pour que l'écran rende
 * pareil d'une fois sur l'autre — et qu'une capture d'écran ne dépende
 * pas du moment où on l'a prise.
 */
const CONFETTIS = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 37) % 100) - 50,
  delai: (i % 6) * 70,
  angle: (i * 53) % 360,
  couleur: ['#a6d47e', '#ffb3b0', '#f2d24a', '#fff8ef', '#8fd3d7', '#eb9a45'][i % 6]!,
  forme: i % 3,
}))

interface Props {
  recette: Recipe
  /** Partagés avec toute l'app : ils survivent à la sortie de cet écran. */
  minuteurs: Minuteurs
  onOuvrirMinuteurs: () => void
  onVerdict: (v: Verdict) => void
  onQuitter: () => void
  /** Piment servi à part : la consigne s'affiche avant de commencer. */
  pimentAPart?: PimentApplique
}

export default function Cuisson({
  recette,
  minuteurs,
  onOuvrirMinuteurs,
  onVerdict,
  onQuitter,
  pimentAPart,
}: Props) {
  const { t, langue } = useLangue()
  const [index, setIndex] = useState(-1)
  // Lu une seule fois au montage : la valeur ne doit pas disparaître de
  // l'écran de préparation au moment où on écrit la progression suivante.
  const [reprise] = useState(() => lireProgression(recette.id))
  useWakeLock(true)

  // Ce qui s'affiche : titre, étapes et noms d'ingrédients dans la
  // langue de l'app. `recette` reste la version française du corpus —
  // c'est elle qui porte les clés d'agrégation et la morphologie que
  // sait lire `dosesDeLEtape`.
  const affichee = useMemo(() => recetteAffichee(recette, langue), [recette, langue])

  /**
   * Changer d'étape d'un revers de doigt, comme on tourne la page d'un
   * livre de cuisine posé à plat : les mains sont pleines de farine, viser
   * « Suivant » en bas de l'écran demande plus que balayer n'importe où.
   * Le sens retenu joue l'entrée de l'étape du bon côté. On ne termine
   * jamais la recette par un glissement — la dernière étape se ferme par
   * le bouton, exprès.
   */
  const [sens, setSens] = useState<'avant' | 'arriere'>('avant')
  const aller = (cible: number) => {
    if (cible < 0 || cible >= recette.etapes.length) return
    setSens(cible < index ? 'arriere' : 'avant')
    setIndex(cible)
  }
  const depart = useRef<{ x: number; y: number } | null>(null)
  const debutGlisse = (e: React.TouchEvent) => {
    const doigt = e.touches[0]
    depart.current = doigt ? { x: doigt.clientX, y: doigt.clientY } : null
  }
  const finGlisse = (e: React.TouchEvent) => {
    const debut = depart.current
    const doigt = e.changedTouches[0]
    depart.current = null
    if (!debut || !doigt) return
    const dx = doigt.clientX - debut.x
    const dy = doigt.clientY - debut.y
    // Un défilement vertical d'une étape longue ne doit pas tourner la page.
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    aller(dx < 0 ? index + 1 : index - 1)
  }

  // Les flèches du clavier, pour une tablette avec clavier ou un écran
  // d'ordinateur posé sur le plan de travail.
  useEffect(() => {
    if (index < 0) return
    const touche = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return
      if (e.key === 'ArrowRight') aller(index + 1)
      if (e.key === 'ArrowLeft') aller(index - 1)
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  })

  const etape = affichee.etapes[index] ?? ''
  const proposes = useMemo(() => minuteursDeLEtape(etape), [etape])

  /**
   * Les doses de l'étape, sorties de la phrase. Elles sont repérées sur
   * le texte français, puis réétiquetées avec le nom affiché : « ail »
   * devient « garlic » sans que la reconnaissance ait à savoir lire
   * l'anglais.
   */
  const doses = useMemo(() => {
    const source = recette.etapes[index]
    if (source === undefined) return []
    const parNom = new Map(affichee.ingredients.map((ing) => [ing.nom, ing]))
    return dosesDeLEtape(source, recette.ingredients).map((ing) => {
      const complet = parNom.get(ing.nom)
      return {
        cle: ing.nom,
        nom: complet?.affichage ?? ing.nom,
        quantite: formatQuantite(ing),
        emoji: emojiIngredient(ing.nom, complet?.rayon ?? 'autre'),
      }
    })
  }, [recette, affichee, index])

  const fini = index >= recette.etapes.length

  /**
   * L'entrée en cuisson part du bouton qu'on vient de toucher : l'écran
   * sombre s'ouvre en cercle depuis son centre et recouvre la fiche,
   * au lieu de la remplacer d'un coup. On retient le point de départ et
   * le rayon qui atteint le coin le plus éloigné ; tant que le cercle
   * grandit, la fiche reste montée dessous.
   */
  const [entree, setEntree] = useState<{ x: number; y: number; rayon: number } | null>(null)
  const commencer = (e: React.MouseEvent<HTMLButtonElement>, depart: number) => {
    const b = e.currentTarget.getBoundingClientRect()
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    const rayon = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    setEntree({ x, y, rayon })
    setSens('avant')
    setIndex(depart)
  }

  // On note l'étape en cours à chaque pas, et on oublie tout une fois
  // le plat terminé : reprendre une recette finie n'aurait aucun sens.
  useEffect(() => {
    if (index >= 1 && !fini) ecrireProgression(recette.id, index)
    if (fini) oublierProgression(recette.id)
  }, [recette.id, index, fini])

  const apercu = (sousLaCuisson: boolean) => {
    return (
      <div
        className="cuisson"
        aria-hidden={sousLaCuisson || undefined}
        style={sousLaCuisson ? { pointerEvents: 'none' } : undefined}
      >
        {/* Une flèche « précédent » sur un bouton « Quitter » disait deux
            choses à la fois : ici on n'a encore rien commencé, on revient
            juste en arrière. */}
        <button className="discret" onClick={onQuitter}>
          <Icone nom="precedent" taille={18} /> {t('cuisson.retour')}
        </button>

        <h1>{affichee.titre}</h1>

        <div
          className="vignette cuisson-vignette"
          data-sans-photo={recette.image ? undefined : 'true'}
          aria-hidden="true"
          style={{ '--teinte': teinteRecette(recette.titre) } as React.CSSProperties}
        >
          {!recette.image && <VignettePlaceholder recette={recette} />}
          <ImageRecette src={recette.image} />
          <span className="badge-temps">
            <Icone nom="minuteur" taille={14} /> {formatMinutes(recette.temps, t)}
          </span>
        </div>

        <h2>{t('cuisson.titreIngredients', { n: affichee.ingredients.length })}</h2>
        {affichee.ingredients.map((ing) => (
          <div className="rangee rangee-lecture rangee-ingredient" key={ing.nom}>
            <span className="emoji-ingredient" aria-hidden="true">
              {emojiIngredient(ing.nom, ing.rayon)}
            </span>
            <span className="nom">{ing.affichage}</span>
            <span className="qte">{formatQuantite(ing)}</span>
          </div>
        ))}
        {pimentAPart && (
          <ConsigneAPart
            piment={pimentAPart.piment}
            dose={`${formatQuantite(pimentAPart.ingredient)} ${nomIngredient(pimentAPart.ingredient.nom, langue)}`}
          />
        )}
        <h2>{t('cuisson.titreEtapes', { n: affichee.etapes.length })}</h2>
        <ol className="apercu-etapes">
          {affichee.etapes.map((etape, i) => (
            <li key={i}>{etapeEnTexte(etape)}</li>
          ))}
        </ol>

        {/* Toujours sous les yeux, quel que soit le défilement : on vient
            là pour commencer à cuisiner, pas pour lire jusqu'au bout. */}
        <div className="barre-actions">
          {reprise !== null && reprise < recette.etapes.length ? (
            <>
              {/* Une séance interrompue (le téléphone qui sonne, l'appli
                  balayée) reprend où elle en était — mais c'est un choix
                  explicite : rien de pire que de croire repartir du début
                  et sauter la moitié des étapes sans le voir. */}
              <button
                className="principal"
                onClick={(e) => {
                  mesurer('cuisson_reprise', { etape: reprise + 1, etapes: recette.etapes.length })
                  commencer(e, reprise)
                }}
              >
                <Icone nom="marmite" taille={20} />{' '}
                {t('cuisson.reprendre', { n: reprise + 1, total: recette.etapes.length })}
              </button>
              <button
                className="discret pleine-largeur"
                onClick={(e) => {
                  mesurer('cuisson_commencee', { etapes: recette.etapes.length, reprise: 0 })
                  commencer(e, 0)
                }}
              >
                {t('cuisson.repartirDuDebut')}
              </button>
            </>
          ) : (
            <button
              className="principal"
              onClick={(e) => {
                mesurer('cuisson_commencee', {
                  etapes: recette.etapes.length,
                  minutes: recette.temps,
                })
                commencer(e, 0)
              }}
            >
              <Icone nom="marmite" taille={20} />{' '}
              {t('cuisson.commencer', {
                total: recette.etapes.length,
                s: recette.etapes.length > 1 ? 's' : '',
              })}
            </button>
          )}
        </div>
      </div>
    )
  }

  if (index < 0) return apercu(false)

  if (fini) {
    return (
      <div className="cuisson-focus">
        <div className="ecran-fin">
          {/* Le plat servi, marqué de la coche, sous une pluie de
              confettis : la recette est finie, l'écran le fête. */}
          <div className="ecran-fin-plat" aria-hidden="true">
            <div className="confettis">
              {CONFETTIS.map((c, i) => (
                <span
                  key={i}
                  data-forme={c.forme}
                  style={
                    {
                      '--x': `${c.x * 3.4}px`,
                      '--delai': `${c.delai}ms`,
                      '--angle': `${c.angle}deg`,
                      background: c.couleur,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <div
              className="ecran-fin-vignette"
              style={{ '--teinte': teinteRecette(recette.titre) } as React.CSSProperties}
            >
              {!recette.image && <AssietteRecette titre={recette.titre} ingredients={recette.ingredients} />}
              <ImageRecette src={recette.image} />
            </div>
            <div className="ecran-fin-coche">
              <Icone nom="coche" taille={28} />
            </div>
          </div>
          <h1>{t('cuisson.cetaitComment')}</h1>
          <p>{t('cuisson.finTexte')}</p>
          {/* Les deux verdicts n'engagent pas la même chose : « à refaire »
              remonte le plat dans les propositions, « jamais » l'en écarte
              pour de bon. Ils avaient exactement la même apparence, à un
              pouce l'un de l'autre, au moment où on repose une poêle.
              L'un porte donc l'accent, l'autre reste en retrait. */}
          <div className="ecran-fin-choix">
            <button
              className="choix-verdict choix-verdict-oui"
              onClick={() => onVerdict('refaire')}
            >
              <Icone nom="etoile" taille={26} />
              {t('cuisson.aRefaire')}
            </button>
            <button className="choix-verdict" onClick={() => onVerdict('jamais')}>
              <Icone nom="fermer" taille={26} />
              {t('cuisson.jamais')}
            </button>
          </div>
          <button className="discret suite" onClick={onQuitter}>
            {t('cuisson.retourAuMenu')}
          </button>
        </div>
      </div>
    )
  }

  const focus = (
    <div
      className="cuisson-focus"
      data-entree={entree ? '' : undefined}
      style={
        entree
          ? ({
              '--entree-x': `${entree.x}px`,
              '--entree-y': `${entree.y}px`,
              '--entree-rayon': `${entree.rayon}px`,
            } as React.CSSProperties)
          : undefined
      }
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && e.animationName === 'cuisson-ouvrir') setEntree(null)
      }}
    >
      <header className="cuisson-entete">
        <button className="cuisson-rond" onClick={onQuitter} aria-label={t('cuisson.quitterModeCuisson')}>
          <Icone nom="fermer" taille={20} />
        </button>
        <div className="cuisson-progression">
          <span>{t('cuisson.etapeSur', { n: index + 1, total: recette.etapes.length })}</span>
          {/* Les traits n'étaient qu'un décor : relire l'étape 2 depuis la
              7 demandait cinq appuis sur « Précédent ». Ce sont des
              boutons, avec une zone de touche débordant largement les
              6 px visibles. */}
          <div className="progression">
            {recette.etapes.map((_, i) => (
              <button
                key={i}
                data-fait={i <= index}
                aria-current={i === index ? 'step' : undefined}
                aria-label={t('cuisson.allerAEtape', { n: i + 1 })}
                onClick={() => aller(i)}
              />
            ))}
          </div>
        </div>
        {/* Repère à droite pour équilibrer le bouton fermer à gauche —
            le minuteur, lui, vit désormais dans le bandeau ci-dessous,
            trop important pour tenir dans un petit rond. */}
        <span className="cuisson-rond cuisson-rond-vide" aria-hidden="true" />
      </header>

      <BandeauMinuteur
        liste={minuteurs.liste}
        maintenant={minuteurs.maintenant}
        sonne={minuteurs.sonnent.length > 0}
        onOuvrir={onOuvrirMinuteurs}
      />

      {/* `details` natif : replié il ne coûte qu'une ligne, déplié il
          montre tout d'un coup. Aucun état à gérer, et il s'ouvre même
          si le rendu React est occupé ailleurs. */}
      <details className="tiroir-ingredients">
        <summary>
          <span>{t('cuisson.titreIngredients', { n: affichee.ingredients.length })}</span>
          <Icone nom="suivant" taille={18} />
        </summary>
        <ul className="liste-ingredients">
          {affichee.ingredients.map((ing) => (
            <li key={ing.nom}>
              <span>{ing.affichage}</span>
              <b>{formatQuantite(ing)}</b>
            </li>
          ))}
        </ul>
      </details>

      {/* Seule zone qui défile : une étape longue ne pousse plus les
          boutons hors de l'écran. */}
      <div
        className="cuisson-corps"
        key={index}
        data-sens={sens}
        onTouchStart={debutGlisse}
        onTouchEnd={finGlisse}
      >
        {/* La dose n'est plus dans la phrase. « Faire revenir l'ail
            60 g dans la poêle » se lit deux fois : une pour la
            consigne, une pour le nombre. Les quantités montent donc
            au-dessus, en ligne, et l'étape redevient une phrase qu'on
            lit d'un trait à un mètre du plan de travail. */}
        {doses.length > 0 && (
          <ul className="doses-etape" aria-label={t('cuisson.dosesDeLEtape')}>
            {doses.map((d) => (
              <li key={d.cle}>
                <span aria-hidden="true">{d.emoji}</span>
                <b>{d.quantite}</b> {d.nom}
              </li>
            ))}
          </ul>
        )}

        <p className="etape-titre">{etapeEnTexte(etape)}</p>

        {/* Un bouton par durée citée dans l'étape : la durée est déjà
            sous les yeux, il ne reste qu'à la lancer. */}
        {proposes.length > 0 && (
          <div className="minuteurs-etape">
            {proposes.map((m) => (
              <button
                key={m.secondes}
                className="bouton-minuteur"
                onClick={() => {
                  mesurer('minuteur_lance', { secondes: m.secondes })
                  minuteurs.lancer(m.secondes, m.nom, recette.id, affichee.titre)
                }}
              >
                <Icone nom="minuteur" taille={16} /> {t('cuisson.lancer', { duree: formatDuree(m.secondes) })}
              </button>
            ))}
          </div>
        )}

        {affichee.astuces?.[index] && (
          <div className="bloc-astuce">
            <Icone nom="etoile" taille={20} />
            <p>{affichee.astuces[index]}</p>
          </div>
        )}
      </div>

      {/* Un geste ne se devine pas : sur la première étape, une ligne dit
          qu'on peut glisser. Écrans tactiles seulement (voir styles.css). */}
      {index === 0 && recette.etapes.length > 1 && (
        <p className="astuce-glisser" aria-hidden="true">
          <Icone nom="precedent" taille={14} /> {t('cuisson.astuceGlisser')} <Icone nom="suivant" taille={14} />
        </p>
      )}

      <div className="cuisson-actions">
        {index > 0 && (
          <button className="bouton-cuisson bouton-cuisson-secondaire" onClick={() => aller(index - 1)}>
            <Icone nom="precedent" taille={20} /> {t('cuisson.precedent')}
          </button>
        )}
        <button
          className="bouton-cuisson bouton-cuisson-principal"
          onClick={() => {
            setSens('avant')
            setIndex(index + 1)
          }}
        >
          {index + 1 === recette.etapes.length ? t('cuisson.termine') : (
            <>
              {t('cuisson.suivant')} <Icone nom="suivant" taille={20} />
            </>
          )}
        </button>
      </div>

    </div>
  )

  // Toujours la même structure, fiche dessous ou non : passer d'un
  // fragment à la seule `div` remontait tout l'écran de cuisson à la fin
  // du cercle, et l'étape rejouait son entrée une seconde fois.
  return (
    <>
      {entree && apercu(true)}
      {focus}
    </>
  )
}
