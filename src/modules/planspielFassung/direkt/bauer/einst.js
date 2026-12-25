// Z_einst : TOUS les réglages de l'app avec valeur, origine et Standard (origine : bauer/einst-bauen.py). Forme exacte : muster/, d3.einst.
//   RKAT, RQ : le catalogue et ses lectures · PULT : les Abläufe, l'horloge, les Aufträge · app_config : les clés de l'app.
// Une part pas lue vaut null, et `nichtGelesen` dit laquelle ; jamais zéro à sa place.
import { berlin } from '../kontext.js'
import { LEITUNG, NICHT_SICHTBAR } from '../rechte.js'
import { klar } from '../einst/klar.js'
import { regelVon } from '../einst/regelZeile.js'
import { STELL_ZAHLEN } from '../einst/stellZahlen.gen.js'
import { HERKUNFT, GRUPPEN, ARTEN, STUFEN, PROFIL_HAUS, BEDINGUNG_HAUS, GLIED_HAUS, DOMAENE_HAUS, MODUL_HAUS, BEREICH_HAUS, BEREICH_NAME, KATALOG_HAUS, FAMILIEN, FAMILIE_REGELN } from '../einst/tabellen.js'

const HKL = Object.keys(HERKUNFT), ZUSTAND = ['auto', 'hand', 'fehlt', 'zu', 'messung'], ARTK = ['entscheidung', 'aktion', 'meldung'], BEREICHE = Object.keys(BEREICH_NAME), QUELLE = ['domaene', 'standard', 'ablauf']
const deTag = (t) => t.split('-').reverse().join('.')
/** « TT.MM.JJJJ » ; 0 : pas de date (la page l'attend ainsi). Un instant est lu à l'heure de Berlin. */
export const datum = (x) => { if (!x) return 0; const t = String(x); if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return deTag(t); const ms = Date.parse(t); return Number.isFinite(ms) ? deTag(berlin(ms).tag) : 0 }
export const zeit = (x) => { const ms = typeof x === 'number' ? x : x ? Date.parse(x) : NaN; if (!Number.isFinite(ms)) return ''; const b = berlin(ms); return `${deTag(b.tag)}, ${b.uhr}` }
/** Des textes répétés, gardés une fois ; -1 : pas de texte. */
function tabelle() { const l = [], m = new Map(), f = (t) => { if (t == null || t === '') return -1; if (!m.has(t)) { m.set(t, l.length); l.push(t) } return m.get(t) }; f.l = l; return f }
const zaehlen = (l, f) => { const m = {}; for (const x of l) { const k = String(f(x)); m[k] = (m[k] || 0) + 1 } return m }
const hkNr = (h) => HKL.indexOf((h && h.herkunft && h.herkunft.key) || '')

/** La maison d'un réglage, d'après ses lieux : profil, condition, maillon, Ablauf, puis Gesamtziel et Zwilling. */
export function hausVon(orte, ablaeufe) {
  const o = orte || [], mit = (v) => o.find((x) => x.startsWith(v))
  const p = mit('prof.'); if (p) return PROFIL_HAUS[p.slice(5)] || ''
  const b = mit('bed.'); if (b) return BEDINGUNG_HAUS[b.slice(4)] || ''
  const g = o.find((x) => x in GLIED_HAUS); if (g) return GLIED_HAUS[g]
  for (const x of o) {
    const a = x.startsWith('abl.') && ablaeufe.get(x.slice(4)); if (!a) continue
    const s = x.slice(4).split('.')
    if ((s[0] in MODUL_HAUS && s.length <= 2) || ['projekte', 'material', 'kraftstoff', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark'].includes(s[0])) return MODUL_HAUS[s[0]]
    return (s.length > 2 && MODUL_HAUS[s[1]]) || DOMAENE_HAUS[a.dom] || ''
  }
  return o.includes('soll') ? 'chefin' : o.includes('regler') || mit('kat.') ? 'zwilling' : ''
}
function zustand(r) {
  if (r.fest) return 'zu'
  if (r.heute.nichtGelesen) return 'messung'   // pas lu n'est pas absent : sinon la page dirait « In der App steht kein Wert »
  if (r.heute.wert == null && r.art !== 'schwelle') return 'fehlt'
  if (!r.darf.ja && String(r.darf.warum || '').includes('nicht gemessen')) return 'messung'
  return r.heute.herkunft && r.heute.herkunft.key === 'leitung' ? 'hand' : 'auto'
}
const familie = (t) => FAMILIEN.indexOf((FAMILIE_REGELN.find((f) => f[3].test(t)) || ['mensch'])[0])

/** Le Pult : combien d'Abläufe à quel niveau, et pourquoi une étape ne court pas seule. */
function pultBauen(P, alle, GRUND, LAEUFT) {
  const schritte = Object.fromEntries(alle.map((a) => [a.id, (a.schritte || []).map((s) => [s.text || '', s.deckel, GRUND(s.grund), s.ausfuehrer ? 1 : 0, s.rueckweg ? 1 : 0])]))
  const jeFam = GRUND.l.map(familie), n = FAMILIEN.map(() => 0), top = FAMILIEN.map(() => new Map()), ohneGrund = {}, zu = Object.values(schritte).flat(), text = Object.fromEntries(FAMILIE_REGELN.filter((f) => f[1]).map((f) => [f[0], [f[1], f[2]]]))
  let technikPlan = 0, frei = 0
  for (const q of zu) {
    if (q[1] >= 4) { frei++; continue }
    if (q[2] < 0) { ohneGrund[q[1]] = (ohneGrund[q[1]] || 0) + 1; continue }
    const f = jeFam[q[2]]; n[f]++; top[f].set(q[2], (top[f].get(q[2]) || 0) + 1); if (FAMILIEN[f] === 'technik' && GRUND.l[q[2]].includes('Plan')) technikPlan++
  }
  return { jeFam, pult: {
    summe: P.summe, n: alle.length, deckel: zaehlen(alle, (a) => a.deckel), wirksam: zaehlen(alle, (a) => a.wirksam), laeuft: LAEUFT.l.map((t) => [t, alle.filter((a) => a.laeuft === t).length]),
    dom: P.domaenen.map((g) => [g.id, g.name, g.ablaeufe.length, zaehlen(g.ablaeufe, (a) => a.laeuft)]), schritteN: zu.length, schritteDeckel: zaehlen(zu, (q) => q[1]), wirkung: (P.schluessel || {}).wirkung ?? null, schritte,
    fam: FAMILIEN.map((k, i) => [k, ...text[k], n[i], [...top[i]].sort((a, b) => b[1] - a[1]).slice(0, 7)]), technikPlan, ohneGrund, frei,
  } }
}
function netzBauen(N) {
  if (!N) return null
  const e = N.einstellungen || {}, w = e.werte || {}, u = N.uhr || {}, v = (k) => w[k] ?? null
  return { stufenStandard: v('stufen_standard'), stufeMax: v('stufe_max'), einspruchStd: v('einspruch_stunden'), maxAktionen: v('max_aktionen_pro_lauf'), maxGlocken: v('max_glocken_pro_lauf'), maxGlockenTag: v('max_glocken_pro_empfaenger_tag'), paliers: v('paliers'), testmodus: v('testmodus'),
    fassung: e.version ?? null, geaendert: zeit(e.geaendert_am), grund: e.grund ?? null, eigeneZeilen: N.stufenZeilen ?? null,
    uhr: { anSeit: zeit(u.an_seit), echtSeit: zeit(u.echt_seit), letzterLauf: zeit(u.letzter_lauf), modus: u.letzter_modus ?? null, zaehler: u.letzte_zaehler ?? null } }
}
function auftraegeBauen(A, ablaeufe) {
  if (!A) return null
  const von = (id) => (ablaeufe.get(id) || ablaeufe.get('D1.' + String(id).split('.').slice(1).join('.')) || {}).a || {}, zeiten = (k) => A.status.map((x) => x[k]).filter(Boolean).sort((a, b) => Date.parse(a) - Date.parse(b))
  return { n: A.status.reduce((s, x) => s + x.n, 0), status: A.status.map((x) => [x.status, x.n]), von: zeit(zeiten('von')[0]), bis: zeit(zeiten('bis').at(-1)), stufe: A.stufe.map((x) => [x.stufe, x.status, x.n]), geste: A.geste.map((x) => [x.geste, x.status, x.n]),
    ablauf: A.ablauf.map((x) => [x.ablauf, x.n, von(x.ablauf).titel || '']), jeAblauf: A.ablaufStatus.map((x) => [klar(von(x.ablauf).titel || x.ablauf), x.status, x.stufe, x.n, von(x.ablauf).deckel ?? null]),
    entschieden: A.entschieden, ausgefuehrt: A.ausgefuehrt, einspruchBis: zeit(A.einspruch && A.einspruch.bis) }
}
const AUTOPILOT = new Set(['zwilling:autopilot_1214', 'netz:motor_1201', 'netz:stufen_1201', 'netz:stufe3_vorschlag_1204', 'vernetzung:ausfuehrer_1217', 'concept:v2_ein_ausfuehrer_1219'])
/* Die Schalter hinter den sieben Verbindungen des Zwillings (Konzept 1213, Kapitel 7). Fehlt einer, ist er null: nicht gesetzt. */
const ANSCHLUSS = ['zwilling:ein_zustand_1213', 'zwilling:alle_sinne_1213', 'zwilling:raccord_36_1213', 'zwilling:regler_1213', 'concept:v2_ein_ausfuehrer_1219', 'josan:wissen_voll_1213', 'josan:voll_handeln_1213']
export function schluesselBauen(rf) {
  if (!rf) return null
  const w = Object.values(rf), an = (x) => x === 'an' || x === 'ein', aus = Object.keys(rf).filter((k) => rf[k] === 'aus').sort()
  return { n: w.length, an: w.filter(an).length, aus: aus.length, andere: w.filter((x) => !an(x) && x !== 'aus').length, ausListe: aus, autopilot: Object.keys(rf).filter((k) => k.startsWith('autopilot:') || AUTOPILOT.has(k)).sort().map((k) => [k, rf[k]]), anschluss: ANSCHLUSS.map((k) => [k, rf[k] ?? null]) }
}

/** Ce que l'app ne lit que pour la direction (regler/lesen.js, quellen.js) : pour un autre profil ce n'est pas une panne. */
const NUR_LEITUNG = new Set(['autonomie', 'katalog', 'modelle', 'netzVerlauf', 'traeger', 'stufe5', 'schwellen', 'dossier'])
/** Les lectures absentes, chacune une fois : refusée à ce profil, ou tombée. Le pupitre est dit par PULT. */
export function fehlendes(rkat, pult, profil) {
  const zu = !LEITUNG.includes(profil), eigen = pult.some((x) => x.quelle === 'pult')
  return [...rkat.filter((x) => !(eigen && x.quelle === 'pult')).map((x) => (zu && NUR_LEITUNG.has(x.quelle) ? { ...x, text: x.text.replace(/nicht gelesen$/, NICHT_SICHTBAR), verborgen: true } : x)), ...pult]
}

export const teil = {
  name: 'einst', braucht: ['RKAT', 'RQ'], gern: ['PULT'], liefert: ['Z_einst'], tabellen: ['app_config'],
  async rechne(K) {
    if (!K.werte.has('PULT')) throw new Error('Das Steuerpult der Abläufe ist nicht gelesen')
    const G = await import('../../../planspiel1215/host/plan1222/regler/index.js'), P = K.PULT, regler = K.RKAT.regler, nichtGelesen = fehlendes(K.RKAT.nichtGelesen || [], P.nichtGelesen || [], K.profil), domaenen = P.domaenen || [], verborgen = new Set(nichtGelesen.filter((x) => x.verborgen).map((x) => x.text.split(':')[0]))
    let rf; try { rf = ((await K.alle('app_config', 'key,value', (q) => q.eq('key', 'read_from')))[0] || {}).value || null } catch { rf = null }
    if (!rf) nichtGelesen.push({ quelle: 'schluessel', text: 'Schalter der App: nicht gelesen' })
    const SZ = tabelle(), OPT = tabelle(), EIN = tabelle(), LAEUFT = tabelle(), GRUND = tabelle(), PROFN = tabelle(), AUSL = tabelle(), DOML = domaenen.map((g) => g.id)
    const ablaeufe = new Map(domaenen.flatMap((g) => g.ablaeufe.map((a) => [a.id, { dom: g.id, a }])))
    const erste = regler.filter((r) => r.id.startsWith('frist.schritt.') && r.id.endsWith('#1') && r.heute.wert != null), einTag = erste.filter((r) => r.heute.wert === 1).length
    const vorschlag = (r) => (r.id === 'soll.gesamt' ? [(r.empfohlen || {}).wert ?? 95, (r.empfohlen || {}).text ?? '95 %', 'Das ist der Startwert der App. Daraus leitet der Zwilling das Ziel jeder Stufe ab.', 'Empfehlung der App']
      : r.id.startsWith('frist.schritt.') ? [1, '1 Werktag', `Kürzeste Frist, die die App kennt. ${einTag} von ${erste.length} ersten Schritten anderer Abläufe haben sie schon.`, 'Vorschlag für den Standard'] : null)
    const fehlt = []
    const zeilen = await K.inScheiben(regler, (r) => {
      const h = r.heute, g = r.grenzen || {}, z = zustand(r), x = r.art === 'ablauf' ? ablaeufe.get(r.id.slice(7)) : null, a = x && x.a, e = r.empfohlen, v = z === 'fehlt' ? vorschlag(r) : null, name = klar(r.name)
      const satz = SZ(r.satz), extra = a ? [a.deckel, a.wirksam ?? -1, a.amMaximum ? 1 : 0, LAEUFT(a.laeuft), DOML.indexOf(x.dom), (a.schritte || []).length, a.ereignis ? 1 : 0, QUELLE.indexOf(a.quelle)] : 0
      if (v) fehlt.push([r.id, name, ...v])
      return [r.id, r.art, GRUPPEN.findIndex((y) => y[0] === r.gruppe), name, satz, r.form, ['personen', 'profile'].includes(r.form) && Array.isArray(h.wert) ? h.wert.length : h.wert ?? null, (h.nichtGelesen && verborgen.has(h.nichtGelesen) ? NICHT_SICHTBAR : h.text) || '', hkNr(h), datum(h.seit), EIN(g.einheitText || ''), g.min ?? null, g.max ?? null, g.schritt ?? null,
        g.optionen && g.optionen.length ? OPT(JSON.stringify(g.optionen.slice(0, 24).map((o) => [o.wert ?? null, o.text ?? null, ...(o.gesperrt ? [1] : [])]))) : -1, r.darf.ja ? 1 : 0, SZ(r.darf.warum || ''), ZUSTAND.indexOf(z), r.haus || hausVon(r.orte, ablaeufe), e ? [e.wert, e.text, e.warum] : 0, extra, SZ((r.zurueck || {}).text || '')]
    })
    // chaque tâche du catalogue : qui la reçoit, et combien le Zwilling en fait seul
    const kat = (await K.inScheiben((K.RQ.katalog && K.RQ.katalog.zeilen) || [], (z) => {
      const v = G.reglerNach(K.RKAT, `verteilung.${z.id}`), a = G.reglerNach(K.RKAT, `autonomie.${z.id}`); if (!v || !a) return null
      const haus = KATALOG_HAUS[z.m || ''] || BEREICH_HAUS[z.d] || ''
      return [z.id, klar(z.e), BEREICHE.indexOf(z.d), ARTK.indexOf(z.art), a.heute.wert ?? null, (a.grenzen || {}).max ?? null, hkNr(a.heute), String(v.heute.text || '').split(',').map((t) => t.trim()).filter(Boolean).map(PROFN), hkNr(v.heute), a.darf.ja ? 1 : 0, AUSL(z.a || ''), haus, (Array.isArray(v.heute.wert) ? v.heute.wert : []).map((p) => regelVon(p, haus, z.e))]   // 12 : la règle de chaque profil, dans l'ordre de la colonne 7
    })).filter(Boolean)
    const alle = [...ablaeufe.values()].map((x) => x.a), { pult, jeFam } = P.domaenen ? pultBauen(P, alle, GRUND, LAEUFT) : { pult: null, jeFam: [] }; for (const l of Object.values(pult ? pult.schritte : {})) for (const q of l) if (q[0]) q[0] = klar(q[0])
    return { Z_einst: {
      stand: zeit(K.jetzt), gelesen: zeit(K.jetzt), hk: HERKUNFT, hkl: HKL, gr: GRUPPEN, art: ARTEN, stufen: STUFEN, zust: ZUSTAND, sz: SZ.l.map(klar), opt: OPT.l.map((x) => JSON.parse(x)), ein: EIN.l, r: zeilen, fehlt,
      kat, prof: PROFN.l, ausl: AUSL.l.map(klar), kart: ARTK, ber: BEREICHE.map((k) => [k, BEREICH_NAME[k]]), doml: domaenen.map((g) => [g.id, g.name]), laeuft: LAEUFT.l, grund: GRUND.l.map(klar), grundFam: jeFam,
      pult, netz: netzBauen(P.netz), selbst: P.selbst && P.selbst.map((x) => [x.bereich, x.stufe, x.grund, zeit(x.am)]), uhr: P.uhr && { anSeit: zeit(P.uhr.an_seit), letzterLauf: zeit(P.uhr.letzter_lauf), zaehler: P.uhr.letzte_zaehler ?? null },
      auf: auftraegeBauen(P.auftraege, ablaeufe), key: schluesselBauen(rf), stell: STELL_ZAHLEN, nichtGelesen,
    } }
  },
}
