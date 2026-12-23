import { describe, it, expect } from 'vitest'
import { teil, betrBauen, betrQuellen, entfernungen, z, tag, ZUST, SCHLUESSEL, RECHTE } from '../bauer/betr.js'
import { teilFehler, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
// Monde inventé : aucune vraie personne, aucun vrai montant.
const CFG = { deadline_bestaetigung_h: 24, ln_eskalation_ablehnungen: 2, ln_eskalation_rolle: 'teamleiter', kraftstoff_verbrauch_auto_l100: 8, kraftstoff_verbrauch_bus_l100: 12, kraftstoff_preis_eur_l: 2, tankbeleg_erinnerung_tage: 14, erinnerung_stufen_intervall_h: 12, pausenregeln: [{ ab_h: 5, pause_min: 30 }, { ab_h: 9, pause_min: 45 }, { ab_h: 10, pause_min: 60 }], arbzg: { ruhezeit_h: 11, max_stunden_tag: 10, ziel_stunden_woche: 40 }, urlaub_uebertrag_verfall: '03-31', zuverlaessigkeit_start: 100, bewertung_delta_stellungnahme: -5, marge_ziel: 20 }
const cfgMap = (mehr = {}) => new Map(Object.entries({ ...CFG, ...mehr }).map(([k, value]) => [k, { key: k, value, geaendert_am: '2026-03-01T10:00:00Z' }]))
const q = (mehr = {}) => ({ stand: '23.12.2026, 02:07', uk: {}, sd: { preis: 2, verbrauch: 8 }, fin: {}, not: {}, fuel: {}, haus: { mitPreis: 0 }, cfg: cfgMap(), cfgKeys: [...Object.keys(CFG), 'read_from', 'zuschlaege', 'fremd_x'], rechte: { ansicht_rechte: 66 }, personen: ['m1', 'm2'], ...mehr })
const w = (r, id) => r.w.find((x) => x[0] === id)
describe('planspielFassung · direkt · betr', () => {
  it('hat die Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]); expect(teil.liefert).toEqual(['Z_betr']); expect(teil.tabellen).toContain('app_config') })
  it('rechnet neu nach den eigenen Schlüsseln, nicht nach jedem', () => { const n = (t) => betroffen([teil], [t]).size; expect([n('app_state'), n('app_state#app:stammdaten'), n('app_state#state:finanzen'), n('app_state#state:chat'), n('app_config')]).toEqual([1, 1, 1, 0, 1]) })
  it('schreibt Zahlen und Tage deutsch, den Tag von Berlin', () => {
    expect([z(1500), z(1234567.5), z(-7.5), z(2, 2), z(null), z(true), z(0)]).toEqual(['1.500', '1.234.567,5', '-7,5', '2,00', '', 'ja', '0'])
    expect([tag('2026-12-01T23:30:00Z'), tag('2026-12-01 23:30:00+00'), tag('2026-12-01'), tag('')]).toEqual(['02.12.2026', '02.12.2026', '01.12.2026', ''])
  })
  it('ohne eigene Werte gilt überall der Standard der App; was nur der Betrieb kennt, ist „ohne Wert“', () => {
    const r = betrBauen(q()); expect(r.n).toBe(55); expect(r.je).toEqual([47, 0, 4, 0, 0, 3, 1]); expect(r.zust).toEqual(ZUST); expect(r.technik).toBe(1); expect(r.unbekannt).toBe(1)
    expect(w(r, 'geld.kostenmodell').slice(3, 6)).toEqual(['leer', 'leer', 2]); expect(w(r, 'probe.bett')[3]).toBe('fehlt'); expect(w(r, 'lohn.zuschlaege').slice(3, 6)).toEqual(['im Lohnbereich', '', 5])
  })
  it('auffällige Schwellen: ihre Folge aus den bekannten Entfernungen, auch wenn die Baustelle nicht im Adressbuch steht ; eine unbekannte Person zählt nicht', () => {
    const a = (maId, km, b = 'Musterort') => ({ maId, kmEinfach: km, baustellen: [{ baustelle: b }] })
    const r = betrBauen(q({ uk: { kandidatAbKm: 1500, kandidatAbMinuten: 18000, auswahlGruende: { kosten: false, strecke: false, ruhezeit: false, schaetzung: false } }, fuel: { anfragen: [a('m1', 100), a('m1', 110), a('m2', 450, ' MUSTERORT '), a('m9', 900), a('m2', 700, 'Fremd'), a('m2', 0)] } }))
    expect(r.km).toEqual({ n: 3, max: 700, abStd: 2, abApp: 0 }); expect(w(r, 'uk.kandidatAbKm')[5]).toBe(3); expect(w(r, 'uk.kandidatAbKm')[6]).toMatch(/700,0 km \(3 bekannte Entfernungen\)\. Ab 1\.500 km .* niemand Kandidat\. .* wären es 2 Fahrten\./)
    expect(w(r, 'uk.kandidatAbKm')[8]).toEqual({ k: 'bettKm', app: 1500, std: 400, e: 'km' }); expect(r.gr[1][3]).toMatch(/unerreichbar/); expect(w(r, 'uk.kandidatAbMinuten')[3]).toBe('18.000 Min. (300 Std.)')
  })
  it('zwei Stellen, zwei Werte; 0 ist ein gewählter Wert; eigene Toleranz wird gelesen', () => {
    const r = betrBauen(q({ sd: { preis: 1.87, verbrauch: 7.4, istToleranz: 0, pausenregel: [{ h: 6, min: 30 }] }, fuel: { verbrauchRegeln: { wegToleranzProzent: 0 } } }))
    for (const id of ['kr.preis', 'kr.verbrauchAuto', 'zeit.pausen']) expect(w(r, id)[5]).toBe(4)
    expect(w(r, 'zeit.istToleranz').slice(3, 6)).toEqual(['0 Min.', '15 Min.', 1]); expect(w(r, 'kr.wegToleranz')[3]).toBe('0 %'); expect(w(r, 'kr.wegToleranz')[8].app).toBe(0)
  })
  it('eine nicht gelesene Quelle: ihre Zeilen sagen es, die anderen bleiben, nichts wird zum Standard', () => {
    const r = betrBauen(q({ fin: null, cfg: null, cfgKeys: null, rechte: {} })); expect(r.zust[7]).toBe('Nicht gelesen')
    expect(w(r, 'geld.kostenmodell').slice(3, 6)).toEqual(['nicht gelesen', 'leer', 7]); expect(w(r, 'best.deadline')[3]).toBe('nicht gelesen'); expect(w(r, 'uk.kandidatAbKm')[5]).toBe(0); expect(r.technik).toBe(null); expect(r.offen).toEqual(['Datenbankwerte', 'Finanzen'])
    expect(r.rechte).toEqual([]); expect(r.rechteOffen).toHaveLength(RECHTE.length); expect(r.je.reduce((a, b) => a + b, 0)).toBe(r.n)
    const u = betrBauen(q({ uk: null, fuel: null })); expect(w(u, 'uk.kandidatAbKm')[8]).toEqual({ k: 'bettKm', app: null, std: 400, e: 'km' }); expect(u.km).toEqual({ n: null, max: null, abStd: null, abApp: null }); expect(u.gr[1][3]).toMatch(/nicht gelesen/)
  })
  it('die mittlere Entfernung je Person und Baustelle', () => { const a = (km) => ({ maId: 'm1', kmEinfach: km, baustellen: ['x'] }); expect(entfernungen([a(10), a(20.26), a(30)], ['m1'])).toEqual([20.3]); expect(entfernungen(null, [])).toEqual([]) })
  describe('die Lesung', () => {
    const welt = ({ lesbar = {}, cfg = [...cfgMap().values()], fehler = [] } = {}) => {
      const gefragt = [], frage = (t) => { let zeilen = t === 'app_config' ? cfg : t === 'app_state' ? [{ key: SCHLUESSEL.uk, updated_at: '2026-10-05T08:00:00Z' }] : [], kopf = false
        const o = { select: (_s, k) => { kopf = !!(k && k.head); return o }, eq: () => o, order: () => o, in: (_f, l) => { zeilen = zeilen.filter((r) => l.includes(r.key)); return o }, range: () => o, then: (a, b) => Promise.resolve(fehler.includes(t) ? { data: null, error: { message: 'zu' } } : kopf ? { count: 66, error: null } : { data: zeilen, error: null }).then(a, b) }; gefragt.push(t); return o }
      return { gefragt, K: kontextNeu({ sb: { from: frage, rpc: async (_n, { p_key }) => ({ data: lesbar[p_key] ?? true, error: null }) }, jetzt: Date.UTC(2026, 11, 23, 1, 7) }) }
    }
    it('kein Eintrag heißt Standard, eine verdeckte oder gefallene Zeile heißt „nicht gelesen“', async () => {
      const { K, gefragt } = welt({ lesbar: { 'state:finanzen': false } }), r = betrBauen(await betrQuellen(K, { lesen: async (k) => (k === SCHLUESSEL.not ? { wert: { regeln: null }, gefallen: 'netz' } : { wert: null, gefallen: null }) }))
      expect(r.stand).toBe('23.12.2026, 02:07'); expect(r.offen).toEqual(['Finanzen', 'Bewertung']); expect(w(r, 'uk.kandidatAbKm').slice(5)).toEqual([0, '', '05.10.2026', { k: 'bettKm', app: 400, std: 400, e: 'km' }]); expect(r.rechte).toEqual([['Ansichten je Recht', 66]])
      expect(gefragt.filter((t) => /^app_state_/.test(t))).toEqual([])   // geschlossene Tabellen werden nicht angefragt
    })
    it('eine leere Datenbanktabelle ist „nicht gelesen“, und ohne jede Quelle scheitert der Teil', async () => {
      const a = await betrQuellen(welt({ cfg: [] }).K, { lesen: async () => ({ wert: null, gefallen: null }) }); expect(a.cfg).toBe(null)
      await expect(betrQuellen(welt({ fehler: ['app_config'] }).K, { lesen: async () => ({ wert: null, gefallen: 'netz' }) })).rejects.toThrow(/keine Quelle/)
    })
  })
})
