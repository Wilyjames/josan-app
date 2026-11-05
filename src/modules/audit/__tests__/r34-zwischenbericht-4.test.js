// ============================================================
//  28.10.2026 · R3.4 — ZWISCHENBERICHT ECRAN-TEST (4), LE BANC.
//  P1  Budget sans Preiskatalog : « kein Preis hinterlegt », jamais 0 %.
//  Q1  la liste NK prend le dossier écrit tout de suite, et chaque geste dit son mot.
//  Q2  la Mappe prend les chantiers du Wochenplan, sans doublon avec les projets.
//  Q3  la chaîne mesure LN, Besetzung, Kontrolle et Abweichungen sur les données.
// ============================================================
import { describe, it, expect } from "vitest";
import { projektIst, budgetStand } from "../../projekte/logic.js";
import { nkListeNachGeste, nkGesteWort } from "../nkGeste.js";
import { baustellenAusWochen, mappeBaustellen, wochenBefunde } from "../mappeQuellen.js";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
/** KW 45 : ECRAN-TEST le mardi 03.11 (Andrei), A-1 le lundi 02.11 (Lili). */
const WOCHE = { tag: "KW45", monday: MONTAG, blocks: [
  { addr: "", rechnr: "", titles: ["", "ECRAN-TEST", "", "", "", "", ""],
    days: [leerTag, { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" }, ...Array(5).fill(leerTag)],
    pers: [{ perDay: [leerPers, { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" }, ...Array(5).fill(leerPers)] }],
    mat: [] },
  { addr: "", rechnr: "", titles: ["Hbf Speyer", "", "", "", "", "", ""],
    days: [{ ...leerTag, uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1" }, ...Array(6).fill(leerTag)],
    pers: [{ perDay: [{ ...leerPers, funktion: "100 SI", gemeldet: "Lili" }, ...Array(6).fill(leerPers)] }],
    mat: [] },
] };

describe("P1 · Budget ohne Preiskatalog", () => {
  const projekt = { id: "pj1", titel: "Test", anrs: ["A-1"], budget: { gesamt: 1000 }, preise: {} };
  it("ohne Katalog : des heures, aucun prix → « kein Preis hinterlegt », pas 0 %", () => {
    const ist = projektIst({ weeks: [WOCHE], projekt, katalogKunde: {} });
    expect(ist.gesamtStunden).toBe(7.5);
    const s = budgetStand(projekt, ist);
    expect(s.ohnePreis).toBe(true);
    expect(s.quote).toBe(null);
    expect(s.stufe).toBe("ohne_preis");
  });
  it("mit Katalog → la quote en %", () => {
    const ist = projektIst({ weeks: [WOCHE], projekt, katalogKunde: { 100: 50 } });
    const s = budgetStand(projekt, ist);
    expect(s.ohnePreis).toBe(false);
    expect(s.quote).toBeCloseTo(0.375, 5);   // 7,5 h × 50 € / 1 000 €
    expect(s.stufe).toBe("ok");
  });
});

describe("Q1 · la liste NK se met à jour tout de suite", () => {
  it("le dossier rendu remplace le sien, ou entre en tête", () => {
    const alt = [{ id: "n1", titel: "A", status: "erfasst" }];
    expect(nkListeNachGeste(alt, { nichtkonformitaet: { id: "n1", status: "bewertet" } })[0].status).toBe("bewertet");
    expect(nkListeNachGeste(alt, { art: "erfasst", nichtkonformitaet: { id: "n2", titel: "B" } }).map((x) => x.id))
      .toEqual(["n2", "n1"]);
    expect(nkListeNachGeste(undefined, { nichtkonformitaet: { id: "n2" } })).toBe(undefined);
  });
  it("chaque geste a son mot", () => {
    expect(nkGesteWort("erfassen")).toBe("Abweichung erfasst");
    expect(nkGesteWort("bewerten")).toBe("Bewertung festgehalten");
    expect(nkGesteWort("wirksamkeitPruefen")).toBe("Wirksamkeitsprüfung festgehalten");
  });
});

describe("Q2 · la Mappe voit les chantiers planifiés", () => {
  it("projets + Wochenplan, sans doublon", () => {
    const aw = baustellenAusWochen([WOCHE]);
    expect(aw.map((b) => b.aNummer).sort()).toEqual(["A-1", "ECRAN-TEST"]);
    const alle = mappeBaustellen([{ aNummer: "A-1", name: "Projekt Speyer" }], aw);
    expect(alle.map((b) => [b.aNummer, b.name])).toEqual([["A-1", "Projekt Speyer"], ["ECRAN-TEST", "ECRAN-TEST"]]);
    expect(alle.find((b) => b.aNummer === "ECRAN-TEST")).toMatchObject({ von: "2026-11-03", bis: "2026-11-03" });
  });
});

describe("Q3 · la chaîne se mesure sur les données", () => {
  const basis = { aNummer: "ECRAN-TEST", weeks: [WOCHE], stichtag: "2026-11-05" };
  it("tout est là : LN accepté, Durchführung constatée, Kontrolle confirmée, NK close", () => {
    const b = wochenBefunde({ ...basis,
      lnState: { "KW45|0|1": { st: "geprueft" } },
      durchfuehrung: { "KW45_andrei": { schichten: { "b0:t1:p0": { st: "durchgefuehrt" } } } },
      elkontrolle: { "KW45|0|1": { status: "bestaetigt" } },
      nks: [{ id: "nk1", ziel: { art: "baustelle", id: "ECRAN-TEST" }, abschluss: { am: "2026-11-04" } }] });
    expect([b.leistungsnachweis, b.besetzung, b.kontrolle, b.abweichungen])
      .toEqual([MAILLON_STAND.DA, MAILLON_STAND.DA, MAILLON_STAND.DA, MAILLON_STAND.DA]);
  });
  it("ce qui manque se dit « fehlt », avec son compte", () => {
    const b = wochenBefunde({ ...basis, lnState: {}, durchfuehrung: {}, elkontrolle: {},
      nks: [{ id: "nk1", ziel: { art: "baustelle", id: "ECRAN-TEST" } }] });
    expect([b.leistungsnachweis, b.besetzung, b.kontrolle, b.abweichungen])
      .toEqual([MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT]);
    expect(b.leistungsnachweis_hinweis).toMatch(/^1 von 1 /);
  });
  it("source non lue, ou jour à venir : « nicht gemessen » (aucune clé)", () => {
    // AUD-D15-009 (05.11.2026, lot E2) : le PLAN est une source lue — le maillon « Sicherungsmaterial
    // zugeordnet » se mesure dessus (ici : aucun matériel au plan → fehlt). Les sources NON lues
    // (LN, Durchführung, Kontrolle, NK, qualis) ne posent toujours aucune clé.
    const { material, material_hinweis, ...ohnePlan } = wochenBefunde({ ...basis });
    expect(ohnePlan).toEqual({});
    expect([material, material_hinweis]).toEqual([MAILLON_STAND.FEHLT, "Kein Sicherungsmaterial im Plan zugeordnet"]);
    expect(wochenBefunde({ ...basis, stichtag: "2026-11-02", lnState: {} })).toEqual({});
  });
});
