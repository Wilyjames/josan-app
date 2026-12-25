// La Lage d'un cas : sept réponses par sorte, dites même quand l'app ne les a pas ; ni montant, ni motif, ni mot médical ; la même au passage suivant.
import { describe, it, expect } from 'vitest'
import { lageWelt } from './_lageWelt.js'
import { lageBauer, berufe, nurName, rein, WER, GRUND_VERDECKT } from '../faelle/lage.js'
import { ohneAdresse } from '../ohneAdresse.js'
import { ausfallAb } from '../faelle/hilfe.js'
import { LAGE, ordnenFaelle } from '../teile/faelle.js'
import { restForm, ROLLE } from '../form/rest.js'
import { d2Fuer } from '../form/ohneRecht.js'
const TEXTE = ['was', 'wen', 'seit', 'bis', 'warum', 'folge', 'tun', 'wer', 'quelle'], je = (r) => Object.fromEntries(r.faelle.map((f) => [f.sorteId === 'abwesend' ? 'abwesend' : f.sorte, f.lage]))
const seite = (r, k, DRAN = null) => restForm({ D1: { bs: [], ma: [{ n: 'Person p1' }], o: [], bahn: [[], [], [[], [], []]], h: {} }, KENN: {}, mitarbeiter: [{ id: 'p1' }], heute: k.K.heute, kw: 'KW', jetzt: k.w.jetzt, FAELLE: r, DRAN }).f
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'

const ORT1 = 'Größerort'
describe('planspielFassung · direkt · Lage', () => {
  for (const heute of ['2026-12-23', '2027-02-10']) it(`alle Sorten, jede mit allen Antworten, ${heute}`, async () => {
    schalterLeserSetzen(() => ({ 'planspiel:neuer_auftrag_1223': 'an' })); const w = await lageWelt(heute).finally(() => schalterLeserSetzen(null)), r = await w.rechne(); expect(r.nichtGelesen).toEqual([])
    const da = new Set(r.faelle.map((f) => f.sorte)); expect([...LAGE.keys()].filter((s) => !da.has(s)), 'die Woche zeigt jede Sorte').toEqual([])
    for (const f of r.faelle) { for (const k of TEXTE) expect(f.lage[k], `${f.sorte}: ${k}`).toMatch(/\S{2}/); expect([1, 2, 3, 4]).toContain(f.lage.dringend); expect(f.lage.ursache, f.sorte).toMatch(/^[\w-]+(:\S+)?$/) }
    const t = JSON.stringify(r.faelle.map((f) => f.lage)); expect(t).not.toMatch(/undefined|NaN|\[object|€|null Uhr|\bInvalid\b/); if (heute[3] === '7') expect(t).not.toMatch(/12\.2026|2026-12/)
  })
  it('die erste Ursache mit ihrer Stunde, die letzte Stunde, was schon versucht wurde', async () => {
    const l = je(await (await lageWelt()).rechne())
    expect(l['Niemand eingeteilt']).toMatchObject({ seit: 'seit 22.12.2026, 16:40 Uhr', warum: 'Person aus der Schicht entfernt. Das war am 22.12.2026, 16:40 Uhr.', bis: 'bis morgen, 06:00 Uhr: dann beginnt die Schicht', bisUm: '2026-12-24T06:00', dringend: 2, zahl: { schichten: 3, personen: 0, std: 22.5 } })
    expect(l['Kein passendes Fahrzeug']).toMatchObject({ dringend: 1, bis: 'Die Schicht läuft seit 06:00 Uhr und endet um 14:00 Uhr', warum: 'Der einzige Wagen steht in der Werkstatt.' }); expect(l['Leistungsnachweis fehlt'].dringend).toBe(2); expect(l['Dokument-Auffälligkeit'].dringend).toBe(4)
    expect(l['Zusage fehlt'].versucht).toBe('Letzte Erinnerung an das Team (3 Meldungen in 30 Tagen), 20.12.2026, 18:00 Uhr, durch den Zwilling.'); expect(l['Absage gemeldet'].seit).toBe('seit heute, 05:12 Uhr')
    expect([l['Antrag offen'].seit, l['Tankanfrage offen'].seit, l['TÜV abgelaufen'].seit, l['Fahrzeug benötigt'].seit]).toEqual(['gestellt am 20.12.2026', 'gestellt am 21.12.2026', 'seit 02.12.2026', 'gemeldet am 22.12.2026, 10:00 Uhr'])
    expect(l['Stelle unbesetzt'].fehlt.map((x) => x.frage)).toEqual(['seit', 'warum'])   // une Zusage plus récente dans cette Schicht n'explique pas la place vide
  })
  it('eine Person nur am ersten Tag entfernt und auf die Woche übertragen: der Grund gilt für jeden Tag; ohne Übertragung nicht', async () => {
    const mit = async (ueb) => je(await (await lageWelt('2026-12-23', { vor: (w) => { const n = w.werte.VERLAUF.ereignisse, x = n.find((e) => e.objekt === 'schicht:1-3'); Object.assign(x, { objekt: 'schicht:1-0', baustelle: ORT1, kw: 'KW 52' }); if (ueb) n.push({ t: x.t, art: 'plan.aenderung_uebertragen', baustelle: ORT1, kw: 'KW 52', text: 'Änderung übertragen' }) } })).rechne())['Niemand eingeteilt']
    expect((await mit(true)).warum).toBe('Person aus der Schicht entfernt. Das war am 22.12.2026, 16:40 Uhr.'); expect((await mit(false)).warum).toMatch(/nicht/)
  })
  it('ein neuer Auftrag hat keine Frist: der Tag seiner Ankunft zieht ihn nach oben, heute bei „heute“, danach in dieser Woche', async () => {
    const mit = async (...am) => { schalterLeserSetzen(() => ({ 'planspiel:neuer_auftrag_1223': 'an' })); try { return je(await (await lageWelt('2026-12-23', { vor: (w) => { const F = w.antwort.fakten, i = F.findIndex((x) => x.regel === 'neuer_auftrag'), f = F[i]; F.splice(i, 1, ...am.map((t, n) => ({ ...f, id: `${f.id}${n}`, erste_am: t }))) } })).rechne())['Neuer Auftrag'] } finally { schalterLeserSetzen(null) } }
    expect(await mit('2026-12-23T06:10:00+01:00')).toMatchObject({ dringend: 2, seit: 'neu seit heute, 06:10 Uhr', bis: 'Keine Frist eingetragen', bisUm: null }); expect(await mit('2026-12-21T09:00:00+01:00')).toMatchObject({ dringend: 3, seit: 'neu seit 21.12.2026, 09:00 Uhr' })
    expect(await mit('2026-12-21T09:00:00+01:00', '2026-12-23T06:10:00+01:00')).toMatchObject({ dringend: 2, seit: 'neu seit 21.12.2026, 09:00 Uhr, 1 davon seit heute' })
  })
  it('Stunden ohne LV: die Projektleitung ist dran, und die Geste ist ihre', async () => {
    const l = je(await (await lageWelt()).rechne())['Stunden ohne LV-Position']; expect(l).toMatchObject({ wer: 'Projektleitung', geste: 'Nachtrag erfassen', ziel: { view: 'projekte', bereich: 'nachtrag' }, tun: 'Nachtrag erfassen: Menge und Preis für diese Stunden eintragen' })
  })
  it('was die App nicht weiß, wird gesagt, mit der Geste, die es ergänzt', async () => {
    const l = je(await (await lageWelt()).rechne())['Dokument-Auffälligkeit']; expect(l).toMatchObject({ bis: 'Keine Frist eingetragen', warum: 'Grund nicht eingetragen' }); expect(l.fehlt).toEqual(['bis', 'warum'].map((frage) => ({ frage, was: frage === 'bis' ? 'Frist' : 'Grund', geste: 'Dokument einem Ziel zuordnen', ziel: '/?ort=%2Fdatencenter' })))
  })
  it('dieselbe Person, dasselbe Fahrzeug: dieselbe Ursache', async () => {
    const l = je(await (await lageWelt()).rechne()); expect(l['Absage gemeldet'].ursache).toBe(l['Fahrzeug benötigt'].ursache); expect(l['Pflicht vor dem Einsatz'].ursache).toBe(l['Nachweis abgelaufen'].ursache); expect(l['TÜV abgelaufen'].ursache).toBe('fahrzeug:f1')
  })
  it('der bereite Ersatz steht im Schritt, mit dem, was noch zu klären ist', () => {
    const b = lageBauer({ jetzt: Date.UTC(2026, 11, 23, 7), heute: '2026-12-23', sonntag: '2026-12-27' }), f = (gruende, x = {}) => b({ sorte: 'Stelle unbesetzt', titel: 'T', zustaendig: 'einsatzleiter', ersatz: { geprueft: 9, moeglich: 2, personen: [{ person: 'Max Muster', personId: 'm', funktion: 'SI', stand: 'vorgeschlagen', gruende }] }, optionen: [{ gerettet: 7.5, schritte: [{ personen: [{ personId: 'm' }] }] }], ...x })
    expect(f([]).tun).toBe('Ersatz anfragen: Max Muster (SI), nichts steht dagegen, rettet 7,5 Std.'); expect(f(['Zusage fehlt noch.']).tun).toBe('Ersatz anfragen: Max Muster (SI), noch zu klären: zusage fehlt noch, rettet 7,5 Std.'); expect(f([]).versucht).toBe('9 Personen geprüft, 2 möglich.')
    expect(f(['Hat Urlaub beantragt']).tun).not.toMatch(/Urlaub/); expect(f([], { optionen: [{ gerettet: 4, schritte: [{ personId: 'andere' }] }] }).tun).not.toMatch(/rettet/)
  })
  it('nie ein Betrag, ein Grund einer Abwesenheit oder ein medizinisches Wort, wo auch immer es steht', async () => {
    expect([rein('Vorschlag 45,00 €'), rein('Krank seit Montag'), rein('AU fehlt'), rein('Lohn bleibt außen'), rein(' '), rein(null)]).toEqual([null, GRUND_VERDECKT, GRUND_VERDECKT, 'Lohn bleibt außen', null, null])
    const k = await lageWelt('2026-12-23', { vor: (w) => { for (const f of w.antwort.fakten) if (f.regel !== 'lohn_ist_abweichung') f.daten = { ...f.daten, ursache: 'Krankmeldung liegt vor, Miete 850,00 €' }; for (const e of w.werte.VERLAUF.ereignisse) e.text += ', Urlaub genehmigt' } }), r = await k.rechne(), t = JSON.stringify([r.faelle.map((f) => f.lage), seite(r, k).map((f) => f.lage)])
    expect(t).not.toMatch(/krank|urlaub|€|850/i)
  })
  it('Treffpunkt und Ansprechpartner der nächsten Schicht: der Name nur für wen ihn die App zeigt, nie eine Nummer', async () => {
    const r = await (await lageWelt()).rechne(), l = je(r); expect(l['Stelle unbesetzt'].vorort).toEqual({ treffpunkt: 'Tor 3, Bahnhofstraße', kontakt: 'Frau Beispiel' }); expect(l['Kein passendes Fahrzeug'].vorort).toEqual({ treffpunkt: 'Karte im Plan', kontakt: 'steht im Plan' }); expect(l['Niemand eingeteilt'].vorort).toEqual({ treffpunkt: 'Treffpunkt nicht eingetragen', kontakt: 'Ansprechpartner nicht eingetragen' }); expect(l['Rechnung fehlt'].vorort).toBeNull()
    const k = await lageWelt('2026-12-23', { profil: 'material' }), m = await k.rechne(); expect(je(m)['Stelle unbesetzt'].vorort).toEqual({ treffpunkt: 'Tor 3, Bahnhofstraße', kontakt: null }); expect(JSON.stringify(m.faelle.map((f) => f.lage))).not.toMatch(/Beispiel/); expect(JSON.stringify([r, seite(r, k)])).not.toMatch(/0000000|example\.org/)
    k.K.werte.delete('Q'); expect(je(await k.rechne())['Stelle unbesetzt'].vorort).toBeNull(); expect(['Herr A. Muster (0171/123 45 67)', 'Mobil: +49 170 1', '', 'Müller-Lüdenscheid 069 1'].map(nurName)).toEqual(['Herr A. Muster', 'steht im Plan', null, 'Müller-Lüdenscheid'])
  })
  it('ein Lohn-Fall sagt nur, dass er geschlossen ist', async () => { expect(je(await (await lageWelt()).rechne()).Lohn).toMatchObject({ bis: 'geschlossen', wer: 'Lohnbüro', zahl: { std: null }, fehlt: [] }) })
  it('später gelesen, nichts geändert: dieselbe Lage, damit die Seite nichts neu malt', async () => { const a = await (await lageWelt('2026-12-23', { uhr: '08:00' })).rechne(), b = await (await lageWelt('2026-12-23', { uhr: '08:20' })).rechne(); expect(b.faelle.map((f) => f.lage)).toEqual(a.faelle.map((f) => f.lage)) })
  it('eine Lage, die bricht, wird genannt; der Fall bleibt', async () => { const k = await lageWelt(); k.K.werte.set('FAKT', [null]); await expect(k.rechne()).rejects.toThrow(); k.K.werte.set('FAKT', null); const b = k.K.werte.get('FAELLE_B'); b.faelle[0].titel = { toString() { throw new Error('kaputt') } }; const r = await k.rechne(); expect(r.faelle.filter((f) => !f.lage)).toHaveLength(1); expect(r.nichtGelesen.at(-1).grund).toBe('Lage: kaputt') })
  it('ohne Welt und ohne Fakten sagt sie weniger, nie etwas Falsches', async () => { const k = await lageWelt(); k.K.werte.delete('WO'); k.K.werte.delete('FAKT'); const l = je(await k.rechne()); expect(l['Niemand eingeteilt'].wen).toBe('3 Schichten'); expect(l['Rechnung fehlt'].quelle).not.toMatch(/bestätigt/) })
  it('auf der Seite: dieselben Felder, die Person als Platz, der Mensch von heute; für ein Profil ohne Beträge gleich', async () => {
    const k = await lageWelt(), r = await k.rechne(), S = seite(r, k), i = r.faelle.findIndex((f) => f.sorte === 'Antrag offen'); expect(S).toHaveLength(r.faelle.length); expect(S[i].lage).toMatchObject({ ursache: 'person:0', seit: 'gestellt am 20.12.2026', bisUm: '2026-12-25T06:00', wer: 'Verwaltung', dringend: 3 })
    expect(seite(r, k, { vorgaenge: [], vertretung: { verwaltung: 'teamleiter' }, verdeckt: [] })[i].lage.wer).toBe('Verwaltung (heute vertreten durch: Teamleitung)'); expect(d2Fuer({ f: S, m: {} }, 'einsatzleiter').f.map((f) => f.lage)).toEqual(S.map((f) => f.lage)); expect(seite({ faelle: [{ id: 'x', titel: 'X' }] }, k)[0].lage).toBeNull()
  })
  it('jedes Profil der Seite hat ein Wort', () => { expect(Object.keys(ROLLE).filter((p) => !WER[p] && p !== 'sakra')).toEqual([]) })
})

describe('planspielFassung · direkt · Ordnung und Zahlen der Fälle', () => {
  it('jetzt, heute, diese Woche, später; darin die größte Wirkung zuerst, der Rang zählt durch', async () => {
    const r = await (await lageWelt()).rechne(), d = r.faelle.map((f) => f.lage.dringend); expect(d).toEqual([...d].sort((a, b) => a - b)); expect(r.faelle.map((f) => f.rang)).toEqual(r.faelle.map((_, i) => i + 1))
    for (let i = 1; i < d.length; i++) if (d[i] === d[i - 1]) expect(r.faelle[i - 1].stunden || 0).toBeGreaterThanOrEqual(r.faelle[i].stunden || 0)
    expect(r.faelle.slice(0, 2).map((f) => f.sorte)).toEqual(['TÜV abgelaufen', 'Kein passendes Fahrzeug'])
  })
  it('ein Bett, das heute gebraucht wird, ist heute dran, auch wenn der Bedarf schon begonnen hat', () => {
    const b = lageBauer({ jetzt: Date.UTC(2026, 11, 23, 7), heute: '2026-12-23', sonntag: '2026-12-27' }), f = (von, bis) => b({ sorte: 'Unterkunft', titel: 'T', fristIso: von, bisIso: bis }).dringend
    expect([f('2026-12-22', '2026-12-24'), f('2026-12-23', '2026-12-24'), f('2026-12-24', '2026-12-24'), f('2026-12-20', '2026-12-21')]).toEqual([2, 2, 3, 3])
  })
  it('zwei Personen hier, drei in der Woche: beide Zahlen sagen, was sie zählen; dieselbe Person zählt einmal', async () => {
    const { unterkunft } = await import('../faelle/buero.js'), { hilfen } = await import('../faelle/hilfe.js'), k = await lageWelt(), FW = { ...k.K.FW, WO: k.K.WO }, e = (id, bs, p) => ({ id, baustelle: bs, mitarbeiter_id: p, von: k.tag(3), bis: k.tag(4), daten: {} })
    const f = unterkunft({ K: k.K, FW, H: hilfen(k.K, FW), E: { kandidaten: [], entscheidungen: [e('1', 'Testdorf', 'p1'), e('2', 'Testdorf', 'p2'), e('3', 'Testdorf', 'p2'), e('4', 'Neinheim', 'p3')] } })
    expect(f.was).toMatch(/^2 Personen brauchen .* Mit den anderen Baustellen dieser Woche sind es 3 Personen\.$/)
  })
  it('Fahrzeug oder Fahrer: es wird gesagt, welches von beiden, und nur wenn es gelesen ist', async () => {
    const { fahrzeugGrund } = await import('../teile/faelle_a.js'), LAGE = await import('../../../planspiel1215/host/plan1222/simkern/lage.js'), segment = { von: 10, bis: 20 }, F = (belegt, x = {}) => ({ fahrzeug: { belegt, fahrzeuge: [{ id: 'f', eigenschaften: x }] } }), z = [{ ressourceId: 'f', personId: 'p', segment }], team = new Set(['p']), g = (welt, e = { segment }) => fahrzeugGrund({ welt, e, team, LAGE })
    expect(g(F([]))).toMatch(/kein Fahrzeug zugeordnet/); expect(g(F(z, { status: 'werkstatt' }))).toBe('Das Fahrzeug des Teams steht in der Werkstatt.'); expect(g(F(z, { sperre: 'TÜV abgelaufen — …' }))).toBe('Das Fahrzeug des Teams hat keinen gültigen TÜV.'); expect(g(F([...z, { ressourceId: 'f', rolle: 'ausfall', segment }]))).toBe('Das Fahrzeug des Teams fällt in dieser Zeit aus.'); expect(g(F(z), { segment, fahrzeug: { fahrer: [{ personId: 'p', fuehrerschein: 'ungueltig' }] } })).toMatch(/niemand einen gültigen Führerschein/); expect(g(F(z), { segment, fahrzeug: { fahrer: [{ personId: 'p', fuehrerschein: 'unbekannt' }] } })).toBeNull(); expect(g({ fahrzeug: {} })).toBeNull()
  })
  it('die Adresse eines Kontos wird nie gezeigt, in keinem Feld eines Falls', async () => {
    const k = await lageWelt('2026-12-23', { vor: (w) => { for (const e of w.werte.VERLAUF.ereignisse) e.wer = 'max.probe@erfunden.example' } }); for (const f of k.K.werte.get('FAELLE_B').faelle) if (f.sorte === 'Aufgabe überfällig') f.blockGrund = 'erinnert am 20.12.2026 durch max.probe@erfunden.example.'
    const r = await k.rechne(); expect(JSON.stringify(r)).not.toMatch(/@/); expect(je(r)['Aufgabe überfällig'].warum).toBe('Blockiert gemeldet: erinnert am 20.12.2026 durch das Büro.')
    expect([ohneAdresse('von a.b@c.de, 10:00'), ohneAdresse('a@b.co'), ohneAdresse('3 @ Tor'), ohneAdresse(null)]).toEqual(['vom Büro, 10:00', 'das Büro', '3 @ Tor', null])
  })
  it('der Beruf statt des Codes, in jedem Feld jeder Lage', async () => {
    expect([berufe('Nord: eine 200 HELFER fällt aus'), berufe('2 × 100 SI, 1 × 400 ATWS BED'), berufe('Nachweis für 250 BAE fehlt'), berufe('175 SA W und 150 SA'), berufe('Gleis 100 Süd'), berufe('999 XX')]).toEqual(['Nord: 1 × Helfer fällt aus', '2 × Sicherungsposten, 1 × ATWS-Bediener', 'Nachweis für Bahnerder fehlt', 'Sakra Weiche und Sakra', 'Gleis 100 Süd', '999 XX'])
    const r = await (await lageWelt()).rechne(); expect(JSON.stringify(r.faelle.map((f) => f.lage))).not.toMatch(/\b(100 SI|150 SA|175 SA|200 HELFER|250 BAE|275 MO)\b/)
  })
  it('ohne vollständigen Plan sagt die Lage es, und nicht „12 möglich“; mehr als der Fall rettet kein Schritt', () => {
    const b = lageBauer({ jetzt: Date.UTC(2026, 11, 23, 7), heute: '2026-12-23', sonntag: '2026-12-27' }), er = { geprueft: 24, moeglich: 12, personen: [{ person: 'Max', personId: 'm', stand: 'möglich', gruende: [] }] }
    const l = b({ sorte: 'Stelle unbesetzt', titel: 'T', ersatz: er, optionen: [] }); expect(l.versucht).toBe('24 Personen geprüft, kein vollständiger Plan gefunden.'); expect(l.tun).toBe('Ersatz selbst suchen: Der Rechner findet keinen vollständigen Plan. 12 Personen dürften einspringen, das Team wird damit aber nicht vollständig')
    const e1 = b({ sorte: 'Stelle unbesetzt', titel: 'T', offeneStellen: 1, ersatz: er, optionen: [] }); expect(e1.versucht).toBe('24 Personen geprüft, 12 möglich.'); expect(e1.tun).toBe('Ersatz auswählen: Es fehlt 1 Person, 12 Personen dürften einspringen'); expect(b({ sorte: 'Stelle unbesetzt', titel: 'T', offeneStellen: 2, ersatz: er, optionen: [] }).tun).toBe('Ersatz auswählen: Es fehlen 2 Personen, 12 Personen dürften einspringen')
    expect(b({ sorte: 'Zusage abgelehnt', titel: 'T', stunden: 8, ersatz: er, optionen: [{ gerettet: 22.5, schritte: [{ personId: 'm' }] }] }).tun).toBe('Ersatz anfragen: Max, nichts steht dagegen')
  })
  it('der Antrag zählt nur die Schichten seiner Tage; außerhalb der Woche ist nichts betroffen', async () => {
    const H = { ab: '2026-12-24', sonntag: '2026-12-27' }; expect(ausfallAb(H, 'p')).toEqual([{ art: 'ausfall', personId: 'p', von: '2026-12-24', bis: '2026-12-27' }]); expect(ausfallAb(H, 'p', '2026-12-25', '2026-12-26')[0]).toMatchObject({ von: '2026-12-25', bis: '2026-12-26' }); expect(ausfallAb(H, 'p', '2026-12-29')).toBeNull(); expect(ausfallAb(H, 'p', '2026-12-20', '2026-12-23')).toBeNull()
  })
  it('gerettet wird nur, was zum Fall gehört: schon vorher leere Schichten zählen nicht mit', () => {
    const b = lageBauer({ jetzt: Date.UTC(2026, 11, 23, 7), heute: '2026-12-23', sonntag: '2026-12-27' }); expect(b({ sorte: 'Zusage abgelehnt', titel: 'T', personId: 'x', ersatz: { geprueft: 1, moeglich: 1, personen: [{ person: 'Max', personId: 'm', stand: 'vorgeschlagen', gruende: [] }] }, optionen: [{ gerettet: 80, vorherOffen: 29, schritte: [{ personId: 'm' }] }] }).tun).toMatch(/rettet 51 Std\.$/)
  })
  it('der Schritt passt zum Fall: entscheiden, nachfragen, vergleichen', async () => { const l = je(await (await lageWelt()).rechne()); expect(l['Antrag offen'].tun).toBe('Über den Antrag entscheiden und Person p1 antworten'); expect(l['Zusage fehlt'].tun).toBe('Bei Otto Offen nachfragen'); expect(l.Planänderung.tun).toMatch(/vergleichen$/); expect(l['Pflicht vor dem Einsatz'].tun).toBe('Neuen Nachweis hinterlegen') })
  it('eine Schicht vor morgen Mittag ist heute dran, auch früh am Tag; ein Papier bleibt eine Sache der Woche', () => {
    const um8 = Date.UTC(2026, 11, 23, 7), min = (tag, h) => Date.UTC(2026, 11, tag, h - 1) / 60000, e = (id, tag, h) => ({ engagementId: id, baustelle: 'X', segment: { von: min(tag, h), bis: min(tag, h) + 480 } })
    const b = lageBauer({ jetzt: um8, heute: '2026-12-23', sonntag: '2026-12-27', wk: 'W', welt: { engagements: [e('W|1|3', 24, 7), e('W|2|3', 24, 12), e('W2|0|0', 28, 7)], personal: { zuteilungen: [{ engagementId: 'W2|0|0', ressourceId: 'p1' }] } } }), f = (x) => b({ sorte: 'Stelle unbesetzt', titel: 'T', ...x })
    expect(f({ objekt: 'schicht:1-3' })).toMatchObject({ dringend: 2, bis: 'bis morgen, 07:00 Uhr: dann beginnt die Schicht', vorSchicht: true }); expect(f({ objekt: 'schicht:2-3' }).dringend).toBe(3); expect(b({ sorte: 'Rechnung fehlt', titel: 'T', fristIso: '2026-12-24' }).dringend).toBe(3)
    // la semaine prochaine : la Schicht est nommée, et pas confondue avec celle de cette semaine à la même place
    expect(b({ sorte: 'Kein passendes Fahrzeug', titel: 'T', objekt: null, rechnung: { ids: ['W2|0|0'] }, stunden: 22.5 })).toMatchObject({ wen: '1 Schicht · 1 Person eingeteilt', bis: 'bis 28.12.2026, 07:00 Uhr: dann beginnt die Schicht', zahl: { schichten: 1, std: 22.5 }, vorort: null })
  })
  it('die Zeile und die Lage nennen dieselbe Zeit', async () => { const r = await (await lageWelt()).rechne(); for (const f of r.faelle) if (f.lage.vorSchicht) expect(f.fristIso, f.sorte).toBe(f.lage.bisUm); expect(r.faelle.some((f) => f.sorte === 'Antrag offen' && f.lage.vorSchicht)).toBe(true) })
  it('ein Fahrzeug, das schon beim Team ist, kommt nicht dazu; ein neues wird genannt, mit dem, was noch zu klären ist', () => {
    const o = (fahrzeug) => ordnenFaelle([{ sorte: 'Kein passendes Fahrzeug', optionen: [{ rang: 1, gerettet: 8, sicher: 0, schritte: [{ text: 'X', fahrzeug }] }] }], { da: new Map() })[0].optionen[0].titel
    expect(o({ name: 'XX 1', neu: false, text: 'bleibt' })).toBe('Neu einteilen'); expect(o({ name: 'XX 9', neu: true, text: 'Fahrzeug neu zuordnen, noch zu bestätigen: Fahrer offen' })).toBe('XX 9 kommt dazu (noch zu klären: Fahrer offen)')
  })
})
