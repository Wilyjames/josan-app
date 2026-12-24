// C2-PLAN-QUELLEN 1223 : les quatre Teile de base, sans base ni réseau. L'égalité avec les scripts d'origine et la lecture après un changement
// se prouvent sur la base inventée : scripts/planspiel-direkt-1223/gleich.mjs.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'
const z = vi.hoisted(() => ({ tor: null, conf2: {}, wochen: ['05.01-11.01.26'], plan: { weeks: [], week: null }, porten: null, selbst: [], quellen: {}, halten: false, stand: [], vertretung: null, app: null, gemeldet: [] }))
vi.mock('../../../../data/repositories/planung.js', () => ({ planungRepository: { listWeeks: async () => z.wochen }, wochenLesen: async () => [] }))
vi.mock('../../../../data/backendFlag.js', () => ({ konfigWarten: async () => null, schalterAn: () => false, readFromKarte: () => ({}) }))
vi.mock('../../../zwillingRegler/stundenKetteLaden.js', async (echt) => ({ ...(await echt()), tagFuerMontag: (m) => (m === '2026-01-05' ? '05.01-11.01.26' : 'x') }))
vi.mock('../../../bestaetigung/repository.js', () => ({ bestaetigungRepository: { list: vi.fn(async () => { if (z.conf2 === 'weg') return { conf: {}, conf2: {} }; z.tor = { conf2: z.conf2 }; return { conf: {}, conf2: z.conf2 } }) } }))
vi.mock('../../../../lib/woche.js', () => ({ bestaetigungsTorLesen: () => z.tor, setDurchfuehrung: (d) => { z.durch = d } }))
vi.mock('../../../v2/kern/appTor.js', () => { const T = {}; return { appTorTeil: (n) => T[n] ?? null, appTorSetzen: (o) => Object.assign(T, o) } })
vi.mock('../../../../lib/v2Zufuhr.js', () => ({ v2WocheLaden: async () => z.plan, v2VertretungLaden: async () => z.vertretung, v2ZusatzLaden: async () => { z.zusatz++; if (z.app) z.app = { ...z.app, material: 'M', fuhrpark: 'F' } } }))
vi.mock('../../../../lib/storage.js', async (echt) => ({ ...(await echt()), sGetStand: async (k) => ({ gefallen: k === z.gefallen, wert: k === 'state:durchfuehrung' ? z.durchDa : {} }) }))
vi.mock('../../../v2/anschluss/wocheSelbst1221.js', () => ({ wocheSelbstMelden: (p) => { z.app = { ...z.app, weeks: p.weeks }; return true } }))
vi.mock('../../../v2/anschluss/appStand.js', () => ({ appStand: () => z.app, appStandTeilMelden: (t) => z.gemeldet.push(t) }))
vi.mock('../../../planspiel1215/host/quellen.js', () => ({ LESER: { soll: async () => 1, leitstand: async () => { throw new Error('der schreibende Weg') }, meinZwilling: async () => { throw new Error('der schreibende Weg') } }, quellenLesen: async ({ leser }) => { const o = {}; for (const [n, f] of Object.entries(leser)) o[n] = n in z.quellen ? z.quellen[n] : await f({ profil: 'chefin', heute: '2026-01-05' }); return o } }))
vi.mock('../../../planspiel1215/host/plan1222/quellen/halten.js', () => ({ haltendeLeser: (l) => l, QUELLE_NAME: { soll: 'Soll der Leitung' }, quellenHaltenAn: () => z.halten, quellenStand: () => z.stand }))
vi.mock('../../../planspiel1215/host/plan1222/quellen/warum.js', () => ({ warumNull: (n) => (n === 'soll' && z.recht ? { zustand: 'kein_recht', grund: 'recht' } : null) }))
vi.mock('../../../zwillingRegler/leitstand/laden.js', () => ({ leitstandPorten: () => ({ vorwarnungMelden: () => 1, historieLesen: () => 2 }), leitstandLesen: async (_h, { porten, bild }) => { z.porten = porten; z.gelesen++; if (bild && z.bild !== undefined) bild(z.bild); if (z.halt) await z.halt; return { weeks: [], wahr: { durch: z.durchDa }, ...(z.ln !== undefined ? { lnState: z.ln } : {}) } } }))
vi.mock('../../../planspiel1215/host/schnell1222.js', async (echt) => ({ ...(await echt()), leitstandVorziehen: null }))
vi.mock('../../../zwillingRegler/q2/meinZwillingProfil.js', () => ({ meinZwillingProfilLesen: (r) => r.meinZwillingProfilLesen() }))
vi.mock('../../../zwillingRegler/q2/useSchlange.js', () => ({ schlangeSchirmeAn: () => true }))
vi.mock('../../../tagesbericht/repository.js', async (echt) => ({ ...(await echt()), tagesberichtRepository: {} }))
vi.mock('../../../zwillingRegler/freigabe1216.js', async (echt) => ({ ...(await echt()), vorabGesperrt: () => false, bueroSitzung: null }))
vi.mock('../../../planspiel1215/host/innen.js', () => ({ innenStammdatenLesen: async () => ({ mitarbeiter: [{ id: 'a', name: 'Alba Testmann' }], carnet: null }), innenQuellen: () => ({ da: true }) }))
const meine = (l) => l.filter((x) => ['soll', 'leitstand', 'meinZwilling', 'bestaetigung', 'durchfuehrung'].includes(x.quelle))   // les autres sources de l'app n'ont ni base ni réseau ici
const { kontextNeu } = await import('../kontext.js'), { laufen } = await import('../lauf.js')
const { teil: quellen, zuLesen, HAENGT_AN, ersteSicht, restUndNeues } = await import('../teile/quellen.js'), { teil: woche } = await import('../teile/woche.js'), { teil: appstand } = await import('../teile/appstand.js'), { teil: kurzTeil, kurz, leise, namenAus } = await import('../teile/kurz.js'), { bestaetigungRepository } = await import('../../../bestaetigung/repository.js')
const rpc = vi.fn(), K = () => kontextNeu({ sb: { rpc }, jetzt: Date.UTC(2026, 0, 5, 9) }), je = (b) => Object.fromEntries(b.map((e) => [e.name, e]))
beforeEach(() => { Object.assign(z, { tor: null, conf2: {}, wochen: ['05.01-11.01.26'], plan: { weeks: [1], week: null }, quellen: { soll: 1 }, halten: false, stand: [], recht: false, vertretung: null, app: null, gemeldet: [], zusatz: 0, gefallen: null, durch: null, durchDa: { a: 1 }, bild: undefined, halt: null, gelesen: 0, ln: undefined }); _leseFehlerVergessen(); rpc.mockReset(); rpc.mockImplementation(async (n) => ({ data: n === 'zwilling_traeger_lesen' ? { konten: [{ id: '1', name: 'Bruno Beispiel', drole: 'chefin', profile: ['chefin', 'qm'] }, { id: '2', name: 'x@bank.test', drole: 'qm' }], profile: [{ profil: 'qm', gewaehlt: [{ konto: '1' }] }] } : { schritte: [] } })); bestaetigungRepository.list.mockClear() })
describe('quellen', () => {
  it('schreibt nicht: kein Vorwarnen, kein Spiegeln', async () => { const k = K(); const { bericht } = await laufen(k, [quellen]); expect(bericht[0].grund).toBeUndefined(); expect(z.porten.vorwarnungMelden).toBe(null); expect(z.porten.historieLesen()).toBe(2); expect(rpc.mock.calls.map((c) => c[0])).toEqual(['zwilling_mein_zwilling_profil_lesen']); expect(meine(k.QSTAND)).toEqual([]) })
  it('sagt, was fehlt, mit Grund und mit der Uhrzeit des letzten Werts', async () => {
    z.quellen = { soll: null }; let k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)).toEqual([{ quelle: 'soll', name: 'Soll der Leitung', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null }])
    z.recht = true; k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)[0].zustand).toBe('kein_recht')
    z.halten = true; z.stand = [{ quelle: 'soll', name: 'Soll der Leitung', zustand: 'gehalten', grund: 'langsam', gelesenAm: '2026-01-05T08:00:00Z' }, { quelle: 'leitstand', zustand: 'gelesen' }]; k = K(); await laufen(k, [quellen]); expect(meine(k.QSTAND)).toEqual([expect.objectContaining({ quelle: 'soll', zustand: 'gehalten', gelesenAm: '2026-01-05T08:00:00Z' })])
  })
  it('ohne Bestätigungen wird der Rest trotzdem gelesen, und die Lücke gesagt', async () => { z.conf2 = 'weg'; const k = K(); await laufen(k, [quellen]); expect(k.Q.leitstand).toBeTruthy(); expect(meine(k.QSTAND).map((x) => x.quelle)).toEqual(['bestaetigung']) })
  it('„Durchgeführt“ steht bereit, bevor jemand rechnet; nicht gelesen heißt nicht 0', async () => { let k = K(); await laufen(k, [quellen]); expect(z.durch).toEqual({ a: 1 }); z.durch = null; z.durchDa = null; k = K(); await laufen(k, [quellen]); expect(z.durch).toBe(null); expect(meine(k.QSTAND).map((x) => x.quelle)).toEqual(['durchfuehrung']) })
  // 24.12 (Z1) : das erste Bild wartet nur auf seine eigenen Quellen
  const erstes = async (dossiers = { d: 1 }) => { let los; z.halt = new Promise((ok) => { los = ok }); z.quellen = { soll: 1, dossiers }; z.bild = { weeks: ['früh'], wahr: { durch: { a: 1 } }, ...(z.ln !== undefined ? { lnState: z.ln } : {}) }; const k = K(); k.erst = true; return { k, los, p: laufen(k, [quellen]) } }
  it('erstes Öffnen: das Bild steht, bevor der ganze Leitstand da ist, und sagt „wird gelesen“; der zweite Teil nimmt die laufende Lesung, ohne neu zu lesen', async () => {
    const { k, los, p } = await erstes(); await p; expect(k.Q.leitstand.weeks).toEqual(['früh']); expect(k.Q.dossiers).toEqual({ d: 1 }); expect(k.Q.soll).toBe(null); expect(k.QSTAND).toEqual([{ quelle: 'rest', name: 'Regeln und Kataloge', zustand: 'wird', grund: 'wird gelesen', gelesenAm: null }])
    k.erst = false; const p2 = laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); los(); await p2; expect(z.gelesen).toBe(1); expect(k.Q.leitstand.weeks).toEqual([]); expect(k.Q.soll).toBe(1); expect(k.QSTAND.some((x) => x.quelle === 'rest')).toBe(false)
    await laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); expect(z.gelesen).toBe(1)   // alles da: „der Rest“ liest nichts mehr
  })
  it('geht die laufende Lesung zwischen den zwei Zeiten verloren, wird ganz gelesen: „wird gelesen“ bleibt nie stehen', async () => {
    const { k, los, p } = await erstes(); await p; los(); z.halt = null; k.erst = false; k.quellenRest = null; await laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); expect(z.gelesen).toBe(2); expect(k.Q.soll).toBe(1); expect(k.QSTAND.some((x) => x.quelle === 'rest')).toBe(false)
  })
  // 24.12 : die zwei Zeiten und eine Lesung, die fällt (state:ln). Die Kopie des Geräts darf nie als gelesen zurückkommen
  const LN = { fall: () => leseFehlerMelden('state:ln', { status: 503, message: 'aus' }), da: () => leseFehlerFrei('state:ln') }
  it('state:ln fällt in der ersten Zeit und ist in der zweiten zurück: alles neu gelesen, nichts aus der laufenden Lesung', async () => {
    z.ln = { alt: 1 }; const { k, los, p } = await erstes(); LN.fall(); await p; expect(k.Q.leitstand.lnState).toBe(null); expect(k.Q.leitstand.gefallen).toEqual(['ln']); expect(k.werte.has('Q')).toBe(true)
    LN.da(); los(); z.halt = null; z.ln = { neu: 1 }; k.erst = false; const { bericht } = await laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); expect(bericht[0].zustand).toBe('fertig'); expect(z.gelesen).toBe(2); expect(k.Q.leitstand.lnState).toEqual({ neu: 1 }); expect(k.Q.leitstand.gefallen).toBeUndefined()
  })
  it('… fällt in beiden: nicht gelesen, mit seinem Namen ; der Plan steht', async () => {
    z.ln = { alt: 1 }; const { k, los, p } = await erstes(); LN.fall(); await p; los(); z.halt = null; k.erst = false; const p2 = laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); LN.fall(); const { bericht } = await p2
    expect(k.Q.leitstand.lnState).toBe(null); expect(k.Q.leitstand.weeks).toEqual([]); expect(bericht[0].luecke || bericht[0].kopie).toEqual(['state:ln'])
  })
  it('… fällt nur zwischen den beiden, auch wenn es bis dahin wieder da ist: die laufende Lesung gilt nicht, neu gelesen', async () => {
    for (const zurueck of [true, false]) {
      LN.da(); z.gelesen = 0; z.ln = { alt: 1 }; const { k, los, p } = await erstes(); await p; expect(k.Q.leitstand.gefallen).toBeUndefined(); LN.fall(); if (zurueck) LN.da(); los(); z.halt = null; z.ln = { neu: 1 }; k.erst = false; if (!zurueck) setTimeout(LN.da, 0)
      await new Promise((ok) => setTimeout(ok, 2)); await laufen(k, [quellen], { tabellen: ['oeffnen:rest'] }); expect(z.gelesen, String(zurueck)).toBe(2); expect(k.Q.leitstand.lnState).toEqual({ neu: 1 })
    }
  })
  it('fehlt eine Quelle des Bildes, wartet es auf die ganze Lesung, wie bisher', async () => {
    const k = { profil: 'chefin', heute: 'h' }, lesen = async (l) => { const o = {}; for (const [n, f] of Object.entries(l)) o[n] = await f(); return o }
    for (const [frueh, dossiers] of [[null, { d: 1 }], [{ weeks: [1] }, null]]) { let fertig, da = false; const ganz = new Promise((ok) => { fertig = ok }), p = ersteSicht(k, Promise.resolve(frueh), { leitstand: () => ganz, dossiers: async () => dossiers }, lesen).then((x) => { da = true; return x }); await new Promise((ok) => setTimeout(ok, 5)); expect(da).toBe(false); fertig({ weeks: 'ganz' }); expect(await p).toEqual({ Q: { leitstand: { weeks: 'ganz' }, dossiers } }) }
  })
  it('ändert sich unterwegs etwas, liest der zweite Teil genau die betroffenen Quellen neu', async () => {
    const mal = [], l = { dossiers: () => 'neu', soll: () => 'neu', draehte: () => 'neu' }, lesen = async (x) => { mal.push(Object.keys(x)); return Object.fromEntries(Object.entries(x).map(([n, f]) => [n, f()])) }, voll = Promise.resolve({ dossiers: 'alt', soll: 'alt', draehte: 'alt' })
    const { Q } = await restUndNeues(voll, l, ['tagesbericht_draht_entscheidungen'], lesen); expect(Q).toEqual({ dossiers: 'alt', soll: 'alt', draehte: 'neu' }); expect(mal).toEqual([['draehte']])
  })
  it('hört nicht auf Tabellen, die sein eigenes Lesen füllt', () => { for (const t of ['netz_wort_memo_1221', 'zwilling_messung_beginn']) expect(quellen.tabellen).not.toContain(t); expect(quellen.tabellen.filter((t) => /lohn/.test(t))).toEqual([]) })
})
describe('quellen, nach einer Änderung', () => {
  const alle = Object.keys(HAENGT_AN)
  it('liest nur, was davon abhängt; Rechte, Unbekanntes und nicht Gelesenes immer', () => {
    expect(zuLesen(alle, ['app_state#state:conf2'])).toEqual(['leitstand']); expect(zuLesen(alle, ['app_state#state:notifv2'])).toEqual([]); expect(zuLesen(alle, ['zwilling_soll'])).toEqual(['soll', 'leitstand']); expect(zuLesen(alle, ['app_state#plan:week:05.01-11.01.26'])).toEqual(['leitstand'])
    expect(zuLesen(alle, ['role_permissions'])).toBe(null); expect(zuLesen(alle, null)).toBe(null); expect(zuLesen([...alle, 'neueQuelle'], ['app_state#state:notifv2'])).toEqual(['neueQuelle']); expect(zuLesen(alle, [], ['modelle'])).toEqual(['modelle'])
  })
  it('jede Quelle der App hat ihre Zeile', async () => { const { LESER_PLUS } = await vi.importActual('../../../planspiel1215/host/quellenLeser.js'); for (const n of ['soll', 'regler', 'selbst', 'autonomie', 'meinZwilling', 'dossiers', 'modelle', ...Object.keys(LESER_PLUS)]) expect(alle, n).toContain(n) })
  it('eine andere Antwort ändert die Spur, auch wenn die Zahlen gleich bleiben', async () => {
    z.conf2 = { p: { schichten: { a: { st: 'bestaetigt' }, b: { st: 'abgelehnt' } } } }; const k = K(); await laufen(k, [quellen]); const k2 = kontextNeu({ sb: { rpc }, jetzt: k.jetzt, alt: k }); z.conf2 = { p: { schichten: { a: { st: 'abgelehnt' }, b: { st: 'bestaetigt' } } } }; let n = 0
    const folge = { name: 'f', braucht: ['Q'], liefert: ['F'], tabellen: [], rechne: async () => ({ F: ++n }) }; await laufen(k, [folge]); k2.werte.set('F', 1); await laufen(k2, [quellen, folge], { tabellen: ['app_state#state:conf2'] }); expect(n).toBe(2)
  })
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
  it('Fahrzeuge, Material, Unterkunft sind dabei; was davon ausfällt, ist nicht das Bild von gestern', async () => { z.app = { material: 'gestern', fuhrpark: 'gestern' }; z.gefallen = 'state:material'; const k = K(); await laufen(k, [appstand]); expect(z.zusatz).toBe(1); expect(k.APPSTAND).toMatchObject({ weeks: [1], material: null, fuhrpark: 'F' }) })
  it('ein Plan, der nicht mehr gelesen wird, gilt nicht als frisch', async () => { z.app = { weeks: ['alt'] }; z.plan = null; const { bericht } = await laufen(K(), [appstand]); expect(bericht[0]).toMatchObject({ zustand: 'fehler', grund: 'Wochenplan nicht gelesen' }) })
})
describe('kurz', () => {
  it('Konten aus der Lesung der App; eine Adresse ist kein Name', async () => { const k = K(); await laufen(k, [quellen, kurzTeil]); expect(k.TRAEGER).toEqual([{ id: '1', name: 'Bruno Beispiel', d: 'chefin', droles: ['chefin', 'qm'], aktiv: true }, { id: '2', name: null, d: 'qm', droles: ['qm'], aktiv: true }]); expect(k.ZPT).toEqual([{ profil: 'qm', konto: '1' }]); expect(k.NAMEN).toEqual(['Testmann', 'Beispiel', 'Bruno', 'Alba'].filter((n) => n.length > 3).sort((a, b) => b.length - a.length)) })
  it('kein Recht ist keine Panne', async () => { rpc.mockImplementation(async (n) => (n === 'zwilling_traeger_lesen' ? { error: { code: '42501', message: 'nein' } } : { data: {} })); const { bericht } = await laufen(K(), [quellen, kurzTeil]); expect(je(bericht).kurz.zustand).toBe('gesperrt') })
  it('leise verdeckt nichts mehr, kurz kürzt wie das Skript', () => { expect(leise({ n: 'Alba Testmann', u: undefined })).toEqual({ n: 'Alba Testmann' }); expect(leise(undefined)).toBe(null); expect(kurz([1, 2, 3])).toEqual([1, 2, '…3']); expect(kurz(new Map([['a', 1]]))).toEqual({ __Map: 1, bsp: [['a', 1]] }); expect(namenAus([{ name: 'Al Bo' }], null)).toEqual([]) })
})
