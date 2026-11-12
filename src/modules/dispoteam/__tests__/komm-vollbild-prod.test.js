// 09.11.2026 · KOMM-11 — Vollbild, d'après la capture de prod de le propriétaire (relayée par A) :
//  ③ l'en-tête de la liste : un seul compteur clair (la cloche) — la somme brute des autres modules (192/1180) n'y est plus ;
//  ⑥ la ligne des membres : prénoms, ou « N Mitglieder » — jamais « I., O., A., … » ;
//  ⑦ une sorte de message non permise dans ce chat (Frage, Aufgabe, Erinnerung, Dringend) est ABSENTE, pas grisée.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitgliederZeile } from "../komm/kommAnsicht.js";

describe("KOMM-11 · Vollbild — capture de prod", () => {
  it("③ un seul compteur dans la barre Vollbild", () => {
    const v = readFileSync("src/modules/dispoteam/komm/KommVollbild.jsx", "utf8");
    expect(v).toContain('data-anker="team.vollbild.glocke"');
    expect(v).not.toContain('data-anker="team.vollbild.module"');
  });
  it("⑥ prénoms, ou le nombre de membres — jamais des initiales", () => {
    expect(mitgliederZeile(["Ivan Ivanov", "Olga Petrova"])).toBe("Ivan, Olga, Du");
    expect(mitgliederZeile(["I.", "O.", "A."])).toBe("4 Mitglieder");
    expect(mitgliederZeile(["I. Ivanov", "O."])).toBe("3 Mitglieder");
    expect(mitgliederZeile([])).toBe("Du");
    for (const s of [mitgliederZeile(["I.", "Olga"]), mitgliederZeile(["A. B.", "C."])]) expect(s).not.toMatch(/\b[A-ZÄÖÜ]\.,/);
    const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(t).not.toMatch(/split\(" "\)\[0\]\)\.(filter\(Boolean\)\.)?join\(", "\)/);
  });
  it("⑦ les sortes non permises ne sont pas rendues (ni disabled, ni « In diesem Chat nicht möglich »)", () => {
    const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(t).toContain("if (!arten.includes(TY[k].art)) return null;");
    expect(t).toContain('{dringendOk && <button type="button" className="urgb"');
    expect(t).not.toContain("disabled={!erlaubt}");
    expect(t).not.toContain("disabled={!dringendOk}");
  });
  it("⑤ « Ganzes Team » relu à l'ouverture et quand l'annuaire arrive (pas seulement au montage de DispoTeamKopf)", () => {
    const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(t).toContain("gruppeLaden(meinIch, dispoProfiles).catch(");
    expect(t).toContain("}, [meinIch, dispoProfiles, teamOffen]);");
  });
});
