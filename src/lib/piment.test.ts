import { test } from 'node:test'
import assert from 'node:assert/strict'
import corpus from '../data/recipes.json'
import profils from '../data/piments.json'
import type { Recipe } from '../types'
import { buildList, redimensionnerRecette } from './aggregate'
import { NIVEAUX_PIMENT, PIMENTS, appliquerPiment, assiettesAPart, dosePiment, profilPiment } from './piment'

const recettes = corpus as Recipe[]
const parId = new Map(recettes.map((r) => [r.id, r]))
const recette = (id: string) => parId.get(id)!

test('chaque profil vise une recette du corpus, jamais un dessert', () => {
  for (const [id, profil] of Object.entries(profils as Record<string, { piment: string; remplace?: string }>)) {
    const r = parId.get(id)
    assert.ok(r, `profil piment pour une recette inconnue : ${id}`)
    assert.ok(profil.piment in PIMENTS, `${id} : piment inconnu ${profil.piment}`)
    assert.ok(!r.tags.includes('dessert'), `${id} : pas de piment dans un dessert`)
    if (profil.remplace) {
      assert.ok(
        r.ingredients.some((i) => i.nom === profil.remplace),
        `${id} : remplace « ${profil.remplace} », absent de la recette`,
      )
    }
  }
})

test('les doses montent avec le niveau et ne tombent jamais à zéro', () => {
  for (const id of Object.keys(PIMENTS) as (keyof typeof PIMENTS)[]) {
    for (const parts of [1, 2, 4, 6]) {
      const doses = NIVEAUX_PIMENT.map((n) => dosePiment(id, n, parts))
      assert.ok(doses[0]! > 0, `${id} ${parts} parts : dose douce nulle`)
      for (let i = 1; i < doses.length; i++) assert.ok(doses[i]! >= doses[i - 1]!, `${id} : ${doses}`)
      assert.ok(doses[3]! > doses[0]!, `${id} ${parts} parts : très fort = doux`)
    }
  }
  // 2 parts de piperade : ¼, ½, 1, 2 c. à c. d'Espelette.
  assert.deepEqual(NIVEAUX_PIMENT.map((n) => dosePiment('espelette', n, 2)), [0.25, 0.5, 1, 2])
})

test('sans réglage, la recette ressort intacte', () => {
  const r = recette('piperade')
  assert.equal(appliquerPiment(r, undefined).recette, r)
  const sansProfil = recette('tarte-pommes')
  assert.equal(profilPiment(sansProfil), undefined)
  assert.equal(appliquerPiment(sansProfil, { niveau: 'fort' as never }).recette, sansProfil)
})

test('un niveau remplace le piment d’origine au lieu de s’y ajouter', () => {
  const r = redimensionnerRecette(recette('som-tam'), 4)
  const { recette: pimentee } = appliquerPiment(r, { niveau: 'doux' })
  const piments = pimentee.ingredients.filter((i) => i.nom === 'piment frais')
  assert.equal(piments.length, 1)
  assert.equal(piments[0]!.quantite, 1)
})

test('à part : la marmite reste sans piment, la liste l’achète pour une assiette sur deux', () => {
  const r = recette('poulet-basquaise')
  const { recette: pot, piment } = appliquerPiment(r, { niveau: 'releve', aPart: true })
  assert.ok(!pot.ingredients.some((i) => i.nom === "piment d'Espelette"))
  assert.equal(piment?.assiettes, assiettesAPart(4))
  assert.equal(piment?.ingredient.quantite, dosePiment('espelette', 'releve', 2))

  const liste = buildList([{ recipeId: r.id, portions: 4, piment: { niveau: 'releve', aPart: true } }], recettes)
  const ligne = liste.find((l) => l.nom === "piment d'Espelette")
  assert.ok(ligne, 'le piment à part doit être sur la liste')
  assert.equal(ligne.rayon, 'epicerie')
  assert.equal(ligne.quantite, 1)
})

test('la liste suit les parts : le piment dosé double avec elles', () => {
  const ligne = (parts: number) =>
    buildList([{ recipeId: 'chili-sin-carne', portions: parts, piment: { niveau: 'moyen' } }], recettes).find(
      (l) => l.nom === 'piment frais',
    )!
  assert.equal(ligne(4).quantite, 1)
  assert.equal(ligne(8).quantite, 2)
  assert.equal(ligne(4).rayon, 'fruits-legumes')
})

test('un plat sans piment choisi garde sa liste d’avant', () => {
  const avant = buildList([{ recipeId: 'mapo-tofu', portions: 2 }], recettes)
  assert.ok(!avant.some((l) => l.nom === 'huile pimentée'))
  const apres = buildList([{ recipeId: 'mapo-tofu', portions: 2, piment: { niveau: 'moyen' } }], recettes)
  assert.ok(apres.some((l) => l.nom === 'huile pimentée'))
  assert.equal(apres.length, avant.length + 1)
})
