// Les sources du Planspiel de l'app, lues une fois : Q, ST, I, IQ (script d'origine : ausfuhr/s1.js), et QSTAND : ce qui n'est pas lu, avec son motif.
//
// LECTURE SEULE. Deux lectures de l'app écrivent au passage (zwilling_fakten), et une page en direct qui écrit dans une table qu'elle écoute
// se réveille elle-même sans fin. Ici, sans ces deux gestes :
//  · leitstandLesen sans le préavis (zwilling_vorwarnung_melden) : `vorwarnungMelden: null`, comme le fait déjà Josan (assistent/wissen) ;
//  · « Mein Zwilling » par sa lecture pure (zwilling_mein_zwilling_profil_lesen), sans le miroir d'avant (…_spiegeln) : la file telle que l'app l'a laissée.
import { LEITUNG } from '../rechte.js'
import { leseMehr, liestAlles } from '../lesesicht.js'
import { sichtDesPasses } from './rechte.js'
import { trifft } from '../lauf.js'
import { direktAn } from '../schalterDirekt.js'
import { torLaden, kurzSpur } from './woche.js'
import { glockeLesen } from '../hilfe/innenLauf.js'
import { REST, WIRD } from '../oeffnen.js'
import { zeugeNeu } from '../frisch.js'
import { davorVon, worteFuer } from '../hilfe/luecke.js'
const kv = (...k) => k.map((x) => 'app_state#' + (/^(app|plan):/.test(x) ? x : 'state:' + x))
const ABWESEND = kv('antraege'), VERTRETUNG = ['zwilling_profil_traeger', 'zwilling_vertretung', 'tagesbericht_fenster', 'tagesbericht_tage', ...ABWESEND]
const FUNKTIONEN = ['tagesbericht_ablaeufe', 'tagesbericht_funktionen', 'tagesbericht_funktion_abteilungen', 'tagesbericht_zuordnungen', 'tagesbericht_absagen']
const MOTOR = ['netz_motor_stufen', 'netz_motor_einstellungen', 'netz_motor_vorgaenge', 'netz_motor_aktionen', 'netz_steuerung_versionen', 'netz_signal_schwellen', 'netz_echt_alles', 'netz_echt_entscheidung', 'netz_eskalation_ketten']
/** Les droits et les clés : tout se relit. */
export const FUER_ALLE = ['app_config', 'role_permissions', 'rechte_je_konto', 'zwilling_vertretung_recht']
/** Par source de l'app, les tables et les clés dont SA réponse dépend (relevé dans les fonctions de la base, 23.12. ; gleich.mjs le redit). Une source absente d'ici est toujours relue. */
export const HAENGT_AN = {
  soll: ['zwilling_soll'],
  regler: [...VERTRETUNG, ...kv('koordination'), 'tagesbericht_ablaeufe', 'zwilling_autonomie', 'zwilling_frist', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_regler_verlauf', 'zwilling_selbststaendigkeit', 'zwilling_szenario'],
  selbst: ['netz_motor_stufen', 'zwilling_autonomie', 'zwilling_katalog', 'zwilling_schutz_regler', 'zwilling_selbststaendigkeit'],
  autonomie: ['zwilling_autonomie', 'zwilling_autonomie_messung', 'zwilling_katalog', 'zwilling_selbststaendigkeit'],
  meinZwilling: [...VERTRETUNG, ...FUNKTIONEN, ...kv('ketten', 'koordination'), 'tagesbericht_auftraege', 'tagesbericht_auftrag_empfang', 'tagesbericht_signale', 'zwilling_fakten', 'zwilling_katalog', 'zwilling_selbststaendigkeit'],
  dossiers: [...kv('ketten', 'koordination'), 'tagesbericht_ablaeufe', 'tagesbericht_funktionen'],
  modelle: ['tagesbericht_ablaeufe'],
  leitstand: ['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen', 'zuweisungen', 'zwilling_soll', 'zwilling_fakten', 'zwilling_frist', 'zwilling_kette_woche', 'zwilling_messung_geste', 'zwilling_szenario', 'push_subscriptions', 'ln_mail_einstellungen', 'client_fehler_zaehler',
    ...kv('plan:*', 'app:stammdaten', 'ln', 'ist', 'durchfuehrung', 'anwesen', 'monatsabschluss', 'koordination', 'nachtraege', 'projekte', 'rechnreg', 'rechnungzuordnung', 'sonstige_antraege',
      'conf', 'conf2', 'antraege', 'fuelreq', 'notation', 'fuhrpark', 'nichtkonformitaeten', 'material', 'unterkunft', 'unterkunft_vertraege', 'fahrgemeinschaften')],   // Ersatz lit les réponses ; les Messungen, le reste de cette ligne
  eskalation: ['netz_eskalation_ketten', 'netz_eskalation_versionen', 'netz_motor_einstellungen', 'netz_steuerung_versionen', 'netz_echt_alles', 'tagesbericht_ablaeufe', 'tagesbericht_funktionen'],
  draehte: ['tagesbericht_draht_entscheidungen'],
  netzVerlauf: [...VERTRETUNG, ...FUNKTIONEN, ...MOTOR, ...kv('ketten', 'koordination'), 'tagesbericht_netz_vorschlaege'],
  verteilung: [...VERTRETUNG, 'zwilling_katalog'],
  ereignisStarts: [...FUNKTIONEN, 'n3_ereignis_start', 'netz_motor_vorgaenge', 'tagesbericht_netz_vorschlaege'],
  katalog: [...VERTRETUNG, 'zwilling_katalog', 'zwilling_katalog_verlauf'],
  verteilungLesung: ['netz_profil_verteilung_versionen', 'tagesbericht_ablaeufe', 'tagesbericht_funktionen'],
}
const TOR = kv('conf', 'conf2'), STAMM = kv('app:stammdaten')
/** Les sources à relire après ces changements ; null = toutes. `unklar` : celles qui n'étaient pas (bien) lues la dernière fois. */
export function zuLesen(alle, geaendert, unklar = []) {
  if (!geaendert || geaendert.some((y) => FUER_ALLE.some((x) => trifft(x, y)))) return null
  return alle.filter((n) => unklar.includes(n) || !HAENGT_AN[n] || geaendert.some((y) => HAENGT_AN[n].some((x) => trifft(x, y))))
}

/** Ces clés jugent l'argent, les Nachweise et les demandes, pas le plan : à la première ouverture, une seule d'elles tombée ne ferme plus la ville. Le plan, sa porte (conf, conf2), la
 *  Durchführung (lib/lesungVollstaendig1222.js l'exige) et les Stammdaten, si : sans eux il n'y a pas de semaine à montrer. */
const KOPF = ['state:projekte', 'state:nachtraege', 'state:rechnreg', 'state:rechnungzuordnung'], NICHT_PLAN = new Set([...KOPF, 'state:ist', 'state:ln', 'state:anwesen', 'state:monatsabschluss', 'state:sonstige_antraege'])
/** Rien de la copie de l'appareil ne reste dans la réponse du Leitstand : la source tombée y est `null` (« nicht gelesen »), jamais [] ou 0. null : ces clés-là, on ne sait pas les ôter. */
export function ohneKopie(L, tot) {
  if (!L || typeof L !== 'object' || !tot.length || !tot.every((k) => NICHT_PLAN.has(k))) return null
  const da = (k) => tot.includes('state:' + k), q = { ...(L.quellen || {}) }, w = { ...(L.wahr || {}) }, neu = { ...L, quellen: q, wahr: L.wahr ? w : L.wahr }, weg = []
  if (tot.some((k) => KOPF.includes(k))) { neu.projekte = null; neu.lvMeldungen = null; for (const n of ['lv_erschoepft', 'ausser_lv', 'wirtschaft']) if (n in q) q[n] = undefined }
  if (da('sonstige_antraege') && 'vorschuss' in q) q.vorschuss = undefined
  if (da('ist')) { neu.istState = null; w.ist = null; weg.push('ist') }
  if (da('anwesen')) { w.anwesen = null; weg.push('anwesen') }
  if (da('monatsabschluss')) w.abschluss = null
  if (da('ln')) { neu.lnState = null; weg.push('ln') }
  if (weg.length) neu.gefallen = [...new Set([...(L.gefallen || []), ...weg])]   // lib/lesungVollstaendig1222.js#ohneHalbeNachweise : une preuve manque, aucune ne juge
  return neu
}
/** Le magasin de l'app pour le Leitstand : une lecture tombée rend `null`, pas la copie de l'appareil (les croix LN des semaines se calculent avec). */
async function porteOhneKopie() {
  const [storage, planung, dates, lvCockpit] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../data/repositories/planung.js'), import('../../../../lib/dates.js'), import('../../../projekte/lvCockpit.js')])
  return { storage: { ...storage, sGet: async (k, fb) => { const aus = {}, w = await storage.sGet(k, fb, aus); return aus.gefallen ? null : w } }, planung, dates, lvCockpit }
}

/** La table des lecteurs de l'app, sans ses deux gestes d'écriture. */
export async function leserOhneSchreiben(K, bild = null) {
  const [{ LESER }, { haltendeLeser, QUELLE_NAME, quellenHaltenAn, quellenStand }, { warumNull }, { leitstandLesen, leitstandPorten }, { leitstandVorziehen }, { meinZwillingProfilLesen }, { schlangeSchirmeAn }, { tagesberichtRepository }, { vorabGesperrt, bueroSitzung }] = await Promise.all([
    import('../../../planspiel1215/host/quellen.js'), import('../../../planspiel1215/host/plan1222/quellen/halten.js'), import('../../../planspiel1215/host/plan1222/quellen/warum.js'), import('../../../zwillingRegler/leitstand/laden.js'), import('../../../planspiel1215/host/schnell1222.js'),
    import('../../../zwillingRegler/q2/meinZwillingProfil.js'), import('../../../zwillingRegler/q2/useSchlange.js'), import('../../../tagesbericht/repository.js'), import('../../../zwillingRegler/freigabe1216.js')])
  const meinRein = { meinZwillingLesen: () => tagesberichtRepository.meinZwillingLesen(), async meinZwillingProfilLesen() { const { data, error } = await K.sb.rpc('zwilling_mein_zwilling_profil_lesen', {}); return error ? { fehler: String(error.message || 'nicht gelesen'), code: error.code || '' } : data } }
  const eigene = haltendeLeser({
    leitstand: async ({ profil, heute }) => { const M = await porteOhneKopie(); return leitstandLesen(heute, { profil, vorziehen: Object.assign((x) => leitstandVorziehen(x), { module: () => M }), porten: { ...leitstandPorten(), vorwarnungMelden: null }, ...(bild ? { bild } : {}) }) },
    meinZwilling: () => (vorabGesperrt('tagesbericht_mein_zwilling_lesen', {}, bueroSitzung) || !schlangeSchirmeAn() ? meinRein.meinZwillingLesen() : meinZwillingProfilLesen(meinRein)),
  }, warumNull)
  return { leser: { ...LESER, ...eigene }, warumNull, QUELLE_NAME, quellenHaltenAn, quellenStand }
}

/** Ce que la première image prend (relevé source par source au banc : sans les autres, D1, D2, Z_kern et leurs maisons sont les mêmes, valeur par valeur). */
export const BILD = Object.freeze(['leitstand', 'dossiers'])
/** → { Q, offen } : `offen` = la lecture entière, encore en route ; ses sources valent null jusque-là. Une source de l'image manque, ou tout est déjà là : la lecture entière, comme avant. */
export async function ersteSicht(K, frueh, leser, lesen) {
  const dossiers = Promise.resolve().then(() => leser.dossiers({ profil: K.profil, heute: K.heute })); dossiers.catch(() => {})
  const voll = lesen({ ...leser, dossiers: () => dossiers }); voll.catch(() => {})
  const bild = Promise.all([frueh, lesen({ dossiers: () => dossiers })]).then(([leitstand, Q]) => (leitstand && Q.dossiers != null ? { Q: { ...Object.fromEntries(Object.keys(leser).map((n) => [n, null])), ...Q, leitstand }, offen: voll } : null))
  return (await Promise.race([voll.then((Q) => ({ Q })), bild])) || { Q: await voll }
}

/** Le second temps, quand quelque chose a changé entre-temps : la lecture en route, plus les sources touchées, relues. */
export async function restUndNeues(voll, leser, geaendert, lesen) {
  const nur = zuLesen(Object.keys(leser), geaendert); if (!nur) return { Q: await lesen(leser) }
  const [Q, neu] = await Promise.all([voll, nur.length ? lesen(Object.fromEntries(nur.map((n) => [n, leser[n]]))) : {}]); return { Q: { ...Q, ...neu } }
}

export const teil = {
  name: 'quellen', eilig: true, sagtSelbst: 'rpc', braucht: [], liefert: ['Q', 'ST', 'I', 'IQ', 'QSTAND'],
  tabellen: [REST, ...new Set([...FUER_ALLE, ...Object.values(HAENGT_AN).flat(), ...TOR, ...STAMM])],
  // l'heure de la lecture n'est pas un changement ; la porte de confirmation et la Durchführung, posées dans l'app, en sont un
  egal: ['Q.leitstand.stand', 'Q.leitstand.messung.seit', 'Q.leitstand.soll.gelesen_am', 'Q.meinZwilling.schlange.gelesen_am', 'Q.soll.gelesen_am', 'Q.verteilung.gelesenAm'],
  spur: (K) => K.quellenSpur || '',
  // une source tombée ou gardée d'avant est redemandée, elle seule (zuLesen) ; un refus, une clé éteinte ou une fonction absente ne changent pas d'eux-mêmes
  nochmal: (r) => (r.QSTAND || []).some((x) => ['fehler', 'langsam', 'offline'].includes(x.grund)),
  // `welle` (wellen.js, première vague) : le Leitstand seul, il porte le plan ; les autres sources gardent leur réponse jusqu'au passage entier, qui suit
  async rechne(K, { geaendert = null, alt = null, welle = false, gefallen = () => [], luecke = () => {} } = {}) {
    const sicht = sichtDesPasses(K).catch(() => null)   // tombée : rien n'est su, les sources se lisent quand même ; part tout de suite, attendue à la fin : ce que le serveur donne à cette personne
    glockeLesen(K).catch(() => {})   // la cloche ne dépend de rien d'ici ; les maisons l'attendent ensuite
    // 24.12 (Z1) : à la première ouverture la ville n'attend que ses sources à elle ; les autres sont en route, et le second temps (REST) les prend là, sans rien relire
    const halb = !!alt && alt.QSTAND.some((x) => x.quelle === 'rest'), rest0 = halb && K.erst !== true && 'quellenRest' in K ? K.quellenRest : null; K.quellenRest = null
    // une clé est tombée au premier temps, ou pendant que la suite était en route : tout se relit, la copie de l'appareil ne revient pas par là
    const heil = () => !rest0.tot.length && !rest0.zeuge.fuer(teil, 0).length, rest = rest0 && heil() && (await rest0.voll.then(heil, () => false)) ? rest0 : null
    if (alt && !halb && geaendert && geaendert.every((y) => y === REST)) return alt
    // le premier temps n'a pas de suite en route (moteur arrêté entre les deux) : tout se lit ; quelque chose a changé pendant qu'elle était en route : ces sources-là sont relues
    const anders = rest && geaendert ? geaendert.filter((y) => y !== REST) : []
    let gib = null; const frueh = K.erst === true && !alt ? new Promise((ok) => { gib = ok }) : null, zeuge = frueh ? zeugeNeu() : null   // zeuge : ce qui tombe tant que la suite est en route, aussi entre les deux temps
    const [{ quellenLesen }, I, w] = await Promise.all([import('../../../planspiel1215/host/quellen.js'), import('../../../planspiel1215/host/innen.js'), leserOhneSchreiben(K, gib)])
    // après un changement : seulement les sources qui en dépendent, et celles qui n'étaient pas lues ; les autres gardent leur réponse
    const nur = alt && !halb ? zuLesen(Object.keys(w.leser), geaendert, alt.QSTAND.filter((x) => x.zustand !== 'kein_recht' && x.zustand !== 'aus').map((x) => (x.quelle === 'durchfuehrung' ? 'leitstand' : x.quelle)))?.filter((n) => !welle || n === 'leitstand') ?? null : null, neu = nur ? Object.fromEntries(nur.map((n) => [n, w.leser[n]])) : w.leser
    // la porte de confirmation d'abord en place : sans elle « bestätigt » se calcule faux ; elle tombe, le reste se lit quand même
    const lesen = (leser) => quellenLesen({ profil: K.profil, heute: K.heute, leser })
    const [{ Q: Q1, offen = null }, tor, ST] = rest && !anders.length ? [{ Q: await rest.voll }, rest.tor, rest.ST] : await Promise.all([frueh ? ersteSicht(K, frueh, neu, lesen) : rest ? restUndNeues(rest.voll, neu, anders, lesen) : lesen(neu).then((Q) => ({ Q })), torLaden(K).then((t) => t, (e) => ({ e })), !nur || geaendert.some((y) => trifft(STAMM[0], y)) || !alt.ST.mitarbeiter ? I.innenStammdatenLesen() : alt.ST])
    const Q = nur ? { ...alt.Q, ...Q1 } : Q1, tot = gefallen()
    // première ouverture : ce qui est lu se montre ; avec une lecture d'avant, le Teil échoue comme hier et la ville garde la sienne ; le second temps appartient encore à la première ouverture
    if (tot.length && (halb || !davorVon(K, 'Q').wert)) { const L = ohneKopie(Q.leitstand, tot); if (L) { Q.leitstand = L; luecke(tot, { worte: worteFuer(tot), seit: null }) } }
    if (zeuge) { if (offen) offen.finally(() => zeuge.halt()).catch(() => {}); else zeuge.halt() }
    if (offen) K.quellenRest = { voll: offen, tor, ST, tot, zeuge }
    // « Durchgeführt » se compte dans toute l'app par un état que seul l'écran de la Durchführung pose : sans lui, une maison dirait 0 au lieu de 3 (K9)
    const durch = Q.leitstand && Q.leitstand.wahr && Q.leitstand.wahr.durch
    if (durch) (await import('../../../../lib/woche.js')).setDurchfuehrung(durch)
    K.quellenSpur = `${tor.spur || '-'}|${kurzSpur(durch || null)}`
    const IQ = I.innenQuellen(Q, { stammdatenMitarbeiter: ST.mitarbeiter || null, baustellenNamen: ST.carnet || null, an: direktAn })
    // ce qui manque, ou ne tient que par sa dernière valeur : dit avec son motif et, s'il y en a une, l'heure de cette valeur
    const gut = ['gelesen', 'leer'], stand = w.quellenHaltenAn() ? new Map(w.quellenStand().map((s) => [s.quelle, s])) : new Map()
    const QSTAND = Object.keys(w.leser).map((n) => {
      if (offen && !BILD.includes(n)) return null
      const s = stand.get(n); if (s) return gut.includes(s.zustand) ? null : { quelle: n, name: s.name, zustand: s.zustand, grund: s.grund, gelesenAm: s.gelesenAm || null, ...(s.teile ? { teile: s.teile } : {}) }
      if (Q[n] != null) return null
      const m = w.warumNull(n, K.profil); return { quelle: n, name: w.QUELLE_NAME[n] || 'Weitere Daten', zustand: m ? m.zustand : 'nicht_gelesen', grund: m ? m.grund : 'fehler', gelesenAm: null }
    }).filter(Boolean)
    if (offen) QSTAND.push({ quelle: 'rest', name: 'Regeln und Kataloge', zustand: 'wird', grund: WIRD, gelesenAm: null })
    if (!durch && !QSTAND.some((x) => x.quelle === 'leitstand')) QSTAND.push({ quelle: 'durchfuehrung', name: 'Durchführung', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null })
    if (tor.e) QSTAND.push({ quelle: 'bestaetigung', name: 'Bestätigungen der Schichten', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null })
    // la somme de la paie déposée par Baustelle est à la direction seule (AFFECTATION-1223, COORD2) : aux autres profils, les lecteurs des maisons ne la demandent pas
    if (!LEITUNG.includes(K.wer ?? K.profil) && IQ && typeof IQ === 'object') { IQ.ohneLohnSumme = true; if (liestAlles(K.wer ?? K.profil)) IQ.allesLesen = true }   // « alles lesen » : Kosten und Erlös je Projekt ; ohne die Lohnsumme steht dort « Kosten unvollständig »
    if (IQ && typeof IQ === 'object') { const R = await sicht, mehr = leseMehr(K.wer ?? K.profil); if (R && R.geprueft) IQ.serverSicht = R.sicht; if (mehr.length) IQ.mehrAnsichten = mehr }
    return { Q, ST, I, IQ, QSTAND }
  },
}
