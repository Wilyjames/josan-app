// ============================================================
//  C2-I161g · aides PURES des bancs (copie de src/__tests__/c2-echt-r-serie-1219/_buehneKern.js @ 20f62b28ad, I158h) — sans aucun
//  import de l'app. RÈGLE C1 07:44Z : _buehne.jsx atteint la paie (FaulerBildschirm.jsx → … → lohnKontoProfile.js ; lib/woche.js,
//  lib/lohn.js) ; il n'est plus importé. Imports : node:fs et node:path seulement ; un seul fichier lu (FaulerBildschirm.jsx).
// ============================================================
import fs from "node:fs";
import path from "node:path";

export const ECHT = "concept:v2_echte_daten_1217";
export const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
export const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
export const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));

/** Porte A61 SANS charger l'app, lue sur le texte de components/FaulerBildschirm.jsx (même verdict que _buehne.jsx). */
export function a61AusText(wurzel = process.cwd()) {
  const src = fs.readFileSync(path.join(wurzel, "src/components/FaulerBildschirm.jsx"), "utf8");
  const A61 = { faul: /\nexport function faul\(/.test(src) ? "function" : "fehlt" };
  const faulImTor = () => (/appTorSetzen\(\{ faul\b/.test(src) ? "function" : "fehlt");
  return { A61, faulImTor };
}
