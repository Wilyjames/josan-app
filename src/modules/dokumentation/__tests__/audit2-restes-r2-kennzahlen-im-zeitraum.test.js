// ============================================================
//  audit2 restes R2 (10.11.2026) · métier U2 — LES KENNZAHLEN « Urlaubstage »
//  ET « Kranktage » DU PERSONALBUCH NE COMPTENT QUE LES JOURS DU LIVRE.
//
//  Un Urlaub 26.10.–06.11. dans le livre de NOVEMBRE comptait 10 jours (la
//  demande entière) ; le livre d'octobre en comptait 10 aussi : les mêmes
//  jours deux fois, dans deux livres. Idem pour un Krank à cheval.
//  La règle des jours est celle de la colonne « Tage » : lu–ve ; pour un
//  Urlaub, moins les jours fériés (ceux que le compte ne débite pas).
//  La colonne « Tage » de la ligne, elle, reste la demande entière.
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { personalbuch } from "../buecher/verwaltung.js";

const LEUTE = [{ id: "m1", name: "Mia Muster" }, { id: "m2", name: "Ben Beispiel" }];
const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const DEZ = { art: "monat", von: "2026-12-01", bis: "2026-12-31" };
const JAHR = { art: "jahr", von: "2026-01-01", bis: "2026-12-31" };
const FEIERTAGE = ["2026-12-25", "2027-01-01"];
const feiertage = (von, bis) => FEIERTAGE.filter((t) => t >= von && t <= bis);
const kz = (buch) => Object.fromEntries(buch.kennzahlen.map((k) => [k.label, k.wert]));
const tab = (buch, name, titel) => (buch.objekte.find((o) => o.titel === name).bloecke.find((b) => b.titel === titel));
const zelle = (t, spalte, zeile = 0) => t.zeilen[zeile][t.kopf.indexOf(spalte)];
const buchVon = (antraege, spanne, jetzt) => personalbuch({ verwaltung: {}, antraege, sonstige: [], verf: {}, mitarbeiter: LEUTE, feiertage }, { spanne, jetzt: new Date(jetzt) }).buch;

describe("R2 — Urlaubstage / Kranktage : seulement les jours DANS la période du livre", () => {
  const URLAUB = { id: "u1", typ: "urlaub", status: "genehmigt", name: "Mia Muster", maId: "m1", von: "2026-10-26", bis: "2026-11-06" };
  const KRANK = { id: "k1", typ: "krank", status: "genehmigt", name: "Ben Beispiel", maId: "m2", von: "2026-11-27", bis: "2026-12-03", fileId: "au-1" };

  it("① Urlaub 26.10.–06.11. : 5 jours en octobre, 5 en novembre — plus 10 dans chacun", () => {
    expect(kz(buchVon([URLAUB], OKT, "2026-10-31T10:00:00"))["Urlaubstage"]).toBe(5);
    const nov = buchVon([URLAUB], NOV, "2026-11-30T10:00:00");
    expect(kz(nov)["Urlaubstage"]).toBe(5);
    expect(zelle(tab(nov, "Mia Muster", "Abwesenheiten"), "Tage"), "la ligne garde les jours de la demande entière").toBe("10");
  });

  it("② la somme des livres mensuels = le livre de l'année (aucun jour compté deux fois)", () => {
    const monate = [OKT, NOV, DEZ].map((s) => kz(buchVon([URLAUB, KRANK], s, s.bis + "T10:00:00")));
    const jahr = kz(buchVon([URLAUB, KRANK], JAHR, "2026-12-31T10:00:00"));
    expect(monate.reduce((s, k) => s + k["Urlaubstage"], 0)).toBe(10);
    expect(jahr["Urlaubstage"]).toBe(10);
    expect(monate.map((k) => k["Kranktage"])).toEqual([0, 2, 3]);   // Fr 27.11, Mo 30.11 · Di–Do 01.–03.12
    expect(jahr["Kranktage"]).toBe(5);
  });

  it("③ Urlaub 21.12.2026–08.01.2027, livre de décembre : 8 jours (9 lu–ve moins le 25.12 férié) ; la demande entière en compte 13", () => {
    const U = { id: "u2", typ: "urlaub", status: "genehmigt", name: "Mia Muster", maId: "m1", von: "2026-12-21", bis: "2027-01-08" };
    const dez = buchVon([U], DEZ, "2026-12-31T10:00:00");
    expect(kz(dez)["Urlaubstage"]).toBe(8);
    expect(zelle(tab(dez, "Mia Muster", "Abwesenheiten"), "Tage")).toBe("13");   // 15 lu–ve moins le 25.12 et le 01.01
  });

  it("④ une absence entièrement dans la période compte comme avant", () => {
    const U = { id: "u3", typ: "urlaub", status: "genehmigt", name: "Mia Muster", maId: "m1", von: "2026-11-09", bis: "2026-11-13" };
    const K = { id: "k3", typ: "krank", status: "genehmigt", name: "Ben Beispiel", maId: "m2", von: "2026-11-05", bis: "2026-11-09", fileId: "au-3" };
    const k = kz(buchVon([U, K], NOV, "2026-11-30T10:00:00"));
    expect(k["Urlaubstage"]).toBe(5);
    expect(k["Kranktage"]).toBe(3);
  });
});
