// ============================================================
//  Audit métier 10.11.2026 · écrans M5 — la pastille du menu « Qualitätsmanagement » disait 2 alors que le registre
//  disait 0 pour dix profils : le compte (nkLage.js#useNkQuellen) lisait le registre entier, l'écran ce que le profil
//  voit (nkSichtbarFuer). Le compte passe désormais par le même filtre. ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { nkSichtbarFuer } from "../nichtkonformitaeten.js";

const NK = (id, erfasstVon) => ({ id, titel: "Unterweisung nicht dokumentiert " + id, erfasstVon,
  massnahmen: [{ id: "m" + id, art: "korrektur", gemeldetAm: "2026-11-05T10:00:00Z" }] });
const REGISTER = [NK("1", "Quirin Maas"), NK("2", "Tina Lehmann")];

describe("audit 10.11 écrans M5 — la pastille compte ce que le registre montre", async () => {
  const { nkSichtbareQuellen } = await import("../nkLage.js");
  it("profil Unterkunft (signale seulement, n'a rien signalé) : 0, comme le registre", () => {
    const opt = { drole: "unterkunft", person: "Uwe Unterkunft", jetzt: "2026-11-10T10:00:00Z" };
    expect(nkSichtbarFuer(REGISTER, opt)).toEqual([]);
    expect(nkSichtbareQuellen(REGISTER, opt).nkWirksamkeitOffen).toEqual([]);
  });
  it("profil QM (droit nichtkonformitaet) : les deux", () => {
    expect(nkSichtbareQuellen(REGISTER, { drole: "qm", person: "Q", jetzt: "2026-11-10T10:00:00Z" }).nkWirksamkeitOffen.map((x) => x.id)).toEqual(["1", "2"]);
  });
  it("celui qui a signalé voit le sien", () => {
    expect(nkSichtbareQuellen(REGISTER, { drole: "lohn", person: "Tina Lehmann", jetzt: "2026-11-10T10:00:00Z" }).nkWirksamkeitOffen.map((x) => x.id)).toEqual(["2"]);
  });
  it("registre pas encore lu : « nicht gemessen » (undefined), jamais 0", () => {
    expect(nkSichtbareQuellen(undefined, { drole: "unterkunft", person: "U" }).nkWirksamkeitOffen).toBeUndefined();
  });
  it("le crochet du menu passe par ce filtre avec la session", () => {
    const src = readFileSync(new URL("../nkLage.js", import.meta.url), "utf8");
    expect(src).toMatch(/useMemo\(\(\) => nkSichtbareQuellen\(q\.data, \{ drole, person, schreibRechte: rechte/);
  });
});
