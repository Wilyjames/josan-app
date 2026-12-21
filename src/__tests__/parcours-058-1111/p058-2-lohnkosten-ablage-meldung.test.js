// (repris de a/parcours-058-1111, vert depuis rev-statistik P058-2) après un dépôt RÉUSSI de l'agrégat Lohnkosten, l'écran affiche « Nichts abzulegen — auf dieser Seite schon versucht » — à verdir par la correction dans src/modules/statistik/lohnkosten.js (l.259) et src/modules/statistik/components/LohnkostenAblage.jsx (l.45, ablageSatz)
//
// PARCOURS 058 (Lohnbuchhaltung · Lohn › Lohn-Monat › « Lohnkosten für die Statistik ») — mesuré au navigateur, monde de banc
// local : UN tap sur « Aggregat ablegen » (période Quartal) → 1 PATCH state:lohnkosten 200 + 1 verlauf_anhaengen 200, et la
// seule phrase lue à l'écran (dès 0 ms et jusqu'à 5 s) : « Nichts abzulegen — auf dieser Seite schon versucht ».
// Cause : StatistikBereich.jsx l.360-376 — après `r.geschrieben`, invalidateQueries(LOHNKOSTEN_QK) recalcule `roh.res` /
// `fertig.lohnSeaue` ; l'effet (ablegen toujours vrai) repart, `lohnkostenAblegen` répond par la garde de page
// (lohnkosten.js l.259 « schon versucht », geschrieben:false) et `setAblageStand(r)` ÉCRASE le succès.
// Le banc joue exactement ces deux appels (le geste, puis la relance de l'effet) et lit ce que l'écran en fait.
// Monde inventé, aucun nom réel.
import { describe, it, expect, vi, afterEach } from "vitest";
import { lohnkostenAblegen, lohnkostenRepository, _ablageVersuchtLeeren } from "../../modules/statistik/lohnkosten.js";

afterEach(() => { vi.restoreAllMocks(); _ablageVersuchtLeeren(); });

describe("PARCOURS 058 · ② un dépôt réussi se DIT réussi, même quand l'effet repart", () => {
  it("1er appel écrit ; la relance du même agrégat ne doit pas se lire « Nichts abzulegen »", async () => {
    _ablageVersuchtLeeren();
    const spy = vi.spyOn(lohnkostenRepository, "hinterlegen").mockResolvedValue({ geschrieben: true });
    const agregat = { "Erfundene Baustelle": 15000 };
    const r1 = await lohnkostenAblegen("2026-Q4", agregat);
    expect(r1.geschrieben).toBe(true);
    const r2 = await lohnkostenAblegen("2026-Q4", agregat);   // la relance de l'effet après invalidateQueries
    expect(spy).toHaveBeenCalledTimes(1);                      // la garde reste : aucune 2e écriture (pas de boucle)
    // Ce que l'écran en fait (LohnkostenAblage.jsx ablageSatz) : `geschrieben` → « … abgelegt » ; sinon « Nichts abzulegen — <grund> ».
    // La relance doit porter que CET agrégat est déjà déposé sur cette page (ex. `bereitsAbgelegt: true`), pas « schon versucht ».
    expect(r2.fehler).toBeNull();
    expect(r2.geschrieben === true || r2.bereitsAbgelegt === true).toBe(true);
  });
  it("garde-fou : un dépôt REFUSÉ puis relancé reste un refus (pas de faux « abgelegt »)", async () => {
    _ablageVersuchtLeeren();
    vi.spyOn(lohnkostenRepository, "hinterlegen").mockRejectedValue(Object.assign(new Error("Keine Berechtigung"), { code: "42501" }));
    const agregat = { "Erfundene Baustelle": 15000 };
    const r1 = await lohnkostenAblegen("2026-Q3", agregat);
    expect(r1.geschrieben).toBe(false);
    const r2 = await lohnkostenAblegen("2026-Q3", agregat);
    expect(r2.geschrieben).toBe(false);
    expect(r2.bereitsAbgelegt).not.toBe(true);
  });
});

// rev-statistik (P058-2) — et ce que l'écran en DIT : la relance porte le mot du succès.
import { ablageSatz } from "../../modules/statistik/components/LohnkostenAblage.jsx";
describe("PARCOURS 058 · ② la phrase de l'écran", () => {
  it("relance après succès → « … abgelegt » ; « schon versucht » sans succès → « Nichts abzulegen »", async () => {
    _ablageVersuchtLeeren();
    vi.spyOn(lohnkostenRepository, "hinterlegen").mockResolvedValue({ geschrieben: true });
    await lohnkostenAblegen("2026-11", { "Erfundene Baustelle": 900 });
    const r2 = await lohnkostenAblegen("2026-11", { "Erfundene Baustelle": 900 });
    expect(ablageSatz(r2, r2.fehler)).toEqual({ art: "ok", text: "Lohnkosten-Aggregat für die Statistik abgelegt" });
    expect(ablageSatz({ geschrieben: false, grund: "auf dieser Seite schon versucht" }, null).art).toBe("info");
  });
});
