// Audit métier 10.11.2026 · ecrans-roles m8 — Audit-Mappe : un bouton grisé sans motif. La capture de l'audit
// montre « Neue Audit-Mappe » grisé (titre vide) ; « Umfang festlegen » disait déjà « Wird geladen … ».
// Chaque bouton de la Mappe qui peut être grisé dit pourquoi.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url"; const __dirname = dirname(fileURLToPath(import.meta.url));   // REV-AUDIT (F07) : `__dirname` n'existe pas en module ES (eslint no-undef)

const q = readFileSync(resolve(__dirname, "../components/AuditMappe.jsx"), "utf8");

describe("audit 10.11 écrans m8 — Audit-Mappe : pas de bouton gris muet", () => {
  it("« Neue Audit-Mappe » : « Zuerst einen Titel eingeben »", () => {
    expect(q).toMatch(/disabled=\{busy \|\| !clean\(titel\)\} onClick=\{anlegen\} title=\{[^}]*tt\("Zuerst einen Titel eingeben"\)/);
  });
  it("« zurückziehen » : le motif manque", () => {
    expect(q).toMatch(/disabled=\{busy \|\| !clean\(rueckzugGrund\)\} title=\{[^}]*tt\("Zurückziehen braucht einen Grund"\)/);
  });
  it("tout <button … disabled=…> de la Mappe porte un title", () => {
    const knoepfe = q.match(/<button\b[^>]*?disabled=\{[\s\S]*?>/g) || [];
    expect(knoepfe.length).toBeGreaterThanOrEqual(5);
    for (const k of knoepfe) expect(k, k.slice(0, 120)).toMatch(/title=\{/);
  });
});
