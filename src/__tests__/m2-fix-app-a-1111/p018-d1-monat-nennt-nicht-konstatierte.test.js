// P018-D1 / P078-F5 — « Monat & Statistik » ne compte que les Schichten qui comptent (voulu), mais taisait
// celles qui sont planifiées et pas encore bestätigt/konstatiert. Attendu : une ligne au-dessus des tuiles dit
// leur nombre (« N Schichten noch nicht bestätigt — sie zählen hier noch nicht ») ; le calcul ne change pas.
// Reprise du banc lot C (a/lot-c-sid-1111 9d12d2f524) : l'information était dans le libellé de la tuile
// « Einsätze », mais `.kl` est en capitales (styles.js:419) et le texte lu par la personne (et par le banc
// du parcours 078, F5) devenait « NOCH NICHT KONSTATIERT ». Elle vit désormais dans une ligne `.hint`, avec
// le mot du Lohn-Monat (« Schichten nicht bestätigt »).
import { describe, it, expect } from "vitest";
import { APP, klammerAb, jsxAusfuehren, jsxElement } from "./_app.js";
import { monthKey } from "../../lib/dates.js";

const E = (iso, zaehlt) => ({ date: new Date(iso + "T12:00:00"), wirk: { zaehlt } });
const QUELLE = [E("2026-11-02", true), E("2026-11-03", false), E("2026-11-04", false), E("2026-11-05", false), E("2026-10-20", false)];
const i = APP.findIndex((z) => z.includes('data-testid="monat-nicht-bestaetigt"'));
const ausdruck = () => { const z = APP[i]; const s = z.indexOf("{(n=>"); return klammerAb(z, s).slice(1, -1); };
const hinweis = (mode, quelle = QUELLE) => jsxAusfuehren(ausdruck(), { tt: (x) => x, mode, mk: "2026-11", monatsQuelle: quelle, monthKey });
const text = (el) => (el ? el.kinder.map((k) => (k && typeof k === "object" ? text(k) : String(k))).join("") : "");

describe("P018-D1 / P078-F5 — Monat & Statistik nomme les Schichten pas encore bestätigt", () => {
  it("la ligne existe une fois, au-dessus des tuiles", () => {
    expect(i).toBeGreaterThan(0);
    expect(APP.filter((z) => z.includes('data-testid="monat-nicht-bestaetigt"'))).toHaveLength(1);
    expect(APP[i]).toContain('<div className="kpis big">');
  });
  it("novembre : 3 planifiées non bestätigt → « 3 Schichten noch nicht bestätigt — … »", async () => {
    expect(text(await hinweis("monat"))).toMatch(/^3 Schichten noch nicht bestätigt — sie zählen hier noch nicht/);
  });
  it("Quartal : la même portée que la liste (tous les mois affichés) → 4", async () => {
    expect(text(await hinweis("quartal"))).toMatch(/^4 Schichten noch nicht bestätigt/);
  });
  it("une seule : « 1 Schicht … »", async () => {
    expect(text(await hinweis("monat", [E("2026-11-02", true), E("2026-11-03", false)]))).toMatch(/^1 Schicht noch nicht bestätigt/);
  });
  it("rien en attente : aucune ligne ; la tuile reste « Einsätze » avec le même compte", async () => {
    expect(await hinweis("monat", [E("2026-11-02", true)])).toBeNull();
    expect((await jsxAusfuehren(jsxElement("Kpi", "v={agg.count} c={C.prim}"), { agg: { count: 1 }, C: { prim: "#000" } })).props).toMatchObject({ l: "Einsätze", v: 1 });
  });
});
