// « Alle Einstellungen » : PULT et Z_einst (données inventées). L'égalité avec les scripts d'origine : scripts/planspiel-direkt-1223/gleich-einstellen.mjs
import { execFileSync } from 'node:child_process'
import { describe, it, expect } from 'vitest'
import { probeQuellen, RECHTE_ALLE } from '../../../planspiel1215/host/plan1222/regler/_probe.js'
import { reglerKatalog } from '../../../planspiel1215/host/plan1222/regler/index.js'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
import { klar } from '../einst/klar.js'
import { teil as pult } from '../teile/einst_pult.js'
import { teil as einst, datum, zeit, hausVon } from '../bauer/einst.js'

const schritt = (deckel, grund = null) => ({ id: 's', text: 'Glocke senden an fahrer_neu', deckel, grund, ausfuehrer: deckel >= 4, rueckweg: true })
const PULT_ROH = { schluessel: { wirkung: { plan: true, geld: false } }, summe: { ablaeufe: 2, amMaximum: 1 }, domaenen: [{ id: 'plan', name: 'Planung', ablaeufe: [{ id: 'D4.bank.eins', titel: 'Bank eins', deckel: 4, stufe: 4, wirksam: 4, quelle: 'standard', amMaximum: true, laeuft: 'Handelt allein', schritte: [schritt(4), schritt(1, 'Das kann nur ein Mensch vor Ort.'), schritt(2, 'Ohne Rückweg nur nach Ja.'), schritt(3)] }] }], lohn: { id: 'lohn', name: 'Lohn', ablaeufe: [{ id: 'D4.lohn.x', titel: 'Lohn', deckel: 0, wirksam: 0, schritte: [] }] } }
const ZAHLEN = { netz: { einstellungen: { werte: { stufe_max: 3, einspruch_stunden: 24 }, version: 5, geaendert_am: '2026-07-01T22:30:00Z', grund: 'x' }, stufenZeilen: 0, uhr: { an_seit: '2026-12-01T01:16:00Z' } }, selbst: [{ bereich: 'global', stufe: 4, grund: 'Start', am: '2026-12-14T19:30:00Z' }], uhr: { an_seit: '2026-12-14T22:03:00Z' },
  auftraege: { status: [{ status: 'vorschlag', n: 2, von: '2026-12-21T09:00:00+00:00', bis: '2026-12-22T09:00:00+00:00' }], stufe: [], geste: [], ablauf: [{ ablauf: 'D4.bank.eins', n: 2 }], ablaufStatus: [{ ablauf: 'D4.bank.eins', status: 'vorschlag', stufe: 2, n: 2 }], entschieden: 0, ausgefuehrt: 0, einspruch: { bis: null } } }
const sb = (rpc, karte = { 'a:b_1': 'an', 'autopilot:geld_1214': 'aus', c: 7 }) => ({ rpc: async () => rpc, from: () => { const q = { select: () => q, eq: () => q, order: () => q, range: async () => (karte ? { data: [{ key: 'read_from', value: karte }] } : { error: { message: 'kaputt' } }) }; return q } })
async function lauf(client, aendern = (q) => q, profil = 'chefin') {
  const RQ = aendern({ ...probeQuellen(), pult: PULT_ROH }), K = kontextNeu({ sb: client, jetzt: Date.UTC(2027, 0, 1, 9), profil })
  const r = await laufen(K, [einst, pult, { name: 'kat', braucht: [], liefert: ['RKAT', 'RQ'], tabellen: [], rechne: async () => ({ RQ, RKAT: reglerKatalog({ quellen: RQ, profil, rechte: RECHTE_ALLE }) }) }]); return { r, Z: K.werte.get('Z_einst') }
}
describe('direkt · alle Einstellungen', () => {
  it('jede Einstellung hat 22 Felder, einen Zustand und einen Text ; die Zeit kommt aus der Lesung', async () => {
    const { r, Z } = await lauf(sb({ data: ZAHLEN })); expect(r.bericht.filter((e) => e.zustand !== 'fertig')).toEqual([]); expect(Z.stand).toBe('01.01.2027, 10:00'); expect(Z.r.length).toBeGreaterThan(50); expect(Z.nichtGelesen.filter((x) => x.quelle === 'regler_zahlen')).toEqual([])
    for (const z of Z.r) { expect(z).toHaveLength(22); expect(z[17], z[0]).toBeGreaterThanOrEqual(0); if (z[14] >= 0) expect(Array.isArray(Z.opt[z[14]])).toBe(true) } expect(JSON.stringify(Z)).not.toMatch(/undefined|\[object|NaN/)
    expect(Z.kat.length).toBeGreaterThan(0); expect(Z.netz).toMatchObject({ stufeMax: 3, maxAktionen: null, fassung: 5, geaendert: '02.07.2026, 00:30' }); expect(Z.auf).toMatchObject({ n: 2, von: '21.12.2026, 10:00', einspruchBis: '', jeAblauf: [['Bank eins', 'vorschlag', 2, 2, 4]] }); expect(Z.key).toMatchObject({ n: 3, an: 1, aus: 1, andere: 1, autopilot: [['autopilot:geld_1214', 'aus']] })
  })
  it('warum ein Schritt nicht allein läuft: Familie nach dem Grund der App', async () => { const { Z } = await lauf(sb({ data: ZAHLEN })); expect(Object.fromEntries(Z.pult.fam.map((f) => [f[0], f[3]]))).toEqual({ selbst: 0, schutz: 1, technik: 0, mensch: 1 }); expect(Z.pult).toMatchObject({ schritteN: 4, frei: 1, ohneGrund: { 3: 1 }, wirkung: { geld: false } }); expect(Z.pult.schritte['D4.bank.eins'][0][0]).toBe('Glocke senden an fahrer neu') })
  it('Uhr, Aufträge oder Schalter nicht lesbar: null und gesagt, nie 0 ; der Rest bleibt', async () => {
    const { Z } = await lauf(sb({ error: { code: 'PGRST202' } }, null)); for (const k of ['netz', 'selbst', 'uhr', 'auf', 'key']) expect(Z[k], k).toBeNull(); expect(Z.r.length).toBeGreaterThan(50); expect(Z.nichtGelesen.map((x) => x.text)).toEqual(expect.arrayContaining(['Uhr und Aufträge des Zwillings: nicht gelesen', 'Schalter der App: nicht gelesen']))
    expect((await lauf(sb({ error: { code: '42501' } }))).Z.nichtGelesen.some((x) => x.text.endsWith('für dein Profil nicht sichtbar'))).toBe(true)
  })
  it('das Steuerpult nicht gelesen: der Teil sagt es, Z_einst wird ausgelassen', async () => { const { r, Z } = await lauf(sb({ data: ZAHLEN }), (q) => ({ ...q, pult: null })); expect(Z).toBeUndefined(); expect(r.bericht.find((e) => e.name === 'einst_pult').grund).toMatch(/nicht gelesen/) })
  it('ein Profil ohne Leitung: die Einstellungen kommen, was nur die Leitung liest heißt „nicht sichtbar“, nie „fehlt“ und nie 0', async () => {
    const zu = { pult: null, katalog: null, traeger: null, stufe5: null, dossier: null, netzVerlauf: null, autonomie: null }, ruf = [], client = sb({ data: ZAHLEN }), rpc = client.rpc; client.rpc = (n) => { ruf.push(n); return rpc(n) }
    const { r, Z } = await lauf(client, (q) => ({ ...q, ...zu }), 'fuhrpark'); expect(r.bericht.filter((e) => e.zustand !== 'fertig')).toEqual([]); expect(Z.r.length).toBeGreaterThan(20)
    for (const k of ['pult', 'netz', 'selbst', 'uhr', 'auf']) expect(Z[k], k).toBeNull(); expect(ruf).toEqual([])   // aucune lecture tentée au-delà du droit
    const t = Z.nichtGelesen.map((x) => x.text); expect(t.length).toBeGreaterThan(5); expect(t.filter((x) => /nicht gelesen/.test(x))).toEqual([]); expect(new Set(t).size).toBe(t.length)
    const ohne = Z.r.filter((x) => x[7] === 'für dein Profil nicht sichtbar'); expect(ohne.length).toBeGreaterThan(0); for (const x of ohne) expect(Z.zust[x[17]]).not.toBe('fehlt'); expect(Z.r.filter((x) => Z.zust[x[17]] === 'fehlt' && x[7] === 'nicht gelesen')).toEqual([])
  })
  it('eine Panne bleibt eine Panne, auch ohne Leitung', async () => { const { Z } = await lauf(sb({ data: ZAHLEN }), (q) => ({ ...q, pult: null, soll: null }), 'fuhrpark'); expect(Z.nichtGelesen.map((x) => x.text)).toContain('Ziele der Stunden: nicht gelesen') })
  it('Haus einer Einstellung ; Datum und Uhrzeit in Berliner Zeit', () => {
    const abl = new Map([['D4.fuhrpark.x', { dom: 'res' }], ['q.unbekannt.y', { dom: 'geld' }]]); expect(['prof.lnb', 'bed.fahrt', 'g4', 'abl.D4.fuhrpark.x', 'abl.q.unbekannt.y', 'soll', 'kat.a', 'zz'].map((o) => hausVon([o], abl))).toEqual(['berichte', 'fahrgemeinschaft', 'baustelle', 'fuhrpark', 'finanzen', 'chefin', 'zwilling', ''])
    expect(datum('2026-12-31T23:30:00Z')).toBe('01.01.2027'); expect(datum(null)).toBe(0); expect(zeit('2026-07-01T10:00:00Z')).toBe('01.07.2026, 12:00'); expect(zeit(null)).toBe('')
  })
  it('technische Wörter verschwinden, deutsche bleiben', () => {
    expect([null, 'Fall schicht_offen -> Glocke', 'Prüfen (Regel ln_fehlt)', 'Schalter ui:neu_1', 'Zuerst neue Aufgabe', 'Pruefung fuer Strasse', 'Ansicht (PlanEdit) schliessen', 'Aktuelle Quelle', 'Schalter'].map(klar)).toEqual([null, 'Fall → Glocke', 'Prüfen', 'Schalter der App', 'Zuerst neue Aufgabe', 'Prüfung für Straße', 'Ansicht schließen', 'Aktuelle Quelle', 'Schalter der App'])
  })
  it('die gezählten Stellgrößen passen zum Register', () => { expect(execFileSync('node', ['scripts/planspiel-direkt-1223/stell-zahlen.mjs', '--pruefen'], { encoding: 'utf8' })).toMatch(/à jour/) })
})
