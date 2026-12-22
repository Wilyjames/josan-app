// ============================================================
//  C2-VITESSE 1222 — l'ordre des lectures du Planspiel (appDatenLaden, leitstandLesen). AUS : les lectures de la suite partent
//  APRÈS la première vague, une par une ; AN : avec elle, une fois chacune, et la ville reçoit les mêmes données. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";

const spur = []; const antwort = (nom, v) => async () => { spur.push(nom); await new Promise((r) => setTimeout(r, 2)); if (kaputt === nom) { kaputt = null; throw new Error("weg"); } return v; };
let kaputt = null;
vi.mock("../../../zwillingRegler/leitstand/laden.js", async (o) => ({ ...(await o()), tor: async (n) => antwort(n, { stufen: ["S1"] })() }));
vi.mock("../einstellen/lesbar1219.js", async (o) => ({ ...(await o()), lesbarStammLesen: () => antwort("einstellenStamm", { signale: [1] })() }));
vi.mock("../baustellenQuelle.js", async (o) => ({ ...(await o()), baustellenNamenLesen: () => antwort("baustellenNamen", ["Testbau"])() }));
vi.mock("../innen.js", async (o) => ({ ...(await o()), innenStammdatenLesen: () => antwort("innenStamm", { carnet: ["Testbau"], mitarbeiter: [] })() }));
vi.mock("../seitHost.jsx", async (o) => ({ ...(await o()), seitLesen: () => antwort("fil", { verlauf: [] })() }));

const SK = await import("../../../../lib/schalterKarte.js");
const { schnellSetzen, leitstandVorziehen } = await import("../schnell1222.js");
const { appDatenLaden } = await import("../appDaten.jsx");
const { quellenHaltenAn, _haltenBanc, quellenStand } = await import("../plan1222/quellen/halten.js");
const KARTE = { "planspiel:autopilot_netz_1217": "an", "fix:planspiel_einstellen_lesbar_1219": "an", "planspiel:seit_blick_1218": "an", "planspiel:baustellen_1218": "an", "planspiel:innen_ansicht_1218": "an" };
const FOLGE = ["autopilot_stufen_lesen", "einstellenStamm", "fil", "baustellenNamen", "innenStamm"];
const laden = async () => { spur.push("welle"); await new Promise((r) => setTimeout(r, 60)); spur.push("welle fertig"); return { karte: SK.readFromKarte(), soll: null, leitstand: { weeks: [], projekte: [] } }; };
const lauf = async (an, { karte = KARTE, l = laden, profil = "chefin" } = {}) => { spur.length = 0; SK.schalterLeserSetzen(() => karte); schnellSetzen(an); const app = {}; await appDatenLaden(app, profil, l); return { spur: [...spur], q: app._q }; };
const DATEN = (q) => ({ a: q.autopilotStufen, e: q.einstellenStamm, f: q.fil, b: q.baustellenNamen, i: q.innenStamm });
beforeEach(() => { kaputt = null; globalThis.document ??= { querySelector: () => null }; });
afterEach(() => { SK.schalterLeserSetzen(null); schnellSetzen(null); _haltenBanc(null); });

describe("appDatenLaden", () => {
  it("AUS : après la première vague, l'une après l'autre", async () => { expect((await lauf(false)).spur).toEqual(["welle", "welle fertig", ...FOLGE]); });
  it("AN : avec la première vague, une fois chacune, et les mêmes données", async () => {
    const aus = await lauf(false), an = await lauf(true);
    expect(an.spur.at(-1)).toBe("welle fertig"); expect([...an.spur].sort()).toEqual([...aus.spur].sort());
    expect(DATEN(an.q)).toEqual(DATEN(aus.q)); expect(DATEN(an.q).b).toEqual(["Testbau"]);
  });
  it("AN : une lecture d'avance tombée est relue à sa place", async () => {
    kaputt = "baustellenNamen"; const an = await lauf(true);
    expect(an.spur.filter((x) => x === "baustellenNamen")).toHaveLength(2); expect(an.q.baustellenNamen).toEqual(["Testbau"]);
  });
  it("AN : les clés et les droits gardent leur mot ; une relecture ciblée ne lit rien d'avance", async () => {
    expect((await lauf(true, { karte: {} })).spur).toEqual(["welle", "welle fertig"]);
    for (const profil of ["teamleiter", "verwaltung"]) { const a = await lauf(false, { profil }), b = await lauf(true, { profil }); expect([profil, [...b.spur].sort()]).toEqual([profil, [...a.spur].sort()]); }
    const gezielt = Object.assign(async () => { spur.push("welle"); return { karte: KARTE, _teil: new Set(["fil"]), baustellenNamen: ["x"], innenStamm: {} }; }, { voll: laden });
    expect((await lauf(true, { l: gezielt })).spur).toEqual((await lauf(false, { l: gezielt })).spur);
  });
  it("AN avec fix:planspiel_quellen_halten_1222 : la tenue reste autour, mêmes appels, mêmes états", async () => {
    const karte = { ...KARTE, "fix:planspiel_quellen_halten_1222": "an" }; const st = () => quellenStand().map((x) => [x.quelle, x.zustand]).sort();
    _haltenBanc({}); const aus = await lauf(false, { karte }); expect(quellenHaltenAn()).toBe(true); const s0 = st();
    _haltenBanc({}); const an = await lauf(true, { karte });
    expect(st()).toEqual(s0); expect(s0.map((x) => x[0])).toEqual(["autopilotStufen", "baustellenNamen", "einstellenStamm", "innenStamm"]);
    expect([...an.spur].sort()).toEqual([...aus.spur].sort()); expect(DATEN(an.q)).toEqual(DATEN(aus.q));
  });
});

describe("leitstandVorziehen (vorziehen de leitstandLesen)", () => {
  it("AUS : null ; AN : part tout de suite, prise une fois", async () => {
    schnellSetzen(false); expect(leitstandVorziehen({ messung: antwort("messung", 1) })).toBeNull();
    schnellSetzen(true); spur.length = 0; const v = leitstandVorziehen({ messung: antwort("messung", 1), lnVersand: null }); await Promise.resolve(); expect(spur).toEqual(["messung"]);
    expect(await v.nehmen("messung", antwort("messung", 2))).toBe(1); expect(await v.nehmen("lnVersand", antwort("ln", 3))).toBe(3);
  });
});
