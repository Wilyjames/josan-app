// ============================================================
//  TAGESBERICHT · D5 — LA RÈGLE PURE DES FRISTEN (fristen.js), sans serveur. La jumelle SQL est jugée contre ce fichier
//  au banc fristen-pglite ⑦ (mêmes dates 2026–2030).
//   ① les fériés de Rhénanie-Palatinat 2026–2030, nommés un par un (Neujahr, Karfreitag, Ostermontag, 1. Mai,
//     Himmelfahrt, Pfingstmontag, Fronleichnam, 3. Oktober, Allerheiligen, 25. et 26.12)
//   ② week-end et férié → le Werktag PRÉCÉDENT (y compris par-dessus un férié, et d'une année à l'autre)
//   ③ fin de mois : jour 29–31 d'un mois court → son dernier jour, puis le Werktag ; dernier Werktag ; 29.02
//   ④ la liste fermée (regelNorm), la Vorschau (3 prochaines dates), le texte, la marque « Mo 10.12. »
//   ⑤ pur : aucun import (ni lib/feiertageLand.js, ni lib/feiertagListe.js, ni rien de la paie)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  feiertageRP, ostern, werktagVor, istWerktagRP, fristTermine, regelNorm, naechsteTermine, regelText, fristDatumKurz,
  fristZustand, fristenFuerThema, wochenAnfang,
} from "../fristen.js";

const RP = {
  2026: { ostern: "2026-04-05", karfreitag: "2026-04-03", ostermontag: "2026-04-06", himmelfahrt: "2026-05-14", pfingstmontag: "2026-05-25", fronleichnam: "2026-06-04" },
  2027: { ostern: "2027-03-28", karfreitag: "2027-03-26", ostermontag: "2027-03-29", himmelfahrt: "2027-05-06", pfingstmontag: "2027-05-17", fronleichnam: "2027-05-27" },
  2028: { ostern: "2028-04-16", karfreitag: "2028-04-14", ostermontag: "2028-04-17", himmelfahrt: "2028-05-25", pfingstmontag: "2028-06-05", fronleichnam: "2028-06-15" },
  2029: { ostern: "2029-04-01", karfreitag: "2029-03-30", ostermontag: "2029-04-02", himmelfahrt: "2029-05-10", pfingstmontag: "2029-05-21", fronleichnam: "2029-05-31" },
  2030: { ostern: "2030-04-21", karfreitag: "2030-04-19", ostermontag: "2030-04-22", himmelfahrt: "2030-05-30", pfingstmontag: "2030-06-10", fronleichnam: "2030-06-20" },
};

describe("① les fériés RP 2026–2030", () => {
  for (const [j, x] of Object.entries(RP)) {
    it(`${j} : les 11 jours légaux de RP, rien d'autre`, () => {
      expect(ostern(+j)).toBe(x.ostern);
      expect(feiertageRP(+j)).toEqual([`${j}-01-01`, x.karfreitag, x.ostermontag, `${j}-05-01`, x.himmelfahrt, x.pfingstmontag, x.fronleichnam,
        `${j}-10-03`, `${j}-11-01`, `${j}-12-25`, `${j}-12-26`].sort());
      expect(feiertageRP(+j)).not.toContain(`${j}-01-06`);   // Heilige Drei Könige : pas en RP
      expect(feiertageRP(+j)).not.toContain(`${j}-10-31`);   // Reformationstag : pas en RP
      expect(feiertageRP(+j)).not.toContain(x.ostern);        // Ostersonntag : un dimanche, pas un férié légal de RP
    });
  }
  it("hors 1900–2200 : aucune liste (comme le serveur)", () => {
    expect(feiertageRP(1899)).toEqual([]);
    expect(feiertageRP("x")).toEqual([]);
  });
});

describe("② week-end / férié → Werktag précédent", () => {
  it("samedi et dimanche → vendredi ; un férié → la veille ouvrée ; par-dessus un férié ; d'une année à l'autre", () => {
    expect(werktagVor("2026-11-28")).toBe("2026-11-27");   // samedi
    expect(werktagVor("2026-11-29")).toBe("2026-11-27");   // dimanche
    expect(werktagVor("2026-05-01")).toBe("2026-04-30");   // 1. Mai (vendredi)
    expect(werktagVor("2026-04-06")).toBe("2026-04-02");   // Ostermontag → Karfreitag → week-end → jeudi
    expect(werktagVor("2026-12-26")).toBe("2026-12-24");   // samedi 26 → 25 férié → 24
    expect(werktagVor("2027-01-01")).toBe("2026-12-31");   // Neujahr (vendredi) → l'année d'avant
    expect(werktagVor("2026-11-02")).toBe("2026-11-02");   // un lundi ouvré reste
    expect(istWerktagRP("2026-06-04")).toBe(false);        // Fronleichnam
    expect(istWerktagRP("2026-10-03")).toBe(false);        // samedi ET férié
  });
  it("hebdomadaire le dimanche → vendredi ; quand le vendredi est férié → jeudi", () => {
    expect(fristTermine({ art: "woechentlich", wochentag: 7 }, "2026-03-30", "2026-04-12")).toEqual(["2026-04-02", "2026-04-10"]);
    expect(fristTermine({ art: "woechentlich", wochentag: 1 }, "2026-04-01", "2026-04-15")).toEqual(["2026-04-02", "2026-04-13"]);   // Ostermontag → jeudi 2.4
  });
  it("le recul peut sortir de la période (31.12 d'avant) : il n'y entre pas", () => {
    expect(fristTermine({ art: "monatlich", tag: 1 }, "2027-01-01", "2027-01-31")).toEqual([]);
    expect(fristTermine({ art: "monatlich", tag: 1 }, "2026-12-01", "2027-01-31")).toEqual(["2026-12-01", "2026-12-31"]);
  });
});

describe("③ fin de mois, dernier Werktag, 29.02", () => {
  it("jour 31 : le dernier jour d'un mois court, puis le Werktag", () => {
    expect(fristTermine({ art: "monatlich", tag: 31 }, "2027-01-01", "2027-06-30"))
      .toEqual(["2027-01-29", "2027-02-26", "2027-03-31", "2027-04-30", "2027-05-31", "2027-06-30"]);
    expect(fristTermine({ art: "monatlich", tag: 30 }, "2028-02-01", "2028-02-29")).toEqual(["2028-02-29"]);
  });
  it("le dernier Werktag du mois = le jour 31 ramené ; décembre 2026, octobre 2026 (samedi 31)", () => {
    const r = { art: "monatlich_letzter" };
    expect(fristTermine(r, "2026-10-01", "2026-12-31")).toEqual(["2026-10-30", "2026-11-30", "2026-12-31"]);
    expect(fristTermine(r, "2026-01-01", "2026-12-31")).toEqual(fristTermine({ art: "monatlich", tag: 31 }, "2026-01-01", "2026-12-31"));
  });
  it("29.02 : le 29 les années bissextiles, sinon le 28 (ramené au Werktag)", () => {
    const r = { art: "jaehrlich", monat: 2, tag: 29 };
    const tous = [2026, 2027, 2028, 2029, 2030].flatMap((j) => fristTermine(r, `${j}-01-01`, `${j}-12-31`));
    expect(tous).toEqual(["2026-02-27", "2027-02-26", "2028-02-29", "2029-02-28", "2030-02-28"]);
  });
  it("jährlich am 31.05 ; trimestriel le 10 du 1er mois ; trimestriel le 31 du 3e mois", () => {
    expect(fristTermine({ art: "jaehrlich", monat: 5, tag: 31 }, "2026-01-01", "2027-12-31"))
      .toEqual(["2026-05-29", "2027-05-31"]);
    expect(fristTermine({ art: "quartalsweise", monat: 1, tag: 10 }, "2026-01-01", "2026-12-31")).toEqual(["2026-01-09", "2026-04-10", "2026-07-10", "2026-10-09"]);
    expect(fristTermine({ art: "quartalsweise", monat: 3, tag: 31 }, "2026-01-01", "2026-12-31")).toEqual(["2026-03-31", "2026-06-30", "2026-09-30", "2026-12-31"]);
  });
  it("période vide, inversée, plus de 800 jours, règle hors liste : []", () => {
    expect(fristTermine({ art: "monatlich", tag: 10 }, "2026-02-01", "2026-01-01")).toEqual([]);
    expect(fristTermine({ art: "monatlich", tag: 10 }, "2026-01-01", "2028-03-12")).toEqual([]);
    expect(fristTermine({ art: "taeglich" }, "2026-01-01", "2026-12-31")).toEqual([]);
  });
});

describe("④ la liste fermée, la Vorschau, l'affichage", () => {
  it("regelNorm : forme canonique ou null", () => {
    expect(regelNorm({ art: "monatlich", tag: 10, x: 1 })).toEqual({ art: "monatlich", tag: 10 });
    expect(regelNorm({ art: "monatlich_letzter", tag: 3 })).toEqual({ art: "monatlich_letzter" });
    expect(regelNorm({ art: "jaehrlich", monat: 2, tag: 29 })).toEqual({ art: "jaehrlich", monat: 2, tag: 29 });
    for (const r of [{ art: "jaehrlich", monat: 2, tag: 30 }, { art: "jaehrlich", monat: 4, tag: 31 }, { art: "monatlich", tag: 0 },
      { art: "monatlich", tag: "10" }, { art: "woechentlich", wochentag: 8 }, { art: "quartalsweise", monat: 4, tag: 1 }, { art: "taeglich" }, null, []]) {
      expect(regelNorm(r), JSON.stringify(r)).toBeNull();
    }
  });
  it("les 3 prochaines dates à partir d'un jour (le jour compris)", () => {
    expect(naechsteTermine({ art: "monatlich", tag: 10 }, "2026-11-25")).toEqual(["2026-12-10", "2027-01-08", "2027-02-10"]);
    expect(naechsteTermine({ art: "jaehrlich", monat: 5, tag: 31 }, "2026-11-25")).toEqual(["2027-05-31", "2028-05-31", "2029-05-30"]);   // 31.05.2029 = Fronleichnam
    expect(naechsteTermine({ art: "woechentlich", wochentag: 3 }, "2026-11-25")).toEqual(["2026-11-25", "2026-12-02", "2026-12-09"]);
    expect(naechsteTermine({ art: "taeglich" }, "2026-11-25")).toEqual([]);
  });
  it("« Mo 10.12. », le texte de la règle, l'état, le tri par tâche, le lundi", () => {
    expect(fristDatumKurz("2029-12-10")).toBe("Mo 10.12.");
    expect(regelText({ art: "monatlich", tag: 10 })).toBe("monatlich am 10.");
    expect(regelText({ art: "monatlich", tag: 31 })).toBe("monatlich am 31. (sonst Monatsletzter)");
    expect(regelText({ art: "woechentlich", wochentag: 1 })).toBe("wöchentlich am Montag");
    expect(regelText({ art: "jaehrlich", monat: 5, tag: 31 })).toBe("jährlich am 31.05.");
    expect(regelText({ art: "monatlich_letzter" })).toBe("monatlich am letzten Werktag");
    expect(fristZustand({ faellig_am: "2026-11-20", erledigt: false }, "2026-11-25")).toBe("ueberfaellig");
    expect(fristZustand({ faellig_am: "2026-11-27", erledigt: false }, "2026-11-25")).toBe("offen");
    expect(fristZustand({ faellig_am: "2026-11-20", erledigt: true }, "2026-11-25")).toBe("erledigt");
    expect(fristenFuerThema([{ thema_id: "a", faellig_am: "2026-12-01" }, { thema_id: "b" }, { thema_id: "a", faellig_am: "2026-11-01" }], "a")
      .map((x) => x.faellig_am)).toEqual(["2026-11-01", "2026-12-01"]);
    expect(wochenAnfang("2026-11-29")).toBe("2026-11-23");
  });
});

describe("⑤ pur, hors paie", () => {
  it("fristen.js n'importe rien (ni feiertageLand, ni feiertagListe, ni lohn)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/fristen.js"), "utf8");
    expect(src).not.toMatch(/^\s*import\s/m);
    expect(src.replace(/\/\/[^\n]*/g, "")).not.toMatch(/feiertageLand|feiertagListe|lohn/i);
  });
});
