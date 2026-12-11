import { formatQuantite } from '../lib/aggregate'
import { useLangue } from '../lib/i18n'
import { nomIngredient } from '../lib/traduireRecette'
import {
  NIVEAUX_PIMENT,
  PIMENTS,
  assiettesAPart,
  dosePiment,
  type ProfilPiment,
  type ReglagePiment,
} from '../lib/piment'

interface Props {
  profil: ProfilPiment
  /** Parts retenues : les doses affichées y sont rapportées. */
  portions: number
  reglage: ReglagePiment | undefined
  onChange: (reglage: ReglagePiment | undefined) => void
}

/**
 * L'échelle de piquant de la fiche. Chaque cran affiche sa dose exacte,
 * pour les parts choisies : c'est le chiffre, plus que le mot « fort »,
 * qui rassure quelqu'un qui n'ose pas le piment.
 */
export default function ReglagePiquant({ profil, portions, reglage, onChange }: Props) {
  const { t, langue } = useLangue()
  const type = PIMENTS[profil.piment]
  const aPart = reglage?.aPart === true
  const parts = aPart ? assiettesAPart(portions) : portions
  const nom = nomIngredient(type.nom, langue)
  const quantite = (niveau: (typeof NIVEAUX_PIMENT)[number]) => dosePiment(profil.piment, niveau, parts)
  const chiffre = (niveau: (typeof NIVEAUX_PIMENT)[number]) =>
    formatQuantite({ quantite: quantite(niveau), unite: type.unite })
  /* « 2 » tout seul ne dit pas ce qu'on compte : un piment entier se
     nomme, une cuillère porte déjà son unité. */
  const dose = (niveau: (typeof NIVEAUX_PIMENT)[number]) =>
    type.unite === 'piece'
      ? t('piment.pieces', { n: chiffre(niveau), s: quantite(niveau) > 1 ? 's' : '' })
      : chiffre(niveau)
  const doseNommee = (niveau: (typeof NIVEAUX_PIMENT)[number]) =>
    type.unite === 'piece' ? `${chiffre(niveau)} × ${nom}` : `${chiffre(niveau)} ${nom}`

  return (
    <section className="reglage-piquant" aria-labelledby="titre-piquant">
      <div className="reglage-piquant-entete">
        <span className="reglage-piquant-picto" aria-hidden="true">
          🌶️
        </span>
        <div>
          <b id="titre-piquant">{t('piment.titre')}</b>
          <span className="reglage-piquant-nom">{nom}</span>
        </div>
      </div>

      <div className="echelle-piquant" role="radiogroup" aria-label={t('piment.choisirNiveau')}>
        <button
          role="radio"
          aria-checked={!reglage}
          className="cran-piquant"
          data-niveau="0"
          onClick={() => onChange(undefined)}
        >
          <span className="cran-piquant-jauge" aria-hidden="true" />
          <span className="cran-piquant-libelle">{profil.remplace ? t('piment.telQuel') : t('piment.sans')}</span>
          <span className="cran-piquant-dose" aria-hidden="true">
            —
          </span>
        </button>
        {NIVEAUX_PIMENT.map((niveau, i) => (
          <button
            key={niveau}
            role="radio"
            aria-checked={reglage?.niveau === niveau}
            className="cran-piquant"
            data-niveau={i + 1}
            onClick={() => onChange({ niveau, ...(aPart ? { aPart } : {}) })}
          >
            <span className="cran-piquant-jauge" aria-hidden="true">
              {Array.from({ length: 4 }, (_, j) => (
                <i key={j} data-plein={j <= i ? 'true' : undefined} />
              ))}
            </span>
            <span className="cran-piquant-libelle">{t(`piment.niveaux.${niveau}`)}</span>
            <span className="cran-piquant-dose">{dose(niveau)}</span>
          </button>
        ))}
      </div>

      <label className="bascule-piquant">
        <span>
          <b>{t('piment.aPart')}</b>
          <span className="aide">{t('piment.aPartAide')}</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={aPart}
          onChange={(e) =>
            onChange({ niveau: reglage?.niveau ?? 'moyen', ...(e.target.checked ? { aPart: true } : {}) })
          }
        />
      </label>

      {reglage && (
        <p className="resume-piquant" aria-live="polite">
          {aPart
            ? t('piment.pourAssiettes', { dose: doseNommee(reglage.niveau), n: parts, s: parts > 1 ? 's' : '' })
            : t('piment.dansLePlat', { dose: doseNommee(reglage.niveau) })}
        </p>
      )}

      {reglage && aPart && <ConsigneAPart piment={profil.piment} />}
    </section>
  )
}

/** La consigne de service « à part », reprise telle quelle en cuisson. */
export function ConsigneAPart({ piment, dose }: { piment: ProfilPiment['piment']; dose?: string }) {
  const { t } = useLangue()
  return (
    <div className="consigne-piquant" role="note">
      <b>
        🌶️ {t('piment.consigneTitre')}
        {dose ? ` · ${dose}` : ''}
      </b>
      <p>{t(`piment.consigne.${piment}`)}</p>
    </div>
  )
}
