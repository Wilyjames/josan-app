// P078-F4 — Lohnabrechnungen : « Noch keine Lohnabrechnungen hochgeladen. » alors qu'une est déposée mais
// masquée à ce profil (à juste titre). Attendu : « 🔒 Lohnabrechnungen sind für dein Profil nicht sichtbar. »
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";
import { siehtLohnJePerson } from "../../lib/roles.js";

const z = zeile("Noch keine Lohnabrechnungen hochgeladen.");
const LEER = z.slice(z.indexOf("<Empty>"), z.indexOf("</Empty>") + 8);
const text = (drole) => jsxAusfuehren(LEER, { Empty: "Empty", tt: (x) => x, siehtLohnJePerson, verlaufAkteur: () => (drole === undefined ? null : { drole }) }).then((el) => el.kinder.flat().join(""));

describe("LOT C · P078-F4 — une liste vide ne dit pas « rien » à qui ne peut pas voir", () => {
  it("QM : la liste lui est masquée, l'écran le dit", async () => {
    expect(siehtLohnJePerson("qm")).toBe(false);
    expect(await text("qm")).toBe("🔒 Lohnabrechnungen sind für dein Profil nicht sichtbar.");
  });
  it("Lohnbuchhaltung : « Noch keine … » (inchangé)", async () => {
    expect(siehtLohnJePerson("lohn")).toBe(true);
    expect(await text("lohn")).toBe("Noch keine Lohnabrechnungen hochgeladen.");
  });
});
