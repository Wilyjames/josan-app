// T45 · banc du branchement (rouge sur la 33a, vert après la FAUTE appliquée par A).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
describe("T45 branchement App.jsx", () => {
  it("import faul + montage sous l'Audit-Mappe", () => {
    expect(app).toContain('const KennzahlenSchirm=faul(()=>import("../modules/kennzahlenSchirm/KennzahlenSchirm.jsx"));');
    const i = app.indexOf('<div data-anker="auditmappe.tor">');
    expect(app.slice(i, i + 600)).toMatch(/<KennzahlenSchirm drole=\{drole\} schreibrechte=\{\(data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null\}\/><\/div>\}/);
  });
});
