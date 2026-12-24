// A4 · 23.12.2026 — ordre du Chef : au téléphone, le coût du mois vient APRÈS les demandes (ressourcen:platz_1223). `unten` = rangé en bas par platz1223.css.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("Kraftstoff, demandes d'abord", () => {
  it("le coût du mois et « Zusammen bearbeiten » se rangent en bas, fermés, et le montant se lit sans ouvrir", () => {
    const t = lies("../components/LeitstandAnfragen.jsx");
    expect(t).toMatch(/<Kurz was=\{tt\("Kosten diesen Monat"\)\} wert=\{`\$\{euro\(prognose\.bisher\)\} · \$\{tt\("geschätzt"\)\} \$\{euro\(prognose\.hochrechnung\)\}`\} art="bereich" unten>/);
    expect(t).toMatch(/<Kurz was=\{tt\("Zusammen bearbeiten"\)\}[^>]* art="bereich" unten>/);
  });
  it("« unten » veut dire en bas", () => { expect(lies("../../gemeinsam/platz1223.css")).toMatch(/:has\(>\.pz\[data-unten\]\):not\(:where\(\.content,\.shell,\.maapp\)\)>\.pz\[data-unten\]\{order:9\}/); });
});
