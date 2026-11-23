// n°606 · d3-21 (23.11.2026, M8.p9) — le conducteur ne se prévient pas lui-même.
// Repris du banc D3 du 15.10 (l4c-d3 @013b50b65a), posé sur T6 @bc5ec4aa54.
// `empfangBestaetigen` ne taisait la cloche « Mitfahrer bestätigt » que si le
// conducteur confirmait PAR SON maId. Confirmé par son NOM seul (maId absent),
// `fg.fahrer.maId !== undefined` → il recevait « <lui> kommt mit » chez lui.
// Sous read_from["fahrgemeinschaft:fahrer_nicht_selbst_1123"] = "an" : le
// conducteur est reconnu par maId OU, sans maId, par son nom. AUS = d'avant.
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

const S = await import("../../lib/storage.js"); S.setDemo(true);
const NOTIF = await import("../../modules/notifications/repository.js");
const { fahrgemeinschaftenRepository } = await import("../../modules/fahrgemeinschaft/repository.js");

const KLE = "fahrgemeinschaft:fahrer_nicht_selbst_1123";
const FAHRER = { maId: "m-d321-f", name: "Fahro Testa" };
const MIT = { maId: "m-d321-m", name: "Mito Testo" };
const glocken = async () => { await new Promise((r) => setTimeout(r, 30)); return NOTIF.notificationsRepository.meldungenVomTyp(["fahrgemeinschaft_empfang"]); };
const fahrt = () => fahrgemeinschaftenRepository.bestaetigen({ datum: "2027-01-12", baustelle: "D3-21 Baustelle",
  fahrer: FAHRER, mitfahrer: [MIT], status: "Bestätigt" }, "D3-21 Dispo");

beforeEach(async () => {
  await new Promise((r) => setTimeout(r, 30));
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  NOTIF._resetDemo();
  SCHALTER = { [KLE]: "an" };
});

describe("d3-21 · clé AN", () => {
  it("le conducteur qui confirme PAR SON NOM ne se sonne pas lui-même", async () => {
    const fg = await fahrt();
    const r = await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { name: FAHRER.name }, FAHRER.name);
    expect(Object.keys(r.empfangen || {})).toHaveLength(1);
    expect(await glocken()).toHaveLength(0);
  });
  it("le nom se lit comme ailleurs : casse et blancs n'y changent rien", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { name: "  fahro TESTA " }, "x");
    expect(await glocken()).toHaveLength(0);
  });
  it("par son maId non plus (comme avant)", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { ...FAHRER }, FAHRER.name);
    expect(await glocken()).toHaveLength(0);
  });
  it("le passager sonne TOUJOURS chez le conducteur, par maId ou par nom", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { ...MIT }, MIT.name);
    const g = await glocken();
    expect(g.map((n) => n.an)).toEqual(["ma:" + FAHRER.maId]);
    expect(g[0].id).toBe(`fg-empfang:${fg.id}:${MIT.maId}`);
  });
  it("un passager confirmé par son nom seul sonne aussi chez le conducteur", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { name: MIT.name }, MIT.name);
    expect((await glocken()).map((n) => n.an)).toEqual(["ma:" + FAHRER.maId]);
  });
});

describe("d3-21 · clé AUS = d'avant", () => {
  it("sans la clé, le conducteur confirmé par son nom reçoit encore sa propre cloche", async () => {
    SCHALTER = {};
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { name: FAHRER.name }, FAHRER.name);
    expect((await glocken()).map((n) => n.an)).toEqual(["ma:" + FAHRER.maId]);
  });
});
