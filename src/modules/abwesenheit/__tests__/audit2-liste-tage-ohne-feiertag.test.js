// ============================================================
//  audit2 métier (10.11.2026) · A1 — LA LISTE DES CONGÉS DIT LES JOURS QUE
//  LE COMPTE DÉBITE.
//
//  La liste « URLAUB (GENEHMIGT) » porte, depuis l'audit 18-K2, « combien de
//  jours le compte débite » (logic.js, `mach`). Depuis R3.2 (27.10) le compte
//  ne débite plus un jour férié (`urlaubVerbuchen`, `urlaubGenehmigungVorschau`)
//  — la liste, son CSV et le Personalbuch comptaient encore lu–ve tout court.
//  Mesuré : Urlaub 21.12.2026 – 01.01.2027 → liste « 10 Tage », compte 8
//  (25.12 et 01.01 sont des vendredis fériés).
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abwesenheitsListe, abwesenheitenCsv } from "../logic.js";
import { feiertageZeitraum } from "../wirkung.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../verwaltung/repository.js";

const A = { id: "u-weihnachten", typ: "urlaub", status: "genehmigt", name: "Mia Muster", maId: "m1", von: "2026-12-21", bis: "2027-01-01" };
const SD = {};   // Stammdaten sans liste propre : les jours fériés calculés (lib/lohn.js)
const feiertage = (von, bis) => feiertageZeitraum(SD, von, bis);
const HEUTE = new Date("2026-12-01T10:00:00");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("audit2 A1 — les jours d'un Urlaub dans la liste = les jours débités du compte", () => {
  it("① 21.12.2026 – 01.01.2027 : 8 jours (10 lu–ve moins le 25.12 et le 01.01), comme le compte", async () => {
    const liste = abwesenheitsListe({ antraege: [A], heute: HEUTE, feiertage });
    expect(liste.urlaub[0].tage).toBe(8);
    await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: A.id, von: A.von, bis: A.bis, akteur: "Verwaltung", feiertage: feiertage(A.von, A.bis) });
    const gebucht = MEM[VERWALTUNG_KEY].urlaubKonto.m1.gebuchteAntraege[A.id].tageListe;
    expect(gebucht, "ni le 25.12 ni le 01.01").not.toEqual(expect.arrayContaining(["2026-12-25"]));
    expect(gebucht.length, "le compte et la liste disent le même nombre").toBe(liste.urlaub[0].tage);
  });

  it("② le CSV porte le même nombre", () => {
    const csv = abwesenheitenCsv(abwesenheitsListe({ antraege: [A], heute: HEUTE, feiertage }));
    expect(csv.split("\n")[1]).toBe("Urlaub;Mia Muster;21.12.2026;01.01.2027;8;kommend;vom Mitarbeiter beantragt");
  });

  it("③ un Urlaub posé sur le seul jour férié compte 0 jour ; une semaine sans jour férié reste à 5", () => {
    const l = abwesenheitsListe({ heute: HEUTE, feiertage, antraege: [
      { ...A, id: "u-fei", von: "2026-12-25", bis: "2026-12-25" },
      { ...A, id: "u-woche", von: "2026-11-16", bis: "2026-11-22" }] });
    expect(l.urlaub.find((z) => z.antragId === "u-fei").tage).toBe(0);
    expect(l.urlaub.find((z) => z.antragId === "u-woche").tage).toBe(5);
  });

  it("④ sans `feiertage` (anciens appelants), la lecture d'avant tient : lu–ve", () => {
    expect(abwesenheitsListe({ antraege: [A], heute: HEUTE }).urlaub[0].tage).toBe(10);
  });
});
