// ============================================================
//  LES DÉLAIS DE L'ENTREPRISE (REGLER-100 n° 4, 25.12.2026) : une valeur, un endroit (app_config), la même pour le serveur et pour l'app.
//  La liste est celle de la migration 20261224019400 (betriebswerte_liste ; un essai compare). Rien de lu : le standard, comme avant.
//  La lecture du démarrage (data/backendFlag.js, toutes les 5 minutes) dépose ici ce qu'elle lit ; la ville aussi (direkt/bauer/betr.js). PUR.
// ============================================================
const e = (key, standard, min, max) => Object.freeze({ key, standard, min, max });
export const BETRIEBSWERTE = Object.freeze([
  e("deadline_bestaetigung_h", 24, 1, 168), e("erinnerung_stufen_intervall_h", 12, 1, 168), e("ln_eskalation_ablehnungen", 2, 2, 10),
  e("vorabfahrt_erinnerung_h", 96, 1, 336), e("vorabfahrt_dringend_h", 48, 1, 336), e("vorabfahrt_alarm_h", 24, 1, 336), e("vorabfahrt_ersatz_h", 8, 1, 336),
]);
export const BETRIEBSWERT_KEYS = Object.freeze(BETRIEBSWERTE.map((x) => x.key));
const NACH = new Map(BETRIEBSWERTE.map((x) => [x.key, x]));
let werte = new Map();
const folger = [];
/** Une constante exportée (`export let`) suit sa valeur : `f` est appelé à chaque lecture, avec ce qui vaut. */
export function betriebswertFolgen(key, f) { folger.push([key, f]); f(betriebswert(key)); }
const sagen = () => { for (const [k, f] of folger) f(betriebswert(k)); };

const zahl = (v) => { const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN; return Number.isFinite(n) ? n : null; };
/** Une réponse d'app_config ([{ key, value }]) : seules les clés de la liste, dans leurs bornes. Une clé absente de la réponse garde sa valeur. */
export function betriebswerteMerken(zeilen) {
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const d = z && NACH.get(z.key); if (!d) continue;
    const n = zahl(z.value); if (n != null && n >= d.min && n <= d.max) werte.set(d.key, n); else werte.delete(d.key);
  }
  sagen();
}
export function betriebswerteVergessen() { werte = new Map(); sagen(); }
/** Ce qui vaut maintenant ; jamais lu ou hors des bornes : le standard. */
export function betriebswert(key) { const d = NACH.get(key); return d ? werte.get(key) ?? d.standard : null; }
/** Les quatre seuils avant le départ, à la forme de bestaetigung/versionierung.js ; un ordre faux en base : les standards. */
export function vorAbfahrt() {
  const r = { einfachAb: betriebswert("vorabfahrt_erinnerung_h"), prioritaerAb: betriebswert("vorabfahrt_dringend_h"), elAlarmAb: betriebswert("vorabfahrt_alarm_h"), ersatzAb: betriebswert("vorabfahrt_ersatz_h") };
  return r.einfachAb > r.prioritaerAb && r.prioritaerAb > r.elAlarmAb && r.elAlarmAb > r.ersatzAb ? r : {};
}
