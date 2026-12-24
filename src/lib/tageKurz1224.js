// A1 (24.12.2026) — une suite de jours en mots courts : « Mo bis Fr », « Mo, Mi, Fr », « Sa und So ». Entrée : les index 0 (lundi) à 6. Une seule écriture pour le plan et la Tagesübersicht.
import { DAYS } from "./dates.js";

export function tageKurz(tage, t = (x) => x) {
  const l = [...new Set((Array.isArray(tage) ? tage : []).map(Number))].filter((d) => d >= 0 && d < 7).sort((a, b) => a - b), w = (d) => t(DAYS[d]).slice(0, 2);
  const teile = [];
  for (const d of l) { const x = teile[teile.length - 1]; if (x && x[1] === d - 1) x[1] = d; else teile.push([d, d]); }
  return teile.map(([a, b]) => (b - a >= 2 ? `${w(a)} ${t("bis")} ${w(b)}` : b > a ? `${w(a)} ${t("und")} ${w(b)}` : w(a))).join(", ");
}
