// G11 : die Kopfzahlen in der Form der Seite (D2.kz). Kennungen werden zu Plätzen: Schicht → Ding (OBJ), Baustelle → bs, Fall → f. Gerechnet wird hier nichts.
import { kopfZahlen } from './rechnen.js'

/** @param h { s, bsI, ROLLE, ort } die Helfer aus form/rest.js ; `faelle` in der Reihenfolge von D2.f */
export function kopfForm({ schichten, faelle, heute, uhr, KENN }, { s, bsI, ROLLE }) {
  const z = kopfZahlen({ schichten, faelle, heute, uhr }), nr = new Map((faelle || []).map((f, i) => [f.id, i]))
  const d = (id) => { const l = KENN[id] || [], q = l.find((y) => y[0] === 'einsatzleitung') || l[0]; return q ? q[2] : -1 }, wer = (p) => ROLLE[p] || 'gf', schicht = ({ id, ...x }) => ({ d: d(id), ...x, ...(x.grund ? { grund: s(x.grund) } : {}) }), li = (x) => ({ ...x, l: x.l.map(schicht) })
  return { ...z, luecke: { ...z.luecke, ...(z.luecke.ng ? { ng: z.luecke.ng.map((x) => ({ ...x, name: s(x.name) })) } : {}), kommt: li(z.luecke.kommt), vorbei: li(z.luecke.vorbei), zusage: li(z.luecke.zusage) }, blockade: z.blockaden.length ? 0 : -1, blockaden: z.blockaden.map((b) => ({ ...li(b), wer: wer(b.wer) })),
    dringend: z.dringend && { ...z.dringend, l: z.dringend.l.map((x) => ({ ...x, name: s(x.name), baustelle: s(x.baustelle), b: bsI(x.baustelle), wer: wer(x.wer), schichten: x.schichten.map(schicht), faelle: x.faelle.map((id) => nr.get(id)) })) },
    planIst: { ...li(z.planIst), je: z.planIst.je.map((x) => ({ ...li(x), baustelle: s(x.baustelle), b: bsI(x.baustelle) })) } }
}
