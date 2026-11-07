// ma-v22-k4 k4-1 : « Für dich » — le composant livré à la fenêtre MA (qui le monte dans Heute :
// App.jsx reste intact, A a refusé le jeton d'insertion). Export convenu : default MaFuerDich,
// props { onZiel, toast, nurLesen }. Ni SQL, ni droits, ni le mot « Aufgabe ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const KOMP = readFileSync(new URL("../modules/anforderungen/components/MaFuerDich.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("MA-App v22 · Für dich (composant)", () => {
  it("export par défaut MaFuerDich, props { onZiel, toast, nurLesen }", () => {
    expect(KOMP).toMatch(/export default function MaFuerDich\(\{ onZiel, toast, nurLesen = false/);
  });
  it("il lit seulement via le dépôt (team_fuer_dich_lesen / team_anforderung_antworten)", () => {
    expect(KOMP).toContain("repo.fuerDich()");
    expect(KOMP).toContain("repo.antworten(");
    expect(KOMP).not.toMatch(/supabase|\.rpc\(|\bfrom\(/);
    expect(KOMP.replace(/\/\/.*$/gm, "")).not.toMatch(/Aufgabe/);
  });
  it("App.jsx n'est pas touché par cette tête (la fenêtre MA monte le composant)", () => {
    expect(APP).not.toContain("MaFuerDich");
  });
});
