// 477-7.2 (docs/AUTOPILOT/NOTIFIKATION-477/AUDIT.md l.107 ; komm.md, m2/audit-komm-1111) — repris par M1.ba-09 (M1 22:40Z,
// ln non tenu par une branche vivante). `notifySakra(e, false)` : la branche de REFUS n'était jamais appelée ; le refus
// sonne par managementRepository.js (clé stable `ln-abgelehnt:<key>`). Une seconde porte morte pour le même avis finirait,
// le jour où quelqu'un l'appelle, en double cloche sans clé stable. Le banc garde : une seule voie pour le refus.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const hooks = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const mgmt = readFileSync(new URL("../managementRepository.js", import.meta.url), "utf8");

describe("477-7.2 notifySakra sans branche morte", () => {
  it("le refus ne sonne que par managementRepository (clé ln-abgelehnt:)", () => {
    expect(mgmt).toMatch(/ln-abgelehnt:\$\{key\}/);
    expect(hooks).not.toMatch(/typ:\s*"ln_abgelehnt"/);
  });
  it("notifySakra n'a plus de paramètre ok, et chaque appel le dit", () => {
    expect(hooks).not.toMatch(/notifySakra\s*=\s*async\s*\(e,\s*ok/);
    expect(hooks).not.toMatch(/notifySakra\(e,\s*(true|false)/);
    expect((hooks.match(/notifySakra\(e\)/g) || []).length).toBe(2);
  });
});
