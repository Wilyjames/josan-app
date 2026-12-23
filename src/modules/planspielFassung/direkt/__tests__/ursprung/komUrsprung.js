// Joue le script d'ORIGINE (zusatz-kom.mjs.txt, copie à l'octet du bus) sur un monde inventé : seuls ses chemins, ses quatre dates écrites en dur
// et l'écriture du fichier sont remplacés. C'est la mesure de l'égalité ; aucune ligne de calcul n'est touchée.
import fs from 'node:fs'; import path from 'node:path'; import process from 'node:process'
import { prognosenBewerten } from '../../../../v2/ansicht/prognose134/prognoseEcht.js'
import { lernenMonat } from '../../../../zwillingRegler/leitstand/lernen.js'
import { prognoseGegenIst, summeSatz } from '../../../../zwillingRegler/q2rest/prognoseIst.js'
const WEG = [/^import fs from/, /^const HIER = /, /^const ROH = /, /^const APP = /, /^if \(!ROH\)/, /^const L = f =>/, /^const \{ prognosenBewerten \} = await/, /^const \{ lernenMonat \} = await/, /^const \{ prognoseGegenIst, summeSatz \} = await/, /^const STAND = /, /^const ANLAUF = /, /^console\.log/]
export function ursprung({ dateien, STAND, HEUTE, MONTAG_HEUTE, ANLAUF }) {
  const zeilen = fs.readFileSync(path.join(process.cwd(), 'src/modules/planspielFassung/direkt/__tests__/ursprung/zusatz-kom.mjs.txt'), 'utf8').split('\n'), getroffen = new Set()
  const text = zeilen.filter((z) => { const i = WEG.findIndex((r) => r.test(z)); if (i >= 0) getroffen.add(i); return i < 0 }).join('\n').replace(/^fs\.writeFileSync.*$/m, 'return aus;')
  if (getroffen.size !== WEG.length || !text.includes('return aus;')) throw new Error('le script d\'origine a changé')
  return new Function('L', 'prognosenBewerten', 'lernenMonat', 'prognoseGegenIst', 'summeSatz', 'STAND', 'HEUTE', 'MONTAG_HEUTE', 'ANLAUF', text)((f) => structuredClone(dateien[f]), prognosenBewerten, lernenMonat, prognoseGegenIst, summeSatz, STAND, HEUTE, MONTAG_HEUTE, ANLAUF)
}
