// ============================================================
//  AUDIT LOT C (28.11.2026) — ce qu'une écriture de l'Übergabe relit côté client.
//   ① une note écrite ou changée relit la note ET « Gelesen » : la version neuve n'a pas d'accusé, l'ancien
//     « Gelesen am … » ne doit plus s'afficher chez l'auteur·e (le serveur rend null dès la version neuve) ;
//   ② deux cartes « Rückgabe schreiben » de la même fonction et des mêmes jours (fonction « geteilt ») n'ont pas la
//     même clé React (la position les distingue).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));

describe("audit lot C · relire après une écriture de l'Übergabe", () => {
  it("① uebergabeNeuLaden : la note et « Gelesen »", async () => {
    const { uebergabeNeuLaden } = await import("../uebergabe.js");
    const { quittungSchluessel } = await import("../uebergabeQuittung.js");
    const client = { invalidateQueries: vi.fn(async () => {}) };
    await uebergabeNeuLaden(client);
    expect(client.invalidateQueries.mock.calls.map((c) => c[0].queryKey)).toEqual([["tagesbericht", "uebergabe"], quittungSchluessel()]);
    // le hook l'emploie après un accepté
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/uebergabe.js"), "utf8");
    expect(src).toMatch(/const neu = \(\) => uebergabeNeuLaden\(\);/);
  });
  it("② la clé d'une carte Rückgabe porte sa position", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/UebergabeNotiz.jsx"), "utf8");
    expect(src).toMatch(/zuSchreiben\.map\(\(x, i\) =>/);
    expect(src).toMatch(/<RueckgabeEintrag key=\{`\$\{x\.funktion_id\}:\$\{liste\(x\.tage\)\[0\] \|\| ""\}:\$\{i\}`\}/);
  });
});
