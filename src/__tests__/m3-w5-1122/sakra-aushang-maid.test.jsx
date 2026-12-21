// ============================================================
//  M3.w5 · 22.11.2026 — n°1038 · LES AUSHÄNGE JUGENT « EST-IL SAKRA ? » AU NOM.
//  Deux fiches au même nom : A (maId "a") est Sakra du jour, B (maId "b") ne l'est pas.
//  Quatre lecteurs passent `istSakra(data,name)` : App.jsx heuteQuellen.istSakra, App.jsx MaAnschlaege (Heute),
//  App.jsx MaAnschlaege (Team · BrettAlsKanal), maHeute/components/TeamRestZaehler.jsx → B lit comme Sakra.
//  Clé NEUVE `ma:sakra_aushang_maid_1122`, AUS. Sous AN (avec ma:sakra_maid_1121 an, comme en prod) : B n'est
//  plus Sakra, A le reste. AUS : le nom, comme hier. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const KLE = "ma:sakra_aushang_maid_1122";
const N457 = "ma:sakra_maid_1121";
const AN = new Set();
let LESER = null;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => AN.has(k) }));
vi.mock("react", async (orig) => { const R = await orig(); const useEffect = (f) => { f(); }; return { ...R, default: { ...R, useEffect }, useEffect }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined }) }));
vi.mock("../../modules/ln/hooks.js", () => ({ useSakraKanal: () => ({ nachrichten: [], bilanz: { ungelesen: 1 } }) }));
vi.mock("../../modules/anschlaege/hooks.js", () => ({ useAnschlaege: (l) => { LESER = l; return { liste: [], ungelesen: 0 }; } }));

const { renderToStaticMarkup } = await import("react-dom/server");
const modul = await import("../../modules/maHeute/sakraAushangMaId.js").catch(() => null);
const Z = (await import("../../modules/maHeute/components/TeamRestZaehler.jsx")).default;
const rest = await import("../../modules/maHeute/teamRest.js");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const NAME = "Max Probe";
const leer = () => Array.from({ length: 7 }, () => ({}));
function welt() {
  const t = leer(); t[0] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" };
  const ti = leer().map(() => ""); ti[0] = "Baustelle Nord";
  const pd = (p) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? p : {})) });
  return { weeks: [{ tag: "23.11-29.11.26", monday: new Date("2026-11-23T00:00:00.000Z").toISOString(),
    blocks: [{ titles: ti, days: t, pers: [pd({ gemeldet: NAME, maId: "a", funktion: "150 SA" }), pd({ gemeldet: NAME, maId: "b", funktion: "100 SI" })] }] }],
    stammdaten: { mitarbeiter: [{ id: "a", name: NAME }, { id: "b", name: NAME }] } };
}
const zaehle = (meId) => { LESER = null; renderToStaticMarkup(<Z data={welt()} name={NAME} meId={meId} nurLesen={false} />); return { sakra: LESER && LESER.istSakra, rest: rest.teamRestStand() }; };
const app = () => lies("../../legacy/App.jsx");
const NEU = "(sakraAushangMaIdAn()?istSakraRolle(data,name,me&&me.id):istSakra(data,name))";

beforeEach(() => { AN.clear(); rest.teamRestSetzen(0); });

describe("n°1038 · homonyme B (pas Sakra) — clé AN", () => {
  it("le module existe et juge au maId : A Sakra, B non", () => {
    expect(modul).toBeTruthy(); AN.add(KLE); AN.add(N457);
    expect(modul.SAKRA_AUSHANG_MAID).toBe(KLE);
    expect(modul.sakraAushangIstSakra(welt(), NAME, "a")).toBe(true);
    expect(modul.sakraAushangIstSakra(welt(), NAME, "b")).toBe(false);
  });
  it("TeamRestZaehler : B n'est pas lecteur Sakra (Brett) et le Sakra-Kanal ne compte pas pour lui", () => {
    AN.add(KLE); AN.add(N457);
    expect(zaehle("b")).toEqual({ sakra: false, rest: 0 });
    expect(zaehle("a")).toEqual({ sakra: true, rest: 1 });
  });
  it("App.jsx : les trois lecteurs passent par la clé (heuteQuellen, MaAnschlaege ×2), plus aucun au nom seul", () => {
    const a = app();
    expect(a.split("istSakra:" + NEU).length - 1).toBe(1);
    expect(a.split("istSakra={" + NEU + "}").length - 1).toBe(2);
    expect(a).not.toContain("istSakra:istSakra(data,name)");
    expect(a).not.toContain("istSakra={istSakra(data,name)}");
    expect(a).toMatch(/import \{ sakraAushangMaIdAn \} from "\.\.\/modules\/maHeute\/sakraAushangMaId\.js";/);
    expect(a.split("\n").length - 1).toBe(22520);   // App.jsx : on remplace, on n'insère pas (borne)
  });
});

describe("n°1038 · AUS = hier", () => {
  it("clé absente (même avec ma:sakra_maid_1121 an) : B est Sakra par le nom, comme aujourd'hui", () => {
    AN.add(N457);
    expect(modul.sakraAushangMaIdAn()).toBe(false);
    expect(modul.sakraAushangIstSakra(welt(), NAME, "b")).toBe(true);
    expect(zaehle("b")).toEqual({ sakra: true, rest: 1 });
  });
  it("seule la valeur « an » allume", () => {
    expect(modul.sakraAushangMaIdAn()).toBe(false); AN.add(KLE); expect(modul.sakraAushangMaIdAn()).toBe(true);
  });
  it("la branche AUS d'App.jsx est l'expression d'hier, octet pour octet ; TeamRestZaehler aussi", () => {
    const a = app().split(NEU).join("istSakra(data,name)");
    expect(a).toContain("istSakra:istSakra(data,name),onTab:setTab");
    expect(a.split("<MaAnschlaege me={me} istSakra={istSakra(data,name)} toast={toast}").length - 1).toBe(2);
    expect(lies("../../modules/maHeute/components/TeamRestZaehler.jsx")).toContain("sakraAushangMaIdAn() ? istSakraRolle(data, name, meId) : istSakra(data, name)");
  });
});
