// Pour les tests : LE fichier de calcul que la page sert, dans une boîte « vm » qui parle comme un Worker.
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'
import { rechenwerkNeu, kernAdresse, SEITE } from '../rechenwerk.js'
const OEFF = path.resolve('public')
export const hole = async (u) => ({ ok: true, text: async () => fs.readFileSync(OEFF + u.replace(/\?.*/, ''), 'utf8') })
export function arbeiter(url) {
  const w = { onmessage: null, zu: false, terminate() { w.zu = true } }, c = { console, TextEncoder, TextDecoder, setTimeout, clearTimeout, performance, postMessage: (d) => setTimeout(() => !w.zu && w.onmessage({ data: JSON.parse(JSON.stringify(d)) }), 0) }
  c.self = c; vm.createContext(c); vm.runInContext('class WorkerGlobalScope{static [Symbol.hasInstance](){return true}}', c); vm.runInContext(fs.readFileSync(OEFF + url, 'utf8'), c)
  w.postMessage = (d) => setTimeout(() => c.onmessage({ data: JSON.parse(JSON.stringify(d)) }), 0); return w
}
export const werkNeu = (o = {}) => rechenwerkNeu({ adresse: () => kernAdresse(hole), arbeiter, ...o })
export { SEITE }
