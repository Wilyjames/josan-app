// M2.audit-verwaltung · AV-21 (ancien audit K4 G29, AUDIT-BUSINESS-2026-10-30/GESAMT-K4, ENCORE PRÉSENTE sur 32i)
// — BANC .ROUGE. Faute : src/modules/diagnose/components/DiagnoseView.jsx:~1293-1304. Le commutateur de lecture
// affiche « ✓ KV » pour read_from « dual » ou absent, et promet « Zurück auf KV = sofortiger Rollback » sans
// regarder <domaine>:kv (kvAus) : l'exploitant croit pouvoir revenir au KV quand le KV est éteint.
// ATTENDU APRÈS CORRECTION : « dual »/absent ne se dit pas « ✓ KV », et le bouton KV lit kvAus.
// (Banc de texte source, comme l'ancienne mesure.) Ne joue que sur demande : VERW_ROUGE=1.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-21 .rouge — commutateur KV de la Diagnose", () => {
  const src = AN ? readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8") : "";
  it("« dual » ou absent ne s'affiche pas comme ✓ KV", () => {
    expect(src).not.toMatch(/\(rfMap\[d\] \|\| "kv"\) !== "tables" \? "✓ "/);
  });
  it("le bouton KV consulte kvAus", () => {
    const i = src.indexOf('onClick={() => rfSetzen(d, "kv")}');
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i - 300, i)).toMatch(/kvAus|:kv/);
  });
});
