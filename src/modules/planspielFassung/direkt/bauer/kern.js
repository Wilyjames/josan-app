// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · BAUER « kern » → Z_kern (C2-SIM-KERN, 23.12.2026). Scripts d'origine : bauer/welt-bauen.py, uhr-eins.py, f/x2.js.
//  La semaine vient d'APPSTAND (Teil « appstand » : l'état de l'app, relu à chaque passage, ce qui n'est pas lu y est null) ; le monde est celui du moteur de l'app (simkern/lesen.js).
//  Une seule heure : K.jetzt (uhr-eins.py réécrivait les heures après coup ; ici il n'y en a qu'une, rien à réécrire).
//  Une source tombée reste `null` dans le monde : le moteur le dit (« nicht gelesen »), jamais un 0. Rien n'est écrit.
// ============================================================
import { kernWelt, scheinZeiten } from '../kern/welt.js'
import { kernSchalter } from '../kern/schalter.js'
import { kernFaelle, faelleKurz, faelleDanach, ohneSchichten } from '../kern/faelle.js'
import { filmAntraege, filmFakten, filmGesten, filmMeldungen, filmTeam, filmVorgaenge, kleinName } from '../kern/film.js'
import { magasin } from '../schluessel.js'
import { maStatus, teamLesen } from '../maStatus.js'

/** Une clé du magasin : { wert, gefallen }. Tombée = dit dans « nicht gelesen », jamais une liste vide qui passerait pour « rien ». */
const lies = (st, key) => st.sGetStand(key, null).then((r) => (r && r.gefallen ? { wert: null, gefallen: true } : { wert: (r && r.wert) ?? null, gefallen: false }), () => ({ wert: null, gefallen: true }))

/** Le monde d'une semaine avec les identifiants de l'app : { welt, namen, fremd, schein, mehrdeutig, nichtGelesen, wk, stand }. */
export const weltRoh = (K, montag = K.montag) => K.einmal('kern:roh:' + montag, async () => {
  const stand = K.APPSTAND, [S, V, zeit] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/lesen.js'), import('../../../v2/anschluss/echt.js'), import('../../../v2/kern/zeit.js')])
  const w = S.weltLesen(stand, [montag]); if (!w.gelesen) throw new Error(w.grund)
  const woche = stand.weeks.find((x) => V.montagVon(x) === montag), akten = stand.fuehrerscheine && typeof stand.fuehrerscheine === 'object' ? Object.keys(stand.fuehrerscheine) : []
  const zeiten = [...w.welt.engagements.map((e) => e.segment.bis), zeit.berlinMinuten(zeit.plusTage(montag, 6), '23:59'), zeit.berlinMinuten(zeit.plusTage(montag, 7), '00:00')], je = new Map(), bei = (id, t) => { if (!je.has(t)) je.set(t, S.scheinVon(stand, t)); return je.get(t)(id) }
  return { welt: w.welt, namen: Object.fromEntries(w.namen), fremd: w.fremd, schein: scheinZeiten(akten, bei, zeiten), mehrdeutig: [...w.mehrdeutig], nichtGelesen: w.nichtGelesen, wk: woche ? String(woche.tag) : 'neu:' + montag, stand }
})
/** La semaine d'après : { montag, sonntag, kern, grund }. `kern` a la forme entière de Z_kern avec `heute` = son lundi ; la page le donne tel quel à son Rechner
 *  (los({ kern })), rien d'autre à changer. Ses identifiants courts sont à lui : on retrouve chacun par `p` et `f`, comme cette semaine. Semaine jamais planifiée,
 *  ou présente dans le plan mais pas lue : `kern` null et la raison, jamais une semaine vide qui passerait pour « alles in Ordnung ». */
export async function naechsteWoche(K, bauen) {
  const { plusTage } = await import('../../../v2/kern/zeit.js'), montag = plusTage(K.montag, 7), kopf = { montag, sonntag: plusTage(montag, 6) }
  try {
    const roh = await weltRoh(K, montag)
    if (!roh.wk.startsWith('neu:')) return { ...kopf, schichten: roh.welt.engagements.filter((e) => String(e.engagementId).startsWith(roh.wk + '|')).length, kern: bauen(roh, montag), grund: null }
    const [pl, h] = await Promise.all([import('../../../../data/repositories/planung.js'), import('../motoren/hilfen.js')]), index = await pl.planungRepository.listWeeks().catch(() => null)
    return { ...kopf, kern: null, grund: h.wochenStand({ montag, wochen: L(roh.stand.weeks), gefallen: [], index }) === 'fehlt' ? 'Für die nächste Woche gibt es noch keinen Plan.' : 'Die nächste Woche ist nicht gelesen.' }
  } catch (e) { console.error(e); return { ...kopf, kern: null, grund: 'Die nächste Woche ist nicht gelesen.' } }
}
const L = (x) => (Array.isArray(x) ? x : [])
/** Le film (ZEITFILM-1225) : départs convenus et heures réelles validées, de cette semaine et de la suivante. Une lecture tombée ou interdite reste null : la page dit ce qui manque. */
export const FILM_SCHLUESSEL = ['state:fahrgemeinschaften', 'state:fahrgemeinschaft', 'state:ist']
/** Qui a signalé quoi pour sa Schicht : le téléphone (ma_checkin_status), « Ich bin vor Ort » et l'Anwesenheit. Le droit est celui des écrans « Anträge » et « Durchführung » (comme teile/checkin.js). */
export const MELDUNG_SCHLUESSEL = ['state:sonstige_antraege', 'state:anwesen']
async function meldungenBauen(K, st, stand, o) {
  const R = await import('../../../../lib/roles.js'), sicht = R.ansichtenVon(K.profil) || []; if (!sicht.includes('antr') || !sicht.includes('durchfuehrung')) return null
  const [[A, W], status] = await Promise.all([Promise.all(MELDUNG_SCHLUESSEL.map((k) => lies(st, k))), maStatus(K).then((r) => r.data, () => null)]); if (A.gefallen || W.gefallen) return null
  const je = new Map(); for (const w of L(stand.weeks)) for (const { e } of o.einsaetze(w)) { const p = o.person(e.maId, e.name); if (p >= 0) je.set(`${w.tag}|${e.block}|${e.tag}|${p}`, { p, b: o.ort(e.baustelle) }) }
  return filmMeldungen({ status, checkins: L((A.wert || {}).checkins), anwesen: W.wert || {} }, { minutenVon: o.minutenVon, platz: (w, b, d, id, name) => je.get(`${w}|${b}|${d}|${o.person(id, name)}`) || null })
}
/** Les gestes hors journal : chacun par la porte de son écran ; refusé ou tombé → null, et le film le dit. */
async function gestenBauen(K, zeit, o) {
  const [P, { rechtOderStandard }] = await Promise.all([import('../../../verwaltung/psaAusgabe.js'), import('../../../../lib/rechteSpeicher.js')]), lesen = (rpc) => teamLesen(K, rpc).then((r) => (r.error ? null : r.data), () => null)
  const [psa, gruppe, team] = await Promise.all([rechtOderStandard('psa.select', K.wer ?? K.profil, []) ? P.ausgabenLesen().catch(() => null) : null, lesen('dispo_gruppe_lesen'), lesen('team_alle_lesen')])
  return filmGesten({ psa, gruppe, team }, { person: o.person, minutenVon: o.minutenVon, von: zeit.berlinMinuten(o.tage[0], '00:00'), bis: zeit.berlinMinuten(zeit.plusTage(o.tage[1], 1), '00:00'), jetzt: K.jetzt / 60000 })
}
/** Krankmeldungen et Anträge : par la porte de l'écran « Anträge », avec son droit ; refusé ou tombé → dit, jamais « keine ». */
export const ANTRAG_SCHLUESSEL = ['state:antraege']
async function antraegeBauen(K, st, zeit, o) {
  const R = await import('../../../../lib/roles.js'); if (!(R.ansichtenVon(K.profil) || []).includes('antr')) return filmAntraege(null, o)
  const A = await lies(st, ANTRAG_SCHLUESSEL[0])
  return filmAntraege(A.gefallen ? null : L(A.wert), { person: o.person, minutenVon: o.minutenVon, von: zeit.berlinMinuten(o.tage[0], '00:00'), bis: zeit.berlinMinuten(zeit.plusTage(o.tage[1], 1), '00:00'), jetzt: K.jetzt / 60000 })
}
/** Ce qui avance sans corps (ln, messages, tâches, ordres du Zwilling) : chaque lecture tombée ou interdite reste null, le reste est montré. Le Lohn reste dehors. */
export const VORGANG_SCHLUESSEL = ['state:ln', 'state:msgs', 'state:koordination']
const LN_ZU = { akzeptiert: 'angenommen', archiviert: 'angenommen', abgelehnt: 'abgelehnt', in_korrektur: 'abgelehnt', angefordert: 'fehlt' }
async function vorgaengeBauen(K, st, zeit, stand, o, einsaetze) {
  try {
    const [[N, M, T], AU, FO, LG, DO, D, Z] = await Promise.all([Promise.all(VORGANG_SCHLUESSEL.map((k) => lies(st, k))), K.sb.rpc('zwilling_auftraege_lesen', {}).then((r) => (r.error || !Array.isArray(r.data) ? null : r.data), () => null),
      import('../../../planspiel1215/host/plan1222/motor/_form.js'), import('../../../ln/logic.js'), import('../../../ln/dossier.js'), import('../../../../lib/dates.js'), import('../../../zwillingNeu/mein/zustaendig.gen.json')])
    const von = zeit.berlinMinuten(o.tage[0], '00:00'), bis = zeit.berlinMinuten(zeit.plusTage(o.tage[1], 1), '00:00'), haus = new Map(); for (const nurChef of [false, true]) for (const [p, l] of Object.entries(Z.default || Z)) if ((p === 'master' || p === 'chefin') === nurChef) for (const id of L(l)) if (!haus.has(id)) haus.set(id, p)
    const ln = N.gefallen ? null : N.wert || {}, jetzt = new Date(K.jetzt), je = new Map()
    if (ln) for (const w of L(stand.weeks)) for (const { e } of einsaetze(w)) {
      const key = LG.lnKey(w.tag, e.block, e.tag), dd = D.dayDate(w.monday, e.tag); if (je.has(key) || !dd) continue
      const box = ln[`${w.tag}|${e.block}|box`] || null, eigen = LG.lnRecMitInhalt(ln[key]); if (!eigen && LG.lnGrund(e, { datum: dd, jetzt })) continue   // non due (annulée, Ausfall, pas confirmée, pas finie) : l'app ne la demande pas, le film non plus
      const ende = LG.lnSchichtEnde(e, dd), tag = D.berlinTag(dd), uhr = `${String(ende.getHours()).padStart(2, '0')}:${String(ende.getMinutes()).padStart(2, '0')}`, s0 = DO.dossierStatusMitBox(eigen, box, e.tag), durchBox = s0 === 'akzeptiert' && !LG.lnRecAkzeptiert(eigen)
      const fremd = !eigen && !durchBox ? (LG.deckenderLn(ln, { tag: w.tag, bi: e.block, dd, key }) || {}).rec : null, rec = eigen || fremd || {}, stLn = LN_ZU[fremd ? DO.dossierStatusVonRec(fremd) : s0] || 'eingereicht'
      je.set(key, { key, b: o.ort(e.baustelle), n: e.baustelle, bis: zeit.berlinMinuten(ende.getDate() === dd.getDate() ? tag : zeit.plusTage(tag, 1), uhr), st: stLn === 'fehlt' && e.ln ? 'angenommen' : stLn, ts: rec.ts ?? null, pr: durchBox ? box.ts ?? null : rec.pruefTs ?? null })
    }
    return filmVorgaenge({ msgs: M.gefallen ? null : L(M.wert), todos: T.gefallen ? null : L((T.wert || {}).todos), auftraege: AU && AU.filter((a) => a && !FO.istLohnAblauf(a.ablauf)) }, {
      person: o.person, von, bis, jetzt: K.jetzt / 60000, schichten: ln && [...je.values()].filter((x) => x.bis >= von && x.bis < bis), haus: (a) => haus.get(a) || '', hausDer: (r) => String(r ?? '').trim(),
      minutenVon: o.minutenVon, nameVon: (a, s) => FO.schrittName(a, s) || FO.ablaufName(a) })
  } catch (e) { console.error('[planspiel-fassung] Film, Vorgänge', e); return { vorgaenge: [], nichtGelesen: ['Leistungsnachweise', 'Nachrichten', 'Aufgaben', 'Aufträge des Zwillings'] } }
}
/** Team im Zwilling : ist der Schalter aus, wird nichts gefragt und nichts gesagt. */
async function teamBauen(K, zeit, o) {
  if (!(await import('../../team/schalter.js')).teamStadtAn()) return { vorgaenge: [], nichtGelesen: [] }
  const r = await teamLesen(K, 'zwilling_team_zeichen_lesen')
  return filmTeam(r.error ? null : r.data, { person: o.person, minutenVon: o.minutenVon, von: zeit.berlinMinuten(o.tage[0], '00:00'), bis: zeit.berlinMinuten(zeit.plusTage(o.tage[1], 1), '00:00'), jetzt: K.jetzt / 60000 })
}
const GESTEN_NAMEN = ['Schutzkleidung', 'Gruppe der Disposition', 'Nachrichten an alle']
async function filmBauen(K, st, zeit, stand) {
  try {
    const [[F, H, I], W, A, D] = await Promise.all([Promise.all(FILM_SCHLUESSEL.map((k) => lies(st, k))), import('../../../../lib/woche.js'), import('../../../zeitbefund/adapter.js'), import('../../../../lib/dates.js')])
    const maId = new Map(L(K.IQ.mitarbeiter).map((m, i) => [String(m.id), i])), maN = new Map(), bs = new Map(L(K.D1.bs).map((b, i) => [kleinName(b.n), i])); L(K.D1.ma).forEach((m, i) => { const k = kleinName(m.n); if (k && !maN.has(k)) maN.set(k, i) })
    const liste = (x, k) => (x.gefallen || !x.wert ? (x.gefallen ? null : []) : L(x.wert[k]))
    const o = {
      person: (id, name) => maId.get(String(id ?? '')) ?? maN.get(kleinName(name)) ?? -1, ort: (n) => bs.get(kleinName(n)) ?? -1,
      fahrzeug: (id) => { const e = L((K.KENN || {})['fahrzeug:' + id]).filter((x) => x[0] === 'fuhrpark'); return e.length ? e[e.length - 1][2] : -1 },
      minuten: zeit.berlinMinuten, plusTage: zeit.plusTage, tage: [zeit.plusTage(K.montag, -1), zeit.plusTage(K.montag, 13)],
      einsaetze: (w) => L(W.weekEinsaetze(w)).map((e) => ({ e, datum: D.berlinTag(D.dayDate(w.monday, e.tag)) })),
      minutenVon: (t) => (t == null || t === '' ? null : (typeof t === 'number' ? t : Date.parse(t)) / 60000), gehoert: (z, e) => A.istGehoertZu(z, e) }
    const F1 = filmFakten({ fgs: liste(F, 'fahrgemeinschaften'), hand: liste(H, 'fahrten'), ist: I.gefallen ? null : I.wert || {}, weeks: stand.weeks }, o), [V1, G1, meldungen, T1, A1] = await Promise.all([vorgaengeBauen(K, st, zeit, stand, o, o.einsaetze), gestenBauen(K, zeit, o).catch((e) => { console.error('[planspiel-fassung] Film, Gesten', e); return { gesten: [], nichtGelesen: GESTEN_NAMEN } }), meldungenBauen(K, st, stand, o).catch((e) => { console.error('[planspiel-fassung] Film, Meldungen', e); return null }), teamBauen(K, zeit, o).catch((e) => { console.error('[planspiel-fassung] Film, Team', e); return filmTeam(null) }), antraegeBauen(K, st, zeit, o).catch((e) => { console.error('[planspiel-fassung] Film, Anträge', e); return { gesten: [], nichtGelesen: ['Anträge'] } })])
    return { ...F1, meldungen, vorgaenge: [...V1.vorgaenge, ...T1.vorgaenge], gesten: [...G1.gesten, ...A1.gesten], nichtGelesen: [...F1.nichtGelesen, ...(meldungen ? [] : ['Meldungen vor Ort']), ...V1.nichtGelesen, ...T1.nichtGelesen, ...G1.nichtGelesen, ...A1.nichtGelesen] }
  } catch (e) { console.error('[planspiel-fassung] Film', e); return { fahrten: [], ist: [], meldungen: null, vorgaenge: [], gesten: [], nichtGelesen: [...GESTEN_NAMEN, 'Anträge', 'Fahrgemeinschaften', 'Fahrten', 'Ist-Zeiten', 'Meldungen vor Ort', 'Leistungsnachweise', 'Nachrichten', 'Aufgaben', 'Aufträge des Zwillings'] } }
}

export const teil = {
  name: 'kern', braucht: ['IQ', 'APPSTAND', 'D1', 'KENN'], gern: ['FAELLE', 'KOSTENWELT', 'WIRT'], liefert: ['Z_kern'],
  // la semaine, les personnes et les coûts arrivent par ce qu'il lui faut ; ici ce qu'il lit lui-même : les clés, les Tankanfragen, les contrats, et l'heure
  tabellen: ['app_config', 'plan_wochen', 'app_state#state:fuelreq', 'app_state#state:projekte', 'kraftstoff_kv_eintraege', 'statistik_kv_eintraege', 'uhr', 'ist_zeiten', 'zwilling_auftraege', 'ma_checkin_status', 'psa_ausgaben', 'dispo_gruppe_nachrichten', 'team_alle_nachrichten', ...magasin([...FILM_SCHLUESSEL, ...VORGANG_SCHLUESSEL, ...MELDUNG_SCHLUESSEL, ...ANTRAG_SCHLUESSEL])],
  kopieSelbst: ['state:fuelreq', 'state:projekte', ...FILM_SCHLUESSEL, ...VORGANG_SCHLUESSEL, ...MELDUNG_SCHLUESSEL, ...ANTRAG_SCHLUESSEL],   // lies() le dit déjà : « Entfernungen », « Verträge » nicht gelesen
  async rechne(K) {
    const [roh, st, geld, tol, zeit, karte] = await Promise.all([weltRoh(K), import('../../../../lib/storage.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../kraftstoff/wegToleranz.js'), import('../../../v2/kern/zeit.js'), import('../../../../lib/schalterKarte.js')])
    const darf = geld.betraegeSicht(K.profil).darf   // les prix du contrat et les coûts : seulement avec le droit aux montants, comme dans l'app
    const kosten = K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null, NICHTS = { wert: null, gefallen: false }   // le Teil « kosten » a déjà tout lu : ces lectures ne servent que sans lui
    const [T, V] = kosten ? [NICHTS, NICHTS] : await Promise.all([lies(st, 'state:fuelreq'), darf ? lies(st, 'state:projekte') : NICHTS]), tank = T.wert, projekte = V.wert, wirt = darf && K.werte.has('WIRT') ? K.werte.get('WIRT') : null
    const jetzt = Math.floor(K.jetzt / 60000), sd = roh.stand.sd || {}, zahl = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x))
    const faelle = kernFaelle({ faelle: K.werte.has('FAELLE') ? K.werte.get('FAELLE') : null, welt: roh.welt, wk: roh.wk, heute: K.heute, sonntag: zeit.plusTage(K.montag, 6), jetzt, tagVon: zeit.tagVon })
    const mitSchalter = (roh) => ({ ...roh, nichtGelesen: [...roh.nichtGelesen, ...(T.gefallen ? ['Entfernungen'] : []), ...(V.gefallen ? ['Verträge'] : [])], welt: { ...roh.welt, schalter: kernSchalter(karte.readFromKarte()) } })
    const bauen = (r, heute, kennung, f) => kernWelt(mitSchalter(r), { heute, jetzt, wk: r.wk, haeuser: K.D1, kennung, stamm: K.IQ.mitarbeiter, anfragen: tank && tank.anfragen, projekte, karten: wirt && wirt.bild ? wirt.bild.projekte : null,
      tarif: { verbrauch: zahl(sd.verbrauch), preis: zahl(sd.preis), toleranz: tol.wegToleranzWert((tank && tank.verbrauchRegeln) || {}) },
      kosten: K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null, faelle: (k) => faelleKurz(f, k) })
    const naechste = await naechsteWoche(K, (r, montag) => bauen(r, montag, ohneSchichten(K.KENN), kernFaelle({ faelle: faelleDanach(K.werte.has('FAELLE') ? K.werte.get('FAELLE') : null), welt: r.welt, wk: r.wk, heute: montag, sonntag: zeit.plusTage(montag, 6), jetzt, tagVon: zeit.tagVon })))
    return { Z_kern: { ...bauen(roh, K.heute, K.KENN, faelle), film: await filmBauen(K, st, zeit, roh.stand), naechste } }
  },
}
