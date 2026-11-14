// M1.ba-03b · L25 (audit M2 docs/AUDIT-1111/lohn.md, MAJEURE ; ancien BUGS-947 L16 A.2/LL480) — interrupteur AUS
// `zeitbefund:ist_folgt_person`. Le relevé Ist suivait la CASE : Ma Zwei, mis dans la case d'Ma Eins, recevait ses
// 12 h. AUS : comportement d'avant (banc le fige). AN : le relevé suit la personne. Repris du banc .rouge de M2
// (src/modules/lohn/__tests__/audit-1111/l25-…). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { karteOder } from "../leser.js";
import { IST_FOLGT_PERSON_SCHALTER, istGehoertZu } from "../adapter.js";
import { lohnVoll } from "../../../lib/lohn.js";

const e = (name) => ({ id: "2026-09-07_0_1_0", name, weekTag: "2026-09-07", block: 0, tag: 1, pi: 0,
  date: new Date(2026, 8, 8), von: "07:00", bis: "15:00", net: 480, funktion: "100 SI", status: "" });
const karte = () => karteOder(null, { ist: { "2026-09-07_0_1_0": { von: "06:00", bis: "18:00", st: "ok", plan: 480, maId: "a", name: "Ma Eins" } } });
beforeEach(() => { schalter.an = {}; });

describe("L25 · AUS (aujourd'hui) : rien ne bouge", () => {
  it("le relevé de la case est rendu à qui l'occupe (comportement d'avant)", () => {
    expect(karte().istFuer(e("Ma Zwei"))).toMatchObject({ von: "06:00", bis: "18:00" });
  });
});
describe("L25 · AN : le relevé suit la PERSONNE", () => {
  beforeEach(() => { schalter.an = { [IST_FOLGT_PERSON_SCHALTER]: true }; });
  it("Ma Eins garde son relevé ; Ma Zwei, dans la même case, n'en reçoit aucun", () => {
    const K = karte();
    expect(K.istFuer(e("Ma Eins"))).toMatchObject({ von: "06:00", bis: "18:00" });
    expect(K.istFuer(e("Ma Zwei"))).toBe(null);
  });
  it("Ma Zwei n'est pas payé 12 h au lieu de ses 8 h planifiées", () => {
    const sd = { mitarbeiter: [{ id: "b", name: "Ma Zwei" }], loehne: { b: { "100 SI": 20 } } };
    const L = lohnVoll(sd, e("Ma Zwei"), e("Ma Zwei").date, karte().istFuer(e("Ma Zwei")));
    expect(L.netMin ?? L.net).toBeLessThanOrEqual(480);
  });
  it("un relevé sans nom (ancien) reste lu ; le maId tranche avant le nom", () => {
    expect(istGehoertZu({ von: "06:00" }, e("Ma Zwei"))).toBe(true);
    expect(istGehoertZu({ maId: "a", name: "Ma Zwei" }, { ...e("Ma Zwei"), maId: "b" })).toBe(false);
  });
});
