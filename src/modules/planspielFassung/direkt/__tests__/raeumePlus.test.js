// Weitere Räume (C4-LOTS-VILLE): Weg des Geldes, Geplant und erreicht, Was eingetroffen ist, Versprochen und gehalten. Erfundene Daten.
import { describe, expect, it, vi } from 'vitest'
import { bildProbe } from '../../../planspiel1215/host/__tests__/_wirtschaftSzene1222.js'
import { stufenVon } from '../../../planspiel1215/host/plan1222/wirtschaft/geldweg.js'
import { wirkungTabelle } from '../../../planspiel1215/host/plan1222/wirtschaft/wirkung.js'
import { bilanz, geschlosseneWochen } from '../../../planspiel1215/host/plan1222/ville-prognose/rueckblick.js'
import { berlinMinuten, isoWoche, plusTage } from '../../../v2/kern/zeit.js'
import { geldRaum, wirkungRaum, eingetroffenRaum, versprochenRaum, schritteRaum, eilRaum, mitPlus, zusammen } from '../form/raeumePlus.js'
import { schirmFuer } from '../gesten/tabelle.js'
import { faelleAus } from '../../../planspiel1215/host/plan1222/ville-passation/wirkung.js'
import { eilige } from '../../../planspiel1215/host/plan1222/ville-passation/traeger.js'
import { ding } from '../form/ding.js'
import { teil } from '../teile/raeumePlus.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

const flach = (x) => String(x).replace(/[\u00a0\u202f]/g, ' '), id = (x) => x
const GELESEN = { plan: true, antworten: true, versand: true, durch: true, ln: true, antraege: true }, JETZT = berlinMinuten('2026-12-22', '05:40')
const S = (iso, nr, ja, bau) => { const beginn = berlinMinuten(iso, '06:00'), ende = beginn + 480; return { id: `${iso}|0|0|${nr}`, montag: isoWoche(iso).montag, tag: iso, baustelle: bau, funktion: '100 SI', beginn, ende, minuten: 450, leer: false, undatiert: false, fragen: [beginn - 10000], antworten: ja ? [{ ts: beginn - 9000, st: 'bestaetigt' }] : [], ausfall: [], durch: ja ? { ts: ende + 60, ja: true, nein: false } : null, ohneZeit: false, ln: ja ? { da: ende + 600, gut: ende + 2880, abgelehnt: null } : null } }
function welt(wochen = 10, je = 3) {
  const l = []; for (let w = wochen; w >= 1; w--) for (let d = 0; d < 5; d++) { const iso = plusTage('2026-12-21', d - 7 * w); for (let i = 0; i < je; i++) l.push(S(iso, i, true, 'Übung A')); l.push(S(iso, je, (w + d) % 2 === 1, 'Übung B')) }
  return { schichten: l, undatiert: 0, gelesen: GELESEN, wochen: { von: l[0].montag, bis: '2026-12-20', anzahl: wochen } }
}

describe('Weg des Geldes', () => {
  it('eine Zeile je Projekt, mit den Beträgen von geldweg.js in ihren sechs Schritten', () => {
    const bild = bildProbe(), r = geldRaum({ bild, baustellen: [{ id: 'b7', name: 'Probebaustelle Nord' }] }), nord = bild.projekte.find((k) => k.projektId === 'p-nord'), o = r.objekte.find((x) => x.id === 'geldweg:' + nord.id)
    expect(r.objekte).toHaveLength(bild.projekte.length + bild.ohneProjekt.length)
    expect(o.weg.map((x) => x.name)).toEqual(['Vertrag', 'Geplant', 'Gebunden', 'Erbracht', 'Abweichung', 'Bilanz']); expect(o.weg.map((x) => x.text)).toEqual(stufenVon(nord, null, bild.quellen).map((x) => x.kurz))
    expect(flach(o.weg[0].text)).toBe('124.000,00 €'); expect(o.links).toContain('baustelle:b7')
    const d = ding(o, 'finanzen', id); expect(d.q).toHaveLength(5); expect(d.q.every(Boolean)).toBe(true); expect(d.w).toHaveLength(6)
  })
  it('nicht gelesen ist nicht leer', () => { expect(geldRaum({ bild: null }).stufen[0].leer).toBe('Nicht gelesen.'); expect(geldRaum({ bild: { projekte: [], ohneProjekt: [], quellen: {} } }).stufen[0].leer).toBe('Noch ist kein Projekt angelegt.') })
  it('Gebundenes ohne Projekt wird genannt', () => {
    const r = geldRaum({ bild: bildProbe(), gebunden: { posten: [{ was: 'Miete Probehaus', baustelle: null, betrag: 2200, bis: '2027-02-28' }], offen: [], nichtGelesen: [] } }); expect(flach(r.stufen[0].text)).toContain('keinem Projekt zugeordnet: Miete Probehaus 2.200,00 €')
  })
})
describe('Geplant und erreicht', () => {
  it('Befund, Ursache und gemessene Wirkung bleiben getrennt; Lohn wird nur gezählt', () => {
    const T = wirkungTabelle({ befunde: [{ baustelle: 'Übung A', titel: 'Leerfahrten', betrag: 300, ursacheArt: 'vermutung' }, { baustelle: 'Übung A', titel: 'Lohn zu hoch', betrag: 9 }], entscheidungen: [{ baustelle: 'Übung A', problem: 'Leerfahrten', potenzialKosten: 200, erreicht: 150 }] })
    const r = wirkungRaum({ tabelle: T }), o = r.objekte[0]; expect(r.objekte).toHaveLength(1); expect(flach(JSON.stringify(o.fuenf))).toMatch(/200,00 € je Monat.*1 Befund über 300,00 €, 1 von 1 Entscheidung gemessen.*nur vermutet/); expect(flach(o.grund)).toBe('50,00 € je Monat weniger als geplant')
    expect(r.stufen[0].text).toContain('1 Eintrag betrifft den Lohn'); expect(JSON.stringify(r.objekte)).not.toMatch(/Lohn/)
  })
  it('nicht gelesen', () => { expect(wirkungRaum({ tabelle: wirkungTabelle({}) }).stufen[0].leer).toBe('Nicht gelesen.'); expect(wirkungRaum({ tabelle: wirkungTabelle({ befunde: [], entscheidungen: null }) }).stufen[0].text).toContain('Entscheidungen: nicht gelesen') })
})
describe('Was eingetroffen ist', () => {
  it('die Summe im Raum ist die Summe der Zeilen, je Baustelle', () => {
    const L = welt(), B = bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 8), JETZT), r = eingetroffenRaum({ bilanz: B, baustellen: [{ id: 'b1', name: 'Übung B' }] }), ort = r.objekte.filter((o) => o.art === 'baustelle')
    expect(ort.map((o) => o.name).sort()).toEqual(['Übung A', 'Übung B']); expect(ort.find((o) => o.name === 'Übung B').links).toEqual(['baustelle:b1'])
    expect(B.jeBaustelle.reduce((a, g) => a + (g.ist || 0), 0)).toBe(B.gesamt.ist); expect(r.stufen[0].text).toMatch(/^Die Vorhersage vom Montag.*8 Wochen: .*eingetroffen\./)
  })
  it('Vergangenes zählt nie als « wartet » oder « blockiert »', () => { const L = welt(), B = bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 8), JETZT); expect(B.gesamt.ist).toBeGreaterThan(0); expect(eingetroffenRaum({ bilanz: B }).objekte.every((o) => ['ok', 'ohne'].includes(o.zustand))).toBe(true) })
  it('noch keine Woche ist etwas anderes als nicht gelesen', () => { expect(eingetroffenRaum({ bilanz: null }).stufen[0].leer).toBe('Nicht gelesen.'); expect(eingetroffenRaum({ bilanz: { wochen: [] } }).stufen[0].leer).toMatch(/^Noch keine abgeschlossene Woche/) })
})
describe('Versprochen und gehalten', () => {
  const f = (o) => ({ id: '1', titel: 'Ersatz gefragt', art: 'Ersatz', ts: JETZT - 9000, versprochen: 450, verloren: 0, geliefert: 450, minuten: 900, schichten: 2, urteil: 'gehalten', wo: ['Übung A'], woran: [], bis: null, grund: null, ...o })
  it('nicht gehalten steht vorn; nichts übernommen ist nicht nicht gelesen', () => {
    const r = versprochenRaum({ tage: 14, versprechen: { faelle: [f(), f({ id: '2', urteil: 'nicht', verloren: 450, geliefert: 0 })], zurueck: 0, lehren: [] } }); expect(r.objekte.map((o) => o.kurz)).toEqual(['0 Min. von 7 Std. 30 Min.', '7 Std. 30 Min. von 7 Std. 30 Min.'])
    expect(versprochenRaum({ tage: 14, versprechen: null }).stufen[0].leer).toBe('Nicht gelesen.'); expect(versprochenRaum({ tage: 14, versprechen: { faelle: [], lehren: [] } }).stufen[0].leer).toMatch(/keine Entscheidung/)
  })
})
describe('Was aus der Entscheidung wurde', () => {
  const e = (stand) => ({ id: '1', aktion: 'planspiel_geste', ts: '2026-12-21T09:00:00Z', ref: 'r1', nachher: 'ganz', details: { erwartetStunden: 7.5, schritte: [{ art: 'plan.ersatz', stand, fall: '21122026_0_1_0' }] } })
  const S1 = { id: '21122026_0_1_0', datum: '2026-12-22', baustelle: 'Übung A', besetzt: true, stunden: 7.5, stufen: { 2: 'ja', 3: 'offen', 4: 'offen', 5: 'offen' }, bedingungen: { person_regel: 'ok' }, zeit: { von: '06:00', bis: '14:00' } }
  it('sieben Schritte, jeder für sich; eine gelungene Eingabe beweist keine Arbeit', () => {
    const r = schritteRaum({ faelle: faelleAus([e('erledigt')], { schichten: [S1], heute: '2026-12-22' }), baustellen: [{ id: 'b1', name: 'Übung A' }] }), o = r.objekte[0]
    expect(o.weg.map((x) => [x.name, x.zustand])).toEqual([['Vorhergesagt', 'ja'], ['Übergeben', 'ja'], ['Angenommen', 'offen'], ['Besetzung geprüft', 'ja'], ['Gearbeitet', 'offen'], ['Nachweis angenommen', 'offen'], ['In Euro', 'ohne']]); expect(o.links).toEqual(['baustelle:b1']); expect(o.kurz).toBe('3 von 7 Schritten'); expect(o.zustand).toBe('ohne')   // grün erst, wenn auch der Nachweis angenommen ist
  })
  it('ein Schritt, der nicht ging, steht vorn; Verlauf nicht gelesen ist nicht leer', () => {
    const o = schritteRaum({ faelle: faelleAus([e('fehler')], { schichten: [S1], heute: '2026-12-22' }) }).objekte[0]; expect(o.zustand).toBe('offen'); expect(o.fuenf.fehlt).toMatch(/^Nicht gegangen: Ersatz einsetzen/)
    expect(schritteRaum({ faelle: null }).stufen[0].leer).toBe('Nicht gelesen.'); expect(schritteRaum({ faelle: faelleAus([], {}) }).stufen[0].leer).toMatch(/keine Schicht entschieden/)
  })
})
describe('Eilt, Zuständige fehlen', () => {
  const ketten = [{ kette: { id: 'k1', kontext: { folge: { modell: { name: 'Übungsablauf' } } } }, lage: [{ nr: 1, titel: 'Schritt 1', aufgabe: { besitzerRolle: 'qm', prioritaet: 'kritisch', status: 'offen' } }, { nr: 2, titel: 'Schritt 2', aufgabe: { besitzerRolle: 'qm', prioritaet: 'normal', status: 'offen' } }] }]
  it('nur Kritisches, nur bei Abwesenden, einmal', () => {
    const r = (abwesend) => eilRaum({ matrix: [{ profil: 'qm', abwesend, vertretung: 'verwaltung' }], ketten, eilige }); expect(r(true).objekte.map((o) => o.name)).toEqual(['Übungsablauf: Schritt 1']); expect(r(false).objekte).toEqual([]); expect(r(null).stufen[0].text).toContain('nicht gelesen')
    expect(eilRaum({ matrix: null, ketten, eilige }).stufen[0].leer).toBe('Nicht gelesen.')
  })
})
describe('der Teil', () => {
  const K = (profil) => { const k = kontextNeu({ jetzt: JETZT * 60000, profil }); k.werte.set('Q', {}); return k }, AN = () => true
  it('hat die Form; die Räume kommen hinter die eigenen', () => {
    expect(teilFehler(teil)).toEqual([]); const m = { achse: { stufen: [{ id: 'a' }] }, objekte: [{ id: 1 }] }; expect(mitPlus(m, null)).toBe(m)
    expect(mitPlus(m, zusammen({ stufen: [{ id: 'b' }], objekte: [{ id: 2 }] }, { stufen: [{ id: 'c' }], objekte: [] })).achse.stufen.map((x) => x.id)).toEqual(['a', 'b', 'c']); expect(m.achse.stufen).toHaveLength(1)
  })
  it('Schlüssel aus: kein Raum. Ohne Recht auf Beträge: kein Geldraum', async () => {
    expect(await teil.rechne(K('chefin'), { an: () => false })).toEqual({ PLUS: {} })
    const r = await teil.rechne(K('einsatzleiter'), { an: AN }); expect(r.PLUS.finanzen).toBeUndefined(); expect(r.PLUS.statistiker).toBeUndefined()
  }, 30000)
  it('gefallene Kosten: der Raum steht und sagt es', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {}); const r = await teil.rechne(K('chefin'), { an: AN }); expect(r.PLUS.finanzen.stufen[0].leer).toBe('Nicht gelesen.')
  }, 30000)
  it('acht Wochen mit 200 Schichten am Tag rechnen in kurzer Zeit', () => { const L = welt(10, 199), t = performance.now(); bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 8), JETZT); expect(performance.now() - t).toBeLessThan(5000) }, 60000)
})

describe('ein Profil, das den Verlauf nur zum Teil liest', () => {
  it('leer heißt « nicht sichtbar », nie « keine Entscheidung » ; die Leitung liest den Satz von vorher', () => {
    const v = { faelle: [], lehren: [] }, F = { faelle: [], ohneSchicht: 0 }
    for (const r of [versprochenRaum({ versprechen: v, tage: 28, teil: true }), schritteRaum({ faelle: F, teil: true })]) expect(r.stufen[0].leer).toBe('Für dein Profil ist hier keine Entscheidung sichtbar.')
    expect(versprochenRaum({ versprechen: v, tage: 28 }).stufen[0].leer).toMatch(/keine Entscheidung zu einer Schicht/); expect(schritteRaum({ faelle: F }).stufen[0].leer).toMatch(/keine Schicht entschieden/)
  })
})

describe('was nach zwei Fehlern angehalten ist (zwilling:aussetzen_1222)', () => {
  const zeile = { id: 'a1', e: 'Probe: Termin vorschlagen', art: 'aktion', b: 'netz', d: 'ablaeufe', stufe: 2, grenze: 4, gesetzt: true, verlauf: { ausgefuehrt: 3, korrigiert: 0, fehler: 2, erlaubt: 3 } }
  const K = (o) => ({ profil: 'chefin', heute: '2026-12-22', jetzt: Date.parse('2026-12-22T05:00:00Z'), werte: new Map(Object.entries(o.werte || {})), Q: { regler: { verlauf: [] }, autonomie: { zeilen: [zeile] }, ...o.Q } })
  it('der Raum steht im Zwilling, mit Zeit, Stufe davor und dem Weg zum Wiedereinstellen', async () => {
    const seit = { an: true, zeilen: [{ id: 'a1', am: '2026-12-21T09:15:00Z', ausgesetzt: true, eigen: null, vorher: 4, ausgefuehrt: 0, korrigiert: 0, fehler: 0 }] }
    const { PLUS } = await teil.rechne(K({ werte: { AUTO: { seit } } }), { an: () => false }), z = PLUS.zwilling
    expect(z.stufen.map((s) => s.name)).toEqual(['Ausgesetzt']); expect(z.objekte).toHaveLength(1); const o = z.objekte[0]
    expect(o.name).toBe('Probe: Termin vorschlagen'); expect(o.unter).toContain('21.12.2026'); expect(o.unter).toContain('10:15'); expect(o.fuenf.geplant).toContain('Stufe 4'); expect(o.verantwortlich).toBe('Geschäftsführung')
    expect(schirmFuer(o.gesten[0].name, o, 'zwilling')).toBe('zwilling_regler')
  })
  it('Schalter wieder aus oder Funktion nicht da: das Journal des Reglers sagt es noch', async () => {
    const verlauf = [{ art: 'autonomie', ziel: 'a1', vorher: { stufe: 4 }, nachher: { stufe: 2, ausgesetzt: true }, am: '2026-12-21T09:15:00Z' }]
    const { PLUS } = await teil.rechne(K({ werte: { AUTO: { seit: { fehlt: true } } }, Q: { regler: { verlauf } } }), { an: () => false }); expect(PLUS.zwilling.objekte).toHaveLength(1)
  })
  it('nichts angehalten, wieder eingestellt oder keine Leitung: kein Raum', async () => {
    expect(await teil.rechne(K({ werte: { AUTO: { seit: { zeilen: [] } } } }), { an: () => false })).toEqual({ PLUS: {} }); expect(await teil.rechne(K({}), { an: () => false })).toEqual({ PLUS: {} })
    const seit = { zeilen: [{ id: 'a1', am: '2026-12-21T09:15:00Z', ausgesetzt: false, vorher: 2 }] }; expect(await teil.rechne(K({ werte: { AUTO: { seit } } }), { an: () => false })).toEqual({ PLUS: {} })
  })
})
