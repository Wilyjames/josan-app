// P1 · Was die Quellen « rechnungen » und « projekteLv » herausgeben (24.12.) : ein Betrag nur für die Profile, denen betraegeSicht ihn schon zeigt. Kein Recht ist breiter als vorher. Erfundene Beträge.
import { describe, it, expect, vi, beforeEach } from "vitest";

const reg = () => ({ stand: "x", rows: [
  { nr: "UE-1", kunde: "Kunde Eins", baustelle: "Bahnhof Muster", datum: "2026-11-10T00:00:00.000Z", faellig: "2026-12-10T00:00:00.000Z", netto: 4242, brutto: 5047.98, offen: 5047.98, eingB: 0 },
  { nr: "UE-2", kunde: "Kunde Zwei", baustelle: "Halle Probe", datum: "2026-11-20", faellig: "2026-12-20", netto: 777, brutto: 924.63, offen: 924.63, eingB: 0 },
  { nr: "UE-3", kunde: "Kunde Zwei", baustelle: "Halle Probe", datum: "2026-11-21", faellig: "2026-12-21", netto: null, brutto: 100, offen: 40, eingB: 60 },
] });
const S = vi.hoisted(() => ({ kv: {}, reg: null, an: true }));
vi.mock("../../../planspiel1215/host/innenFinanzenLesen1220.js", async (o) => ({ ...(await o()), JE_FINANZEN_1220: { rechnreg: async () => S.reg } }));
vi.mock("../fragen-quellen/grund.js", async (o) => ({ ...(await o()), kv: async (k, leer) => (k in S.kv ? S.kv[k] : leer) }));
vi.mock("../../../ln/rechnungBezahlt.js", async (o) => ({ ...(await o()), rechnungBezahltAn: () => S.an }));
import { QUELLEN as REST } from "../fragen-quellen/rest.js";
import { QUELLEN as PROJEKTE } from "../fragen-quellen/projekte.js";
import { betraegeSicht } from "../../../planspiel1215/host/wirtschaftGeld1222.js";
import { BUERO_PROFILE } from "../../../../lib/assistent/wissen/szenario.js";
import { darfFrage } from "../../../../lib/assistent/wissen/fragen/index.js";

beforeEach(() => { S.reg = reg(); S.an = true; S.kv = { "state:rechnreg": reg(), "state:rechnungzuordnung": { a: { bestaetigt: true, nr: "ue-2", bezahltAm: "2026-12-15" } } }; });

describe("Beträge je Profil", () => {
  for (const drole of BUERO_PROFILE) it(drole, async () => {
    const darf = betraegeSicht(drole).darf, R = await REST.rechnungen({ drole }), P = await PROJEKTE.projekteLv({ drole });
    expect(R.map((r) => r.netto)).toEqual(darf ? [4242, 777, null] : [null, null, null]); expect(P.darf).toBe(darf); if (!darf) expect(JSON.stringify(R)).not.toMatch(/4242|5047|777|924/);
  });
  it("einer sieht sie, einer nicht : der Test prüft wirklich beide Seiten", () => { expect(betraegeSicht("chefin").darf).toBe(true); expect(betraegeSicht("lnb").darf).toBe(false); expect(betraegeSicht(undefined).darf).toBe(false); });
  it("wer fragen darf, ist, wer den Bildschirm hat", () => {
    const wer = (id) => BUERO_PROFILE.filter((drole) => darfFrage(id, { drole })); expect(wer("wi-f14")).toEqual(wer("wi-f10")); expect(wer("wi-f15")).toEqual(wer("wi-f9")); for (const id of ["pro-f14", "pro-f15", "pro-f16"]) expect(wer(id), id).toEqual(wer("pro-f4"));
  });
});

describe("Stand und Tag der Zahlung", () => {
  it("der eingetragene Zahlungseingang macht die Rechnung bezahlt ; ohne den Schalter bleibt sie offen", async () => {
    const [a, b, c] = await REST.rechnungen({ drole: "chefin" }); expect(b).toMatchObject({ nr: "UE-2", stufe: "bezahlt", bezahltAm: "2026-12-15", teil: false }); expect(a).toMatchObject({ bezahltAm: "", gestellt: "2026-11-10", faellig: "2026-12-10" }); expect(c.teil).toBe(true);
    S.an = false; expect((await REST.rechnungen({ drole: "chefin" }))[1].bezahltAm).toBe("");
  });
  it("nicht gelesen ist null, nie eine leere Liste", async () => { S.reg = null; expect(await REST.rechnungen({ drole: "chefin" })).toBeNull(); S.reg = reg(); S.kv["state:rechnungzuordnung"] = null; expect(await REST.rechnungen({ drole: "chefin" })).toBeNull(); S.kv["state:rechnreg"] = null; expect(await PROJEKTE.projekteLv({ drole: "chefin" })).toBeNull(); });
});
