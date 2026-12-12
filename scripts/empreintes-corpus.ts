#!/usr/bin/env node
/**
 * Tient à jour src/data/empreintes-corpus.json : l'empreinte de chaque
 * version de chaque recette du corpus qui a été livrée (voir
 * src/lib/corpus.ts). Sans elle, l'app ne saurait pas distinguer une
 * copie jamais touchée — à mettre à jour — d'une recette retouchée par
 * le foyer, à laisser tranquille.
 *
 *   npm run corpus:empreintes             ajoute la version courante
 *   npm run corpus:empreintes -- --git    reprend aussi tout l'historique git
 *   npm run corpus:empreintes -- --verifier   échoue si la version courante manque (CI)
 */
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Recipe } from '../src/types'
import { empreinte } from '../src/lib/corpus'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const FICHIER = join(racine, 'src/data/empreintes-corpus.json')
const CORPUS = 'src/data/recipes.json'

const historique: Record<string, string[]> = JSON.parse(readFileSync(FICHIER, 'utf8'))
const courant: Recipe[] = JSON.parse(readFileSync(join(racine, CORPUS), 'utf8'))

if (process.argv.includes('--verifier')) {
  const manquantes = courant.filter((r) => !historique[r.id]?.includes(empreinte(r)))
  if (manquantes.length > 0) {
    console.error(
      `empreintes-corpus.json ne connaît pas la version courante de : ${manquantes.map((r) => r.id).join(', ')}.\n` +
        'Lancez `npm run corpus:empreintes` et commitez le fichier : sans ça, les foyers existants ' +
        'prendront ces recettes pour des retouches et ne recevront plus leurs mises à jour.',
    )
    process.exit(1)
  }
  console.log(`Empreintes du corpus : ${courant.length} recettes à jour.`)
  process.exit(0)
}

const versions: Recipe[][] = [courant]
if (process.argv.includes('--git')) {
  const commits = execSync(`git log --format=%H -- ${CORPUS}`, { cwd: racine, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
  for (const c of commits) {
    try {
      versions.push(JSON.parse(execSync(`git show ${c}:${CORPUS}`, { cwd: racine, encoding: 'utf8', maxBuffer: 1 << 26 })))
    } catch {
      /* fichier absent ou illisible à ce commit */
    }
  }
}

for (const version of versions) {
  for (const r of version) {
    const liste = (historique[r.id] ??= [])
    const e = empreinte(r)
    if (!liste.includes(e)) liste.push(e)
  }
}

const trie = Object.fromEntries(Object.entries(historique).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(FICHIER, JSON.stringify(trie, null, 1) + '\n')
console.log(`${Object.keys(trie).length} recettes, ${Object.values(trie).flat().length} versions connues.`)
