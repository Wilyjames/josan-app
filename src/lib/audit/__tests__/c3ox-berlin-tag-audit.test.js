// ============================================================
//  M3 c3ox (29.11.2026) · AUDIT — LE JOUR DE BERLIN, PAS LE JOUR UTC
//
//  ① kennzahlen.js l.159 : le Stichtag des « Rückgaben, Pflichten und Kontrollen
//     in Verzug » est le jour de Berlin de `jetzt`. Hier : `jetztIso.slice(0, 10)`,
//     le jour UTC — entre 00:00 et 01:00 (02:00 l'été), une échéance d'HIER
//     n'était pas encore comptée en retard.
//  ② vorwarnen.js l.151 : le filtre `stichtag` de la phrase « Rückstände » est ce
//     même jour (même chaîne que ①).
//  Cas : hiver 00:30, été 01:30, bascule du 25.10, sans fuseau, jour seul, illisible.
//  Rouge sur 3cfd9a20df, vert sur la pointe, sous tout fuseau de machine.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { auditKennzahlen } from "../kennzahlen.js";
import { vorwarnungen } from "../../../modules/assistent/vorwarnen.js";

// [cas, jetzt, jour de Berlin attendu, la veille à Berlin]
const FAELLE = [
  ["hiver, 00:30 à Berlin", "2026-11-28T23:30:00Z", "2026-11-29", "2026-11-28"],
  ["été, 01:30 à Berlin", "2026-07-14T23:30:00.000Z", "2026-07-15", "2026-07-14"],
  ["bascule du 25.10, 00:30 CEST", "2026-10-24T22:30:00Z", "2026-10-25", "2026-10-24"],
  ["bascule du 25.10, 00:30 CET le 26.10", "2026-10-25T23:30:00Z", "2026-10-26", "2026-10-25"],
  ["sans fuseau (lu en UTC)", "2026-11-28T23:30:00", "2026-11-29", "2026-11-28"],
];

const rueck = (q, jetzt) => auditKennzahlen({ quellen: q, jetzt }).messungen.find((m) => m.schluessel === "rueckstaende");
const rs = (faellig) => ({ rueckstaende: [{ art: "rueckgabe", faellig }, { art: "pflicht", faellig: "2099-01-01" }] });

describe("① auditKennzahlen : le Stichtag est le jour de Berlin", () => {
  for (const [fall, jetzt, tag, gestern] of FAELLE) {
    it(`${fall} : une échéance d'hier (${gestern}) est en Verzug, Stichtag ${tag}`, () => {
      const m = rueck(rs(gestern), jetzt);
      expect(m.anzahl).toBe(1);
      expect(m.aufteilung).toEqual({ rueckgabe: 1 });
      expect(m.startpunkt).toContain(`Stichtag: ${tag}.`);
      // ce qui est dû aujourd'hui n'est pas en retard
      expect(rueck(rs(tag), jetzt).anzahl).toBe(0);
    });
  }
  it("jour seul : inchangé (2026-11-29 → Stichtag 2026-11-29)", () => {
    const m = rueck(rs("2026-11-28"), "2026-11-29");
    expect(m.anzahl).toBe(1);
    expect(m.startpunkt).toContain("Stichtag: 2026-11-29.");
    expect(rueck(rs("2026-11-29"), "2026-11-29").anzahl).toBe(0);
  });
  it("illisible : aucun Stichtag, rien n'est compté en Verzug, rien ne tombe", () => {
    const m = rueck(rs("2026-11-28"), "kaputt");
    expect(m.anzahl).toBe(0);
    expect(m.startpunkt).not.toContain("kaputt");
  });
});

describe("② vorwarnungen : le filtre stichtag suit le jour de Berlin", () => {
  const stichtag = (jetzt, faellig) => {
    const { saetze } = vorwarnungen({ drole: "qm", kennzahlenQuellen: rs(faellig), jetzt });
    const s = saetze.find((x) => x.art === "rueckstand");
    return s ? { anzahl: s.anzahl, wert: s.woher.filter.find((f) => f.feld === "stichtag").wert } : null;
  };
  for (const [fall, jetzt, tag, gestern] of FAELLE) {
    it(`${fall} : la phrase « Rückstände » naît et filtre sur ${tag}`, () => {
      expect(stichtag(jetzt, gestern)).toEqual({ anzahl: 1, wert: tag });
    });
  }
  it("jour seul : inchangé", () => {
    expect(stichtag("2026-11-29", "2026-11-28")).toEqual({ anzahl: 1, wert: "2026-11-29" });
  });
  it("illisible : aucune phrase", () => {
    expect(stichtag("kaputt", "2026-11-28")).toBeNull();
  });
});
