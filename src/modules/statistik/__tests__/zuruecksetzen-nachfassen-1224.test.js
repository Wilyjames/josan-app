// CSS-BUERO, 24.12.2026 (Chef : « tu me les remets dans tous les modules ») : « Zurücksetzen » et « Nachfassen » se lisent de nouveau à leur place.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
describe("les outils avant l'information", () => {
  it("Kosten-Zuordnung : dans « Bereits zugeordnet », ce qui se remet à zéro passe avant le Leerstand ; aucune ligne ne se perd", () => {
    const m = lies("statistik/components/StatistikBereich.jsx").match(/\{(\[\.\.\.erledigt\.filter.*?\])\.map\(\(kp\)/); expect(m).toBeTruthy();
    const ordnen = new Function("erledigt", `return ${m[1]}`);
    expect(ordnen([{ id: 1, nichtUmlegen: true }, { id: 2 }, { id: 3, nichtUmlegen: true }, { id: 4 }]).map((x) => x.id)).toEqual([2, 4, 1, 3]);
  });
  it("QM-Übersicht : les deux listes « Nachfassen » avant les Audit-Kennzahlen", () => {
    const q = lies("audit/components/QmUebersicht.jsx"), i = q.indexOf("<AuditKennzahlenKarte"); expect(i).toBeGreaterThan(q.indexOf("<NachfassUrlaub profil")); expect(q.indexOf("<NachfassUrlaub profil")).toBeGreaterThan(q.indexOf("<NachfassTankanfragen profil"));
  });
});
