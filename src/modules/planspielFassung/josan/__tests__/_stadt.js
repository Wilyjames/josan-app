// L'exemplaire anonyme de la ville (noms inventés, sans montant), réduit à ce que Josan lit. Posé par scripts/planspiel-direkt-1223/josan-gleich.mjs --schreiben.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'
const HIER = path.resolve('src/modules/planspielFassung/josan/__tests__')
const TEXT = zlib.inflateRawSync(Buffer.from(fs.readFileSync(path.join(HIER, 'stadt.b64'), 'utf8'), 'base64')).toString('utf8')
export const stadt = (k = 'gf') => ({ ...JSON.parse(TEXT), liste: [], k, nichtGelesen: [], gelesen: Date.parse('2026-12-22T13:03:00Z'), quelle: 'direkt' })
/** Ce que la page montre avec ces mêmes données, lu dans un vrai navigateur. */
export const BILD = JSON.parse(fs.readFileSync(path.join(HIER, 'stadt-bildschirm.json'), 'utf8'))
