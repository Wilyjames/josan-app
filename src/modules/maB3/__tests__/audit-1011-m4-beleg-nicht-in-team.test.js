// Audit métier 10.11.2026 · tank-fuhrpark m4 — le texte disait « Danach schickst du den Beleg in Team » et
// « … in Team zur Anfrage senden », alors que le Beleg se dépose dans la feuille Tank (« Beleg senden »).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = dirname(fileURLToPath(import.meta.url));   // rev-mab3 : ESM, eslint no-undef

const q = readFileSync(resolve(__dirname, "../TankMa.jsx"), "utf8");
const detail = readFileSync(resolve(__dirname, "../TankBlattDetail.jsx"), "utf8");

describe("audit 10.11 tank m4 — le texte suit le geste", () => {
  it("plus de « Beleg … in Team »", () => {
    expect(q).not.toMatch(/Beleg in Team/);
    expect(q).not.toMatch(/in Team zur Anfrage senden/);
  });
  it("le texte nomme le bouton qui existe vraiment : « Beleg senden »", () => {
    expect(detail).toMatch(/data-a="tkBeleg"[\s\S]{0,400}\{"Beleg senden"\}/);
    expect((q.match(/\{"[^"\n]*« Beleg senden »[^"\n]*"\}/g) || []).length).toBe(2);
  });
});
