import { chiffresC1217An, berlinTagAus } from "../../../lib/hotfixChiffresC1217.js";   // Z1 · Q6 (13.12.2026) — l'âge des exceptions du Leitstand (pur ; voir Frische.jsx).
export const tag = (v) => { if (chiffresC1217An()) return berlinTagAus(v); const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v == null ? "" : v)); return m ? m[1] : null; };   // C8 17.12 C11 (hotfix:chiffres_c_1217) : le jour de Berlin ; AUS : les 10 premiers caractères
export const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** Le jour du plus ancien cas de la règle `regel` dans la file (null : aucun cas daté). */
export function aeltesterFall(faelle = [], regel) {
  let alt = null;
  for (const a of Array.isArray(faelle) ? faelle : []) {
    if (!a || (String(a.regel || a.id || "").trim() !== regel)) continue;
    const d = tag(a.seit) || tag(a.stand) || tag(a.createdAt) || tag(a.erstellt_am) || tag(a.tag);
    if (d && (!alt || d < alt)) alt = d;
  }
  return alt;
}

/** « seit heute » · « seit gestern » · « seit n Tagen » ; null sans date ou date future. */
export function alterText(seit, heute) {
  if (!seit || !tag(heute)) return null;
  const n = tageZwischen(seit, tag(heute));
  if (!Number.isFinite(n) || n < 0) return null;
  return n === 0 ? "seit heute" : n === 1 ? "seit gestern" : `seit ${n} Tagen`;
}

