// 23.12.2026 — krank ou Urlaub accordé : la carte « Dein Stand » disait encore « Schichtbereit · Fahrtbereit » pour ce
// jour, alors que le Plan (`abs`, buildAbsences) le montrait « abwesend ». Même table, même réponse. `abs` absent : rien ne change.
import { isAbsent } from "../../lib/woche.js"; import { dayDate, montagVonWeekTag } from "../../lib/dates.js";
export const ohneAbwesenheit = (liste, abs, name) => (abs ? (liste || []).filter((x) => !(x && isAbsent(abs, name, dayDate(x.monday, x.tag)))) : liste || []);
// 24.12.2026 (Z5, essai MA-RECETTE) — le même jour ne demande plus « Fahrgemeinschaft: Ich komme? » ni une Einweisung, et « Weitere Schichten in deiner Mappe »
// ne montre plus la Schicht de l'absence. Une Schicht de la Mappe dit sa semaine par `weekTag` (sakra-mappe.js), sans `monday`. Rien à retirer : le même objet.
export const mappeOhneAbwesenheit = (mappe, abs, name) => { const l = mappe && Array.isArray(mappe.schichten) ? mappe.schichten : null; if (!l || !abs) return mappe;
  const r = l.filter((s) => { const e = s && s.einsatz; return !(e && isAbsent(abs, name, dayDate(montagVonWeekTag(e.weekTag || String(e.id || "").split("_")[0]), e.tag))); }); return r.length === l.length ? mappe : { ...mappe, schichten: r }; };
export const fahrtenOhneAbwesenheit = (fahrten, abs, name) => (abs ? (fahrten || []).filter((f) => !isAbsent(abs, name, new Date(`${String((f && f.datum) || "").slice(0, 10)}T12:00:00`))) : fahrten || []);
