// Même question, même nombre : chez Josan et À L'ÉCRAN de la ville (lu dans un navigateur, stadt-bildschirm.json). Un test par question à un chiffre. Données INVENTÉES.
import { describe, it, expect, afterAll } from 'vitest'
import { FRAGEN, zahlAntwort } from '../zahlen.js'
import { frageLesen } from '../frage.js'
import { faelleVon, beiDir } from '../stadt.js'
import { zahlenKarte } from '../../../assistent/antwortPremium/zahlen.js'
import { antwortAus, wegTitel, std } from '../antwort.js'
import { erfahrungSatz } from '../gedaechtnis.js'
import { stadt, BILD } from './_stadt.js'
import { werkNeu } from './_werk.js'

const B = stadt(), W = werkNeu(), rechne = (f) => W.frage(B, f), HEUTE = B.kern.heute; afterAll(() => W.halt())
const zimmer = (h, n) => { const z = BILD.raeume[h].find((r) => r[0] === n); if (!z) throw new Error(`${h}: ${n} steht nicht am Bildschirm`); return z[1] }
/** question → où la ville montre ce nombre : [maison, pièces…] ou un texte exact de l'écran ; null = la ville dit « nicht gelesen ». */
const ORT = {
  // stunden_gefahr : l'exemplaire réduit n'a pas les heures des Schichten, donc « nicht gelesen » ; l'égalité avec la ville est dans gefahr.test.js
  stunden_gefahr: null, entscheidungen_gf: ['chefin', 'Chefbüro'],
  schichten_woche: '121 Schichten, 1.148,6 Std.', stunden_woche: '121 Schichten, 1.148,6 Std.', stunden_verloren: '3 · Bestätigt 188,7 153,5 35,2 0 41', stunden_bestaetigt: 'Bestätigt 710,6/ 1.148,6 Std.', stunden_durchgefuehrt: '15,5 von 188,7 Std. erreicht', stunden_nachgewiesen: null, engpass: 'erreicht, 35,2 Std. fehlen',
  unbesetzt: ['g2', 'Hier hakt es'], nicht_durchgefuehrt: ['g4', 'Hier hakt es', 'Kommt an'], ohne_fahrt: ['fahrgemeinschaft', 'Ohne Fahrt'], ohne_sakra: ['sakra', 'Sakra bestimmen'], ln_rueckstand: ['berichte', 'Rückstand'],
  projekte: ['projekte', 'Läuft diese Woche'], scheine_abgelaufen: ['verwaltung', 'Klärung'], scheine_bald: ['verwaltung', 'Fristenraum', 'Erneuerung'], scheine_pruefen: ['verwaltung', 'Prüfbüro'], antraege: ['antraege', 'Annahme', 'Besprechungsraum', 'Prüfbüro'], tankanfragen: ['kraftstoff', 'Angefragt'], tankbelege: ['kraftstoff', 'Tankbeleg fehlt'],
  ohne_schicht: ['mitarbeiter', 'Wartet auf eine Schicht'],
  qm_offen: ['qm', 'Annahme', 'Bewertungsbüro', 'Werkraum', 'Prüfraum'], rechnung_fehlt: 'fall', rechnung_ueberfaellig: ['finanzen', 'Mahnbüro'],
}
const de = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE')

describe('même question, même nombre, chez Josan et à l’écran de la ville', () => {
  it('chaque question a sa place à l’écran', () => { expect(Object.keys(ORT).sort()).toEqual(Object.keys(FRAGEN).sort()) })
  for (const [id, f] of Object.entries(FRAGEN)) it(`${id} : « ${f.beispiel} »`, async () => {
    expect(frageLesen(f.beispiel)).toEqual({ art: 'zahl', id })
    const r = zahlAntwort(id, B), o = ORT[id], antwort = await antwortAus({ art: 'zahl', id }, B, rechne, { heute: HEUTE })
    if (o === null) { expect(r.zahl).toBe(null); expect(r.grund).toMatch(/nicht gelesen/); expect(antwort.saetze[0].text).toMatch(/nicht gelesen/); return }
    expect(typeof r.zahl).toBe('number'); expect(antwort.saetze[0].text).toBe(r.satz); if (r.zahl) expect(r.satz).toContain(de(r.zahl))
    if (Array.isArray(o)) { expect(r.zahl).toBe(o.slice(1).reduce((s, n) => s + zimmer(o[0], n), 0)); expect(r.haus).toBe(o[0]); expect(BILD.raeume[r.haus].map((x) => x[0])).toContain(r.raum) }   // la pièce que le doigt ouvre existe à l'écran
    else if (o === 'fall') { const z = BILD.faelle.gf.find((x) => x[0] === r.fall); expect(z[1]).toContain(de(r.zahl)) }
    else { expect(BILD.woche.includes(o)).toBe(true); expect(o).toMatch(new RegExp(`(^|[^\\d.,])${de(r.zahl).replace(/\./g, '\\.')}($|[^\\d,])`)) }
  })
})

describe('les cas et le calcul sont ceux de la page', () => {
  it('« Was brennt heute? » : mêmes cas, par profil ; la Lohnbuchhaltung n’en a pas (l’ordre : gefahr.test.js, contre la page servie)', () => {
    const nach = (l) => [...l].sort((a, b) => (a[0] < b[0] ? -1 : 1)); for (const k of ['gf', 'el', 'fp', 'uk']) expect([k, nach(faelleVon({ ...B, k }).map((f) => [f.id, f.ti, f.z]))]).toEqual([k, nach(BILD.faelle[k])])
    expect(faelleVon({ ...B, k: 'lo' })).toEqual([]); expect(faelleVon({ ...B, D2: null })).toBe(null)
  })
  it('« Was brennt heute? » : la direction et l’Administrator entendent le même ensemble, et leur part ; les autres, la leur', async () => {
    const n = BILD.faelle.gf.length, rot = BILD.faelle.gf.filter((x) => x[2] === 'x').length, kopf = async (k) => (await antwortAus({ art: 'brennt' }, { ...B, k }, rechne, { heute: HEUTE })).saetze[0].text
    for (const k of ['gf', 'ad']) { const d = beiDir(B.D2.f.filter((f) => f.id !== 'lohn-aussen'), k).length, t = await kopf(k); expect(t).toContain(`${n} im ganzen Betrieb, ${rot} davon blockiert. Zuerst: `); expect(t.startsWith(d === n ? `Offene Fälle: ${n} im ganzen` : `Offene Fälle: ${d} bei dir, `)).toBe(true); expect(zahlenKarte(t).zahlen.map((x) => x.wert)).toContain(String(n)) }
    const el = await kopf('el'); expect(el).toMatch(new RegExp(`^Offene Fälle: ${BILD.faelle.el.length} bei dir, `)); expect(el).not.toMatch(/Betrieb/)
    const a = await antwortAus({ art: 'brennt' }, B, rechne, { heute: HEUTE }); expect(a.gesten).toHaveLength(3); expect(a.gesten.every((g) => BILD.faelle.gf.some((x) => x[0] === g.ziel.fall))).toBe(true)
  }, 60000)
  it('chaque Weg de chaque cas : le même titre et les mêmes heures que ce que la page a calculé', async () => {
    const ids = Object.keys(B.kern.faelle); expect(ids.length).toBeGreaterThan(5); expect(Object.keys(BILD.wege).sort()).toEqual([...ids].sort())
    for (const id of ids) { const r = await rechne({ art: 'fall', id }); expect([id, r.opt.map((o) => [wegTitel(o), o.satz])]).toEqual([id, BILD.wege[id]]) }
  }, 60000)
  it('l’expérience avec une personne : la même phrase que la ville, pour chacune', () => {
    const l = Object.entries(BILD.erfahrung).filter(([, t]) => t); expect(l.length).toBeGreaterThan(20)
    for (const [i, t] of l) { const m = erfahrungSatz(B.ged, +i); if (m) expect([i, t.toLowerCase().startsWith(m.toLowerCase())]).toEqual([i, true]); else expect([i, t]).toEqual([i, expect.stringMatching(/nicht geantwortet|Keine Antworten/)]) }
  })
  it('les heures s’écrivent comme dans la page', () => { expect([std(40.45), std(7.9), std(1148.6), std(96)]).toEqual(['40,5 Std.', '7,9 Std.', '1.148,6 Std.', '96 Std.']) })
})
