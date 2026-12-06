import { test } from 'node:test'
import assert from 'node:assert/strict'
import { avancerParcours, joursEntre, lireOrigine, semaineDepuis, validerParcours } from './parcours'

const APP = 'https://www.fffood.fr/'

test('provenance : utm d\'abord', () => {
  assert.equal(lireOrigine(`${APP}?utm_source=tiktok&utm_medium=social`, ''), 'tiktok')
  assert.equal(lireOrigine(`${APP}?utm_source=Instagram`, 'https://l.instagram.com/'), 'instagram')
  assert.equal(lireOrigine(`${APP}?utm_source=liste&utm_medium=partage`, ''), 'liste_recue')
  assert.equal(lireOrigine(`${APP}?utm_source=newsletter-x`, ''), 'autre_site')
})

test('provenance : liens de l\'app', () => {
  assert.equal(lireOrigine('https://www.fffood.fr/rejoindre/#/f/0b3f6d2e-8c1a-4f7e-9d2b-5a6c7e8f9a0b?de=A', ''), 'invitation')
  assert.equal(lireOrigine('https://www.fffood.fr/menu/#/m/mapo-tofu:2', ''), 'menu_partage')
})

test('provenance : référent', () => {
  assert.equal(lireOrigine(APP, 'https://www.tiktok.com/'), 'tiktok')
  assert.equal(lireOrigine(APP, 'https://l.instagram.com/?u=x'), 'instagram')
  assert.equal(lireOrigine(APP, 'https://lm.facebook.com/'), 'facebook')
  assert.equal(lireOrigine(APP, 'https://www.google.fr/'), 'google')
  assert.equal(lireOrigine(APP, 'android-app://com.google.android.googlequicksearchbox/'), 'google')
  assert.equal(lireOrigine(APP, 'https://duckduckgo.com/'), 'autre_moteur')
  assert.equal(lireOrigine(APP, 'https://exemple.org/'), 'autre_site')
  assert.equal(lireOrigine(APP, 'https://faketiktok.com/'), 'autre_site')
  assert.equal(lireOrigine(APP, ''), 'direct')
})

test('provenance : pages du site', () => {
  assert.equal(lireOrigine(APP, 'https://fffood.fr/guides/menu-vegetarien/'), 'guide')
  assert.equal(lireOrigine(APP, 'https://www.fffood.fr/recette/mapo-tofu/'), 'fiche_recette')
  assert.equal(lireOrigine(APP, 'https://www.fffood.fr/'), 'direct')
})

test('provenance : apps des stores', () => {
  assert.equal(lireOrigine('capacitor://localhost/', '', 'ios'), 'app_ios')
  assert.equal(lireOrigine('https://localhost/', '', 'android'), 'app_android')
})

test('semaines et jours', () => {
  assert.equal(joursEntre('2026-03-28', '2026-03-30'), 2) // passage à l'heure d'été
  assert.equal(semaineDepuis('2026-12-01', '2026-12-07'), 0)
  assert.equal(semaineDepuis('2026-12-01', '2026-12-08'), 1)
  assert.equal(semaineDepuis('2026-01-01', '2026-12-31'), 12)
})

test('parcours : première visite, puis un retour par jour', () => {
  const a = avancerParcours(null, '2026-12-01', 'tiktok')
  assert.deepEqual(a.visite, { geste: 'premiere_visite', origine: 'tiktok' })

  const memeJour = avancerParcours(a.etat, '2026-12-01', 'direct')
  assert.equal(memeJour.visite, null)

  const b = avancerParcours(a.etat, '2026-12-09', 'direct')
  assert.deepEqual(b.visite, { geste: 'retour', origine: 'tiktok', semaine: 1, absence: 8 })
  assert.deepEqual(b.etat, { premiere: '2026-12-01', origine: 'tiktok', derniere: '2026-12-09' })
})

test('parcours : un stockage abîmé repart de zéro', () => {
  assert.equal(validerParcours(null), null)
  assert.equal(validerParcours({ premiere: 'hier', origine: 'tiktok', derniere: '2026-12-01' }), null)
  assert.equal(validerParcours({ premiere: '2026-12-01', origine: 'myspace', derniere: '2026-12-01' }), null)
  assert.deepEqual(
    validerParcours({ premiere: '2026-12-01', origine: 'guide', derniere: '2026-12-02' }),
    { premiere: '2026-12-01', origine: 'guide', derniere: '2026-12-02' },
  )
})
