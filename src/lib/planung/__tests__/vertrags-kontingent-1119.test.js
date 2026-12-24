// ============================================================
//  BANC · HOTFIX 19.11 — PLANUNG NACH VERTRAG : la règle pure.
//  Quota hebdomadaire du contrat, tolérance +15 %, état frei / toleranz /
//  ueber / ohne_vertrag, quota saisi au plan sans contrat, déblocage.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { kontingentUrteil, kontingentText, wochenSoll, planKontingentH, STUFE,
  kontingentFreigabeVormerken, kontingentFreigabe, _kontingentFreigabenLeeren, kontingentFreigabeEreignis,
  KONTINGENT_FREIGABE_RECHT, KONTINGENT_SCHALTER } from "../vertragsKontingent.js";
import { rechteKatalog, SONDERRECHTE } from "../../rechteKatalog.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";

const MONTAG = "2026-11-16";
const ma = (x = {}) => ({ id: "ma-test-1", name: "Testperson Eins", ...x });
const h = (x) => Math.round(x * 60);
/** 10 h/Woche réglées par la Lohnbuchhaltung (chiffre rond pour lire le message). */
const SD10 = { vertragsWochenstunden: { "ma-test-1": [{ ab: "2026-01-01", stunden: 10 }] } };

describe("le quota de la semaine vient du contrat", () => {
  it("Minijob (Geringfügig 40 h/Monat) : 40 × 12 / 52 = 9,2 h/Woche", () => {
    expect(wochenSoll({}, ma({ vertrag: "geringfuegig_40" }), MONTAG)).toEqual({ sollMin: h(9.2), quelle: "vertragsart" });
  });
  it("Minijob SAKRA 36 h/Monat : 8,3 h/Woche", () => {
    expect(wochenSoll({}, ma({ vertrag: "geringfuegig_36" }), MONTAG).sollMin).toBe(h(8.3));
  });
  it("Teilzeit 80 h et Werkstudent 80 h : 18,5 h/Woche ; Vollzeit 168 h : 38,8 h/Woche", () => {
    expect(wochenSoll({}, ma({ vertrag: "teilzeit_80" }), MONTAG).sollMin).toBe(h(18.5));
    expect(wochenSoll({}, ma({ vertrag: "werkstudent_80" }), MONTAG).sollMin).toBe(h(18.5));
    expect(wochenSoll({}, ma({ vertrag: "vollzeit_168" }), MONTAG).sollMin).toBe(h(38.8));
  });
  it("la saisie de la Lohnbuchhaltung (sd.vertragsWochenstunden) passe avant la Vertragsart", () => {
    expect(wochenSoll(SD10, ma({ vertrag: "vollzeit_168" }), MONTAG)).toEqual({ sollMin: h(10), quelle: "eigen" });
  });
  it("le défaut de 40 h du Stundenkonto n'est PAS un contrat", () => {
    expect(wochenSoll({ zielStunden: 40 }, ma(), MONTAG)).toBeNull();
  });
  it("sans contrat, le quota saisi au plan (ma.planKontingentH) sert de contrat", () => {
    expect(wochenSoll({}, ma({ planKontingentH: 12 }), MONTAG)).toEqual({ sollMin: h(12), quelle: "plan" });
    expect(wochenSoll({}, ma({ planKontingentH: "7,5" }), MONTAG).sollMin).toBe(h(7.5));
  });
  it("un contrat passe avant le quota du plan", () => {
    expect(wochenSoll({}, ma({ vertrag: "teilzeit_80", planKontingentH: 30 }), MONTAG).quelle).toBe("vertragsart");
  });
  it("un quota illisible, nul ou > 168 h ne compte pas", () => {
    for (const v of ["", null, 0, -3, "abc", 200]) expect(planKontingentH(ma({ planKontingentH: v }))).toBeNull();
  });
});

describe("l'état de la semaine : frei / toleranz / ueber / ohne_vertrag", () => {
  it("sous ou au quota : frei", () => {
    expect(kontingentUrteil(SD10, ma(), h(8), MONTAG).stufe).toBe(STUFE.FREI);
    expect(kontingentUrteil(SD10, ma(), h(10), MONTAG).stufe).toBe(STUFE.FREI);
  });
  it("+10 % : toleranz, avec le message du propriétaire", () => {
    const u = kontingentUrteil(SD10, ma(), h(11), MONTAG);
    expect(u.stufe).toBe(STUFE.TOLERANZ);
    expect(kontingentText(u)).toBe("11,0 Std. / 10,0 Std. Vertrag (+10 %), im Toleranzbereich 15 %");
  });
  it("pile +15 % : encore dans la tolérance", () => {
    const u = kontingentUrteil(SD10, ma(), h(11.5), MONTAG);
    expect(u.stufe).toBe(STUFE.TOLERANZ);
    expect(kontingentText(u)).toBe("11,5 Std. / 10,0 Std. Vertrag (+15 %), im Toleranzbereich 15 %");
  });
  it("une minute au-delà de +15 % : ueber, avertissement", () => {
    const u = kontingentUrteil(SD10, ma(), h(11.5) + 1, MONTAG);
    expect(u.stufe).toBe(STUFE.UEBER);
    expect(kontingentText(u)).toContain("über dem Toleranzbereich 15 %");
  });
  it("Minijob 9,2 h : 10,5 h → toleranz ; 10,6 Std. (+15,2 %) → ueber", () => {
    const m = ma({ vertrag: "geringfuegig_40" });
    expect(kontingentUrteil({}, m, h(10.5), MONTAG).stufe).toBe(STUFE.TOLERANZ);
    expect(kontingentUrteil({}, m, h(10.6), MONTAG).stufe).toBe(STUFE.UEBER);
  });
  it("Teilzeit : 100 h/Monat = 23,1 h → 23 h frei ; 80 h/Monat = 18,5 h → 21 h toleranz, 22 h ueber", () => {
    expect(kontingentUrteil({}, ma({ vertrag: "teilzeit_100" }), h(23), MONTAG).stufe).toBe(STUFE.FREI);
    const t = ma({ vertrag: "teilzeit_80" });
    expect(kontingentUrteil({}, t, h(21), MONTAG).stufe).toBe(STUFE.TOLERANZ);
    expect(kontingentUrteil({}, t, h(22), MONTAG).stufe).toBe(STUFE.UEBER);
  });
  it("sans contrat ni quota : ohne_vertrag, et l'alerte", () => {
    const u = kontingentUrteil({}, ma(), h(20), MONTAG);
    expect(u.stufe).toBe(STUFE.OHNE_VERTRAG);
    expect(kontingentText(u)).toBe("Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen");
  });
  it("le quota du plan se nomme « Wochenkontingent »", () => {
    expect(kontingentText(kontingentUrteil({}, ma({ planKontingentH: 10 }), h(11), MONTAG)))
      .toBe("11,0 Std. / 10,0 Std. Wochenkontingent (+10 %), im Toleranzbereich 15 %");
  });
  it("le jugement ne touche ni la fiche ni les Stammdaten (lecture seule)", () => {
    const m = ma({ vertrag: "teilzeit_80" }); const sd = JSON.parse(JSON.stringify(SD10));
    const a = JSON.stringify([m, sd]); kontingentUrteil(sd, m, h(30), MONTAG); wochenSoll(sd, m, MONTAG);
    expect(JSON.stringify([m, sd])).toBe(a);
  });
});

describe("le déblocage : par Mitarbeiter et par semaine", () => {
  beforeEach(() => _kontingentFreigabenLeeren());
  it("posé pour (personne, semaine), il ne vaut ni pour une autre semaine ni pour une autre personne", () => {
    kontingentFreigabeVormerken({ maRef: "ma-test-1", woche: "KW47", von: "Einsatzleitung Test", name: "Testperson Eins" });
    expect(kontingentFreigabe("ma-test-1", "KW47")).toBeTruthy();
    expect(kontingentFreigabe("ma-test-1", "KW48")).toBeNull();
    expect(kontingentFreigabe("ma-test-2", "KW47")).toBeNull();
  });
  it("la trace dit qui, quand, semaine, Mitarbeiter", () => {
    const f = kontingentFreigabeVormerken({ maRef: "ma-test-1", woche: "KW47", von: "Einsatzleitung Test", name: "Testperson Eins", am: "2026-11-19T10:00:00.000Z" });
    const e = kontingentFreigabeEreignis(f, { istMin: 700, sollMin: 600 });
    expect(e).toMatchObject({ domaene: "plan", aktion: "vertrag_kontingent_freigabe", ref: "KW47" });
    expect(e.details).toMatchObject({ woche: "KW47", maId: "ma-test-1", von: "Einsatzleitung Test", am: "2026-11-19T10:00:00.000Z" });
  });
  it("sans personne ou sans semaine, rien n'est posé", () => {
    expect(kontingentFreigabeVormerken({ maRef: "", woche: "KW47" })).toBeNull();
    expect(kontingentFreigabeVormerken({ maRef: "x", woche: "" })).toBeNull();
  });
  it("le droit de débloquer est au catalogue sous l'interrupteur AN : master, chefin, einsatzleiter", () => {
    // hf-vertrag-planung-3 : AUS, le catalogue du code (et l'écran de réglage) est celui d'hier — le droit n'y est pas.
    expect(rechteKatalog().find((x) => x.recht === KONTINGENT_FREIGABE_RECHT)).toBeUndefined();
    expect(SONDERRECHTE.some((x) => x.recht === KONTINGENT_FREIGABE_RECHT)).toBe(false);
    schalterLeserSetzen(() => ({ [KONTINGENT_SCHALTER]: "an" }));
    try {
      const e = rechteKatalog().find((x) => x.recht === KONTINGENT_FREIGABE_RECHT);
      expect(e).toBeTruthy();
      expect(e.art).toBe("sonder");
      expect([...e.standard].sort()).toEqual(["chefin", "einsatzleiter", "master"]);
    } finally { schalterLeserSetzen(null); }
  });
});
