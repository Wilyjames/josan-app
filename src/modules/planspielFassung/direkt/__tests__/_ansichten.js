// Die Bildschirme, die App.jsx wirklich zeichnet (view==="…"), aus dem Quelltext gelesen: eine erfundene Ansicht in der Tabelle macht den Test rot.
import { readFileSync } from 'node:fs'
import { DISPO_ALLOW } from '../../../../lib/roles.js'
const t = readFileSync(new URL('../../../../legacy/App.jsx', import.meta.url), 'utf8')
export const VIEW_IDS = new Set([...[...t.matchAll(/view===?"([a-z_]+)"/g)].map((m) => m[1]), ...Object.values(DISPO_ALLOW).flat()])
