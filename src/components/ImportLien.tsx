import { useEffect, useRef, useState } from 'react'
import type { Recipe } from '../types'
import { useLangue } from '../lib/i18n'
import { extraireUrl, importerDepuisUrl } from '../lib/importerRecette'
import { mesurer } from '../lib/mesure'
import Icone from './Icone'
import FormulaireRecette from './FormulaireRecette'

/**
 * Le chemin « j'ai trouvé la recette sur un site » : on colle l'adresse,
 * l'app lit la page, puis ouvre le formulaire prérempli. Rien n'entre au
 * catalogue sans relecture — les quantités sont déduites de phrases
 * libres (« 2 c. à soupe d'huile ») et l'analyse peut se tromper.
 */
interface Props {
  onAjouter: (recette: Recipe) => Promise<void>
  onRetour: () => void
  /** L'adresse reçue par le menu « Partager » du téléphone : lue tout de suite. */
  adresseInitiale?: string
  titresExistants: string[]
  tagsConnus: string[]
}

export default function ImportLien({ onAjouter, onRetour, adresseInitiale = '', titresExistants, tagsConnus }: Props) {
  const { t } = useLangue()
  const [saisie, setSaisie] = useState(adresseInitiale)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [brouillon, setBrouillon] = useState<Recipe | null>(null)

  const importer = async () => {
    const url = extraireUrl(saisie)
    if (!url) {
      setErreur(t('import.adresseInvalide'))
      return
    }
    setErreur(null)
    setEnCours(true)
    try {
      setBrouillon(await importerDepuisUrl(url))
      mesurer('recette_importee', { resultat: 'lue' })
    } catch (e) {
      mesurer('recette_importee', { resultat: 'echec' })
      setErreur(e instanceof Error ? e.message : t('import.erreurServeur'))
    } finally {
      setEnCours(false)
    }
  }

  // Arrivé par un partage, on a déjà choisi la recette : la lire sans
  // attendre un second geste. Une fois seulement — le mode strict de React
  // monte deux fois, et un retour au champ ne doit pas relancer la lecture.
  const dejaLue = useRef(false)
  useEffect(() => {
    if (!adresseInitiale || dejaLue.current) return
    dejaLue.current = true
    void importer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (brouillon) {
    return (
      <>
        <p className="aide" role="status">
          {t('import.aRelire')}
        </p>
        <FormulaireRecette
          brouillon={brouillon}
          titresExistants={titresExistants}
          tagsConnus={tagsConnus}
          onValider={onAjouter}
          onAnnuler={() => setBrouillon(null)}
          libelleAnnuler={t('import.autreLien')}
        />
      </>
    )
  }

  return (
    <div className="parcours-ia">
      <p className="aide-champ">{t('import.texte')}</p>
      <input
        className="champ-texte"
        type="url"
        inputMode="url"
        autoCapitalize="off"
        autoCorrect="off"
        placeholder="https://…"
        value={saisie}
        onChange={(e) => setSaisie(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !enCours && saisie.trim() && importer()}
        aria-label={t('import.champ')}
      />
      {erreur && (
        <p className="aide espace-haut" role="alert">
          <Icone nom="alerte" taille={16} /> {erreur}
        </p>
      )}
      <div className="actions-formulaire">
        <button className="principal" onClick={importer} disabled={enCours || !saisie.trim()}>
          {enCours ? t('import.lecture') : t('import.bouton')}
        </button>
        <button className="discret suite pleine-largeur" onClick={onRetour} disabled={enCours}>
          {t('ajouter.retourAuChoix')}
        </button>
      </div>
    </div>
  )
}
