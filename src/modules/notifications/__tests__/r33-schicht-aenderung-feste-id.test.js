// ============================================================
//  r33 · Zusatz aus E (Einsatz-Fix 7e9d50280) — « Neu bestätigen » STAPELTE.
//
//  schichtAenderungNotif hatte, anders als schichtZuweisungNotif, keine feste
//  id : jede Änderung derselben Schicht läutete eine weitere kritische Glocke.
//  Jetzt : feste id je Person + Woche + Kasten + Tag ; eine neue Änderung
//  ersetzt die offene Glocke (neuer Text, wieder ungelesen), und die Rücknahme
//  (schichtGlockenErledigen) greift weiter.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo, schichtGlockenErledigen } from "../repository.js";
import { schichtAenderungNotif, schichtZuweisungId } from "../ereignisse.js";

const ZIEL = { wi: 0, weekTag: "26.10-01.11.26", block: 1, tag: 2 };
const MA = { art: "ma", id: "ma-33" };
const aenderungen = (l) => l.filter((n) => n.typ === "schicht_aenderung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung", rolle: "Einsatzleiter" });
  _resetDemo();
});

describe("schicht_aenderung : eine Glocke je Schicht", () => {
  it("die id ist fest : Person + Woche + Kasten + Tag, getrennt von der Zuweisung", () => {
    const a = schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "uhrzeit", alt: "06:00", neu: "13:00" });
    const b = schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "tp", alt: "Bf", neu: "Depot" });
    expect(a.id).toBeTruthy();
    expect(b.id).toBe(a.id);
    expect(a.id).not.toBe(schichtZuweisungId("ma-33", ZIEL));
    expect(schichtAenderungNotif("ma-33", "Bf Bruchsal", { ...ZIEL, tag: 3 }).id).not.toBe(a.id);
    expect(schichtAenderungNotif("ma-34", "Bf Bruchsal", ZIEL).id).not.toBe(a.id);
    expect(schichtAenderungNotif("ma-33", "Bf Bruchsal", {}).id, "ohne Ziel keine erfundene id").toBeUndefined();
  });

  it("zwei Änderungen derselben Schicht : EINE Glocke, mit dem letzten Stand, wieder ungelesen", async () => {
    await notificationsRepository.sende(schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "uhrzeit", alt: "06:00-16:00", neu: "13:00-23:00" }));
    let l = aenderungen(await notificationsRepository.list(MA));
    expect(l).toHaveLength(1);
    await notificationsRepository.markGelesen(MA, l[0].id);
    await notificationsRepository.sende(schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "uhrzeit", alt: "13:00-23:00", neu: "14:00-00:00" }));
    l = aenderungen(await notificationsRepository.list(MA));
    expect(l, "kein Stapel").toHaveLength(1);
    expect(l[0].text).toContain("14:00-00:00");
    expect(l[0].gelesen_am, "die neue Änderung ist wieder offen").toBeFalsy();
  });

  it("die Rücknahme über schichtGlockenErledigen greift weiter — nur für diesen Tag", async () => {
    await notificationsRepository.sende(schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "uhrzeit", alt: "a", neu: "b" }));
    await notificationsRepository.sende(schichtAenderungNotif("ma-33", "Bf Bruchsal", ZIEL, { feld: "uhrzeit", alt: "b", neu: "c" }));
    await notificationsRepository.sende(schichtAenderungNotif("ma-33", "Bf Bruchsal", { ...ZIEL, tag: 4 }, { feld: "uhrzeit", alt: "a", neu: "b" }));
    expect(await schichtGlockenErledigen("ma-33", ZIEL)).toBe(1);
    const l = aenderungen(await notificationsRepository.list(MA));
    expect(l.map((n) => n.ziel && n.ziel.tag)).toEqual([4]);
  });
});
