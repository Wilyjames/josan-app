// L16 « Les dates d'un même fait » : livre FAKTDATEN = { stand, d: { kennung: [Passiert, Gemeldet, Eingetragen, Gültig, …] }, ng }. Le calcul est dans ../zeit/daten.js.
// Chaque clé est lue par la porte de l'app (sGetStand) ; une lecture tombée laisse sa source dans `ng`, jamais une date vide à la place.
import { magasin } from '../schluessel.js'
import { berlin } from '../kontext.js'
import { datenAus, tagAusText } from '../zeit/daten.js'

const L = (v) => (Array.isArray(v) ? v : [])
const KEYS = { antraege: 'state:antraege', sonstige: 'state:sonstige_antraege', verwaltung: 'state:verwaltung', fuhrpark: 'state:fuhrpark', kraftstoff: 'state:fuelreq', unterkunft: 'state:unterkunft', material: 'state:material', abweichungen: 'state:nichtkonformitaeten', rechnreg: 'state:rechnreg' }
export const teil = {
  name: 'faktdaten', braucht: ['Q'], gern: ['VERLAUF'], liefert: ['FAKTDATEN'],
  tabellen: [...magasin([...Object.values(KEYS), 'state:ln', 'state:durchfuehrung']), 'plan_wochen', 'schichten', 'projekte'],
  kopieSelbst: Object.values(KEYS),   // lies() rend null, la source est alors nommée dans `ng`
  async rechne(K) {
    const [SG, W, EF, { serverTyp }, { dwKey, dsKey }, ZT] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/woche.js'), import('../../../../lib/einFenster1222.js'), import('../../../verwaltung/medizinUrteil.js'),
      import('../../../durchfuehrung/logic.js'), import('../../../v2/kern/zeit.js')])
    const lies = async (k) => { try { const r = await SG.sGetStand(k, null); return r.gefallen ? null : { wert: r.wert } } catch { return null } }
    const r = Object.fromEntries(await Promise.all(Object.entries(KEYS).map(async ([n, k]) => [n, await lies(k)])))
    const w = (n, form) => (r[n] ? form(r[n].wert || {}) : null), L0 = K.Q.leitstand, woche = L0 && L(L0.weeks).find((x) => EF.montagDer(x) === K.montag), D = L0 && L0.wahr && L0.wahr.durch
    let schichten = null
    if (woche) { const m = new Map(); for (const e of W.weekEinsaetze(woche)) { const k = `${e.block}-${e.tag}`; if (!m.has(k)) m.set(k, []); m.get(k).push(e) }
      const plus = (n) => new Date(Date.parse(K.montag + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
      schichten = [...m.values()].map((l) => { const e = l[0], tag = plus(e.tag); let ende; try { ende = ZT.berlinMinuten(e.bis > e.von ? tag : plus(e.tag + 1), e.bis) } catch { ende = null } return { b: e.block, d: e.tag, tag, uhrzeit: e.von && e.bis ? `${e.von}–${e.bis}` : null, ende, jetzt: K.jetzt / 60000, montag: K.montag, wtag: e.weekTag, leute: l } }) }
    const VL = K.werte.get('VERLAUF'), erst = VL && new Map(); if (VL) for (const e of VL.ereignisse) for (const o of e.objekte || [e.objekt]) if (o && !erst.has(o)) erst.set(o, e.t)
    const frueh = (l) => l.filter(Boolean).sort()[0] || null
    const medTyp = new Set(L((r.verwaltung && r.verwaltung.wert || {}).dokumentTypen).filter((t) => serverTyp(t) || t.medizinisch === true).map((t) => t.id))
    return { FAKTDATEN: { stand: K.jetzt, ...datenAus({
      antraege: w('antraege', L), sonstige: w('sonstige', (x) => L(x.antraege)), verwaltung: w('verwaltung', (x) => ({ dokumente: L(x.maDokumente), medizinisch: (d) => medTyp.has(d.typId) })), fuhrpark: w('fuhrpark', (x) => x),
      kraftstoff: w('kraftstoff', (x) => ({ ...x, anfragen: L(x.anfragen).map((a) => ({ ...a, fahrt: tagAusText(a.schichtInfo && a.schichtInfo.datum) })) })), unterkunft: w('unterkunft', (x) => L(x.unterkuenfte)), rueckgaben: w('material', (x) => L(x.rueckgaben)),
      abweichungen: w('abweichungen', L), rechnungen: w('rechnreg', (x) => L(x.rows)), projekte: L0 && Array.isArray(L0.projekte) ? L0.projekte : null, schichten,
      konstat: D ? (s) => frueh(s.leute.map((e) => { const x = D[dwKey(e.weekTag, e.name)], y = x && x.schichten && x.schichten[dsKey(e)]; return y && y.st ? y.ts : null })) : undefined,
      nachweis: L0 && L0.lnState ? (s) => L0.lnState[`${s.wtag}|${s.b}|${s.d}`] || null : undefined, ersterEintrag: erst ? (s) => erst.get(`schicht:${s.b}-${s.d}`) || null : undefined, seit: VL && VL.seit ? berlin(VL.seit).tag : null,
    }, { berlinTag: berlin, heute: K.heute }) } }
  },
}
