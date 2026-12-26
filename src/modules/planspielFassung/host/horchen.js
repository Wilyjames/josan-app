// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — CE QUI BOUGE DANS LA BASE. Depuis le 05.11.2026 (migration 20261105030400) la base n'annonce plus table par table :
//   ① `app_state_signal`, une ligne par clé changée : la sonnette que l'app a déjà (window.storage.subscribe → { key }), sans la valeur ;
//      les clés sont redites telles quelles (direkt/ressourcen.js#namenAus), les Teile les déclarent (« app_state#state:conf2 ») ;
//   ② les tables du Zwilling : le signal vide du serveur (topic « zwilling »), au plus une relecture par ZWILLING_MS, car lire l'app peut
//      elle-même y écrire : sans cette pause, un passage réveillerait le suivant ;
//   ③ toute autre table ne sonne jamais. Aucun abonnement inutile n'est ouvert : elle est relue toutes les 5 min (STUMM_MS), tout toutes les 30 min.
//   ④ l'app a relu un plan elle-même et l'a trouvé changé (« josan:plan-gelesen », zwillingFolgen/inzwischen.js) : ces clés sonnent tout de suite, même si la base n'a rien dit.
//   ⑤ une personne vient d'enregistrer un réglage depuis la ville (« josan:einstellung-gespeichert », regeln/EinstellenEmpfang.jsx) : les tables des réglages sonnent tout de suite.
//      Sans cela : 30 s pour une Frist, 5 min pour l'autonomie ou un objectif de profil, dont la base n'annonce rien (JUMEAU-1, 25.12.2026).
//   ⑥ un réglage a changé sur un AUTRE appareil (signal « zwilling_einstellung », leitstand/einstellungSofort1225.js, clé zwilling:einstellung_sofort_1225) : les mêmes tables sonnent (JUMEAU-2).
//   ⑦ le serveur dit le nom de la table changée (clé echtzeit:tabellen_1226, 26.12.2026) : elle seule est relue, tout de suite. Ce que la lecture de la ville écrit elle-même (EIGENES) garde la pause de ②.
//  Le canal coupé : tout, chaque minute ; son retour, ou celui du réseau : tout, une fois. Un message perdu pendant une coupure n'est jamais rejoué.
// ============================================================
import { trifft } from '../direkt/lauf.js'
import { namenAus } from '../direkt/ressourcen.js'
import { kanalZustand } from '../../../lib/kanalstatus.js'
import { aufTabellen } from '../../../data/tabellenKlingel1226.js'
import { einstellungAbonnieren } from '../../zwillingRegler/leitstand/einstellungSofort1225.js'

/** Une rafale : relue après RUHE_MS de calme, au plus tard FENSTER_MS après son début. NETZ_MS : l'heure, et tout si le canal est coupé.
 *  VOLL_MS : tout, même sans sonnette (l'autopilote de la page se suspend quand une lecture a plus de 60 minutes). */
export const RUHE_MS = 150, FENSTER_MS = 2000, NETZ_MS = 60000, STUMM_MS = 300000, VOLL_MS = 1800000, ZWILLING_MS = 30000, KANAL_MS = 5000
/** Le canal de l'app (src/supabase.js) ; ANLAUF_MS : le temps qu'on lui laisse pour s'ouvrir avant de dire « unterbrochen ». */
export const KANAL = 'app_state_rt', ANLAUF_MS = 10000
/** Les tables dont une écriture part en signal sur « zwilling » (migrations 20261213730500, 20261216100000). */
export const ZWILLING_TABELLEN = Object.freeze(['zwilling_fakten', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_soll', 'zwilling_frist', 'zwilling_profil_traeger', 'zwilling_vertretung'])
export const ALLES = '*'
export const EINGESTELLT = 'josan:einstellung-gespeichert'
/** Ces tables peuvent être écrites pendant qu'on les lit (faits, propositions, étapes du réseau) : au plus une relecture par ZWILLING_MS. */
export const EIGENES = /^(netz_motor_(aktionen|vorgaenge)|tagesbericht_netz_vorschlaege|papierkorb|zwilling_szenario)$/
/** Ihre Zeilen liest das Haus Lohn über lohnKetteLesen, nicht über eine eigene Tabelle des Teils : sie wecken es wie der Monatsabschluss. */
const LOHN = /^(lohn_(auszahlungen|freigaben|klaerungsfaelle)|material_lohnabzuege)$/
/** Les tables où vivent les réglages ; aucune autre n'est relue pour un réglage. */
export const istEinstellung = (t) => /^(zwilling_|netz_|app_config$)/.test(t) && t !== 'zwilling_fakten'
/** Un Teil qui dépend de l'heure le déclare ainsi : relu chaque minute. */
export const UHR = 'uhr'

/** app_state sonne ; kv_zeilen aussi en général, mais une ligne écrite seule ne sonne pas toujours : elle est donc aussi relue au battement. */
export function tabellenAufteilen(tabellen, zwillingDa = true) {
  const alle = [...new Set(tabellen)].filter((t) => t !== UHR && !t.startsWith('spaeter:')).sort(), z = (t) => zwillingDa && ZWILLING_TABELLEN.includes(t), a = (t) => /^app_state(#|$)/.test(t)
  return { schluessel: alle.filter(a), zwilling: alle.filter(z), stumm: alle.filter((t) => !a(t) && !z(t)) }
}

const FENSTER = () => (typeof window === 'undefined' ? null : window), DOK = () => (typeof document === 'undefined' ? null : document)
/**
 * @param o.tabellen   toutes les tables des Teile
 * @param o.wecken     (Set de tables, ou Set(['*']) = tout relire) → appelé au plus une fois par rafale
 * @param o.zustand    ({ netz: 'live' | 'unterbrochen' | 'offline', seit }) à chaque changement
 * @param o.zwilling   (f) => arrêt : le signal « zwilling » (zwillingZustand/echtzeit.js)
 * @param o.kanal      () => { status } | null : l'état du canal de l'app
 * @returns { stop, sofort, zustand, stumm }
 */
export function horchen({ tabellen, wecken, zustand = () => {}, speicher = null, zwilling = null, einstellung = einstellungAbonnieren, tabellenRuf = aufTabellen, kanal = () => kanalZustand(KANAL), fenster = FENSTER(), dok = DOK(), jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  const teil = tabellenAufteilen(tabellen, !!zwilling), offen = new Set(), weg = [], hatUhr = tabellen.includes(UHR), anfang = jetzt()
  let lebt = true, seit = 0, stummAm = anfang, vollAm = anfang, timer = null, netzTimer = null, kanalTimer = null, zTimer = null, zAm = -ZWILLING_MS, kanalDa = true, jeDa = false, Z = null
  const online = () => { const n = fenster && fenster.navigator; return !n || typeof n.onLine !== 'boolean' ? true : n.onLine }
  const sichtbar = () => !dok || !dok.hidden
  const melden = () => { const netz = !online() ? 'offline' : kanalDa ? 'live' : 'unterbrochen'; if (Z && Z.netz === netz) return; Z = { netz, seit: jetzt() }; try { zustand(Z) } catch (e) { console.error(e) } }
  const leeren = () => {
    timer = null; seit = 0; if (!lebt || !offen.size || !sichtbar() || !online()) return   // caché ou hors ligne : les sonnettes attendent, un seul réveil au retour
    const s = new Set(offen); offen.clear(); try { wecken(s.has(ALLES) ? new Set([ALLES]) : s) } catch (e) { console.error(e) }
  }
  const klingel = (t, ms = RUHE_MS) => { if (!lebt) return; offen.add(t); const n = jetzt(); if (!seit) seit = n; if (timer !== null) abbrechen(timer); timer = planen(leeren, Math.max(0, Math.min(ms, seit + FENSTER_MS - n))) }
  const netz = () => { netzTimer = null; if (!lebt) return; if (sichtbar() && online()) { const n = jetzt(), st = n - stummAm >= STUMM_MS, voll = n - vollAm >= VOLL_MS; if (st) stummAm = n; if (voll) vollAm = n; for (const t of kanalDa && !voll ? [...(hatUhr ? [UHR] : []), ...(st ? teil.stumm : [])] : [ALLES]) klingel(t, 0) } netzTimer = planen(netz, NETZ_MS) }
  // le canal est à l'app : on lit son état, on ne l'ouvre ni ne le ferme
  const pruefen = () => {
    const k = kanal(), da = !!k && k.status === 'SUBSCRIBED'; if (da && !kanalDa && jeDa) klingel(ALLES); if (da) jeDa = true
    kanalDa = da || (!jeDa && jetzt() - anfang < ANLAUF_MS); melden(); kanalTimer = lebt ? planen(pruefen, KANAL_MS) : null
  }

  if (speicher && typeof speicher.subscribe === 'function') { try { const ab = speicher.subscribe((c) => { for (const n of namenAus(c)) if (teil.schluessel.some((x) => trifft(x, n))) klingel(n); if (!c || !c.key) for (const n of teil.stumm) if (n.startsWith('kv_zeilen')) klingel(n) }); if (typeof ab === 'function') weg.push(ab) } catch (e) { console.error(e) } }
  if (zwilling && teil.zwilling.length) {
    const los = () => { zTimer = null; zAm = jetzt(); for (const t of teil.zwilling) klingel(t) }
    try { weg.push(zwilling(() => { if (lebt && zTimer === null) zTimer = planen(los, Math.max(0, zAm + ZWILLING_MS - jetzt())) })) } catch (e) { console.error(e) }
  }
  const eigenAm = new Map()   // ⑦
  if (tabellenRuf) weg.push(tabellenRuf(/^/, (namen) => { for (const t of namen) { if (LOHN.test(t)) for (const n of namenAus({ key: 'state:monatsabschluss' })) if (teil.schluessel.some((x) => trifft(x, n))) klingel(n)
    if (!teil.stumm.includes(t) && !teil.zwilling.includes(t)) continue; if (!EIGENES.test(t)) { klingel(t); continue }
    const n = jetzt(), wann = Math.max(n, (eigenAm.get(t) ?? -ZWILLING_MS) + ZWILLING_MS); if ((eigenAm.get(t) ?? 0) > n) continue; eigenAm.set(t, wann); if (wann === n) klingel(t); else planen(() => klingel(t), wann - n) } }))
  const hoer = (z, typ, f) => { if (!z || !z.addEventListener) return; z.addEventListener(typ, f); weg.push(() => z.removeEventListener(typ, f)) }
  hoer(fenster, 'online', () => { klingel(ALLES, 0); melden() }); hoer(fenster, 'offline', melden)
  hoer(fenster, 'josan:plan-gelesen', (e) => { for (const k of (e && e.detail && e.detail.keys) || []) for (const n of namenAus({ key: String(k) })) if (teil.schluessel.some((x) => trifft(x, n))) klingel(n, 0) })
  const eingestellt = () => { for (const t of [...teil.zwilling, ...teil.stumm]) if (istEinstellung(t)) klingel(t, 0) }
  hoer(fenster, EINGESTELLT, eingestellt); if (einstellung) weg.push(einstellung(eingestellt))
  hoer(dok, 'visibilitychange', () => { if (sichtbar() && offen.size) { if (timer !== null) abbrechen(timer); timer = planen(leeren, 0) } })
  netzTimer = planen(netz, NETZ_MS); pruefen()

  return {
    stumm: teil.stumm, zustand: () => Z, sofort: () => klingel(ALLES, 0),
    stop() {
      if (!lebt) return; lebt = false; offen.clear(); for (const t of [timer, netzTimer, kanalTimer, zTimer]) if (t !== null) abbrechen(t)
      for (const f of weg.splice(0)) { try { if (typeof f === 'function') f() } catch { /* déjà parti */ } }
    },
  }
}
