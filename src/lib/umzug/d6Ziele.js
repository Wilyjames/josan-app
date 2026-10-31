// ============================================================
//  K1-UMZUG-D6 (U6, 31.10.2026) — Bestätigung / Zeit / Durchführung :
//  DIE ZIELE DER SCHREIB-TÜR JE ZEILE (rein, ohne Seiteneffekt).
//
//  GLEICH public.umzug_d6_ziel (Migration 20261031510000) ; die Bank
//  d6-zeilen-pglite verlangt es. Je Schlüssel :
//   · domaene     — Name beim KERN (kv_zeilen_domaenen) und des Schalters
//                   read_from["schreib_zeile.<domaene>"] = "ein" (Standard AUS) ;
//   · tabelle     — die Entitätstabelle, die der Spiegel (trg_95) nachzieht ;
//   · form        — die Anmeldung beim KERN (objekt | liste) ; null = eigene
//                   Tür (plan:index, Liste von Texten) ;
//   · zeilenForm  — die Identität der Zeile in der Entitätstabelle (kv4_teile).
//  verf / erinner : der KERN kennt objekt2 / objektliste nicht → gröber
//  angemeldet (eine Zeile je Person bzw. je Woche_Name).
// ============================================================
const z = (domaene, tabelle, form, zeilenForm = form) => Object.freeze({ domaene, tabelle, form, zeilenForm });
export const D6_ZIELE = Object.freeze({
  "state:conf2": z("bestaetigungen", "bestaetigung_kv_eintraege", "objekt"),
  "state:conf": z("bestaetigungen_v1", "bestaetigung_kv_eintraege", "objekt"),
  "state:ist": z("ist", "ist_zeiten", "objekt"),
  "state:anwesen": z("anwesen", "durchfuehrung_kv_eintraege", "objekt"),
  "state:zeitbefunde": z("zeitbefunde", "zeitbefunde", "objekt"),
  "state:verf": z("verf", "ma_verfuegbarkeit", "objekt", "objekt2"),
  "state:elkontrolle": z("elkontrolle", "einsatz_kontrollen", "objekt"),
  "state:durchfuehrung": z("durchfuehrung", "durchfuehrung_kv_eintraege", "objekt"),
  "state:warueck": z("warueck", "bestaetigung_kv_rueckmeldungen", "liste"),
  "state:erinner": z("erinner", "bestaetigung_erinnerungen", "objekt", "objektliste"),
  "state:wa": z("wa", "wochenplan_versand", "objekt"),
  "state:psaq": z("psaq", "psa_quittungen", "objekt"),
  "state:hinweise": z("hinweise", "baustellen_kv_hinweise", "objekt"),
  "state:msgs": z("msgs", "chat_kv_nachrichten", "liste"),
  "plan:index": z("plan_index", "plan_kv_index", null, "menge"),
});
export const D6_SCHLUESSEL = Object.freeze(Object.keys(D6_ZIELE));
export const d6Ziel = (key) => (Object.prototype.hasOwnProperty.call(D6_ZIELE, String(key || "")) ? D6_ZIELE[key] : null);

/** plan:index : die Änderung als Mengen (hinzu / weg), oder null = nicht als
 *  Tags ausdrückbar (kein Array von Texten, doppelte Tags, nur Reihenfolge). */
export function planIndexAenderung(basis, neu) {
  const ok = (l) => Array.isArray(l) && l.every((x) => typeof x === "string" && x) && new Set(l).size === l.length;
  if (!ok(basis) || !ok(neu)) return null;
  const b = new Set(basis), n = new Set(neu);
  const hinzu = neu.filter((x) => !b.has(x)), weg = basis.filter((x) => !n.has(x));
  if (!hinzu.length && !weg.length) return null;
  if (hinzu.length + weg.length > 200) return null;
  return { hinzu, weg };
}
