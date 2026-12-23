// Un même chiffre est le même partout. Données INVENTÉES.
import { describe, it, expect } from 'vitest'
import { gleicheZahlen } from '../pruefung/gleicheZahl.js'

const jetzt = 1000 * 60000, seg = (t, bis, offen) => ({ schichtId: `w|0|${t}`, segment: { von: bis - 480, bis }, minutenOffen: offen })
const sch = (t, x = {}) => ({ id: `schicht:0-${t}`, art: 'schicht', zustand: 'ok', weg: [{ zustand: 'ja' }], bedingungen: [], ...x })
const WELT = () => ({
  BAU: { 'profil/einsatzleiter': { m: { objekte: [sch(0), sch(1, { zustand: 'blockiert', bedingungen: [{ id: 'fahrt', zustand: 'offen' }] }), sch(2, { weg: [{ zustand: 'entfaellt' }] })] } }, wochenplan: { m: { objekte: [sch(1, { zustand: 'blockiert' })] } }, fahrgemeinschaft: { m: { objekte: [{ id: 'ohnefahrt:x' }, { id: 'selbstfahrt:x' }] } } },
  VORSCHLAG: { lage: { vorher: { schichten: 2 } }, woche: [seg(0, 900, 60), seg(1, 1200, 450)] },
  ZAHLEN: { werte: { 'woche.schichten': 2, 'lage.gefaehrdet': 7.5 } }, LNGELD: { nachgewiesen: { schichten: 1, stundenVorbei: 7.5 }, rechnungen: { offen: 1, ueberfaellig: 1 } }, STUNDEOUT: { woche52: { schichten: 2, stunden: 15 } },
  D1: { h: { wochenplan: { a: 'Nein: 1 Schicht kann so nicht stattfinden (7,5 Std.).' } } }, D2: { m: { ziel: { z: [{ st: { offen: 7.5 } }] }, geht: { g: { sch: 2, we: [['KW', '', '', 'Der Wochenplan ist da: 4 Schichten. Geprüft …']] } } }, pr: { l: { fg: { z: [['Schichten ohne eingetragene Fahrt', '1 Schichten']] } } }, sh: { b: [0, 0, 0, 0, { j: [0, 7.5] }] } },
})
const laufen = (w, o = {}) => Object.fromEntries(gleicheZahlen((k) => w[k], { jetzt, naechste: 4, ...o }).map((z) => [z.id, z]))

describe('un même chiffre, plusieurs voix', () => {
  it('tout est égal ; une Schicht annulée ne compte pas, une Schicht passée n’est plus en danger', () => {
    const z = laufen(WELT()); for (const id of ['woche.schichten', 'nachgewiesen.stunden', 'gefaehrdet.schichten', 'gefaehrdet.stunden', 'fahrt.fehlt', 'naechste.schichten']) expect([id, z[id].stand]).toEqual([id, 'gleich'])
    expect(z['gefaehrdet.schichten'].stimmen.map((x) => x[1])).toEqual([1, 1, 1])
  })
  it('chaque écart est trouvé seul', () => {
    const fehler = [['woche.schichten', (w) => { w.STUNDEOUT.woche52.schichten = 3 }], ['nachgewiesen.stunden', (w) => { w.D2.sh.b[4].j[1] = 15 }], ['gefaehrdet.schichten', (w) => { w.BAU.wochenplan.m.objekte = [] }], ['gefaehrdet.stunden', (w) => { w.D1.h.wochenplan.a = 'Nein: … (90 Std.).' }], ['fahrt.fehlt', (w) => { w.D2.pr.l.fg.z[0][1] = '46 Schichten' }]]
    for (const [id, tun] of fehler) { const w = WELT(); tun(w); expect([id, Object.values(laufen(w)).filter((z) => z.stand === 'verschieden').map((z) => z.id)]).toEqual([id, [id]]) }
    expect(laufen(WELT(), { naechste: 23 })['naechste.schichten'].stand).toBe('verschieden')
  })
  it('un Leistungsnachweis refusé n’arrête pas une Schicht ; une nuit commencée hier n’attend plus de Fahrt', () => {
    const w = WELT(); w.BAU.wochenplan.m.objekte.push(sch(3, { zustand: 'blockiert', stufe: 'nachweis' })); expect(laufen(w)['gefaehrdet.schichten'].stand).toBe('gleich')
    const o = { jetzt: 3000 * 60000 }, fahrt = (von) => { const x = WELT(); x.VORSCHLAG.woche = [{ ...seg(1, 3300, 450), segment: { von, bis: 3300 } }]; return laufen(x, o)['fahrt.fehlt'].stimmen[2][1] }
    expect([fahrt(2700), fahrt(2900), fahrt(3100)]).toEqual([0, 1, 1])   // minute 2820 = minuit à Berlin
  })
  it('une voix absente vaut null, jamais 0', () => {
    const z = laufen({}, { naechste: null }); for (const x of Object.values(z)) { expect(x.stand).toBe('nicht gelesen'); for (const s of x.stimmen) expect([x.id, s[1]]).toEqual([x.id, null]) }
  })
})

it('eine vergangene Schicht und eine nicht gelesene Quelle zählen nicht mit', () => {
  const w = WELT(); w.BAU['profil/einsatzleiter'].m.objekte.push(sch(4, { zustand: 'blockiert' })); w.VORSCHLAG.woche.push(seg(4, 900, 0)); expect(laufen(w)['gefaehrdet.schichten'].stand).toBe('gleich')
  w.BAU.finanzen = { m: { objekte: [], nichtGelesen: ['Rechnungsausgang'] } }; w.D1.o = [{ k: 'zu' }]; const z = laufen(w); expect(z['rechnungen.offen'].stimmen[1][1]).toBe(null); expect(z['betten.belegt'].stimmen[1][1]).toBe(null)
})
it("« Baustelle prüfen » ne compte pas comme « ohne Fahrt » : c'est le nombre de personnes qui parle, pas le mot", () => {
  const f = (ohne) => { const w = WELT(); w.BAU['profil/einsatzleiter'].m.objekte[1].bedingungen = [{ id: 'fahrt', zustand: 'offen', ohne }]; return laufen(w)['fahrt.fehlt'].stimmen[2][1] }
  expect([f(0), f(1), f(undefined)]).toEqual([0, 1, 1])
})
