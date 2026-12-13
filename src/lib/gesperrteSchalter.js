// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 — CLÉS VERROUILLÉES PAR LA PROPRIÉTAIRE.
//
//  Ces clés de read_from ne se posent PAS depuis l'app : le bouton est grisé
//  (« Von der Inhaberin gesperrt ») et l'écriture refuse. La même liste est
//  recopiée dans l'Edge Function konfig (Deno ne lit pas src/) ; le banc
//  gesperrte-schalter-audit-fix-1213 vérifie que les deux listes restent égales.
// ============================================================

export const GESPERRT_TEXT = "Von der Inhaberin gesperrt";

export const INTERDIT = Object.freeze([
  "notifications:kv",
  "verlauf:kv",
  "tagesbericht:datenschutz",
  "tagesbericht:aufbewahrung_loeschen",
  "netz:testmodus_1201",
  "planung:arbzg_streng",
  "planung:woche_archivieren",
  "plan:treffpunkt_nur_uk_kraft",
  "josan.arbzg_tor",
  "ui:responsive_gesamt",
  "netz:qe_saisie_1202",
  "gf:profil_v2",
  "auth:ma_sitzung_id",
  "zeit:zf_mineurs",
  "rechte:gesundheit_lesen_katalog_1122",
  "kvs:lohnsaetze",
]);

/** Vrai si la clé (ou « domaine:wert » d'une bascule de lecture) est verrouillée. */
export function schalterGesperrt(domain, wert) {
  const d = String(domain == null ? "" : domain);
  if (INTERDIT.includes(d)) return true;
  return wert != null && INTERDIT.includes(d + ":" + String(wert));
}
