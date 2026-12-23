// C2-PLAN-QUELLEN 1223 : les quatre Teile de base, sans base ni réseau. L'égalité avec les scripts d'origine et la lecture après un changement
// se prouvent sur la base inventée : scripts/planspiel-direkt-1223/gleich.mjs.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const z = vi.hoisted(() => ({ tor: null, conf2: {}, wochen: ['05.01-11.01.26'], plan: { weeks: [], week: null }, porten: null, selbst: [], quellen: {}, halten: false, stand: [], vertretung: null, app: null, gemeldet: [] }))
vi.mock('../../../../data/repositories/planung.js', () => ({ planungRepository: { listWeeks: async () => z.wochen }, wochenLesen: async () => [] }))
vi.mock('../../../../data/backendFlag.js', () => ({ konfigWarten: async () => null, schalterAn: () => false, readFromKarte: () => ({}) }))
vi.mock('../../../zwillingRegler/stundenKetteLaden.js', async (echt) => ({ ...(await echt()), tagFuerMontag: (m) => (m === '2026-01-05' ? '05.01-11.01.26' : 'x') }))
vi.mock('../../../bestaetigung/repository.js', () => ({ bestaetigungRepository: { list: vi.fn(async () => { if (z.conf2 === 'weg') return { conf: {}, conf2: {} }; z.tor = {}; return { conf: {}, conf2: z.conf2 } }) } }))
vi.mock('../../../../lib/woche.js', () => ({ bestaetigungsTorLesen: () => z.tor }))
vi.mock('../../../v2/kern/appTor.js', () => { const T = {}; return { appTorTeil: (n) => T[n] ?? null, appTorSetzen: (o) => Object.assign(T, o) } })
vi.mock('../../../../lib/v2Zufuhr.js', () => ({ v2WocheLaden: async () => z.plan, v2VertretungLaden: async () => z.vertretung }))
vi.mock('../../../v2/anschluss/wocheSelbst1221.js', () => ({ wocheSelbstMelden: (p) => { z.app = { weeks: p.weeks }; return true } }))
vi.mock('../../../v2/anschluss/appStand.js', () => ({ appStand: () => z.app, appStandTeilMelden: (t) => z.gemeldet.push(t) }))
vi.mock('../../../planspiel1215/host/quellen.js', () => ({ LESER: { soll: async () => 1, leitstand: async () => { throw new Error('der schreibende Weg') }, meinZwilling: async () => { throw new Error('der schreibende Weg') } }, quellenLesen: async ({ leser }) => { const o = {}; for (const [n, f] of Object.entries(leser)) o[n] = n in z.quellen ? z.quellen[n] : await f({ profil: 'chefin', heute: '2026-01-05' }); return o } }))
vi.mock('../../../planspiel1215/host/plan1222/quellen/halten.js', () => ({ haltendeLeser: (l) => l, QUELLE_NAME: { soll: 'Soll der Leitung' }, quellenHaltenAn: () => z.halten, quellenStand: () => z.stand }))
vi.mock('../../../planspiel1215/host/plan1222/quellen/warum.js', () => ({ warumNull: (n) => (n === 'soll' && z.recht ? { zustand: 'kein_recht', grund: 'recht' } : null) }))
vi.mock('../../../zwillingRegler/leitstand/laden.js', () => ({ leitstandPorten: () => ({ vorwarnungMelden: () => 1, historieLesen: () => 2 }), leitstandLesen: async (_h, { porten }) => { z.porten = porten; return { weeks: [] } } }))
vi.mock('../../../planspiel1215/host/schnell1222.js', async (echt) => ({ ...(await echt()), leitstandVorziehen: null }))
vi.mock('../../../zwillingRegler/q2/meinZwillingProfil.js', () => ({ meinZwillingProfilLesen: (r) => r.meinZwillingProfilLesen() }))
vi.mock('../../../zwillingRegler/q2/useSchlange.js', () => ({ schlangeSchirmeAn: () => true }))
vi.mock('../../../tagesbericht/repository.js', async (echt) => ({ ...(await echt()), tagesberichtRepository: {} }))
vi.mock('../../../zwillingRegler/freigabe1216.js', async (echt) => ({ ...(await echt()), vorabGesperrt: () => false, bueroSitzung: null }))
vi.mock('../../../planspiel1215/host/innen.js', () => ({ innenStammdatenLesen: async () => ({ mitarbeiter: [{ id: 'a', name: 'Alba Testmann' }], carnet: null }), innenQuellen: () => ({ da: true }) }))
const meine = (l) => l.filter((x) => ['soll', 'leitstand', 'meinZwilling', 'bestaetigung'].includes(x.quelle))   // les autres sources de l'app n'ont ni base ni réseau ici
const { kontextNeu } = await import('../kontext.js'), { laufen } = await import('../lauf.js')
const { teil: quellen } = await import('../teile/quellen.js'), { teil: woche } = await import('../teile/woche.js'), { teil: appstand } = await import('../teile/appstand.js'), { teil: kurzTeil, kurz, leise, namenAus } = await import('../teile/kurz.js'), { bestaetigungRepository } = await import('../../../bestaetigung/repository.js')
const rpc = vi.fn(), K = () => kontextNeu({ sb: { rpc }, jetzt: Date.UTC(2026, 0, 5, 9) }), je = (b) => Object.fromEntries(b.map((e) => [e.name, e]))
beforeEach(() => { Object.assign(z, { tor: null, conf2: {}, wochen: ['05.01-11.01.26'], plan: { weeks: [1], week: null }, quellen: { soll: 1 }, halten: false, stand: [], recht: false, vertretung: null, app: null, gemeldet: [] }); rpc.mockReset(); rpc.mockImplementation(async (n) => ({ data: n === 'zwilling_traeger_lesen' ? { konten: [{ id: '1', name: 'Bruno Beispiel', drole: 'chefin', profile: ['chefin', 'qm'] }, { id: '2', name: 'x@bank.test', drole: 'qm' }], profile: [{ profil: 'qm', gewaehlt: [{ konto: '1' }] }] } : { schritte: [] } })); bestaetigungRepository.list.mockClear() })
describe('quellen', () => {
  it('schreibt nicht: kein Vorwarnen, kein Spiegeln', async () => { const k = K(); const { bericht } = await laufen(k, [quellen]); expect(bericht[0].grund).toBeUndefined(); expect(z.porten.vorwarnungMelden).toBe(null); expect(z.porten.historieLesen()).toBe(2); expect(rpc.mock.calls.map((c) => c[0])).toEqual(['zwilling_mein_zwilling_profil_lesen']); expect(meine(k.QSTAND)).toEqual([]) })
  it('sagt, was fehlt, mit Grund und mit der Uhrzeit des letzten Werts', async () => {
    z.quellen = { soll: null }; let k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)).toEqual([{ quelle: 'soll', name: 'Soll der Leitung', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null }])
    z.recht = true; k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)[0].zustand).toBe('kein_recht')
    z.halten = true; z.stand = [{ quelle: 'soll', name: 'Soll der Leitung', zustand: 'gehalten', grund: 'langsam', gelesenAm: '2026-01-05T08:00:00Z' }, { quelle: 'leitstand', zustand: 'gelesen' }]; k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)).toEqual([expect.objectContaining({ quelle: 'soll', zustand: 'gehalten', gelesenAm: '2026-01-05T08:00:00Z' })])
  })
  it('ohne Bestätigungen wird der Rest trotzdem gelesen, und die Lücke gesagt', async () => { z.conf2 = 'weg'; const k = K(); await laufen(k, [quellen]); expect(k.Q.leitstand).toBeTruthy(); expect(meine(k.QSTAND).map((x) => x.quelle)).toEqual(['bestaetigung']) })
  it('hört nicht auf Tabellen, die sein eigenes Lesen füllt', () => { for (const t of ['netz_wort_memo_1221', 'zwilling_messung_beginn']) expect(quellen.tabellen).not.toContain(t); expect(quellen.tabellen.filter((t) => /lohn/.test(t))).toEqual([]) })
})
describe('woche', () => {
  it('die Woche der Lesung, und das Tor nur einmal je Durchgang, aber in jedem neu', async () => {
    z.conf2 = { p: { schichten: { a: { st: 'bestaetigt' }, b: { st: 'bestaetigt' }, c: { st: 'abgelehnt' } } } }; const k = K(); await laufen(k, [quellen, woche, appstand]); expect(k.WOCHE).toMatchObject({ tag: '05.01-11.01.26', kw: 2, montag: '2026-01-05', wochen: 1, antworten: { bestaetigt: 2, abgelehnt: 1 } })
    expect(bestaetigungRepository.list).toHaveBeenCalledTimes(1); await laufen(kontextNeu({ sb: { rpc }, jetzt: k.jetzt, alt: k }), [woche]); expect(bestaetigungRepository.list).toHaveBeenCalledTimes(2)
  })
  it('eine Woche ohne Plan heißt null, nicht eine andere Woche; ohne Index nicht gelesen', async () => { z.wochen = []; let k = K(); await laufen(k, [woche]); expect(k.WOCHE.tag).toBe(null); z.wochen = null; k = K(); const { bericht } = await laufen(k, [woche]); expect(bericht[0]).toMatchObject({ zustand: 'fehler', grund: 'Wochen des Plans nicht gelesen' }) })
})
describe('appstand', () => {
  it('legt den Plan und die Vertretung ins Relais der App', async () => { z.vertretung = { tage: [] }; const k = K(); await laufen(k, [appstand]); expect(k.APPSTAND).toEqual({ weeks: [1] }); expect(z.gemeldet).toEqual([{ vertretungsplan: { tage: [] } }]) })
  it('ein Plan, der nicht mehr gelesen wird, gilt nicht als frisch', async () => { z.app = { weeks: ['alt'] }; z.plan = null; const { bericht } = await laufen(K(), [appstand]); expect(bericht[0]).toMatchObject({ zustand: 'fehler', grund: 'Wochenplan nicht gelesen' }) })
})
describe('kurz', () => {
  it('Konten aus der Lesung der App; eine Adresse ist kein Name', async () => { const k = K(); await laufen(k, [quellen, kurzTeil]); expect(k.TRAEGER).toEqual([{ id: '1', name: 'Bruno Beispiel', d: 'chefin', droles: ['chefin', 'qm'], aktiv: true }, { id: '2', name: null, d: 'qm', droles: ['qm'], aktiv: true }]); expect(k.ZPT).toEqual([{ profil: 'qm', konto: '1' }]); expect(k.NAMEN).toEqual(['Testmann', 'Beispiel', 'Bruno', 'Alba'].filter((n) => n.length > 3).sort((a, b) => b.length - a.length)) })
  it('kein Recht ist keine Panne', async () => { rpc.mockImplementation(async (n) => (n === 'zwilling_traeger_lesen' ? { error: { code: '42501', message: 'nein' } } : { data: {} })); const { bericht } = await laufen(K(), [quellen, kurzTeil]); expect(je(bericht).kurz.zustand).toBe('gesperrt') })
  it('leise verdeckt nichts mehr, kurz kürzt wie das Skript', () => { expect(leise({ n: 'Alba Testmann', u: undefined })).toEqual({ n: 'Alba Testmann' }); expect(leise(undefined)).toBe(null); expect(kurz([1, 2, 3])).toEqual([1, 2, '…3']); expect(kurz(new Map([['a', 1]]))).toEqual({ __Map: 1, bsp: [['a', 1]] }); expect(namenAus([{ name: 'Al Bo' }], null)).toEqual([]) })
})
