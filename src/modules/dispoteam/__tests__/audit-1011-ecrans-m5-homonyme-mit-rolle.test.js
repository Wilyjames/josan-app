// Audit métier 10.11.2026 · ecrans-roles m5 — Team Dispo, « Ganzes Team » : « … Leo, Leo … », deux homonymes
// que rien ne distingue. Un prénom en double porte maintenant le rôle (ou, sans rôle, l'initiale du nom).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mitgliederZeile } from "../komm/kommAnsicht.js";

describe("audit 10.11 écrans m5 — homonymes distingués", () => {
  it("deux Leo : le rôle de chacun", () => {
    expect(mitgliederZeile([{ name: "Leo Brandt", rolle: "Teamleiter" }, { name: "Leo Krüger", rolle: "Fuhrpark" }, { name: "Mia Roth", rolle: "Lohnbuchhaltung" }]))
      .toBe("Leo (Teamleiter), Leo (Fuhrpark), Mia, Du");
  });
  it("même rôle ou sans rôle : l'initiale du nom", () => {
    expect(mitgliederZeile([{ name: "Leo Brandt", rolle: "Teamleiter" }, { name: "Leo Krüger", rolle: "Teamleiter" }])).toBe("Leo (B.), Leo (K.), Du");
    expect(mitgliederZeile(["Leo Brandt", "Leo Krüger"])).toBe("Leo (B.), Leo (K.), Du");
  });
  it("sans doublon : comme avant", () => {
    expect(mitgliederZeile(["Ivan Ivanov", "Olga Petrova"])).toBe("Ivan, Olga, Du");
  });
  it("« Ganzes Team » passe le rôle des membres", () => {
    const q = readFileSync(fileURLToPath(new URL("../komm/KommTeam.jsx", import.meta.url)), "utf8");
    expect(q).toMatch(/untertitel = mitgliederZeile\(\(gruppe\.mitglieder \|\| \[\]\)[^\n]*rolle: x\.drole \? DROLE_LABEL\[x\.drole\]/);
  });
});
