// C2-KONZEPT-RECHTE (23.12.2026) : refus, panne et zéro ne se confondent jamais ; la paie reste dehors. DONNÉES INVENTÉES.
import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, beforeAll } from 'vitest'
import * as R from '../rechte.js'
import { alleTeile } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { teil as rechteTeil } from '../teile/rechte.js'
const T = (name, braucht, liefert, tabellen, fn, extra = {}) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))), ...extra })
const wirft = (m) => async () => { throw new Error(m) }
const sb = (sicht, rpcs = {}) => ({ rpc(name) { const a = name === R.SICHT_RPC ? { data: sicht, error: null } : rpcs[name] || { data: null, error: null }; return { then: (ok, nein) => Promise.resolve(a).then(ok, nein) } } })
const SICHT = { tabellen: { ist_zeiten: 'zu', schichten: 'offen', event_log: 'leer', zwilling_fakten: 'tuer' }, schluessel: { 'state:antraege': 'teil' } }

// Le Teil « rechte » charge tous les Teile une fois (10 s à froid) : ce chargement a son propre délai, les épreuves gardent le leur.
beforeAll(() => alleTeile(), 120000)

describe('wer öffnet', () => {
  it('zuerst die Leitung, dann die 13 anderen Büro-Profile, nie ein Mitarbeiter', () => {
    expect(['chefin', 'master'].every((p) => R.darfOeffnen(p))).toBe(true); expect(R.BUERO.some((p) => R.darfOeffnen(p))).toBe(false)
    expect(R.BUERO.length).toBe(13); expect(R.BUERO.every((p) => R.darfOeffnen(p, { alle: true }))).toBe(true)
    for (const p of ['mitarbeiter', '', null, undefined, 'gibtsnicht']) expect(R.darfOeffnen(p, { alle: true })).toBe(false)
  })
  it('eine eigene abgelegte Lesung hat jedes Büro-Profil, ein Mitarbeiter nie (wem sie gehört, entscheidet die Datenbank)', () => { expect([...R.LEITUNG, ...R.BUERO].every(R.darfAbgelegte)).toBe(true); expect(['mitarbeiter', '', null, undefined, 'gibtsnicht'].some(R.darfAbgelegte)).toBe(false) })
})
describe('fehlerArt', () => {
  it.each([['Nur für das Büro', 'verborgen'], ['Keine Berechtigung — den Netz-Motor steuert die Geschäftsführung', 'verborgen'], ['x: Nur Geschäftsführung oder Administrator', 'verborgen'],
    ['Tagesbericht ist ausgeschaltet', 'aus'], ['Überwachung ist aus', 'aus'], ['permission denied for table zwilling_fakten', 'tuer'], ['TypeError: Failed to fetch', 'fehler'], ['canceling statement due to statement timeout', 'fehler'], ['', 'fehler']])('%s → %s', (m, art) => { expect(R.fehlerArt({ message: m })).toBe(art) })
  it('ein Code allein genügt, „ausgeschaltet“ geht vor', () => { expect(R.fehlerArt({ code: '42501', message: '' })).toBe('verborgen'); expect(R.fehlerArt({ code: '42501', message: 'Tagesbericht ist ausgeschaltet' })).toBe('aus') })
})
describe('ein Passage mit Rechten', () => {
  const teile = () => [T('rechte', [], ['RECHTE'], [], rechteTeil.rechne), T('ist', [], ['IST'], ['ist_zeiten', 'schichten']), T('netz', [], ['NETZ'], [], wirft('Keine Berechtigung — die Automatik liest die Geschäftsführung')),
    T('nachNetz', ['NETZ'], ['N2'], []), T('panne', [], ['P'], [], wirft('Failed to fetch')), T('beides', ['NETZ', 'P'], ['B'], []), T('aus', [], ['A'], [], wirft('Der Regler ist ausgeschaltet')), T('frei', [], ['F'], ['schichten', 'event_log']), T('teilweise', [], ['TW'], ['schichten'], null, { schluessel: ['state:antraege'] })]
  it('Refus, Panne, ausgeschaltet und offen bleiben vier Dinge, auch hintereinander', async () => {
    const K = kontextNeu({ sb: sb(SICHT), profil: 'fuhrpark' }), r = await R.laufenMitRechten(K, teile()), z = Object.fromEntries(r.bericht.map((e) => [e.name, [e.zustand, e.text || null]]))
    expect(z).toEqual({ rechte: ['fertig', null], ist: ['fertig', 'Ist-Zeiten: für dein Profil nicht sichtbar'], netz: ['verborgen', R.NICHT_SICHTBAR], nachNetz: ['verborgen', R.NICHT_SICHTBAR],
      panne: ['fehler', 'nicht gelesen'], beides: ['ausgelassen', 'nicht gelesen'], aus: ['aus', 'ausgeschaltet'], frei: ['fertig', null], teilweise: ['fertig', null] })
    expect(r.bericht.find((e) => e.name === 'teilweise').nurTeil).toEqual(['Anträge'])
    expect(R.zahl(K.RECHTE, ['ist_zeiten'], 0)).toEqual({ verborgen: true, text: R.NICHT_SICHTBAR, was: ['Ist-Zeiten'] }); expect(R.zahl(K.RECHTE, ['schichten', 'event_log'], 0)).toBe(0)
    expect(JSON.parse(JSON.stringify(r.rechte))).toEqual(r.rechte)   // geht per postMessage an die Seite
  })
  it('eine vom Server verweigerte Funktion wird gehört, auch wenn der Leser null daraus macht; der Client ist danach wie vorher', async () => {
    const C = sb({ tabellen: {}, schluessel: {} }, { netz_eskalation_lesen: { data: null, error: { code: '42501', message: 'Keine Berechtigung' } }, kaputt: { data: null, error: { message: 'timeout' } } }), alt = C.rpc
    const r = await R.laufenMitRechten(kontextNeu({ sb: C, profil: 'lnb' }), [T('rechte', [], ['RECHTE'], [], rechteTeil.rechne), T('q', [], ['Q'], [], async (K) => { await K.sb.rpc('netz_eskalation_lesen'); await K.sb.rpc('kaputt'); return { Q: null } })])
    expect(r.rechte.refus).toEqual(['netz_eskalation_lesen']); expect(r.rechte.saetze).toEqual(['Eskalation: für dein Profil nicht sichtbar.']); expect(C.rpc).toBe(alt)
  })
  it('Rechte nicht gelesen → nichts wird behauptet, und das steht da', async () => {
    const C = { rpc: () => ({ then: (ok) => Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'fehlt' } }).then(ok) }) }, r = await R.laufenMitRechten(kontextNeu({ sb: C, profil: 'qm' }), teile().slice(0, 2))
    expect(r.rechte.geprueft).toBe(false); expect(r.bericht[1].nichtSichtbar).toBe(undefined); expect(r.rechte.saetze[0]).toMatch(/Rechte nicht gelesen/)
  })
})
describe('der Bestand', () => {
  it('kein Teil zeigt seinen technischen Namen, wenn er fällt oder das Recht fehlt', async () => {
    const { nichtGelesenListe, SAGT, TEIL_WORT } = await import('../nichtGelesen.js'), { teile } = await alleTeile(), l = (grund) => nichtGelesenListe(teile.map((t) => ({ name: t.name, zustand: 'fehler', grund })), teile)
    expect(teile.filter((t) => !TEIL_WORT[t.name] && !t.liefert.some((w) => SAGT[w])).map((t) => t.name)).toEqual([])   // un Teil neuf dit son mot ici
    for (const x of [...l('Keine Berechtigung'), ...l('Failed to fetch')]) expect(x.satz, x.teil).not.toMatch(/_|\b[a-z]+[A-Z]|weitere Angaben/)
    expect(l('Keine Berechtigung').every((x) => x.kurz === R.NICHT_SICHTBAR)).toBe(true)
  })
  it('bedarf: jede Tabelle einmal, app_state und kv_zeilen nur Schlüssel für Schlüssel', () => {
    const b = R.bedarf([T('a', [], ['A'], ['app_state', 'schichten', 'kv_zeilen']), T('b', [], ['B'], ['schichten', 'ist_zeiten'], null, { schluessel: ['state:neu'] })]); expect(b.tabellen).toEqual(['ist_zeiten', 'schichten']); expect(b.schluessel).toContain('state:neu')
  })
  it('die Schlüssel im Namen der Tabelle (app_state#…) zählen als Schlüssel, eine Familie mit ihrem Namen', async () => {
    const t = T('a', [], ['A'], ['app_state#state:neu', 'app_state#plan:week:*', 'schichten', 'app_state#state:antraege']), b = R.bedarf([t]); expect(R.schluesselVon(t)).toEqual(['state:neu', 'plan:week', 'state:antraege'])
    expect(b.tabellen).toEqual(['schichten']); expect(b.schluessel).toEqual(expect.arrayContaining(['state:neu', 'plan:week']))
    const [e] = R.berichtMitRechten([{ name: 'a', zustand: 'fertig' }], [t], { geprueft: true, sicht: { 'state:antraege': 'zu', schichten: 'offen' } }); expect(e.nichtSichtbar).toEqual(['Anträge'])
  })
  it('« gesperrt » vom Socle heißt nicht sichtbar; eine Tabelle, die niemand liest, bleibt ein Fehler des Teils', () => {
    const teile = ['a', 'b', 'c'].map((n) => T(n, n === 'c' ? ['A'] : [], [n.toUpperCase()], [])), z = R.berichtMitRechten([{ name: 'a', zustand: 'gesperrt', grund: 'Konten des Büros: verweigert' }, { name: 'b', zustand: 'gesperrt', grund: 'permission denied for table zwilling_fakten' }, { name: 'c', zustand: 'ausgelassen' }], teile, null)
    expect(z.map((e) => [e.zustand, e.text, e.tuer || false])).toEqual([['verborgen', R.NICHT_SICHTBAR, false], ['fehler', R.NICHT_GELESEN, true], ['verborgen', R.NICHT_SICHTBAR, false]])
  })
  it('die abgelegte Summe je Baustelle wird nur mit dem Recht auf Beträge gelesen', async () => {
    const { teil } = await import('../teile/wirtschaft.js'), gefragt = async (profil) => { const k = []; await teil.rechne({ profil, heute: '2026-12-23', einmal: async (name) => { k.push(name); return null } }); return k }
    for (const p of ['chefin', 'master']) expect(await gefragt(p), p).toEqual(['wirtschaft:true'])
    for (const p of ['einsatzleiter', 'teamleiter', 'fuhrpark', 'mitarbeiter', '', null]) expect(await gefragt(p), String(p)).toEqual(['wirtschaft:false'])
  })
  it('kein Teil und kein Bauer hängt an einer Tabelle der Paie oder importiert sie', async () => {
    const PAIE = /^(lohn|loehne|gehalt|sozial)|lohn(satz|saetze|konfig|sonderfall|abrechnung)/i, { teile } = await alleTeile()
    // Entschieden (COORD2, 23.12.2026) : die je Baustelle abgelegte Summe ist keine Paie einer Person. Nur sie, nur in diesen Teilen, und ohne Recht auf Beträge wird sie nicht gelesen (Prüfung darunter).
    const SUMME = { bau: ['lohnkosten_kv_perioden', 'state:lohnkosten'], kosten: ['lohnkosten_kv_perioden'], wirtschaft: ['lohnkosten_kv_perioden'] }, ort = (x) => x.replace(/^app_state#/, '')
    // Ordre du Chef, 23.12.2026, 22:43 (prets/CHEF-2243-LOHN-UND-ALLES.md) : der Lohn-Monat gehört in den Zwilling. Nur Teil `lohn`, nur mit dem Recht des Bildschirms Lohn (geprüft in lohn-1223.test.js), nie abgelegt.
    const NUR_LOHN = new Set(['lohn']), LOHN_DATEI = new Set(['teile/lohn.js', 'form/lohn.js', 'bauer/rest.js', 'gesten/anschluss.js'])
    expect(teile.filter((t) => t.liefert.includes('LOHN')).map((t) => t.name)).toEqual(['lohn'])
    for (const t of teile) if (!NUR_LOHN.has(t.name)) for (const x of [...t.tabellen, ...(t.schluessel || [])].map(ort)) if (!(SUMME[t.name] || []).includes(x)) expect(PAIE.test(x.replace(/^state:/, '')), `${t.name}: ${x}`).toBe(false)
    expect(R.SCHLUESSEL.filter((k) => /lohn/i.test(k))).toEqual([])
    const W = path.resolve('src/modules/planspielFassung/direkt'), dateien = fs.readdirSync(W, { recursive: true }).filter((f) => /\.jsx?$/.test(f) && !f.includes('__tests__'))
    // lib/lohn.js : seule la fonction pure « ce statut compte-t-il ? » est admise (Teil stunde), aucune lecture de taux
    for (const f of dateien) { const q = fs.readFileSync(path.join(W, f), 'utf8'), lo = /\bLO\.(\w+)/g; if (q.includes('/lib/lohn.js')) expect([...new Set([...q.matchAll(lo)].map((m) => m[1]))], f).toEqual(['statusWirkung']) }
    for (const f of dateien) if (!LOHN_DATEI.has(f)) expect(/(?:from|import\()\s*["'][^"']*(\/lohn[A-Za-z]*(\.js)?|lohnsaetze|\/modules\/lohn\/)[^"']*["']/.test(fs.readFileSync(path.join(W, f), 'utf8').replace(/import\('[./]*\/lib\/lohn\.js'\)/g, '')), f).toBe(false)
  })
})
