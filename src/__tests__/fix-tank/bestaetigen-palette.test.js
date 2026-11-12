// FIX-TANK · inventaire n°16 — la boîte de question (components/Bestaetigen.jsx, montée par FrageHost à la RACINE de l'app,
// hors de .maapp) prend la feuille palette TANT QUE l'app MA est à l'écran (html[data-maapp], posé par la racine .maapp — M3 11.11 : remplace body:has(.maapp), PR-verw-l-06) : plus d'en-tête bleu nuit
// (.modal-h, styles.js:1295) ni son halo et son filet or (:before / :after), tuile d'icône au trait au lieu de 🗑 / ?,
// boutons palette. Hors de l'app MA (Dispo, Verwaltung), la boîte reste celle de la maison : aucune règle sans html[data-maapp].
// Mesure navigateur (390, palette, « Panne melden ») : en-tête transparent, boîte rgb(255,255,255) / sombre rgb(27,34,45),
// tuile var(--akzent-weich), OK var(--akzent).
// Mutants : une règle sans la portée MA → ROUGE ; l'en-tête bleu nuit rendu → ROUGE ; le halo or rendu → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const CSS = readFileSync(fileURLToPath(new URL("../../modules/ma-design/ma-shell.css", import.meta.url)), "utf8");
const block = (q) => { const i = q.indexOf("/* FIX-TANK 08.11 (inventaire n°16)"); const j = q.indexOf("/* FIX-TANK", i + 10); return q.slice(i, j < 0 ? undefined : j); };   // le bloc n°16 seul
const regeln = (q) => block(q).replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.trim()).filter((r) => r.includes("{"));
const gut = (q) => {
  const R = regeln(q).filter((r) => /frage-|modal-h|m-actions/.test(r));
  const sel = R.map((r) => r.replace(/^@media[^{]*\{/, "").split("{")[0]);
  return R.length >= 15
    && sel.every((s) => s.split(",").every((x) => x.trim().startsWith("html[data-maapp] .frage-bg")))
    && R.some((r) => /\.frage-bg \.modal-h\{background:none;/.test(r))
    && R.some((r) => /\.modal-h::before,html\[data-maapp\] \.frage-bg \.modal-h::after\{display:none/.test(r))
    && R.some((r) => /\.antrag-ic\{[^]*font-size:0;color:transparent/.test(r))
    && R.some((r) => /\.btn-prim\{border:0;background:var\(--akzent\)/.test(r));
};
describe("n°16 · Bestaetigen en feuille palette dans l'app MA", () => {
  it("toutes les règles sont sous html[data-maapp] .frage-bg ; en-tête, halo, tuile et boutons palette", () => { expect(gut(CSS)).toBe(true); });
  it("Mutant : une règle sans la portée MA (toucherait Dispo et Verwaltung) → ROUGE", () => {
    const mut = CSS.replace("html[data-maapp] .frage-bg .m-actions .btn-ghost{", ".frage-bg .m-actions .btn-ghost{");
    expect(mut).not.toBe(CSS); expect(gut(mut)).toBe(false);
  });
  it("Mutant : l'en-tête bleu nuit rendu → ROUGE", () => {
    const mut = CSS.replace(".frage-bg .modal-h{background:none;", ".frage-bg .modal-h{");
    expect(mut).not.toBe(CSS); expect(gut(mut)).toBe(false);
  });
  it("Mutant : halo et filet or rendus → ROUGE", () => {
    const mut = CSS.replace("html[data-maapp] .frage-bg .modal-h::before,html[data-maapp] .frage-bg .modal-h::after{display:none}\n", "");
    expect(mut).not.toBe(CSS); expect(gut(mut)).toBe(false);
  });
});
