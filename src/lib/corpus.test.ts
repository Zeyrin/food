import { test } from 'node:test'
import assert from 'node:assert/strict'
import corpus from '../data/recipes.json'
import ancienne from './corpus.fixture.json'
import type { Recipe } from '../types'
import { empreinte, estVersionDuCorpus, mettreAJourDepuisCorpus } from './corpus'

const CORPUS = corpus as Recipe[]
const actuelle = (id: string) => CORPUS.find((r) => r.id === id)!
/** La piperade telle qu'un foyer créé avant l'ajout des photos l'a reçue. */
const PIPERADE_ANCIENNE = ancienne as Recipe

test('l’empreinte ignore l’ordre des clés (jsonb le change)', () => {
  const r = actuelle('piperade')
  const melangee = Object.fromEntries(Object.entries(r).reverse()) as unknown as Recipe
  assert.equal(empreinte(melangee), empreinte(r))
})

test('toutes les versions courantes et l’ancienne piperade sont connues', () => {
  for (const r of CORPUS) assert.ok(estVersionDuCorpus(r), r.id)
  assert.ok(estVersionDuCorpus(PIPERADE_ANCIENNE))
})

test('une copie jamais touchée reçoit la version courante', () => {
  const { catalogue, aModifier, aAjouter } = mettreAJourDepuisCorpus(
    [PIPERADE_ANCIENNE],
    [actuelle('piperade')],
    new Set(['piperade']),
  )
  assert.deepEqual(aAjouter, [])
  assert.equal(aModifier.length, 1)
  assert.deepEqual(catalogue[0], actuelle('piperade'))
})

test('une recette retouchée par le foyer garde ses mots, mais reçoit la photo qui lui manquait', () => {
  const retouchee: Recipe = { ...PIPERADE_ANCIENNE, titre: 'Piperade de mamie', image: undefined }
  const { catalogue, aModifier } = mettreAJourDepuisCorpus([retouchee], [actuelle('piperade')], null)
  assert.equal(catalogue[0]!.titre, 'Piperade de mamie')
  assert.deepEqual(catalogue[0]!.etapes, retouchee.etapes)
  assert.equal(catalogue[0]!.image, actuelle('piperade').image)
  assert.equal(aModifier.length, 1)
})

test('rien à faire quand le foyer est déjà à jour', () => {
  const { aModifier, aAjouter } = mettreAJourDepuisCorpus(CORPUS, CORPUS, null)
  assert.equal(aModifier.length, 0)
  assert.equal(aAjouter.length, 0)
})

test('une recette nouvelle arrive, une recette supprimée par le foyer ne revient pas', () => {
  const sansAioli = CORPUS.filter((r) => r.id !== 'aioli-provencal')
  const nouveau = mettreAJourDepuisCorpus(sansAioli, CORPUS, new Set(sansAioli.map((r) => r.id)))
  assert.deepEqual(nouveau.aAjouter.map((r) => r.id), ['aioli-provencal'])

  const supprime = mettreAJourDepuisCorpus(sansAioli, CORPUS, new Set(CORPUS.map((r) => r.id)))
  assert.deepEqual(supprime.aAjouter, [])
})

test('les recettes propres au foyer ne sont jamais touchées', () => {
  const maison: Recipe = { ...actuelle('piperade'), id: 'maison-123', titre: 'Pâtes du lundi' }
  const { catalogue, aModifier } = mettreAJourDepuisCorpus([maison], [], null)
  assert.deepEqual(catalogue, [maison])
  assert.equal(aModifier.length, 0)
})
