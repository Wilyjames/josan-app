// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — CE QUI BOUGE DANS LA BASE : les tables des Teile, en temps réel, regroupées (2 s au plus).
//   ① app_state / kv : la sonnette que l'app a déjà (window.storage.subscribe, « la clé K a changé », sans la valeur) : aucun canal de plus ;
//      Une ligne de kv_zeilen écrite sans passer par app_state ne sonne pas toujours : cette table est donc AUSSI relue au battement ;
//   ② les tables publiées : UN canal à nous, par la RLS de la session (postgres_changes ne rend que ce que la personne peut lire) ;
//   ③ les tables du Zwilling : le signal vide du serveur (topic « zwilling ») ; au plus une relecture par ZWILLING_MS, car lire l'app peut
//      elle-même y écrire (zwilling_vorwarnung_melden) : sans cette pause, un passage réveillerait le suivant ;
//   ④ une table que la publication ne porte pas ne sonne jamais : elle est nommée (`stumm`), et relue toutes les 5 min (STUMM_MS), comme
//      tout le reste quand le canal est coupé. Le retour du canal ou du réseau relit tout : rien de ce qui s'est passé pendant ne se perd.
//  Le contenu d'un événement n'est jamais lu : il réveille seulement la relecture.
// ============================================================
import { trifft } from '../direkt/lauf.js'
import { KARTE } from '../../../data/realtimeTabellenKarte.js'
import { kanalStatusLeser, kanalAbsichtlichSchliessen } from '../../../lib/kanalstatus.js'

/** Une rafale : relue après RUHE_MS de calme, au plus tard FENSTER_MS après son début. NETZ_MS : l'heure, et tout si le canal est coupé. STUMM_MS : les tables
 *  sans sonnette (les relire relit presque tout, plusieurs Mo : pas chaque minute). VOLL_MS : tout, même sans
 *  sonnette (l'autopilote de la page se suspend quand une lecture a plus de 60 minutes). */
export const RUHE_MS = 400, FENSTER_MS = 2000, NETZ_MS = 60000, STUMM_MS = 300000, VOLL_MS = 1800000, KANAL = 'planspiel_fassung_rt'
/** Portées par app_state_signal : la même sonnette pour les deux magasins. */
export const SPEICHER_TABELLEN = Object.freeze(['app_state', 'kv_zeilen'])
/** Les tables qui sonnent VRAIMENT en prod (l'app s'y abonne déjà). Une table de plus : l'ajouter ici quand sa publication est prouvée. */
export const PUBLIZIERT = Object.freeze(Object.keys(KARTE))
/** Les tables dont une écriture part en signal sur « zwilling » (migrations 20261213730500, 20261216100000). */
export const ZWILLING_TABELLEN = Object.freeze(['zwilling_fakten', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_soll', 'zwilling_frist', 'zwilling_profil_traeger', 'zwilling_vertretung'])
export const ZWILLING_MS = 30000
export const ALLES = '*'
/** Un Teil qui dépend de l'heure le déclare ainsi : relu au battement. */
export const UHR = 'uhr'

export function tabellenAufteilen(tabellen, publiziert = PUBLIZIERT, zwillingDa = false) {
  const alle = [...new Set(tabellen)].filter((t) => t !== UHR).sort(), p = new Set(publiziert), s = { has: (t) => SPEICHER_TABELLEN.includes(String(t).split('#')[0]) }
  const z = new Set(zwillingDa ? ZWILLING_TABELLEN : [])
  return { zwilling: alle.filter((t) => z.has(t) && !p.has(t)), speicher: alle.filter((t) => s.has(t)), kanal: alle.filter((t) => p.has(t) && !s.has(t)), stumm: alle.filter((t) => !p.has(t) && !z.has(t) && (!s.has(t) || /^kv_zeilen/.test(t))) }
}

const FENSTER = () => (typeof window === 'undefined' ? null : window), DOK = () => (typeof document === 'undefined' ? null : document)
/**
 * @param o.tabellen   toutes les tables des Teile
 * @param o.wecken     (Set de tables, ou Set(['*']) = tout relire) → appelé au plus une fois par FENSTER_MS
 * @param o.zustand    ({ netz: 'live' | 'unterbrochen' | 'offline', seit }) à chaque changement
 * @returns { stop, sofort, zustand, stumm }
 */
export function horchen({ tabellen, wecken, zustand = () => {}, sb = null, speicher = null, zwilling = null, publiziert = PUBLIZIERT, fenster = FENSTER(), dok = DOK(), jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  const teil = tabellenAufteilen(tabellen, publiziert, !!zwilling), offen = new Set(), weg = [], hatUhr = tabellen.includes(UHR)
  let lebt = true, seit = 0, stummAm = jetzt(), vollAm = stummAm, timer = null, netzTimer = null, kanal = null, kanalDa = teil.kanal.length === 0, jeDa = false, Z = null
  const online = () => { const n = fenster && fenster.navigator; return !n || typeof n.onLine !== 'boolean' ? true : n.onLine }
  const sichtbar = () => !dok || !dok.hidden
  const melden = () => { const netz = !online() ? 'offline' : kanalDa ? 'live' : 'unterbrochen'; if (Z && Z.netz === netz) return; Z = { netz, seit: jetzt() }; try { zustand(Z) } catch (e) { console.error(e) } }
  const leeren = () => {
    timer = null; seit = 0; if (!lebt || !offen.size || !sichtbar() || !online()) return   // caché ou hors ligne : les sonnettes attendent, un seul réveil au retour
    const s = new Set(offen); offen.clear(); try { wecken(s.has(ALLES) ? new Set([ALLES]) : s) } catch (e) { console.error(e) }
  }
  const klingel = (t, ms = RUHE_MS) => { if (!lebt) return; offen.add(t); const n = jetzt(); if (!seit) seit = n; if (timer !== null) abbrechen(timer); timer = planen(leeren, Math.max(0, Math.min(ms, seit + FENSTER_MS - n))) }
  const netz = () => { netzTimer = null; if (!lebt) return; if (sichtbar() && online()) { const n = jetzt(), st = n - stummAm >= STUMM_MS, voll = n - vollAm >= VOLL_MS; if (st) stummAm = n; if (voll) vollAm = n; for (const t of kanalDa && !voll ? [...(hatUhr ? [UHR] : []), ...(st ? teil.stumm : [])] : [ALLES]) klingel(t, 0) } netzTimer = planen(netz, NETZ_MS) }

  if (speicher && typeof speicher.subscribe === 'function' && teil.speicher.length) { try { const ab = speicher.subscribe((c) => { const key = c && c.key; for (const t of typeof key === 'string' && key ? SPEICHER_TABELLEN.map((m) => `${m}#${key}`) : teil.speicher) if (teil.speicher.some((x) => trifft(x, t))) klingel(t) }); if (typeof ab === 'function') weg.push(ab) } catch (e) { console.error(e) } }
  let zTimer = null, zAm = -ZWILLING_MS
  if (zwilling && teil.zwilling.length) {
    const los = () => { zTimer = null; zAm = jetzt(); for (const t of teil.zwilling) klingel(t) }
    try { weg.push(zwilling(() => { if (lebt && zTimer === null) zTimer = planen(los, Math.max(0, zAm + ZWILLING_MS - jetzt())) }), () => { if (zTimer !== null) abbrechen(zTimer) }) } catch (e) { console.error(e) }
  }
  if (sb && teil.kanal.length) {
    try {
      kanal = sb.channel(KANAL); for (const t of teil.kanal) kanal.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => klingel(t))
      const buch = kanalStatusLeser(KANAL)
      kanal.subscribe((st, f) => { if (!lebt) return; buch(st, f); const da = st === 'SUBSCRIBED'; if (da === kanalDa && Z) return; kanalDa = da; if (da && jeDa) klingel(ALLES); if (da) jeDa = true; melden() })
    } catch (e) { kanal = null; console.warn('[planspiel-fassung] Echtzeit nicht verfügbar', e) }
  }
  const hoer = (z, typ, f) => { if (!z || !z.addEventListener) return; z.addEventListener(typ, f); weg.push(() => z.removeEventListener(typ, f)) }
  hoer(fenster, 'online', () => { klingel(ALLES, 0); melden() }); hoer(fenster, 'offline', melden)
  hoer(dok, 'visibilitychange', () => { if (sichtbar() && offen.size) { if (timer !== null) abbrechen(timer); timer = planen(leeren, 0) } })
  netzTimer = planen(netz, NETZ_MS); melden()

  return {
    stumm: teil.stumm, zustand: () => Z, sofort: () => klingel(ALLES, 0),
    stop() {
      if (!lebt) return; lebt = false; offen.clear(); if (timer !== null) abbrechen(timer); if (netzTimer !== null) abbrechen(netzTimer)
      for (const f of weg.splice(0)) { try { f() } catch { /* déjà parti */ } }
      if (kanal) { kanalAbsichtlichSchliessen(KANAL); try { sb.removeChannel(kanal) } catch { /* déjà fermé */ } kanal = null }
    },
  }
}
