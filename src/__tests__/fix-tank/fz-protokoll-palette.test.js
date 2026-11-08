// FIX-TANK · inventaire n°15 — la feuille « Rückgabe / Protokoll » (FahrzeugProtokollSheet, ouverte depuis le Profil MA) :
// ① l'en-tête « 🚗 XX-JB 107 · VW Crafter » et la ligne « 🪪 Führerschein » en icônes au trait (secIkone auto ; FsIc) ;
// ② dans .maapp seulement, la feuille palette (en bas, en-tête clair sans halo ni filet or, onglets segmentés) ; la Dispo ne change pas.
// Les flèches ➡ / ↩ des onglets RESTENT : deux bancs (konf2-s11) lisent class="on"…>➡ — les ôter serait les désarmer.
// Mesure navigateur (390, palette) : en-tête transparent, feuille rgb(255,255,255) / sombre rgb(27,34,45), aucun emoji dans l'en-tête.
// Mutants : 🚗 remis → ROUGE ; une règle de la peau hors .maapp → ROUGE ; l'en-tête bleu nuit rendu → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const FZ = lies("modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"), SHELL = lies("modules/ma-design/ma-shell.css");
const icons = (q) => q.includes('<div className="modal-h"><b>{secIkone("🚗")} {fahrzeug.kennzeichen}') && q.includes("<FsIc /> <span>{tt(\"Führerschein\")}")
  && !/<b>🚗 \{fahrzeug/.test(q) && !/^\s*🪪 <span>/m.test(q);
const block = (q) => { const i = q.indexOf("/* FIX-TANK 08.11 (inventaire n°15)"); const j = q.indexOf("/* FIX-TANK", i + 10); return q.slice(i, j < 0 ? undefined : j); };   // le bloc n°15 seul
const haut = (q) => { const R = block(q).replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.trim()).filter((r) => r.includes("{"));
  const sel = R.map((r) => r.replace(/^@media[^{]*\{/, "").split("{")[0]);
  return R.length >= 10 && sel.every((s) => s.split(",").every((x) => x.trim().startsWith(".maapp ")))
    && R.some((r) => /\.ma-mat-sheet>\.modal-h\{background:none;/.test(r)) && R.some((r) => /\.ma-mat-sheet>\.modal-h::before,.*::after\{display:none/.test(r)); };
describe("n°15 · FahrzeugProtokollSheet dans l'app MA", () => {
  it("① icônes au trait (🚗 → secIkone, 🪪 → FsIc)", () => { expect(icons(FZ)).toBe(true); });
  it("② peau palette sous .maapp seulement", () => { expect(haut(SHELL)).toBe(true); });
  it("Mutant : 🚗 remis → ROUGE", () => { const m = FZ.replace('<b>{secIkone("🚗")} {fahrzeug.kennzeichen}', "<b>🚗 {fahrzeug.kennzeichen}"); expect(m).not.toBe(FZ); expect(icons(m)).toBe(false); });
  it("Mutant : une règle hors .maapp (toucherait la Dispo) → ROUGE", () => { const m = SHELL.replace(".maapp .ma-mat-sheet>.modal-h b{", ".ma-mat-sheet>.modal-h b{"); expect(m).not.toBe(SHELL); expect(haut(m)).toBe(false); });
  it("Mutant : l'en-tête bleu nuit rendu → ROUGE", () => { const m = SHELL.replace(".maapp .ma-mat-sheet>.modal-h{background:none;", ".maapp .ma-mat-sheet>.modal-h{"); expect(m).not.toBe(SHELL); expect(haut(m)).toBe(false); });
});
