// ============================================================
//  HOTFIX 15.12 — le module pur de la clé `hotfix:ruhe_wochengrenze_1215` (src/lib/hotfixRuheWochengrenze1215.js).
//  Valeurs d'or calculées À LA MAIN (UTC = Berlin − 1 h en hiver, − 2 h en été ; bascules le dimanche à 01:00 UTC :
//  29.03.2026 et 28.03.2027 02:00 CET → 03:00 CEST ; 25.10.2026 03:00 CEST → 02:00 CET). Le même résultat dans les
//  deux fuseaux du banc.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import {
  RUHE_WOCHENGRENZE_SCHALTER, ruheWochengrenzeAn, RUHE_WOCHENGRENZE_TEXT, minutenVon, montagVon, wandInstant,
  schichtSpanne, ruheMinuten, ruhePruefen, nachbarwocheFehlt,
} from "../../lib/hotfixRuheWochengrenze1215.js";

afterEach(() => schalterLeserSetzen(null));
const U = (j, mo, t, h = 0, mi = 0) => Date.UTC(j, mo - 1, t, h, mi);
const dauer = (s) => (s.en - s.s) / 60000;

describe("la clé", () => {
  it("éteinte sans carte, pour toute valeur autre que « an », et si la carte lève", () => {
    expect(RUHE_WOCHENGRENZE_SCHALTER).toBe("hotfix:ruhe_wochengrenze_1215");
    expect(ruheWochengrenzeAn()).toBe(false);
    for (const v of ["aus", "ein", "AN", "true", 1, true]) {
      schalterLeserSetzen(() => ({ [RUHE_WOCHENGRENZE_SCHALTER]: v }));
      expect(ruheWochengrenzeAn(), String(v)).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(ruheWochengrenzeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [RUHE_WOCHENGRENZE_SCHALTER]: "an" }));
    expect(ruheWochengrenzeAn()).toBe(true);
  });
  it("la phrase est en allemand, sans chiffre ni nom (une clé de tt())", () => {
    expect(RUHE_WOCHENGRENZE_TEXT.NACHBARWOCHE_FEHLT).toBe("Für die Ruhezeit am Wochenwechsel fehlt die Nachbarwoche im Plan; eine Schicht dort wird nicht gesehen.");
    expect(RUHE_WOCHENGRENZE_TEXT.NACHBARWOCHE_FEHLT).not.toMatch(/\d/);
  });
});

describe("minutes et lundis", () => {
  it("minutenVon lit comme arbzgMap ; illisible → null", () => {
    expect(minutenVon("06:00")).toBe(360);
    expect(minutenVon("8:59")).toBe(539);
    expect(minutenVon("24:00")).toBe(1440);
    for (const x of [null, undefined, "", "abc", "22"]) expect(minutenVon(x), String(x)).toBe(null);
  });
  it("montagVon : le lundi de la semaine, y compris le dimanche du changement d'heure", () => {
    expect(montagVon("2026-03-29")).toBe("2026-03-23");
    expect(montagVon("2026-03-30")).toBe("2026-03-30");
    expect(montagVon("2026-10-25")).toBe("2026-10-19");
    expect(montagVon("2027-03-28")).toBe("2027-03-22");
    expect(montagVon("2026-12-13")).toBe("2026-12-07");
    expect(montagVon("2026-12-14")).toBe("2026-12-14");
    expect(montagVon("kaputt")).toBe("");
    expect(montagVon(null)).toBe("");
  });
});

describe("R05 — l'heure murale de Berlin devient un instant", () => {
  it("jours ordinaires, avant et après les bascules", () => {
    expect(wandInstant("2026-12-14", 360)).toBe(U(2026, 12, 14, 5));          // 06:00 CET
    expect(wandInstant("2026-12-13", 1440 + 360)).toBe(U(2026, 12, 14, 5));   // le lendemain 06:00
    expect(wandInstant("2026-03-28", 1410)).toBe(U(2026, 3, 28, 22, 30));     // sa 23:30 CET
    expect(wandInstant("2026-03-29", 540)).toBe(U(2026, 3, 29, 7));           // so 09:00 CEST
    expect(wandInstant("2026-03-29", 90)).toBe(U(2026, 3, 29, 0, 30));        // so 01:30 CET (avant la bascule)
    expect(wandInstant("2027-03-28", 630)).toBe(U(2027, 3, 28, 8, 30));       // so 10:30 CEST
    expect(wandInstant("2026-10-25", 180)).toBe(U(2026, 10, 25, 2));          // so 03:00 CET (unique)
    expect(wandInstant("2026-10-25", 90, true)).toBe(U(2026, 10, 24, 23, 30)); // so 01:30 CEST (unique)
    expect(wandInstant("2026-10-25", 90, false)).toBe(U(2026, 10, 24, 23, 30));
  });
  it("l'heure SAUTÉE (29.03.2026, 02:30) se lit 03:30 d'été, au plus tôt comme au plus tard", () => {
    expect(wandInstant("2026-03-29", 150, false)).toBe(U(2026, 3, 29, 1, 30));
    expect(wandInstant("2026-03-29", 150, true)).toBe(U(2026, 3, 29, 1, 30));
  });
  it("l'heure RÉPÉTÉE (25.10.2026, 02:00-02:59) : la première occurrence au plus tôt, la seconde au plus tard", () => {
    expect(wandInstant("2026-10-25", 150, true)).toBe(U(2026, 10, 25, 0, 30));   // 02:30 CEST
    expect(wandInstant("2026-10-25", 150, false)).toBe(U(2026, 10, 25, 1, 30));  // 02:30 CET
    expect(wandInstant("2026-10-25", 120, true)).toBe(U(2026, 10, 25, 0, 0));
    expect(wandInstant("2026-10-25", 120, false)).toBe(U(2026, 10, 25, 1, 0));
  });
  it("illisible → null, jamais l'époque", () => {
    expect(wandInstant("kaputt", 0)).toBe(null);
    expect(wandInstant("2026-12-14", NaN)).toBe(null);
    expect(wandInstant(null, 60)).toBe(null);
  });
});

describe("R05 — une Schicht, minuit et les deux bascules", () => {
  it("22:00-06:00 dure 8 h, 7 h la nuit du passage à l'été, 9 h la nuit du retour à l'hiver", () => {
    expect(dauer(schichtSpanne("2026-12-13", "22:00", "06:00"))).toBe(480);
    expect(schichtSpanne("2026-03-28", "22:00", "06:00")).toEqual({ s: U(2026, 3, 28, 21), en: U(2026, 3, 29, 4) });
    expect(dauer(schichtSpanne("2026-03-28", "22:00", "06:00"))).toBe(420);
    expect(schichtSpanne("2026-10-24", "22:00", "06:00")).toEqual({ s: U(2026, 10, 24, 20), en: U(2026, 10, 25, 5) });
    expect(dauer(schichtSpanne("2026-10-24", "22:00", "06:00"))).toBe(540);
    expect(dauer(schichtSpanne("2027-03-27", "22:00", "06:00"))).toBe(420);
  });
  it("heure répétée : la fin au plus tard, le début au plus tôt (la Schicht la plus large)", () => {
    expect(schichtSpanne("2026-10-24", "18:00", "02:30")).toEqual({ s: U(2026, 10, 24, 16), en: U(2026, 10, 25, 1, 30) });
    expect(dauer(schichtSpanne("2026-10-24", "18:00", "02:30"))).toBe(570);
    expect(schichtSpanne("2026-10-25", "02:30", "10:30")).toEqual({ s: U(2026, 10, 25, 0, 30), en: U(2026, 10, 25, 9, 30) });
    expect(dauer(schichtSpanne("2026-10-25", "02:30", "10:30"))).toBe(540);
  });
  it("fin ≤ début → le lendemain ; 24:00 ; bornes illisibles → null", () => {
    expect(dauer(schichtSpanne("2026-12-14", "14:00", "22:00"))).toBe(480);
    expect(dauer(schichtSpanne("2026-12-14", "22:00", "24:00"))).toBe(120);
    expect(dauer(schichtSpanne("2026-12-14", "08:00", "08:00"))).toBe(1440);
    expect(schichtSpanne("2026-12-14", null, "06:00")).toBe(null);
    expect(schichtSpanne("2026-12-14", "abc", "06:00")).toBe(null);
    expect(schichtSpanne("kaputt", "06:00", "14:00")).toBe(null);
  });
});

describe("R04 / R05 — le repos entre deux Schichten (minutes réelles, à la main)", () => {
  const paar = (a, b) => ruheMinuten(schichtSpanne(...a), schichtSpanne(...b));
  const FAELLE = [
    ["so 14–22 → mo 6 (frontière)", ["2026-12-13", "14:00", "22:00"], ["2026-12-14", "06:00", "14:00"], 480],
    ["sa 15–23:30 → so 10:30, 29.03.2026", ["2026-03-28", "15:00", "23:30"], ["2026-03-29", "10:30", "18:30"], 600],
    ["sa 17–1 → so 12:30, 29.03.2026", ["2026-03-28", "17:00", "01:00"], ["2026-03-29", "12:30", "20:30"], 630],
    ["Auftrag sa 22–6 → so 16:30, 29.03.2026", ["2026-03-28", "22:00", "06:00"], ["2026-03-29", "16:30", "23:00"], 630],
    ["sa 14–22 → so 8:30, 25.10.2026", ["2026-10-24", "14:00", "22:00"], ["2026-10-25", "08:30", "16:30"], 690],
    ["sa 18–2:30 → so 13, 25.10.2026", ["2026-10-24", "18:00", "02:30"], ["2026-10-25", "13:00", "21:00"], 630],
    ["sa 14–16 → so 2:30, 25.10.2026", ["2026-10-24", "14:00", "16:00"], ["2026-10-25", "02:30", "10:30"], 630],
    ["so 20–4 → mo 14, 25./26.10.2026", ["2026-10-25", "20:00", "04:00"], ["2026-10-26", "14:00", "22:00"], 600],
    ["sa 15–23:30 → so 10:30, 28.03.2027", ["2027-03-27", "15:00", "23:30"], ["2027-03-28", "10:30", "18:30"], 600],
    ["so 22–6 → mo 15, 28./29.03.2027", ["2027-03-28", "22:00", "06:00"], ["2027-03-29", "15:00", "23:00"], 540],
    ["so 14–22 → mo 9, 28./29.03.2027", ["2027-03-28", "14:00", "22:00"], ["2027-03-29", "09:00", "17:00"], 660],
    ["chevauchement = 0", ["2026-12-14", "06:00", "18:00"], ["2026-12-14", "10:00", "14:00"], 0],
  ];
  for (const [name, a, b, gold] of FAELLE) {
    it(`${name} : ${gold} min, dans les deux sens`, () => {
      expect(paar(a, b)).toBe(gold);
      expect(paar(b, a)).toBe(gold);
    });
  }
});

describe("ruhePruefen — la vacation simulée face aux Schichten de la personne, par date", () => {
  const plan = (o) => (iso) => o[iso] || [];
  it("sans Schicht la veille ni le lendemain : rien n'est jugé (comme aujourd'hui dans la semaine)", () => {
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: plan({}) }))
      .toEqual({ nachbar: false, verletzt: false, kuerzeste: null });
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: plan({ "2026-12-12": [{ von: "06:00", bis: "05:00" }] }) }).nachbar).toBe(false);
  });
  it("dimanche 14–22 de la semaine d'avant, vacation lundi 06:00 : 480 min, exclu", () => {
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: plan({ "2026-12-13": [{ von: "14:00", bis: "22:00" }] }) }))
      .toEqual({ nachbar: true, verletzt: true, kuerzeste: { iso: "2026-12-13", von: "14:00", bis: "22:00", minuten: 480 } });
  });
  it("lundi 09:00 de la semaine d'après, vacation dimanche 14–22 (28.03.2027) : 660 min tout juste, pas exclu ; 08:59 : exclu", () => {
    const r = ruhePruefen({ nachtIso: "2027-03-28", von: "14:00", bis: "22:00", schichtenAm: plan({ "2027-03-29": [{ von: "09:00", bis: "17:00" }] }) });
    expect(r).toEqual({ nachbar: true, verletzt: false, kuerzeste: { iso: "2027-03-29", von: "09:00", bis: "17:00", minuten: 660 } });
    expect(ruhePruefen({ nachtIso: "2027-03-28", von: "14:00", bis: "22:00", schichtenAm: plan({ "2027-03-29": [{ von: "08:59", bis: "16:59" }] }) }).verletzt).toBe(true);
  });
  it("le repos le plus court l'emporte, J-2 compris (une Schicht de 23 h la veille de la veille)", () => {
    const r = ruhePruefen({ nachtIso: "2026-12-16", von: "06:00", bis: "14:00", schichtenAm: plan({
      "2026-12-14": [{ von: "23:00", bis: "22:00" }],   // lu 23:00 → ma 22:00 : 8 h avant mercredi 06:00
      "2026-12-17": [{ von: "06:00", bis: "14:00" }],   // je 06:00 : 16 h après
    }) });
    expect(r).toEqual({ nachbar: true, verletzt: true, kuerzeste: { iso: "2026-12-14", von: "23:00", bis: "22:00", minuten: 480 } });
  });
  it("une voisine aux heures illisibles ouvre le jugement mais n'exclut pas (comme arbzgMap)", () => {
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: plan({ "2026-12-13": [{ von: null, bis: null }] }) }))
      .toEqual({ nachbar: true, verletzt: false, kuerzeste: null });
  });
  it("ne lève jamais", () => {
    const leer = { nachbar: false, verletzt: false, kuerzeste: null };
    expect(ruhePruefen()).toEqual(leer);
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: () => { throw new Error("x"); } })).toEqual(leer);
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "06:00", bis: "14:00", schichtenAm: "kein" })).toEqual(leer);
    expect(ruhePruefen({ nachtIso: "2026-12-14", von: "nachts", bis: "14:00", schichtenAm: plan({}) })).toEqual(leer);
  });
});

describe("nachbarwocheFehlt", () => {
  it("lundi sans la semaine d'avant, dimanche sans celle d'après ; le milieu de semaine ne demande rien", () => {
    expect(nachbarwocheFehlt(["2026-12-14"], (m) => m === "2026-12-14")).toBe(true);
    expect(nachbarwocheFehlt(["2026-12-14"], () => true)).toBe(false);
    expect(nachbarwocheFehlt(["2026-12-13"], (m) => m === "2026-12-07")).toBe(true);
    expect(nachbarwocheFehlt(["2026-12-16"], () => false)).toBe(false);
    expect(nachbarwocheFehlt(["2026-03-29"], (m) => m === "2026-03-23")).toBe(true);
  });
  it("ne lève jamais", () => {
    expect(nachbarwocheFehlt([], () => false)).toBe(false);
    expect(nachbarwocheFehlt(null, () => false)).toBe(false);
    expect(nachbarwocheFehlt(["2026-12-14"], "x")).toBe(false);
    expect(nachbarwocheFehlt(["2026-12-14"], () => { throw new Error("x"); })).toBe(false);
  });
});
