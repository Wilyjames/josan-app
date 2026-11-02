/**
 * R35 · 27.10.2026 — INHABER-ENTSCHEID : DIE LN-SIGNATUR SPERRT NUR, WENN SICH
 * DER INHALT GEÄNDERT HAT.
 *
 * Gemessen auf Staging (VT2609-B01, Version 43) : « Der Wochenplan wurde nach
 * dieser Fassung geändert » sperrte die Signatur des Sakra, weil der Plan
 * später gespeichert war ; « Auf den letzten Stand bringen » verglich den
 * Inhalt, fand ihn gleich, und legte keine neue Fassung an. Sackgasse.
 *
 * Der Entscheid : EIN Vergleich (fassungInhalt.js) für die Signatur und den
 * Knopf. Der Banc des Inhabers :
 *   ① Plan ohne Änderung neu gespeichert → signierbar ;
 *   ② Plan mit Änderung → veraltet → « Auf den letzten Stand bringen » →
 *     neue Fassung → signierbar.
 * Dazu : die Sakra sieht die Personalnummern der anderen nicht (W4) — das
 * sperrt nicht ; und die alte Zwei-Argumente-Form bleibt beim Datum.
 */
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../woche.js";
import { lnwPlanFassung } from "../../lnwPlanEingaben.js";
import { neuesDokument, neueVersion, normDokument } from "../objekt.js";
import { fassungUeberholt, gruppeDesDokuments, planStaendeDesDokuments } from "../fassungStand.js";
import { fassungInhaltlichVeraltet } from "../fassungInhalt.js";
import { nachfuehrenUnveraendert } from "../ablage.js";

const KEY = "15.06-21.06.26|0";
const ERSTELLT = "2026-06-17T09:00:00.000Z";
const SPAETER = { am: "2026-06-18T08:00:00.000Z", von: "P-Planer" };
const FRUEHER = { am: "2026-06-16T08:00:00.000Z", von: "P-Planer" };

function welt(stand, { uhrzeit0 = "07:00-15:00" } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: uhrzeit0, kunde: "P-Kunde", anr: "A-9001", sid: "s-0", stand };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-9001", sid: "s-1", stand };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];
}
// Die Dispo sieht alles ; die Sakra sieht die Personalnummer der anderen nicht.
const SD_DISPO = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["150 SA"] }], kunden: [] };
const SD_SAKRA = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", funktionen: ["150 SA"] }], kunden: [] };

/** Die Fassung, wie die Dispo sie ablegt : aus dem Plan, mit allen Stammdaten. */
function abgelegt(weeks, { id = "dok-r35-1", jetzt = ERSTELLT } = {}) {
  const g = gruppeDesDokuments(weeks, { baustelle: KEY });
  const [v] = lnwPlanFassung({ weeks, stammdaten: SD_DISPO }, g).vorbereitungen;
  const d = neuesDokument({ id, ...v.entwurf, jetzt, erstelltVon: "P-Manager" });
  return { ...normDokument(d), zustand: "gesendet" };
}

describe("R35 — LN-Signatur : Inhaltsvergleich statt Datumsvergleich", () => {
  it("Ausgang : die Fassung hat Personalnummern (FWD), der Plan ist nach ihr gespeichert", () => {
    const dok = abgelegt(welt(FRUEHER));
    expect(JSON.stringify(dok.tabellen)).toContain("4712");
    expect(planStaendeDesDokuments(welt(SPAETER), dok).length).toBeGreaterThan(0);
  });

  it("① Plan OHNE Änderung später gespeichert → signierbar (Dispo und Sakra)", () => {
    const dok = abgelegt(welt(FRUEHER));
    const nachher = welt(SPAETER);
    expect(fassungUeberholt(dok, nachher, SD_DISPO)).toBe(null);
    expect(fassungUeberholt(dok, nachher, SD_SAKRA), "die Sakra sieht 4712 nicht — das sperrt nicht").toBe(null);
    // die alte Form (ohne Stammdaten) bleibt beim Datum : genau die Sackgasse von Staging
    expect(fassungUeberholt(dok, nachher)?.code).toBe("fassung_vom_plan_ueberholt");
  });

  it("② Plan MIT Änderung → veraltet → « Auf den letzten Stand bringen » → neue Fassung → signierbar", () => {
    const dok = abgelegt(welt(FRUEHER));
    const geaendert = welt(SPAETER, { uhrzeit0: "06:00-14:00" });
    const nein = fassungUeberholt(dok, geaendert, SD_SAKRA);
    expect(nein && nein.code).toBe("fassung_vom_plan_ueberholt");
    expect(nein.planVon).toBe("P-Planer");
    expect(fassungUeberholt(dok, geaendert, SD_DISPO)?.code).toBe("fassung_vom_plan_ueberholt");
    // Der Knopf der Dispo : derselbe Vergleich gibt den Inhalt der neuen Fassung.
    const g = gruppeDesDokuments(geaendert, dok);
    const [v] = lnwPlanFassung({ weeks: geaendert, stammdaten: SD_DISPO }, g).vorbereitungen;
    const urteil = fassungInhaltlichVeraltet({ dokument: dok, entwurf: v.entwurf, zeilen: v.zeilen,
      planStaende: planStaendeDesDokuments(geaendert, dok), periode: v.periode });
    expect(urteil.veraltet).toBe(true);
    expect(urteil.inhalt).not.toBe(null);
    const n = neueVersion(dok, { id: "dok-r35-2", jetzt: "2026-06-18T09:00:00.000Z", von: "P-Manager",
      grund: "Auf den letzten Stand gebracht", ...urteil.inhalt });
    expect(n.refus).toBeUndefined();
    const v2 = { ...n.dokument, zustand: "gesendet" };
    expect(fassungUeberholt(v2, geaendert, SD_SAKRA)).toBe(null);
    expect(fassungUeberholt(v2, geaendert, SD_DISPO)).toBe(null);
  });

  it("EIN Vergleich : der Knopf und die Tür nachfuehren urteilen gleich", () => {
    const dok = abgelegt(welt(FRUEHER));
    for (const [weeks, erwartetGleich] of [[welt(SPAETER), true], [welt(SPAETER, { uhrzeit0: "06:00-14:00" }), false]]) {
      const g = gruppeDesDokuments(weeks, dok);
      const [v] = lnwPlanFassung({ weeks, stammdaten: SD_DISPO }, g).vorbereitungen;
      const urteil = fassungInhaltlichVeraltet({ dokument: dok, entwurf: v.entwurf, zeilen: v.zeilen,
        planStaende: planStaendeDesDokuments(weeks, dok), periode: v.periode });
      const tuer = nachfuehrenUnveraendert([dok], { ...v.entwurf, ...(urteil.inhalt || {}), baustellen: [KEY] });
      expect(urteil.veraltet, JSON.stringify(weeks[0].blocks[0].days[0].uhrzeit)).toBe(!erwartetGleich);
      expect(!!tuer, "die Tür sagt unveraendert genau dann, wenn der Knopf nichts anzieht").toBe(erwartetGleich);
    }
  });

  it("nicht neuer, ohne Datum, Plan nicht gelesen : nichts gesperrt", () => {
    const dok = abgelegt(welt(FRUEHER));
    expect(fassungUeberholt(dok, welt(FRUEHER), SD_SAKRA)).toBe(null);
    expect(fassungUeberholt(dok, welt(undefined), SD_SAKRA)).toBe(null);
    expect(fassungUeberholt(dok, null, SD_SAKRA)).toBe(null);
  });
});
