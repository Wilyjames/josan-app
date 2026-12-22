// ============================================================
//  C2-CSS-RESSOURCEN P4 (22.12.2026, compte 2) — banc de fix:datum_jjjj_1222 : les dates affichées en TT.MM.JJJJ.
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : dateLabel / weekLabel / jahrStelle rendent ce qu'ils
//    rendaient hier (« 21.12.26 », « KW 52 · 21.12-27.12.26 », "2-digit"), sur une série de dates, UTC et Berlin ;
//  ② AN : année sur 4 chiffres (« 21.12.2026 », "numeric") ; weekLabel garde sa plage (exception mesurée à 390) ;
//  ③ la clé de semaine STOCKÉE (weekTagFor) ne change jamais ;
//  ④ jahrStelle() suit la clé (prête pour les sites à « year: 2-digit » propres, non touchés ici : voir la fiche).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { dateLabel, weekLabel, weekTagFor, jahrStelle, DATUM_JJJJ, _datumJjjjZuruecksetzen } from "../dates.js";

let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _datumJjjjZuruecksetzen(); };
afterEach(() => setzen({}));

const TAGE = [new Date(2026, 11, 21), new Date(2026, 11, 27), new Date(2027, 0, 1), new Date(2000, 1, 29), new Date(1999, 11, 31), new Date(2030, 5, 15, 23, 30)];
const MONTAGE = [new Date(2026, 11, 21), new Date(2026, 11, 28), new Date(2027, 0, 4)];
const zweistellig = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;
const vierstellig = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

describe("① AUS : comme hier", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [DATUM_JJJJ]: wert });
      expect(jahrStelle()).toBe("2-digit");
      for (const d of TAGE) expect(dateLabel(d)).toBe(zweistellig(d));
      for (const m of MONTAGE) expect(weekLabel({ monday: m, tag: "x" })).toMatch(/^KW \d{2} · \d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/);
      expect(weekLabel({ monday: new Date(2026, 11, 21), tag: "x" })).toBe("KW 52 · 21.12-27.12.26");
    });
  }
  it("lecteur qui lève → AUS", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _datumJjjjZuruecksetzen();
    expect(dateLabel(TAGE[0])).toBe("21.12.26");
  });
  it("valeurs vides inchangées", () => {
    expect(dateLabel(null)).toBe(""); expect(dateLabel(new Date("x"))).toBe(""); expect(weekLabel({ monday: null, tag: "t" })).toBe("KW ? · t");
  });
});

describe("② AN : TT.MM.JJJJ", () => {
  it("dateLabel, weekLabel, jahrStelle", () => {
    setzen({ [DATUM_JJJJ]: "an" });
    expect(jahrStelle()).toBe("numeric");
    for (const d of TAGE) expect(dateLabel(d)).toBe(vierstellig(d));
    // exception mesurée : la plage du sélecteur de semaine garde sa forme (sinon coupée à 390 : « 27.12.20… »)
    expect(weekLabel({ monday: new Date(2026, 11, 21), tag: "x" })).toBe("KW 52 · 21.12-27.12.26");
  });
  it("Intl avec jahrStelle() : année sur 4 chiffres", () => {
    setzen({ [DATUM_JJJJ]: "an" });
    expect(new Date(2026, 11, 21).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: jahrStelle() })).toBe("21.12.2026");
  });
});

describe("③ la clé de semaine stockée ne bouge pas", () => {
  it("weekTagFor AN = AUS", () => {
    const aus = MONTAGE.map((m) => weekTagFor(m));
    setzen({ [DATUM_JJJJ]: "an" });
    expect(MONTAGE.map((m) => weekTagFor(m))).toEqual(aus);
    expect(aus[0]).toBe("21.12-27.12.26");
  });
});

describe("④ portée : dates.js seulement", () => {
  // Datencenter (DokumentFiche, DatencenterView, DokumentWaehler) et Dispo-Posteingang ont leur propre year:"2-digit" ; deux de ces
  // fichiers sont figés par les gardes de fix:dossier_audit_3_1219 (chaque ligne changée doit porter cette clé) : non touchés,
  // signalés. jahrStelle() est prête pour eux.
  it("jahrStelle suit la clé", () => {
    expect(jahrStelle()).toBe("2-digit");
    setzen({ [DATUM_JJJJ]: "an" });
    expect(jahrStelle()).toBe("numeric");
  });
});
