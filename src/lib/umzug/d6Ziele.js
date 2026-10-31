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

// ============================================================
//  R8 (Auflage A5, Prüfer U6) — POSITIONSINDIZIERTE SCHLÜSSEL.
//  state:ist / anwesen / psaq (`<woche>_<bi>_<tag>_<person>`), state:hinweise
//  (`<wi>_<bi>`) und state:elkontrolle (`<tag>|<bi>|<d>`) tragen das INDEX
//  des Kastens im Schlüssel. Die Baustellen-Löschkaskade
//  (baustelleCascade.js remapEinsatzMap / remapHinweise / remapMap) verschiebt
//  sie. Ein Gerät mit altem Plan meint mit demselben Schlüssel danach einen
//  ANDEREN Kasten (oder keinen). Das CAS je Zeile sieht das nicht :
//   · Geburt (alt = null) auf einem nach der Verschiebung leeren Index → still
//     angelegt, beim falschen Kasten oder nirgends ;
//   · Änderung / Entfernen mit `alt` = v, wenn der hineingeschobene Eintrag
//     inhaltsgleich v ist (ABA) → still beim falschen Kasten ;
//   · die Kaskade selbst je Zeile : eine gleichzeitige Geburt am alten Index
//     (unbekannt in ihrer Basis) wird nicht mitverschoben.
//  Lösung (a), Muster R2 : diese Gesten nehmen den heutigen Weg (CAS des
//  ganzen Schlüssels ; die Tür hebt die Version bei JEDER Zeile, also sieht
//  das CAS jede Verschiebung). Jede andere Änderung bleibt je Zeile : ein
//  verschobener, NICHT inhaltsgleicher Eintrag kollidiert dort schon über `alt`.
// ============================================================
export const D6_POSITIONS_SCHLUESSEL = Object.freeze(["state:ist", "state:anwesen", "state:psaq", "state:hinweise", "state:elkontrolle"]);
const istObjekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const kanonD6 = (x) => JSON.stringify(x === undefined ? null : x, (k, v) => (istObjekt(v) ? Object.fromEntries(Object.keys(v).sort().map((y) => [y, v[y]])) : v));
/** true = die Geste braucht das CAS des ganzen Schlüssels (R8). */
export function positionsGeste(basis, wert) {
  if (!istObjekt(wert)) return true;
  const b = istObjekt(basis) ? basis : {};
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (Object.keys(wert).some((k) => !hat(b, k))) return true;   // Geburt
  const zahl = new Map();
  for (const v of Object.values(b)) { const s = kanonD6(v); zahl.set(s, (zahl.get(s) || 0) + 1); }
  // Änderung oder Entfernen eines Eintrags, dessen Inhalt noch an einem anderen Index steht (ABA)
  return Object.keys(b).some((k) => (!hat(wert, k) || kanonD6(wert[k]) !== kanonD6(b[k])) && zahl.get(kanonD6(b[k])) > 1);
}
// Die Kaskade schreibt ihre Verschiebung IMMER über den heutigen Weg : eine
// Geburt eines anderen Geräts am alten Index fehlt in ihrer Basis, nur das CAS
// des Schlüssels sieht sie. Ein Zähler (kein Seiteneffekt beim Import).
let kaskadeTiefe = 0;
export const positionsUmbauLaeuft = () => kaskadeTiefe > 0;
export async function positionsUmbau(fn) {
  kaskadeTiefe += 1;
  try { return await fn(); } finally { kaskadeTiefe -= 1; }
}

// ============================================================
//  R9 (Auflage A6, Prüfer U6) — DER KASTEN-INDEX IM WERT.
//  state:conf2 und state:durchfuehrung : Schlüssel `<woche>_<name>`, im WERT
//  `schichten["b<bi>:t<d>[:p<pi>]"]`, `gedeckt.schluessel`, `schichtKey`.
//  Drei Gesten nummerieren um : Duplizieren eines Kastens
//  (bestaetigungRepository.bloeckeVerschieben, duplikationSchreiben), Löschen
//  einer Zeile (bestaetigungRepository.zeileEntfernt, App.jsx delPersonenZeile)
//  und die Kaskade (lotSchreiben). Ein Gerät mit altem Plan, das einen Index
//  NEU in einen Eintrag setzt, den die Umnummerierung nicht berührt hat,
//  kommt mit `alt` durch → still beim falschen Kasten / der falschen Zeile.
//  ENGER GEFASST, ohne Sicherheit zu verlieren : nur ein Index, der in der
//  Basis DIESES Eintrags noch nicht vorkommt, nimmt den heutigen Weg. Steht
//  der Index schon im Eintrag (Ändern, Entfernen), hätte jede Umnummerierung,
//  die ihn verschiebt, genau diesen Eintrag geändert → Kollision über `alt`.
//  Die Umnummerierer selbst laufen in positionsUmbau (immer heutiger Weg).
// ============================================================
export const D6_WERT_INDEX_SCHLUESSEL = Object.freeze(["state:conf2", "state:durchfuehrung"]);
const SCHICHT_INDEX = /^b\d+:t\d+(?::p\d+)?$/;
function indexeImEintrag(e, out = new Set()) {
  if (typeof e === "string") { if (SCHICHT_INDEX.test(e)) out.add(e); return out; }
  if (Array.isArray(e)) { e.forEach((x) => indexeImEintrag(x, out)); return out; }
  if (istObjekt(e)) for (const [k, v] of Object.entries(e)) { if (SCHICHT_INDEX.test(k)) out.add(k); indexeImEintrag(v, out); }
  return out;
}
/** true = ein Eintrag bekommt einen Kasten-Index, den seine Basis nicht trägt (R9). */
export function schichtIndexGeburt(basis, wert) {
  if (!istObjekt(wert)) return true;
  const b = istObjekt(basis) ? basis : {};
  return Object.keys(wert).some((k) => {
    if (kanonD6(wert[k]) === kanonD6(b[k])) return false;
    const alt = indexeImEintrag(b[k]);
    return [...indexeImEintrag(wert[k])].some((i) => !alt.has(i));
  });
}
