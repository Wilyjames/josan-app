// S5-LAGE (24.12.2026) — un écran ne publie pas son propre compte. ABNAHME-2 : sur /koord le bouton J s'écartait du Radar 10 à 40 s,
// parce que la Koordination publiait « LN fehlt » (3) à la place du menu (7) et que le serveur fermait le reste pour tout le monde.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
vi.mock("../../data/backendFlag.js", async (orig) => { const echt = await orig(); return { ...echt, schalterAn: (k) => k === "zwilling:ein_zustand_1213" || echt.schalterAn(k) }; });
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { entscheidungenFuer, messungErgaenzt, weltDesSchirms } from "../../lib/entscheidungen.js";
import { ZUSTAND_SCHALTER, messungJetzt, _zustandZuruecksetzen } from "../../modules/zwillingZustand/zustand.js";

const JETZT = "2026-12-24T09:00:00Z";
const zahl = (regel) => messungJetzt().fakten.filter((f) => f.regel === regel).length;
beforeEach(() => { vi.useFakeTimers({ now: new Date(JETZT) }); schalterLeserSetzen(() => ({ [ZUSTAND_SCHALTER]: "an" })); _zustandZuruecksetzen(); });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

const LN = (...x) => x.map((sid) => ({ sid, id: sid, title: `Baustelle ${sid}`, baustelle: `Baustelle ${sid}`, datum: "2026-12-22" }));

describe("le menu mesure, un écran complète seulement", () => {
  it("sans mesure du menu, l'écran ne publie rien (premier cas : rien n'a encore été mesuré)", () => {
    entscheidungenFuer("teamleiter", weltDesSchirms({ jetzt: JETZT, lnLeistungOhneNachweis: LN("z") }));
    expect(messungJetzt()).toBeNull();
  });
  it("« LN fehlt » reste celui du menu ; ce que le menu ne mesure pas entre", () => {
    entscheidungenFuer("teamleiter", { jetzt: JETZT, lnLeistungOhneNachweis: LN("a", "b", "c"), problemSchichten: [] });
    const vorher = zahl("ln_fehlt"); expect(vorher).toBeGreaterThan(0);
    const menue = messungJetzt().fakten.filter((f) => f.regel === "ln_fehlt").map((f) => f.id);
    entscheidungenFuer("teamleiter", weltDesSchirms({ jetzt: JETZT, lnLeistungOhneNachweis: LN("z"), todosUeberfaellig: 2 }));
    expect(messungJetzt().fakten.filter((f) => f.regel === "ln_fehlt").map((f) => f.id)).toEqual(menue);
    const mit = messungJetzt().gemessen; expect(mit).toContain("ln_fehlt"); expect(mit.some((r) => /^(todo|aufgabe)/.test(r))).toBe(true);
    // l'écran quitté, le menu mesure de nouveau seul, et sa mesure prime
    entscheidungenFuer("teamleiter", { jetzt: JETZT, lnLeistungOhneNachweis: [], problemSchichten: [] }); expect(zahl("ln_fehlt")).toBe(0);
  });
  it("messungErgaenzt : jamais deux fois la même règle", () => {
    const m = messungErgaenzt({ gemessen: ["a"], fakten: [{ id: "a:1", regel: "a" }] }, { gemessen: ["a", "b"], fakten: [{ id: "a:9", regel: "a" }, { id: "b:1", regel: "b" }] });
    expect(m).toEqual({ gemessen: ["a", "b"], fakten: [{ id: "a:1", regel: "a" }, { id: "b:1", regel: "b" }] });
    expect(messungErgaenzt(null, { gemessen: ["a"], fakten: [] })).toBeNull();
  });
  it("les deux écrans de la Koordination portent la marque et lisent les Leistungsnachweise du menu", () => {
    for (const f of ["TeamleiterBereich", "GfCockpit"]) {
      const s = readFileSync(`src/modules/koordination/components/${f}.jsx`, "utf8");
      expect(s, f).toMatch(/weltDesSchirms\(weltFuerKoordination\(\{/); expect(s, f).toMatch(/useLnMenueQuellen\(\{ week, lnState \}\)/);
    }
  });
});
