// ============================================================
//  11.11.2026 · MOD-AUDIT 1 — LA MAPPE NE MESURE PAS UNE PROMESSE.
//
//  L'en-tête de mappeQuellen.js le dit : les maillons se mesurent « sur les
//  jours PASSÉS du chantier (jusqu'au Stichtag), jamais sur une promesse ».
//  Or le Stichtag est la FIN de la période de la Mappe : une Mappe préparée
//  le 11.11 pour « 01.11 – 30.11 » mesurait aussi les jours planifiés du
//  12 au 30 — aucun LN, aucune Kontrolle, aucune Durchführung n'existe
//  encore pour eux, et la chaîne écrivait « fehlt » pour un jour à venir.
//
//  MONDE INVENTÉ : « ZUKUNFT-BAU », « Andrei ».
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenBefunde } from "../mappeQuellen.js";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const schicht = { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" };
const mann = { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" };
/** KW 46 (lundi 09.11.2026) : ZUKUNFT-BAU le mardi 10.11 ET le jeudi 12.11. */
const WOCHE = { tag: "KW46", monday: new Date(2026, 10, 9), blocks: [
  { addr: "", rechnr: "", titles: ["", "ZUKUNFT-BAU", "", "ZUKUNFT-BAU", "", "", ""],
    days: [leerTag, schicht, leerTag, schicht, leerTag, leerTag, leerTag],
    pers: [{ perDay: [leerPers, mann, leerPers, mann, leerPers, leerPers, leerPers] }],
    mat: [] },
] };
/** Le contrôle se prépare le mercredi 11.11 à midi ; la période court jusqu'au 30.11. */
const HEUTE = new Date(2026, 10, 11, 12, 0, 0);
const basis = { aNummer: "ZUKUNFT-BAU", weeks: [WOCHE], stichtag: "2026-11-30", jetzt: HEUTE };

describe("MOD-AUDIT 1 · un jour à venir n'est pas un manque", () => {
  it("période jusqu'au 30.11, vue le 11.11 : seul le 10.11 se mesure", () => {
    const b = wochenBefunde({ ...basis, lnState: {}, durchfuehrung: {}, elkontrolle: {} });
    expect(b.leistungsnachweis).toBe(MAILLON_STAND.FEHLT);
    expect(b.leistungsnachweis_hinweis).toBe("1 von 1 Tagen ohne angenommenen LN: 2026-11-10");
    expect(b.besetzung_hinweis).toBe("1 von 1 Schichten ohne Durchführungs-Feststellung");
    expect(b.kontrolle_hinweis).toBe("1 von 1 Tagen ohne Kontrolle der Einsatzleitung");
  });

  it("le jour passé est en ordre : la chaîne dit « vorhanden », le jeudi à venir ne la rougit pas", () => {
    const b = wochenBefunde({ ...basis,
      lnState: { "KW46|0|1": { st: "geprueft" } },
      durchfuehrung: { "KW46_andrei": { schichten: { "b0:t1:p0": { st: "durchgefuehrt" } } } },
      elkontrolle: { "KW46|0|1": { status: "bestaetigt" } } });
    expect([b.leistungsnachweis, b.besetzung, b.kontrolle])
      .toEqual([MAILLON_STAND.DA, MAILLON_STAND.DA, MAILLON_STAND.DA]);
  });

  it("une période close AVANT aujourd'hui garde sa propre borne", () => {
    const b = wochenBefunde({ ...basis, stichtag: "2026-11-09", lnState: {} });
    expect(b.leistungsnachweis).toBeUndefined();
  });

  it("le Stichtag atteint, tous les jours se mesurent (rien n'est retiré)", () => {
    const b = wochenBefunde({ ...basis, jetzt: new Date(2026, 10, 30, 9, 0, 0), lnState: {} });
    expect(b.leistungsnachweis_hinweis).toBe("2 von 2 Tagen ohne angenommenen LN: 2026-11-10, 2026-11-12");
  });
});
