// Teil `stunde` : aucune semaine en dur, rien de perdu dans une semaine à venir, le non-lu dit. Données inventées ; l'égalité avec l'origine : scripts/planspiel-direkt-1223/gleich-stunde.mjs.
import { describe, it, expect, vi } from 'vitest'
// `probe` : les Einsätze inventés d'une semaine, avec la réponse de chaque personne ; la porte des confirmations n'est ouverte que pour eux
const Z = vi.hoisted(() => ({ tor: null }))
vi.mock('../../../../lib/woche.js', async (orig) => { const E = (await import('../../../../__tests__/_erfunden/wocheModellErfunden.js')).WOCHE_ERFUNDEN; return { ...(await orig()), ...E, weekEinsaetze: (w) => w.probe || E.weekEinsaetze(w), bestaetigungsTorLesen: () => Z.tor, bestaetigungsStand: (e) => e.ja } })
import { probeStand } from '../../../planspiel1215/host/plan1222/stunde/_probe.js'
import { teil, wocheZeile, ohneZusage, nachweisStand, stundenBestaetigt } from '../teile/stunde.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu, kwVon } from '../kontext.js'
const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), de = (iso) => iso.split('-').reverse().join('.')
const schicht = (tag, zustand, bed) => ({ art: 'schicht', id: `b1-${tag}`, name: 'Übung', stunden: 7.5, weg: Array.from({ length: 7 }, () => ({ zustand, text: zustand === 'offen' ? 'steht noch aus' : 'da' })), bedingungen: [{ id: 'fahrzeug', zustand: bed, text: 'Übung' }] })
function welt({ versatz = 0, mehr = {} } = {}) {
  const S = probeStand(), montag = plus(S.fenster.montag, versatz), K = kontextNeu({ jetzt: Date.parse(plus(montag, 2) + 'T10:00:00Z') })
  const w = { Q: { leitstand: { weeks: [] } }, STUNDE: S, CONF2: null, WA: null, BAU: { 'profil/einsatzleiter': { m: { objekte: [schicht(0, 'ja', 'ok'), schicht(1, 'offen', 'blockiert'), schicht(6, 'offen', 'offen')] } } }, FILES: { chefin: { faelle: [] } }, PROFIL15: [{ id: 'lnb', name: 'LN-Management' }], MOTTEIL2: { kommt: { ergebnis: { horizonte: [] } } }, ...mehr }
  for (const [k, v] of Object.entries(w)) K.werte.set(k, v)
  return { K, S, montag }
}
describe('planspielFassung · direkt · stunde', () => {
  it('Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]) })
  it('die Woche kommt aus der Uhr der Lesung: vier davor, diese, zwei danach; fehlender Plan ist gesagt, kein 0', async () => {
    const { K, S, montag } = welt(), { STUNDEOUT: o } = await teil.rechne(K)
    expect(o.kw).toBe('KW ' + K.kw); expect(o.heute).toBe(K.heute); expect(o.wochen.map((w) => w.montag)).toEqual([-4, -3, -2, -1, 0, 1, 2].map((i) => de(plus(montag, 7 * i))))
    expect(o.wochen.map((w) => w.kw)).toEqual([-4, -3, -2, -1, 0, 1, 2].map((i) => 'KW ' + kwVon(plus(montag, 7 * i))))
    expect(o.wochen[4].summe).toEqual({ stunden: Math.round(S.summe.stunden * 10) / 10, verloren: Math.round(S.summe.verlust * 10) / 10, unterwegs: Math.round(S.summe.offen * 10) / 10 })
    expect(o.wochen[3]).toMatchObject({ geplant: false, text: 'Kein Wochenplan in der App.' }); expect(o.wochen[5].text).toBe('Noch kein Wochenplan in der App.'); expect(o.wochen[3].summe).toBeUndefined()
  })
  it('jede Station: dieselbe Zahl wie der gemeinsame Stand; der Engpass kommt aus den Daten', async () => {
    const { K, S } = welt(), { STUNDEOUT: o } = await teil.rechne(K)
    o.bahnhoefe.forEach((b, i) => { const q = S.glieder[i].messung; expect(b.jetzt.ist).toBe(q.nichtGelesen ? null : q.ist == null ? null : Math.round(q.ist * 10) / 10); if (q.nichtGelesen) expect(b.satz).toContain('nicht gelesen') })
    expect(o.engpass && o.engpass.bahnhof).toBe(S.engpass ? 'g' + S.glieder.find((g) => g.key === S.engpass.key).nr : null)
    expect(o.bahnhoefe[2].wartetWoche.schichten).toBe(2); expect(o.bahnhoefe[2].wartetFaellig.schichten).toBe(1)   // dimanche n'est pas encore échu mercredi
    expect(o.bedingungen.find((b) => b.id === 'bed.fahrzeug').woche).toMatchObject({ ok: 1, fehlt: 1, offen: 1 })
  })
  it('K9: eine stornierte Schicht zählt nirgends', async () => {
    const { K } = welt(), l = K.BAU['profil/einsatzleiter'].m.objekte, ohne = (await teil.rechne(K)).STUNDEOUT
    l.push({ ...schicht(1, 'entfaellt', 'offen'), id: 'b2-1' }); const mit = (await teil.rechne(K)).STUNDEOUT
    expect(mit.bahnhoefe).toEqual(ohne.bahnhoefe); expect(mit.bedingungen).toEqual(ohne.bedingungen)
  })
  it('K9: bestätigt zählt je Person, nicht je Schicht', () => {
    const e = (name, ja, status = 'x', net = 450) => ({ block: 2, tag: 1, name, ja, status, net }), o = { stand: (x) => x.ja, zaehlt: (x) => x.status !== 'storniert' }
    expect([...ohneZusage([e('A', true), e('B', false)], o)]).toEqual([['2-1', 450]])
    expect([...ohneZusage([e('A', false), e('B', false), e('C', false, 'storniert'), e(' ', false)], o)]).toEqual([['2-1', 900]])
    expect(ohneZusage([e('A', null)], o).size).toBe(0)   // nicht gelesen ist kein Nein
  })
  it('K9: die Stunden der Station „Bestätigt“ folgen der Antwort jeder Person, von der Woche bis zur Zahl', async () => {
    const { K, montag } = welt(), e = (name, ja) => ({ block: 1, tag: 1, name, ja, status: '', net: 225 }), vor = (await teil.rechne(K)).STUNDEOUT.bahnhoefe[2]
    K.werte.set('Q', { leitstand: { weeks: [{ monday: montag, blocks: [], probe: [e('A', true), e('B', false)] }] } }); Z.tor = {}
    try { const b = (await teil.rechne(K)).STUNDEOUT.bahnhoefe[2]; expect(vor.wartetFaellig.stunden).toBe(7.5); expect(b.wartetFaellig).toMatchObject({ schichten: 1, stunden: 3.8 }); expect(b.woche.offen.schichten).toBe(vor.woche.offen.schichten); expect(b.woche.erledigt.stunden).toBeGreaterThan(vor.woche.erledigt.stunden) } finally { Z.tor = null }
  })
  it('Nachgewiesen: gemessen spricht die Kette, sonst die angenommenen Nachweise, sonst „geschätzt“; nie ein erfundener Fehlbestand', () => {
    const T = (x) => x + ' Std.', M = '2026-12-21', g = (messung, mehr = {}) => ({ nr: 5, messung, ...mehr }), LN = (n, montag = M) => ({ montag, nachgewiesen: { stundenVorbei: n } }), schaetz = { ist: 142.5, geschaetzt: true }, ng = { ist: null, nichtGelesen: 'Leistungsnachweise' }
    expect(nachweisStand(g({ ist: 90 }), LN(67.5), M, T)).toBe(null)
    expect(nachweisStand(g(schaetz, { nichtErfasstStunden: 75 }), LN(67.5), M, T)).toEqual({ ist: 67.5, unterwegs: 7.5, quelle: 'Leistungsnachweise', geschaetzt: false, satz: '67.5 Std. angenommen, 7.5 Std. warten noch.' })
    for (const m of [ng, { ist: 0, geschaetzt: true }]) expect(nachweisStand(g(m, { nichtErfasstStunden: 225 }), LN(0), M, T)).toMatchObject({ ist: 0, unterwegs: 225, satz: '225 Std. warten, noch nichts angenommen.' })
    expect(nachweisStand(g(schaetz), null, M, T)).toMatchObject({ ist: 142.5, geschaetzt: true, quelle: 'geschätzt', satz: expect.stringContaining('geschätzt') })
    expect(nachweisStand(g(schaetz), LN(67.5, '2026-12-28'), M, T).geschaetzt).toBe(true)   // eine andere Woche zählt nie mit
    expect(nachweisStand(g(ng), null, M, T)).toBe(null); expect(nachweisStand(g(ng), { montag: M, nachgewiesen: null }, M, T)).toBe(null)   // nicht gelesen bleibt nicht gelesen
    for (const nr of [4, 6]) { const w = nachweisStand({ nr, messung: ng, nichtErfasstStunden: 225 }, LN(67.5), M, T); expect(w).toMatchObject({ ist: null, unterwegs: 225, satz: '225 Std. warten, noch nicht erfasst.' }) }
    expect(nachweisStand({ nr: 4, messung: schaetz }, null, M, T)).toBe(null)
  })
  it('kein Wochenplan für diese Woche: gelesen und leer, nicht „nicht gelesen“; eine gefallene Woche bleibt nicht gelesen', async () => {
    const { K, S } = welt(), ng = (g) => ({ ...g, messung: { nichtGelesen: 'Wochenplan' } }); K.BAU['profil/einsatzleiter'].m.objekte = []
    K.werte.set('STUNDE', { ...S, schichten: [], engpass: null, glieder: S.glieder.map(ng), nichtGelesen: [{ text: '„Geplant“ nicht gelesen' }] })
    const { STUNDEOUT: o } = await teil.rechne(K), satz = `Für KW ${K.kw} ist noch kein Wochenplan angelegt.`
    for (const b of o.bahnhoefe) { expect(b.satz).toBe(satz); expect(b.jetzt).toMatchObject({ soll: 0, ist: 0, fehlt: 0, unterwegs: 0, nichtGelesen: null }) }
    expect(o.wochen[4]).toMatchObject({ geplant: false, text: satz }); expect(o.summe).toEqual({ stunden: 0, verloren: 0, unterwegs: 0 }); expect(o.nichtGelesen).toEqual([])
    K.werte.set('Q', { leitstand: { weeks: [], wochenGefallen: [S.fenster.montag] } }); expect((await teil.rechne(K)).STUNDEOUT.bahnhoefe[1].satz).toContain('nicht gelesen')
  })
  it('ohne Profile und ohne Prognose rechnet der Teil weiter, ohne erfundene Prognose', async () => {
    const { K } = welt(); K.werte.delete('PROFIL15'); K.werte.delete('MOTTEIL2'); const { STUNDEOUT: o } = await teil.rechne(K)
    for (const b of o.bahnhoefe) { expect(b.prognose7).toBe(null); expect(b.verantwortlich.name).toBeTruthy() }
  })
  it('am Montag zeigt der Stand die Vorwoche: jede Station nennt sie', async () => {
    const { K, S } = welt({ versatz: 7 }), { STUNDEOUT: o } = await teil.rechne(K), kw = 'KW ' + kwVon(S.fenster.montag)
    for (const b of o.bahnhoefe) { expect(b.satz.startsWith(kw + ': ')).toBe(true); expect(b.jetzt.fenster).toBe(kw + ', ganze Woche') }
    expect(o.wochen[4].geplant).toBe(false)   // jamais les heures de la semaine d'avant sous le numéro de celle-ci
  })
  it('eine stornierte Schicht zählt nicht; ohne Bestätigungen kein Wert', async () => {
    const { K } = welt(), el = K.werte.get('BAU')['profil/einsatzleiter'].m.objekte; el.push({ ...schicht(2, 'entfaellt', 'ok'), stunden: 0 })
    const { STUNDEOUT: o } = await teil.rechne(K); expect(o.woche52.schichten).toBe(3); expect(o.woche52.bestaetigt).toBe(null)
  })
  it('bestätigte Stunden: Person für Person, auch in einer halb bestätigten Schicht', () => {
    const e = (block, name, x = {}) => ({ block, tag: 0, name, net: 450, ...x }), l = [e(0, 'eins'), e(0, 'zwei', { nein: 1 }), e(1, 'drei'), e(2, 'vier', { weg: 1 })]
    expect(stundenBestaetigt(l, { zaehlt: (x) => !x.weg, bestaetigt: (x) => !x.nein })).toBe(15)
  })
  it('eine kommende Woche hat noch nichts verloren', () => {
    const S = probeStand(), z = wocheZeile(S.fenster.montag, { ...S, fenster: { ...S.fenster, vorschau: true } })
    expect(z.summe.verloren).toBe(0); expect(z.engpass).toBe(null); for (const b of z.bahnhoefe) { expect(b.verloren).toBe(0); expect(b.fehlt || 0).toBe(0) }
  })
  it('nicht gelesen: der Teil sagt es, eine gefallene Woche auch', async () => {
    await expect(teil.rechne(welt({ mehr: { STUNDE: { fenster: null, nichtGelesen: [{ text: 'Bestätigungen nicht gelesen' }] } } }).K)).rejects.toThrow('Bestätigungen nicht gelesen')
    await expect(teil.rechne(welt({ mehr: { BAU: {} } }).K)).rejects.toThrow('Einsatzleitung nicht gelesen')
    const { K, montag } = welt(); K.werte.set('Q', { leitstand: { weeks: [], wochenGefallen: [plus(montag, -7)] } }); expect((await teil.rechne(K)).STUNDEOUT.wochen[3].text).toBe('Wochenplan nicht gelesen.')
  })
})
