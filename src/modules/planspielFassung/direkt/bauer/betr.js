// PLANSPIEL-FASSUNG, DIRECT · Bauer « betr » (script d'origine : bauer/betrieb-bauen.py) → Z_betr, die BETRIEBSWERTE :
// ce avec quoi l'app calcule et rappelle toute seule, chaque valeur à côté du standard de l'app. Lecture seule.
//  . les standards viennent du code de l'app, ils ne sont pas recopiés ici (sauf les valeurs de départ d'app_config, qui n'existent
//    que dans supabase/migrations/20260718990000_seed_config.sql) ;
//  . une source non lue fait dire « nicht gelesen » à SES lignes (état 7), sans toucher aux autres et sans devenir un standard ;
//  . le Lohn n'est ni lu ni montré : seules les clés nommées dans CFG_STD sont demandées avec leur valeur.
import { magasin } from '../schluessel.js'
import { ENTSCHEIDUNG_PARAMETER_STANDARD, AUSWAHL_GRUENDE, auswahlGruendeVon, nieKandidatVon } from '../../../unterkunft/entscheidung.js'
import { TANK_PRUEFUNG_STANDARD, TANK_PARAM_TEXT } from '../../../unterkunft/tankgeld.js'
import { monatsKostenAm } from '../../../unterkunft/logic.js'
import { WEG_TOLERANZ_STANDARD, wegToleranzWert } from '../../../kraftstoff/wegToleranz.js'
import { DOKUMENT_REGEL_STANDARD, dokumentRegel } from '../../../verwaltung/logic.js'
import { euro } from '../../../../lib/format.js'
import { FIN_DEF } from '../../../../lib/geld.js'
import { DROLE_LABEL } from '../../../../lib/roles.js'
import { berlin } from '../kontext.js'

const NG = 'nicht gelesen'
export const ZUST = ['Wie der Standard der App', 'Eigener Wert des Betriebs', 'Ohne Wert', 'Auffällig: bitte prüfen', 'Zwei Stellen, zwei Werte', 'Im Lohnbereich', 'Annahme der Probe']
export const ZUST_NG = 'Nicht gelesen'   // 8. Zustand (7), nur in der Liste, wenn eine Quelle fehlt
const UK_STD = { ...ENTSCHEIDUNG_PARAMETER_STANDARD, ...TANK_PRUEFUNG_STANDARD }
// Startwerte der Datenbank (seed_config.sql)
const CFG_STD = {
  deadline_bestaetigung_h: 24, ln_eskalation_ablehnungen: 2, ln_eskalation_rolle: 'teamleiter', kraftstoff_verbrauch_auto_l100: 8, kraftstoff_verbrauch_bus_l100: 12, kraftstoff_preis_eur_l: 2,
  tankbeleg_erinnerung_tage: 14, erinnerung_stufen_intervall_h: 12, pausenregeln: [{ ab_h: 5, pause_min: 30 }, { ab_h: 9, pause_min: 45 }, { ab_h: 10, pause_min: 60 }],
  arbzg: { ruhezeit_h: 11, max_stunden_tag: 10, ziel_stunden_woche: 40 }, urlaub_uebertrag_verfall: '03-31', zuverlaessigkeit_start: 100, bewertung_delta_stellungnahme: -5,
}
const CFG_WERTE = [...Object.keys(CFG_STD), 'marge_ziel']
// lib/lohn.js, normStamm (dort als `??` geschrieben, nicht als Konstante)
const SD_STD = { istToleranz: 15, urlaubTage: 25, preis: 2 }
const LOHN_KEYS = ['zuschlaege', 'ausfall_bezahlt_mit_zuschlaegen']
const TECHNIK_KEYS = ['read_from', 'kv_spiegel', 'edge_backfill_streng', 'schreib_quittung', 'kollision_spur', 'pose:c2_draehte_ja_1221', 'dispo:import_namen']
export const SCHLUESSEL = { uk: 'state:unterkunft_entscheidung_regeln', sd: 'app:stammdaten', fin: 'state:finanzen', not: 'state:notation', fuel: 'state:fuelreq', haus: 'state:unterkunft', vertrag: 'state:unterkunft_vertraege' }
/** Les tables de droits, comptées. `offen: false` : le serveur les ferme à toute session (revoke … from authenticated) ; les demander ne
 *  donnerait que des refus 403 à chaque passage. Elles sont donc dites « nicht gelesen », jamais 0. */
export const RECHTE = [
  { t: 'Ansichten je Recht', tabellen: ['ansicht_rechte'], offen: true },
  { t: 'Leserechte', tabellen: ['app_state_lesematrix', 'app_state_lese_rest'], offen: false },
  { t: 'Schreibrechte', tabellen: ['app_state_schreibmatrix', 'app_state_schreibmatrix_ergaenzung'], offen: false },
  { t: 'Teilrechte', tabellen: ['app_state_teilrecht'], offen: false },
  { t: 'Bereiche je Profil: Standard', tabellen: ['app_state_bereich_standard'], offen: false },
  { t: 'Bereiche je Profil: eigene Abweichungen', tabellen: ['app_state_bereich_override'], offen: false },
  { t: 'Feldgruppen', tabellen: ['app_state_feldgruppe', 'app_state_feldprojektion'], offen: false },
]
// Für die Zeilen gelesene Quellen und wie sie in einem Satz heißen
const QUELLE = { uk: 'Regeln der Unterkunft', sd: 'Stammdaten', fin: 'Finanzen', not: 'Bewertung', fuel: 'Kraftstoff', cfg: 'Datenbankwerte', haus: 'Unterkunft' }

const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
const L = (x) => (Array.isArray(x) ? x : [])
/** Deutsche Zahl, ohne die Umgebung zu fragen (gleich in jedem Browser). */
export function z(v, n = null) {
  if (v == null || v === '') return ''
  if (typeof v === 'boolean') return v ? 'ja' : 'nein'
  const f = Number(v); if (!Number.isFinite(f)) return ''
  const s = f.toFixed(n == null ? (Number.isInteger(f) ? 0 : Number(f.toFixed(1)) === f ? 1 : 2) : n), [g, k] = s.split('.')
  return g.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (k ? ',' + k : '')
}
/** JJJJ-MM-TT oder Zeitstempel → TT.MM.JJJJ, der Tag von Berlin. */
export function tag(iso) {
  if (!iso) return ''
  const s = String(iso), ms = s.length > 10 ? Date.parse(s.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')) : NaN
  return (Number.isFinite(ms) ? berlin(ms).tag : s.slice(0, 10)).split('-').reverse().join('.')
}
const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

/** Bekannte Entfernungen (einfache Fahrt): je bekannter Person und Baustelle die mittlere aus den Tankanfragen (Regel von welt-bauen.py). */
export function entfernungen(anfragen, personen, baustellen) {
  const bs = new Map(L(baustellen).map((n, i) => [String(n).toLowerCase(), i])), ma = new Set(personen), paar = new Map()
  for (const d of L(anfragen)) {
    const b0 = L(d && d.baustellen)[0], km = d && d.kmEinfach; if (b0 == null || km == null || !(+km > 0) || !ma.has(d.maId)) continue
    const b = bs.get(String(typeof b0 === 'object' ? b0.baustelle : b0).trim().toLowerCase()); if (b == null) continue
    const k = d.maId + '|' + b; if (!paar.has(k)) paar.set(k, []); paar.get(k).push(+km)
  }
  return [...paar.values()].map((l) => Number(median(l).toFixed(1)))
}

/**
 * Le calcul pur. `q` : { stand, uk, ukAm, sd, fin, not, fuel, haus, personen, baustellen, cfg: Map key → { value, geaendert_am }, cfgKeys, rechte: { tabelle → n } } ;
 * une source `null` n'a pas été lue ; `{}` a été lue et ne contient rien (l'app travaille alors avec ses standards).
 */
export function betrBauen(q) {
  const da = { uk: !!q.uk, sd: !!q.sd, fin: !!q.fin, not: !!q.not, fuel: !!q.fuel, haus: !!q.haus, cfg: !!q.cfg }
  const UK = { ...UK_STD, ...Object.fromEntries(Object.entries(obj(q.uk)).filter(([, v]) => v !== undefined)) }, SD = obj(q.sd), FIN = { ...FIN_DEF, ...obj(q.fin) }, NOT = obj(q.not)
  const cfg = (k) => (q.cfg && q.cfg.has(k) ? q.cfg.get(k).value : null), cfgSeit = (k) => (q.cfg && q.cfg.has(k) ? tag(q.cfg.get(k).geaendert_am) : ''), cfgDa = (k) => da.cfg && q.cfg.has(k)
  const seitUk = tag(obj(q.uk).bestaetigtAm || q.ukAm)
  const gr = [], gi = {}, w = [], offen = new Set()
  const gruppe = (id, titel, haus, satz = '') => { gi[id] = gr.length; gr.push([id, titel, haus, satz]) }
  const zeile = (id, g, name, wert, std, zust, folge = '', seit = '', kern = null) => w.push([id, gi[g], name, wert, std, zust, folge, seit, kern])
  /** Une ligne qui dépend de sources : si l'une n'est pas lue, la ligne le dit et le standard reste à côté. */
  const E = (von, id, g, name, std, fn, kern = null) => {
    const fehlt = L(von).filter((x) => (x.startsWith('cfg:') ? !cfgDa(x.slice(4)) : !da[x])).map((x) => QUELLE[x.split(':')[0]])
    if (fehlt.length) { for (const f of fehlt) offen.add(f); return zeile(id, g, name, NG, std, 7, `Bei der letzten Lesung nicht gelesen: ${[...new Set(fehlt)].join(', ')}.`, '', kern && { ...kern, app: null }) }
    const [wert, zust, folge = '', seit = '', app] = fn(); zeile(id, g, name, wert, std, zust, folge, seit, kern && { k: kern.k, app: app === undefined ? null : app, std: kern.std === undefined ? app : kern.std, e: kern.e })
  }
  const gleich = (a, b) => (a === b ? 0 : 1), auff = (v, s) => v != null && !!s && v >= 3 * s

  // ---- bekannte Entfernungen ----
  const kmDa = da.fuel && da.sd, KM = kmDa ? [...entfernungen(q.fuel.anfragen, L(q.personen), L(q.baustellen)), ...L(q.wege)] : [], KMMAX = KM.length ? Math.max(...KM) : null
  const abKm = (g) => KM.filter((k) => k >= g).length, kmSatz = !kmDa ? ' Die bekannten Entfernungen sind nicht gelesen.' : ''

  // ================= Unterkunft =================
  gruppe('uk1', 'Unterkunft: Wer wird Kandidat', 'unterkunft', 'Ab wann die App für eine Person ein Bett prüft, statt sie jeden Tag fahren zu lassen.')
  const km = UK.kandidatAbKm, kmS = UK_STD.kandidatAbKm, mi = UK.kandidatAbMinuten, miS = UK_STD.kandidatAbMinuten
  E(['uk'], 'uk.kandidatAbKm', 'uk1', 'Kandidat ab (km, einfache Fahrt)', z(kmS) + ' km', () => {
    const a = auff(km, kmS), n = abKm(kmS)
    return [z(km) + ' km', a ? 3 : gleich(km, kmS), a && KM.length ? `Die weiteste bekannte Fahrt ist ${z(KMMAX, 1)} km (${KM.length} bekannte Entfernungen). Ab ${z(km)} km wird über die Entfernung ${abKm(km) === 0 ? 'niemand' : `${abKm(km)} Mal jemand`} Kandidat. Mit dem Standard (${z(kmS)} km) ${n === 1 ? 'wäre es 1 Fahrt' : `wären es ${n} Fahrten`}.` : a ? kmSatz.trim() : '', seitUk, km]
  }, { k: 'bettKm', std: kmS, e: 'km' })
  E(['uk'], 'uk.kandidatAbMinuten', 'uk1', 'Kandidat ab (Minuten, einfache Fahrt)', z(miS) + ' Min.', () => [z(mi) + ' Min.' + (mi >= 600 ? ` (${z(mi / 60)} Std.)` : ''), auff(mi, miS) ? 3 : gleich(mi, miS),
    auff(mi, miS) ? `${z(mi)} Minuten sind ${z(mi / 60)} Stunden für eine einfache Fahrt. Diese Schwelle greift nie. Der Standard der App ist ${z(miS)} Minuten.` : '', seitUk, mi], { k: 'bettMin', std: miS, e: 'Min.' })
  const VK = { oder: 'eine Schwelle reicht (km oder Minuten)', und: 'beide Schwellen (km und Minuten)' }
  E(['uk'], 'uk.kandidatVerknuepfung', 'uk1', 'Schwellen verknüpfen', VK[UK_STD.kandidatVerknuepfung], () => [VK[UK.kandidatVerknuepfung] || NG, gleich(UK.kandidatVerknuepfung, UK_STD.kandidatVerknuepfung), '', seitUk])
  E(['uk'], 'uk.mindestTageInFolge', 'uk1', 'Mindestens Tage in Folge', z(UK_STD.mindestTageInFolge) + ' Tage', () => [z(UK.mindestTageInFolge) + ' Tage', gleich(UK.mindestTageInFolge, UK_STD.mindestTageInFolge), '', seitUk])

  const GT = { entfernung: 'Entfernung oder Fahrzeit über der Schwelle', kosten: 'Fahrtkosten aus den eigenen Tankanfragen', strecke: 'Gemessene Strecke (Hand, Matrix oder Tankanfrage)', ruhezeit: 'Ruhezeit unter 11 Std. zwischen zwei Schichten, wenn er nicht in der Nähe wohnt', schaetzung: 'Entfernung nach Postleitzahl geschätzt, wenn er nicht in der Nähe wohnt' }
  const AG = auswahlGruendeVon(UK), an = AUSWAHL_GRUENDE.filter((k) => AG[k]), nurEntf = an.length === 1 && an[0] === 'entfernung' && auff(km, kmS) && auff(mi, miS)
  gruppe('uk2', 'Unterkunft: Aus welchem Grund die automatische Prüfung auswählt', 'unterkunft', !da.uk ? 'Welche Gründe an sind: nicht gelesen.' : nurEntf ? 'Nur der Grund „Entfernung oder Fahrzeit“ ist an, und seine Schwellen sind unerreichbar: Die automatische Prüfung wählt so niemanden aus. Von Hand lässt sich weiter jede Person eintragen.' : `${an.length} von ${AUSWAHL_GRUENDE.length} Gründen sind an.`)
  for (const k of AUSWAHL_GRUENDE) E(['uk'], 'uk.grund.' + k, 'uk2', GT[k] || k, 'an', () => [AG[k] ? 'an' : 'aus', AG[k] ? 0 : 1, AG[k] ? '' : 'Ausgeschaltet: Aus diesem Grund wählt die automatische Prüfung niemanden aus.', seitUk])
  const nie = nieKandidatVon(UK)
  E(['uk'], 'uk.nieKandidat', 'uk2', 'Nie automatisch auswählen', 'niemand ausgeschlossen', () => [!nie.length ? 'niemand ausgeschlossen' : nie.length === 1 ? '1 Person ausgeschlossen' : `${nie.length} Personen ausgeschlossen`, nie.length ? 1 : 0, '', seitUk])

  gruppe('uk3', 'Unterkunft: Hinweise aus Tankgeld und Ruhe', 'unterkunft', 'Wann die App darauf hinweist, dass tägliches Fahren zu teuer oder zu anstrengend wird.')
  for (const [k, e] of [['tankAufmerksamkeitAbEuro', ' €'], ['tankAufmerksamkeitAbTagen', ' Tage'], ['tankHochAbEuro', ' €'], ['ruheHinweisAbTagenInFolge', ' Tage'], ['ruheMitfahrerFaktor', '']]) {
    const v = UK[k], s = UK_STD[k], a = auff(v, s)
    E(['uk'], 'uk.' + k, 'uk3', TANK_PARAM_TEXT[k].replace(/ \(Entscheidung \d+\)$/, ''), z(s) + e, () => [z(v) + e, a ? 3 : gleich(v, s), a ? `${z(v / s)}-mal so hoch wie der Standard der App (${z(s)}${e}). Der Hinweis kommt so fast nie.` : '', seitUk])
  }

  gruppe('uk4', 'Unterkunft: Entscheidung', 'unterkunft')
  E(['uk'], 'uk.empfehlungAbErsparnisProzent', 'uk4', 'Empfehlung ab Ersparnis (%)', z(UK_STD.empfehlungAbErsparnisProzent) + ' %', () => [z(UK.empfehlungAbErsparnisProzent) + ' %', gleich(UK.empfehlungAbErsparnisProzent, UK_STD.empfehlungAbErsparnisProzent), '', seitUk])
  const mp = UK.maxProNachtEuro
  E(['uk'], 'uk.maxProNachtEuro', 'uk4', 'Höchstpreis pro Nacht', 'kein Höchstpreis', () => [mp == null ? 'kein Höchstpreis' : z(mp, 2) + ' €', mp == null ? 0 : 1, mp == null ? 'Die App erfindet keinen Höchstpreis. Leer heißt: Es gibt keine Obergrenze.' : '', seitUk])
  E(['uk'], 'uk.entscheidungsVorlaufTage', 'uk4', 'Vorlauf für die Entscheidung (Tage)', z(UK_STD.entscheidungsVorlaufTage) + ' Tage', () => [z(UK.entscheidungsVorlaufTage) + ' Tage', gleich(UK.entscheidungsVorlaufTage, UK_STD.entscheidungsVorlaufTage), '', seitUk])
  E(['uk'], 'uk.zimmerTeilenErlaubt', 'uk4', 'Zimmer teilen erlaubt', z(UK_STD.zimmerTeilenErlaubt), () => [z(!!UK.zimmerTeilenErlaubt), gleich(!!UK.zimmerTeilenErlaubt, UK_STD.zimmerTeilenErlaubt), '', seitUk])

  gruppe('uk5', 'Unterkunft: Fahrtkosten', 'unterkunft', 'Womit die App die tägliche Fahrt gegen ein Bett rechnet.')
  const FR0 = 'keine eigene Regel: Tankgeld mit den Werten aus Kraftstoff', FR = { tankgeld: 'Tankgeld (Verbrauch × Preis)', km_satz: 'Kilometersatz' }
  E(['uk'], 'uk.fahrtRegel', 'uk5', 'Regel der Fahrtkosten', FR0, () => [!UK.fahrtRegel ? FR0 : FR[UK.fahrtRegel] || NG, UK.fahrtRegel ? 1 : 0, '', seitUk])
  for (const [k, t, e] of [['kmSatzEuro', 'Kilometersatz (€ je km)', ' €'], ['verbrauchL100', 'Verbrauch (l je 100 km)', ' l'], ['preisEurL', 'Kraftstoffpreis (€ je l)', ' €']]) {
    const v = UK[k]
    E(['uk'], 'uk.' + k, 'uk5', t, 'leer', () => [v == null ? (k === 'kmSatzEuro' ? 'leer: wird nur für die Regel „Kilometersatz“ gebraucht' : 'leer: Es gilt der Wert aus Kraftstoff') : z(v, 2) + e, v == null ? 0 : 1, '', seitUk])
  }
  E(['uk'], 'uk.weitereFahrtkostenEuro', 'uk5', 'Weitere Fahrtkosten (€)', z(UK_STD.weitereFahrtkostenEuro, 2) + ' €', () => [z(UK.weitereFahrtkostenEuro || 0, 2) + ' €', gleich(UK.weitereFahrtkostenEuro || 0, UK_STD.weitereFahrtkostenEuro), '', seitUk])
  E(['uk'], 'uk.sucheBasisUrl', 'uk5', 'Adresse der Suche nach Unterkünften', 'leer', () => [UK.sucheBasisUrl ? 'eingetragen' : 'leer', UK.sucheBasisUrl ? 1 : 0, UK.sucheBasisUrl ? '' : 'Leer heißt: Die App sucht und bucht nicht selbst.', seitUk])

  // ================= Kraftstoff =================
  gruppe('kr', 'Kraftstoff', 'kraftstoff', 'Damit rechnet die App das Tankgeld einer Fahrt: Kilometer × Umweg × Verbrauch × Preis.')
  const vA = cfg('kraftstoff_verbrauch_auto_l100'), vB = cfg('kraftstoff_verbrauch_bus_l100'), pC = cfg('kraftstoff_preis_eur_l'), vS = SD.verbrauch, pS = SD.preis ?? SD_STD.preis, v0 = vS ?? vA, zweiV = vS != null && vA != null && vS !== vA, zweiP = pC != null && +pS !== +pC
  E(['sd', 'cfg:kraftstoff_verbrauch_auto_l100'], 'kr.verbrauchAuto', 'kr', 'Verbrauch Auto (l je 100 km)', z(CFG_STD.kraftstoff_verbrauch_auto_l100) + ' l', () => [z(v0) + ' l', zweiV ? 4 : gleich(v0, CFG_STD.kraftstoff_verbrauch_auto_l100), zweiV ? `In den Stammdaten steht ${z(vS)} l, in der Datenbank ${z(vA)} l.` : '', '', v0], { k: 'verbrauch', std: CFG_STD.kraftstoff_verbrauch_auto_l100, e: 'l' })
  E(['cfg:kraftstoff_verbrauch_bus_l100'], 'kr.verbrauchBus', 'kr', 'Verbrauch Bus (l je 100 km)', z(CFG_STD.kraftstoff_verbrauch_bus_l100) + ' l', () => [z(vB) + ' l', gleich(vB, CFG_STD.kraftstoff_verbrauch_bus_l100), '', cfgSeit('kraftstoff_verbrauch_bus_l100')])
  E(['sd', 'cfg:kraftstoff_preis_eur_l'], 'kr.preis', 'kr', 'Kraftstoffpreis (€ je l)', z(CFG_STD.kraftstoff_preis_eur_l, 2) + ' € (Startwert)', () => [z(pS, 2) + ' €', zweiP ? 4 : gleich(pS, CFG_STD.kraftstoff_preis_eur_l),
    zweiP ? `In den Stammdaten steht ${euro(+pS)}: Damit rechnet die Kraftstoff-Anfrage. In der Datenbank steht daneben noch ${+pC === CFG_STD.kraftstoff_preis_eur_l ? 'der Startwert ' : ''}${euro(+pC)}. Ein Preis an einer Stelle wäre klarer.` : '', '', pS], { k: 'preis', e: '€' })
  const vr = obj(da.fuel && q.fuel.verbrauchRegeln), wt = wegToleranzWert(vr), wtEigen = vr.wegToleranzProzent != null && vr.wegToleranzProzent !== ''
  E(['fuel'], 'kr.wegToleranz', 'kr', 'Umweg auf die Strecke (%)', z(WEG_TOLERANZ_STANDARD) + ' %', () => [z(wt) + ' %', gleich(wt, WEG_TOLERANZ_STANDARD), wtEigen ? '' : 'Kein eigener Wert gespeichert: Es gilt der Standard der App.', wtEigen ? tag(vr.wegToleranzAm) : '', wt], { k: 'toleranz', std: WEG_TOLERANZ_STANDARD, e: '%' })
  E(['sd'], 'kr.fuelBudget', 'kr', 'Budget für Kraftstoff', 'kein Budget gesetzt', () => [SD.fuelBudget ? 'gesetzt' : 'kein Budget gesetzt', SD.fuelBudget ? 1 : 0])
  const C = (k, id, g, name, e = '') => E(['cfg:' + k], id, g, name, z(CFG_STD[k]) + e, () => [z(cfg(k)) + e, gleich(cfg(k), CFG_STD[k]), '', cfgSeit(k)])
  C('tankbeleg_erinnerung_tage', 'kr.tankbelegErinnerung', 'kr', 'Erinnerung an den Tankbeleg nach', ' Tagen')

  // ================= Arbeitszeit, Pausen, Urlaub =================
  gruppe('zeit', 'Arbeitszeit, Pausen und Urlaub', 'verwaltung', 'Die Regeln, nach denen die App Schichten prüft.')
  const pausen = (l) => L(l).map((x) => `ab ${z(x.ab_h)} Std.: ${z(x.pause_min)} Min.`).join(' · '), paare = (l, a, b) => JSON.stringify(L(l).map((x) => [x[a], x[b]]))
  const pr = cfg('pausenregeln'), prS = L(SD.pausenregel), prGleich = !prS.length || paare(pr, 'ab_h', 'pause_min') === paare(prS, 'h', 'min')
  E(['sd', 'cfg:pausenregeln'], 'zeit.pausen', 'zeit', 'Pausenregel', pausen(CFG_STD.pausenregeln), () => [pausen(pr), !prGleich ? 4 : gleich(paare(pr, 'ab_h', 'pause_min'), paare(CFG_STD.pausenregeln, 'ab_h', 'pause_min')), prGleich ? '' : 'In den Stammdaten steht eine andere Pausenregel als in der Datenbank.', cfgSeit('pausenregeln')])
  const az = obj(cfg('arbzg'))
  for (const [k, t] of [['ruhezeit_h', 'Ruhezeit zwischen zwei Schichten'], ['max_stunden_tag', 'Höchste Arbeitszeit am Tag'], ['ziel_stunden_woche', 'Ziel: Stunden in der Woche']]) E(['cfg:arbzg'], 'zeit.' + k, 'zeit', t, z(CFG_STD.arbzg[k]) + ' Std.', () => [az[k] == null ? 'kein Wert' : z(az[k]) + ' Std.', az[k] == null ? 2 : gleich(az[k], CFG_STD.arbzg[k]), '', cfgSeit('arbzg')])
  const it = SD.istToleranz ?? SD_STD.istToleranz, ut = SD.urlaubTage ?? SD_STD.urlaubTage
  E(['sd'], 'zeit.istToleranz', 'zeit', 'Abweichung vom Plan, ab der die Einsatzleitung prüft', z(SD_STD.istToleranz) + ' Min.', () => [z(it) + ' Min.', gleich(it, SD_STD.istToleranz)])
  E(['sd'], 'zeit.urlaubTage', 'zeit', 'Urlaubstage im Jahr', z(SD_STD.urlaubTage) + ' Tage', () => [z(ut) + ' Tage', gleich(ut, SD_STD.urlaubTage)])
  const vf = (s) => (s ? String(s).split('-').reverse().join('.') + '.' : ''), uv = cfg('urlaub_uebertrag_verfall')
  E(['cfg:urlaub_uebertrag_verfall'], 'zeit.urlaubVerfall', 'zeit', 'Übertragener Urlaub verfällt am', vf(CFG_STD.urlaub_uebertrag_verfall), () => [vf(uv), gleich(uv, CFG_STD.urlaub_uebertrag_verfall), '', cfgSeit('urlaub_uebertrag_verfall')])
  const DR = { nur_abgelaufen: 'Nur ein abgelaufener Nachweis sperrt. Ein fehlender sperrt niemanden.', auch_fehlend: 'Ein fehlender und ein abgelaufener Nachweis sperren.' }, dr = dokumentRegel(SD)
  E(['sd'], 'zeit.dokumentRegel', 'zeit', 'Welche Nachweise die Planung sperren', DR[DOKUMENT_REGEL_STANDARD], () => [DR[dr] || 'eigene Regel', gleich(dr, DOKUMENT_REGEL_STANDARD)])

  // ================= Bestätigung, Erinnerung, Weitergabe =================
  gruppe('best', 'Bestätigung, Erinnerung und Weitergabe', 'kommunikation', 'Wie lange die App auf eine Antwort wartet und wann sie weitergibt.')
  C('deadline_bestaetigung_h', 'best.deadline', 'best', 'Frist für die Bestätigung einer Schicht', ' Std.')
  C('erinnerung_stufen_intervall_h', 'best.intervall', 'best', 'Abstand zwischen zwei Erinnerungen', ' Std.')
  C('ln_eskalation_ablehnungen', 'best.lnAblehnungen', 'best', 'Leistungsnachweis: Weitergabe nach so vielen Ablehnungen')
  const ROLLE = { teamleiter: 'Teamleiter', einsatzleiter: 'Einsatzleitung', geschaeftsfuehrung: 'Geschäftsführung', administrator: 'Administrator' }, ro = cfg('ln_eskalation_rolle')
  E(['cfg:ln_eskalation_rolle'], 'best.lnRolle', 'best', 'Leistungsnachweis: Weitergabe an', ROLLE[CFG_STD.ln_eskalation_rolle], () => [ROLLE[ro] || DROLE_LABEL[ro] || 'andere Rolle', gleich(ro, CFG_STD.ln_eskalation_rolle), '', cfgSeit('ln_eskalation_rolle')])

  // ================= Geld =================
  gruppe('geld', 'Geld', 'finanzen', 'Beträge sieht nur die Geschäftsführung. Lohn bleibt außen.')
  const mz = FIN.margeZiel, mzC = cfg('marge_ziel'), kmo = L(FIN.kostenmodell), mpr = Object.keys(FIN.matpreise || {})
  E(['fin', 'cfg:marge_ziel'], 'geld.margeZiel', 'geld', 'Ziel für die Marge (%)', z(FIN_DEF.margeZiel) + ' %', () => [z(mz) + ' %', mz != null && mzC != null && mz !== mzC ? 4 : gleich(mz, FIN_DEF.margeZiel), '', cfgSeit('marge_ziel')])
  E(['fin'], 'geld.kostenmodell', 'geld', 'Kostenmodell (Kosten je Monat, Person oder Stunde)', 'leer', () => [!kmo.length ? 'leer' : kmo.length === 1 ? '1 Zeile' : `${kmo.length} Zeilen`, kmo.length ? 1 : 2, kmo.length ? '' : 'Das Kostenmodell ist leer: Nebenkosten je Person, Monat oder Stunde rechnet die App deshalb nicht mit.'])
  E(['fin'], 'geld.matpreise', 'geld', 'Preise für Material', 'leer', () => [!mpr.length ? 'leer' : mpr.length === 1 ? '1 Preis' : `${mpr.length} Preise`, mpr.length ? 1 : 2, mpr.length ? '' : 'Ohne Preis zählt Material in keiner Kostenrechnung mit.'])

  // ================= Bewertung =================
  gruppe('bew', 'Bewertung', 'qm')
  C('zuverlaessigkeit_start', 'bew.start', 'bew', 'Startwert der Zuverlässigkeit')
  C('bewertung_delta_stellungnahme', 'bew.delta', 'bew', 'Abzug nach einer Stellungnahme')
  E(['not'], 'bew.regeln', 'bew', 'Eigene Regeln der Bewertung', 'keine: Es gelten die Regeln der App', () => [NOT.regeln ? 'eigene Regeln' : 'keine: Es gelten die Regeln der App', NOT.regeln ? 1 : 0])

  // ================= Lohn (ohne Wert gezeigt) =================
  gruppe('lohn', 'Lohn', 'lohn', 'Diese Werte stellst du im Lohnbereich ein. Der Zwilling liest sie nicht.')
  for (const [id, t] of [['zuschlaege', 'Zuschläge'], ['ausfall', 'Bezahlter Ausfall mit Zuschlägen'], ['nachweisSaetze', 'Sätze im Lohnnachweis']]) zeile('lohn.' + id, 'lohn', t, 'im Lohnbereich', '', 5)

  // ================= Annahmen der Probe =================
  gruppe('probe', 'Was die App nicht kennt: Annahmen der Probe', 'chefin', 'Diese Werte gibt es in der App nicht. Die Probe rechnet mit einer offenen Annahme oder sagt „fehlt“.')
  zeile('probe.kmh', 'probe', 'Geschwindigkeit für die Fahrzeit', '60 km/h', '', 6, 'Die App kennt Kilometer, aber keine Fahrzeit. In der Simulation „Geld“ kannst du den Wert ändern.', '', { k: 'kmh', app: null, std: 60, e: 'km/h' })
  const mitPreis = da.haus ? q.haus.mitPreis : 0, rest = 'Kosten mit Übernachtung bleiben „unvollständig“, bis du einen Preis annimmst.'
  if (!da.haus) offen.add(QUELLE.haus)
  zeile('probe.bett', 'probe', 'Preis für eine Nacht in der Unterkunft', 'fehlt', '', 2, (!da.haus ? 'Ob in der App eine Unterkunft mit Preis steht, ist nicht gelesen. ' : !mitPreis ? 'In der App steht keine Unterkunft mit Preis. ' : `In der App ${mitPreis === 1 ? 'hat 1 Unterkunft' : `haben ${mitPreis} Unterkünfte`} Kosten je Monat, aber keinen festen Preis je Nacht. `) + rest, '', { k: 'bett', app: null, std: null, e: '€' })
  zeile('probe.wechsel', 'probe', 'Kosten für einen Fahrzeugwechsel', 'fehlt', '', 2, 'Die App kennt dafür keinen Betrag. Ein Wechsel wird gezählt und als „ohne Betrag“ gezeigt.', '')

  // ---- Technik und Rechte: nur gezählt ----
  const keys = L(q.cfgKeys), bekannt = new Set([...CFG_WERTE, ...LOHN_KEYS, ...TECHNIK_KEYS]), rechte = [], rechteOffen = []
  for (const r of RECHTE) { const n = r.tabellen.map((t) => obj(q.rechte)[t]); if (n.every((x) => typeof x === 'number')) rechte.push([r.t, n.reduce((a, b) => a + b, 0)]); else rechteOffen.push(r.t) }
  const zust = w.some((r) => r[5] === 7) ? [...ZUST, ZUST_NG] : [...ZUST], je = zust.map((_, i) => w.filter((r) => r[5] === i).length)
  return { stand: q.stand, zust, gr, w, technik: q.cfgKeys ? keys.filter((k) => TECHNIK_KEYS.includes(k)).length : null, unbekannt: q.cfgKeys ? keys.filter((k) => !bekannt.has(k)).length : null, rechte, rechteN: rechte.reduce((a, r) => a + r[1], 0), n: w.length, je,
    km: { n: kmDa ? KM.length : null, max: KMMAX, abStd: kmDa ? abKm(kmS) : null, abApp: kmDa && da.uk ? (km ? abKm(km) : 0) : null }, rechteOffen, offen: [...offen] }
}

/** Les lectures. Chaque source tombe seule. */
export async function betrQuellen(K, { lesen } = {}) {
  const [{ baustellenNamenAus }, { mitarbeiterAus }] = await Promise.all([import('../../../planspiel1215/lesen/baustellen.js'), import('../../../planspiel1215/host/innen.js')])
  const stand = lesen || (await import('../../../../lib/storage.js')).sGetStand
  const still = (p) => p.then((x) => x, () => null)
  /** Une clé de l'app : null = pas lue (réseau, session, ou fermée à ce profil) ; {} = lue, rien d'enregistré. */
  const doc = async (key) => {
    const { wert, gefallen } = await stand(key, null); if (gefallen) return null
    if (wert != null) return wert
    const { data, error } = await K.sb.rpc('app_state_lesbar', { p_key: key }); return !error && data === true ? {} : null   // la RLS cache la ligne sans erreur
  }
  const [uk, sd, fin, not, fuel, haus, vertrag, am, keys, werte, ...zahl] = await Promise.all([
    ...Object.values(SCHLUESSEL).map((k) => still(doc(k))),
    still(K.alle('app_state', 'key,updated_at', (q) => q.eq('key', SCHLUESSEL.uk))),
    still(K.alle('app_config', 'key', (q) => q.order('key'))), still(K.alle('app_config', 'key,value,geaendert_am', (q) => q.in('key', CFG_WERTE).order('key'))),
    ...RECHTE.flatMap((r) => r.tabellen.map((t) => still(r.offen ? K.sb.from(t).select('*', { count: 'exact', head: true }).then(({ count, error }) => [t, error || typeof count !== 'number' ? null : count]) : Promise.resolve([t, null])))),
  ])
  if (![uk, sd, fin, not, fuel, keys].some(Boolean)) throw new Error('Betriebswerte: keine Quelle gelesen')
  const cfg = werte && werte.length ? new Map(werte.map((r) => [r.key, r])) : null   // aucune ligne : table fermée à ce profil, pas « sans valeur »
  return {
    stand: `${tag(K.heute)}, ${K.uhr}`, uk, ukAm: am && am[0] ? am[0].updated_at : null, sd, fin, not, fuel, cfg, cfgKeys: keys && keys.map((r) => r.key), rechte: Object.fromEntries(zahl.filter(Boolean)),
    personen: (sd && mitarbeiterAus(sd) || []).map((m) => m.id), baustellen: (sd && baustellenNamenAus(sd)) || [],
    haus: haus && vertrag ? { mitPreis: L(haus.unterkuenfte).filter((u) => monatsKostenAm(u, L(vertrag.vertraege), new Date(K.jetzt)) > 0).length } : null,
  }
}

export const teil = {
  name: 'betr', braucht: [], gern: ['KOSTENWELT'], liefert: ['Z_betr'],
  tabellen: ['app_config', ...magasin(Object.values(SCHLUESSEL)), 'mitarbeiter', 'kraftstoff_kv_eintraege', 'unterkunft_kv_eintraege', 'planung_kv_eintraege', 'notation_kv_eintraege', 'ansicht_rechte'],
  kopieSelbst: Object.values(SCHLUESSEL),   // doc() rend null, la ligne dit « nicht gelesen »
  async rechne(K) { return { Z_betr: betrBauen({ ...(await betrQuellen(K)), wege: L((K.werte && K.werte.get('KOSTENWELT') || {}).kmMatrix).map((x) => x[2]) }) } },
}
