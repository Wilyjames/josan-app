// C2-PS-INNEN-W1 · 22.12.2026 — l'accroche dans l'hôte : clé AUS = la sortie d'hier, à l'octet ; AN = la même sortie + `modell1222`. Données inventées ;
// aucune lecture vraie : les lectures sont injectées ou passées toutes faites.
import { describe, it, expect, vi } from "vitest";
import { innenEintrag, innenLesen, innenWas, INNEN_MOTOR_SCHALTER } from "../innen.js";
import { innenW1Modell1222, W1_MODELLE } from "../innenW1Modell1222.js";
import { INNEN_MODELL_SCHALTER } from "../innenW1Lesen1222.js";
import { vertragFehler } from "../../lesen/innen/modell1222/_vertrag.js";
import { zumZeichnen } from "../../lesen/innen/modell1222/uebernehmen.js";
import { GELESEN, HEUTE } from "../../lesen/innen/modell1222/domaenen/__tests__/_welt.js";
const leer = async () => [];
vi.mock("../../../../lib/storage.js", async (o) => ({ ...(await o()), sGetStand: async () => ({ gefallen: true }), sGet: async () => null }));
vi.mock("../../../../data/queryClient.js", () => ({ queryClient: { fetchQuery: async () => null } }));
vi.mock("../../../../supabase.js", () => ({ supabase: { functions: { invoke: async () => ({ data: null, error: new Error("aus") }) } } }));

const HAUPT = (k) => k === INNEN_MOTOR_SCHALTER || /^planspiel:innen_[a-z]+_1218$/.test(k), AN = (k) => HAUPT(k) || k === INNEN_MODELL_SCHALTER;
const lies = (ref, an) => innenLesen(ref, { profil: "chefin", heute: HEUTE, quellen: GELESEN, an, jeLaden: async (_d, q) => q });
describe("l'hôte et les bâtiments de W1", () => {
  it.each(["wochenplan", "berichte", "projekte", "mitarbeiter", "baustelle"])("%s : AUS identique à l'octet, AN le bâtiment en plus", async (domaene) => {
    const aus = await lies({ domaene }, HAUPT), ein = await lies({ domaene }, AN);
    expect(aus.art).toBe("innen"); expect("modell1222" in aus.modell).toBe(false);
    const { modell1222, ...rest } = ein.modell; expect(JSON.stringify(rest)).toBe(JSON.stringify(aus.modell));   // l'intérieur d'hier reste entier dessous
    expect(aus.domaene).toBe(domaene); expect(ein).toMatchObject({ art: "innen", domaene }); expect(modell1222.ort.titel).toBeTruthy(); expect(modell1222.ort.nach.titel).toBeTruthy(); expect(vertragFehler(modell1222)).toEqual([]); expect(vertragFehler(zumZeichnen(modell1222))).toEqual([]);
    expect(modell1222.objekte.length).toBeGreaterThan(0); expect(modell1222.achse.stufen.length).toBeGreaterThan(1);
  });
  it("une Baustelle et une personne : leur propre bâtiment", async () => {
    expect((await lies({ domaene: "baustelle", ziel: "nord" }, AN)).modell.modell1222.titel).toBe("Gleis Nord");
    expect((await lies({ domaene: "mitarbeiter", ziel: "m1" }, AN)).modell.modell1222.titel).toBe("Anna Muster");
  });
  it("le Sakra : AUS « kein Inneres » comme hier, AN un intérieur avec ses objets", async () => {
    expect(innenEintrag("prof.sakra", undefined, HAUPT).art).toBe("kein"); expect(innenWas("prof.sakra", { an: HAUPT }).art).toBe("kein"); expect((await lies("prof.sakra", HAUPT)).art).toBe("kein");
    expect(innenWas("prof.sakra", { an: AN })).toEqual({ art: "innen", ref: "prof.sakra" });
    const r = await lies("prof.sakra", AN); expect(r).toMatchObject({ art: "innen", domaene: "sakra" }); expect(r.modell.objekte.length).toBe(r.modell.modell1222.objekte.length); expect(r.modell.objekte.length).toBeGreaterThan(3);
  });
  it("refus, autre lieu, clé AUS ou échec : le même objet", async () => {
    const m = { x: 1 }, o = { rechte: ["plan"], profil: "chefin", heute: HEUTE, an: AN, lesen: { bestaetigungen: leer, durchfuehrung: leer, lnStaende: leer, lnDigital: leer, sperren: leer, kontoMa: leer }, darf: async () => ({}) };
    expect(await innenW1Modell1222({ domaene: "finanzen" }, m, GELESEN, o)).toBe(m);
    expect(await innenW1Modell1222({ domaene: "wochenplan" }, m, GELESEN, { ...o, an: HAUPT })).toBe(m);
    const nein = { verweigert: true }; expect(await innenW1Modell1222({ domaene: "wochenplan" }, nein, GELESEN, o)).toBe(nein);
    expect(await innenW1Modell1222({ domaene: "projekte" }, m, GELESEN, o)).toBe(m);   // sans l'écran Projekte
    expect(Object.keys(W1_MODELLE)).toHaveLength(6);
  });
});
