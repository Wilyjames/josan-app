// ============================================================
//  11.11.2026 · REV-AUDIT 10 — la Mappe passe l'IDENTIFIANT du Mitarbeiter à
//  l'Audit-Probe (câblage de CORR-LIB 2 / L6b, lib/audit/quellen.js).
//  Un titre rangé sous l'identifiant de la personne (Dokumente & Scheine,
//  `mitarbeiterId`) est vu par la porte du planning ; la Mappe, qui ne donnait
//  que le nom, disait « fehlt » pour la même personne, le même jour.
//  DONNÉES INVENTÉES : « Theo Muster », ma-7.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenBefunde } from "../mappeQuellen.js";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const schicht = { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" };
const woche = (zelle) => ({ tag: "KW39", monday: new Date(2026, 8, 21), blocks: [
  { addr: "", rechnr: "", titles: ["", "KENN-BAU", "", "", "", "", ""],
    days: [leerTag, schicht, leerTag, leerTag, leerTag, leerTag, leerTag],
    pers: [{ perDay: [leerPers, zelle, leerPers, leerPers, leerPers, leerPers, leerPers] }], mat: [] }] });
const QUALIS = [{ maId: "ma-7", name: "SAKRA", ablauf: "2026-12-31" }];
const mess = (zelle) => wochenBefunde({ aNummer: "KENN-BAU", weeks: [woche(zelle)], stichtag: "2026-09-25",
  qualis: QUALIS, jetzt: new Date(2026, 9, 1, 8) });

describe("REV-AUDIT 10 · la Befähigung rangée sous l'identifiant est vue par la Mappe", () => {
  it("cellule du plan avec maId ma-7 : « vorhanden »", () => {
    const b = mess({ ...leerPers, funktion: "150 SA", gemeldet: "Theo Muster", maId: "ma-7" });
    expect(b.qualifikation).toBe(MAILLON_STAND.DA);
  });
  it("ancienne cellule sans identifiant : comme avant, le titre ne se rattache pas (« fehlt »)", () => {
    const b = mess({ ...leerPers, funktion: "150 SA", gemeldet: "Theo Muster" });
    expect(b.qualifikation).toBe(MAILLON_STAND.FEHLT);
  });
});
