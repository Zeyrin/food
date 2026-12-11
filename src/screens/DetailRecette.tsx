import { useEffect, useMemo, useState } from 'react'
import type { Recipe } from '../types'
import corpus from '../data/recipes.json'
import { PORTIONS_MAX, etapeEnTexte, formatQuantite, redimensionnerRecette } from '../lib/aggregate'
import { teinteRecette } from '../lib/identite'
import { useLangue } from '../lib/i18n'
import { nomIngredient, recetteAffichee } from '../lib/traduireRecette'
import { formatMinutes } from '../lib/duree'
import { mesurer } from '../lib/mesure'
import { emojiIngredient } from '../lib/emojiIngredient'
import { NATIF, partagerTexte } from '../lib/natif'
import { ORIGINE_PUBLIQUE } from '../lib/plateforme'
import Icone from '../components/Icone'
import ImageRecette from '../components/ImageRecette'
import VignettePlaceholder from '../components/VignettePlaceholder'
import ReglagePiquant from '../components/ReglagePiquant'
import { appliquerPiment, profilPiment, type ReglagePiment } from '../lib/piment'

interface Props {
  recette: Recipe
  /** Parts retenues au panier, ou celles du catalogue si le plat n'y est pas. */
  portions: number
  dansPanier: boolean
  /** Aimée après cuisson, ou écrite par le foyer (voir lib/favoris.ts). */
  favori: boolean
  /** Piquant retenu au panier, s'il y en a un. */
  piment: ReglagePiment | undefined
  /** Ajoute (avec les parts et le piquant choisis ici) ou retire du panier. */
  onBasculerPanier: (portions: number, piment: ReglagePiment | undefined) => void
  /** Change le piquant d'un plat déjà au panier. */
  onPiment: (piment: ReglagePiment | undefined) => void
  /** Change les parts d'un plat déjà au panier. */
  onPortions: (portions: number) => void
  onCuisiner: () => void
  onModifier: () => void
  /** Rejette si l'écriture échoue — l'écran le dit plutôt que de ne rien faire. */
  onSupprimer: () => Promise<void>
  onFermer: () => void
}

/**
 * Les plats du catalogue ont une page publique (scripts/prerender.mjs) ;
 * une recette collée par le foyer n'existe que chez lui, elle n'a rien
 * à partager.
 */
const PAGES_PUBLIQUES = new Set(corpus.map((r) => r.id))

const hoteDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function DetailRecette({
  recette,
  portions,
  dansPanier,
  favori,
  piment,
  onBasculerPanier,
  onPiment,
  onPortions,
  onCuisiner,
  onModifier,
  onSupprimer,
  onFermer,
}: Props) {
  const { t, langue } = useLangue()
  /* Ce qu'on lit à l'écran, dans la langue choisie. `recette` reste la
     source pour tout ce qui sert de clé (teinte, doses, identité). */
  const vue = useMemo(() => recetteAffichee(recette, langue), [recette, langue])
  /**
   * Confirmation dans la page plutôt qu'un `window.confirm` : la boîte
   * native s'affiche hors du thème de l'app, et son bouton « OK » est
   * exactement là où le doigt vient de cliquer — un double-appui
   * suffisait à supprimer une recette sans l'avoir lue.
   */
  const [confirmation, setConfirmation] = useState(false)

  /**
   * Supprimer passe par le réseau. Sans état d'échec, un appui sur
   * « Supprimer » hors ligne ne produisait rien du tout : la
   * confirmation restait ouverte, la recette en place, et aucun mot
   * pour expliquer pourquoi. On distingue donc l'attente de l'échec.
   */
  const [suppression, setSuppression] = useState(false)
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(null)

  const supprimer = async () => {
    setSuppression(true)
    setErreurSuppression(null)
    try {
      await onSupprimer()
    } catch {
      setErreurSuppression(t('detail.suppressionEchouee'))
      setSuppression(false)
    }
  }

  /**
   * La fiche montrait toujours les quantités du catalogue, même quand le
   * panier retenait six parts : la liste de courses et le mode cuisson
   * annonçaient alors des doses que la fiche contredisait.
   *
   * Le nombre se règle ici, là où on lit la recette et où la question se
   * pose (« on est quatre ce soir ») — plutôt qu'après coup, dans le
   * panier. Tant que le plat n'y est pas, le réglage reste local et sert
   * de valeur d'entrée ; une fois dedans, il écrit dans le panier.
   */
  const [choix, setChoix] = useState(portions)
  useEffect(() => setChoix(portions), [portions])

  const changerParts = (n: number) => {
    const parts = Math.min(PORTIONS_MAX, Math.max(1, n))
    setChoix(parts)
    if (dansPanier) onPortions(parts)
  }

  /* Même logique que les parts : réglé ici, écrit au panier s'il y est. */
  const profil = profilPiment(recette)
  const [reglage, setReglage] = useState(piment)
  useEffect(() => setReglage(piment), [piment])
  const changerPiquant = (r: ReglagePiment | undefined) => {
    setReglage(r)
    if (r) mesurer('piquant_choisi', { niveau: r.niveau, aPart: r.aPart ? 1 : 0 })
    if (dansPanier) onPiment(r)
  }

  const { recette: pimentee, piment: applique } = appliquerPiment(redimensionnerRecette(recette, choix), reglage)
  const doses = pimentee.ingredients

  /**
   * Le lien partagé vise la page publique du plat, pas l'app : elle se lit
   * sans maison ni JavaScript, s'affiche en aperçu dans une conversation,
   * et c'est elle qu'on veut voir citée ailleurs. Toujours l'adresse du
   * site, même depuis l'app des stores.
   */
  const [lienCopie, setLienCopie] = useState(false)
  const partager = async () => {
    const url = `${ORIGINE_PUBLIQUE}/recette/${recette.id}/`
    mesurer('recette_partagee', { partageNatif: NATIF || 'share' in navigator ? 1 : 0 })
    try {
      if (NATIF) {
        await partagerTexte(vue.titre, url)
        return
      }
      if (navigator.share) {
        await navigator.share({ title: vue.titre, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setLienCopie(true)
      setTimeout(() => setLienCopie(false), 2000)
    } catch {
      /* feuille de partage fermée sans choisir : rien à dire */
    }
  }

  return (
    <>
      <header className="entete-app">
        <div className="entete-app-titre">
          <button className="bouton-rond-discret" onClick={onFermer} aria-label={t('detail.retour')}>
            <Icone nom="precedent" taille={20} />
          </button>
          <h1>{vue.titre}</h1>
        </div>
      </header>

      <div
        className="detail-vignette vignette"
        data-sans-photo={recette.image ? undefined : 'true'}
        aria-hidden="true"
        style={{ '--teinte': teinteRecette(recette.titre) } as React.CSSProperties}
      >
        {!recette.image && <VignettePlaceholder recette={recette} avecPhrase />}
        <ImageRecette src={recette.image} />
      </div>

      {/* Les trois chiffres qu'on cherche avant de se décider, côte à côte
          et à la même place sur toutes les fiches — comme sur les applis
          de recettes : combien de temps, combien de choses à acheter,
          combien d'étapes. Le temps vivait en pastille sur la photo, les
          deux autres ne se lisaient qu'en comptant. */}
      <dl className="fiche-stats">
        <div>
          <dt>{t('detail.temps')}</dt>
          <dd>
            <Icone nom="minuteur" taille={18} /> {formatMinutes(recette.temps, t)}
          </dd>
        </div>
        <div>
          <dt>{t('detail.ingredients')}</dt>
          <dd>
            <Icone nom="panier" taille={18} /> {recette.ingredients.length}
          </dd>
        </div>
        <div>
          <dt>{t('detail.etapes')}</dt>
          <dd>
            <Icone nom="liste" taille={18} /> {recette.etapes.length}
          </dd>
        </div>
      </dl>

      {vue.description && <p className="aide detail-description">{vue.description}</p>}

      <div className="reglage-parts">
        <div className="reglage-parts-texte">
          <b>{t('detail.portions')}</b>
          {choix !== recette.portions && (
            <button className="lien-discret" onClick={() => changerParts(recette.portions)}>
              {t('detail.revenirA', { n: recette.portions })}
            </button>
          )}
        </div>
        <div className="compteur">
          <button onClick={() => changerParts(choix - 1)} aria-label={t('detail.moinsDeParts')}>
            <Icone nom="moins" taille={16} />
          </button>
          <span aria-live="polite">{choix}</span>
          <button
            onClick={() => changerParts(choix + 1)}
            disabled={choix >= PORTIONS_MAX}
            aria-label={t('detail.plusDeParts')}
          >
            <Icone nom="plus" taille={16} />
          </button>
        </div>
      </div>

      {profil && (
        <ReglagePiquant profil={profil} portions={choix} reglage={reglage} onChange={changerPiquant} />
      )}

      <div className="puces-info">
        {favori && (
          <span className="puce-info puce-favori">
            <Icone nom="coeur" taille={13} /> {t('detail.favori')}
          </span>
        )}
        {vue.tags.map((tag) => (
          <span className="puce-info" key={tag}>
            {tag}
          </span>
        ))}
      </div>

      {recette.source && (
        <a className="lien-source" href={recette.source} target="_blank" rel="noopener noreferrer">
          <Icone nom="lien" taille={14} /> {t('detail.source', { site: hoteDe(recette.source) })}
        </a>
      )}

      <h2>{t('detail.ingredients')}</h2>
      {doses.map((ing) => (
        <div className="rangee rangee-lecture rangee-ingredient" key={ing.nom}>
          <span className="emoji-ingredient" aria-hidden="true">
            {emojiIngredient(ing.nom, ing.rayon)}
          </span>
          <span className="nom">{nomIngredient(ing.nom, langue)}</span>
          <span className="qte">{formatQuantite(ing)}</span>
        </div>
      ))}
      {applique?.aPart && (
        <div className="rangee rangee-lecture rangee-ingredient rangee-a-part">
          <span className="emoji-ingredient" aria-hidden="true">
            🌶️
          </span>
          <span className="nom">
            {nomIngredient(applique.ingredient.nom, langue)} <em>{t('piment.aPartIngredient')}</em>
          </span>
          <span className="qte">{formatQuantite(applique.ingredient)}</span>
        </div>
      )}

      <h2>{t('detail.etapes')}</h2>
      <ol className="apercu-etapes">
        {vue.etapes.map((etape, i) => (
          <li key={i}>{etapeEnTexte(etape)}</li>
        ))}
      </ol>

      {/* Les gestes rares — retoucher, partager, retirer du catalogue —
          vivent en fin de fiche, là où on a fini de lire. Dans la barre
          collante, ils empilaient cinq boutons sur un tiers de l'écran et
          cachaient les ingrédients qu'on était venu lire. */}
      <div className="actions-secondaires">
        <button className="discret pleine-largeur" onClick={onModifier}>
          <Icone nom="crayon" taille={18} /> {t('detail.modifier')}
        </button>
        {PAGES_PUBLIQUES.has(recette.id) && (
          <button className="discret pleine-largeur" onClick={partager}>
            <Icone nom="lien" taille={18} /> {lienCopie ? t('detail.lienCopie') : t('detail.partager')}
          </button>
        )}
        {confirmation ? (
          <div className="bloc-confirmation" role="alertdialog" aria-label={t('detail.supprimerDuCatalogue')}>
            <p>{t('detail.supprimerConfirmation', { titre: vue.titre })}</p>
            <div className="rangee-boutons">
              <button
                className="discret"
                onClick={() => setConfirmation(false)}
                disabled={suppression}
              >
                {t('detail.annuler')}
              </button>
              <button className="discret danger" onClick={supprimer} disabled={suppression}>
                {suppression ? t('detail.suppressionEnCours') : t('detail.supprimer')}
              </button>
            </div>
            {erreurSuppression && (
              <div className="bloc-erreurs" role="alert">
                <p>{erreurSuppression}</p>
              </div>
            )}
          </div>
        ) : (
          <button className="discret pleine-largeur danger" onClick={() => setConfirmation(true)}>
            {t('detail.supprimerDuCatalogue')}
          </button>
        )}
      </div>

      <div className="barre-actions">
        <div className="barre-actions-ligne">
          <button className="principal" onClick={() => onBasculerPanier(choix, reglage)}>
            <Icone nom={dansPanier ? 'coche' : 'plus'} taille={20} />
            {dansPanier ? t('detail.retirerDuPanier') : t('detail.ajouterAuPanier')}
          </button>
          <button className="discret bouton-cuisiner" onClick={onCuisiner}>
            <Icone nom="marmite" taille={20} />
            <span>{t('detail.cuisiner')}</span>
          </button>
        </div>
      </div>
    </>
  )
}
