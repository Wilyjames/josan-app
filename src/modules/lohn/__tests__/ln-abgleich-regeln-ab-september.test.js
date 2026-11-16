// ============================================================
//  04.11.2026 · LN-ABGLEICH — DIE REGELN DER LOHNNACHWEISE, AB DEM 01.09.2026.
//
//  Inhaber : « Aligne tt les reglage selon le documents » · « tte les regle c est ab 01.09 » ·
//  « 3 paye » (Feiertag) · Pause ganz aus dem Nacht-/Sonntagsteil.
//  Jede Regel : August (vorher) rechnet wie bisher, September (ab dem Stichtag) nach den Nachweisen ;
//  der Stichtag ist in den Stammdaten einstellbar (eigenes Feld oder `lnAbgleichAb`, « aus » = nie).
//
//  MONDE INVENTÉ : « LN-Vollzeit », « LN-Minijob », Sätze erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung, vmaRegelAm, deutscheFeiertage, zuschlagRegelnAm, LN_ZUSCHLAG_IDS } from "../../../lib/lohn.js";
import { lnAbgleichAb, lnAbgleichGilt, LN_ABGLEICH_AB } from "../../../lib/lnAbgleich.js";
import { kategorienAusDaten } from "../nachweis.js";
import { ZUSCHLAG_DEF } from "../../../lib/lohn.js";

const VZ = { id: "ln-vz", name: "LN-Vollzeit", vertrag: "vollzeit_168" };
const MJ = { id: "ln-mj", name: "LN-Minijob", vertrag: "geringfuegig_40" };
const BU = { id: "ln-bu", name: "LN-Buero", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const roh = (extra = {}) => ({ mitarbeiter: [VZ, MJ, BU], loehne: { [VZ.id]: { std: 16 }, [MJ.id]: { std: 14 }, [BU.id]: { std: 18 } },
  funktionsZusaetze: {}, zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [...ZUSCHLAG_DEF.feiertage] }, ...extra });
const wirk = statusWirkung("");
const schicht = (von, bis, datum, fn = "100 Hilfskraft") => ({ id: `s-${datum.toISOString()}`, name: VZ.name, funktion: fn, von, bis, net: netMinutes(von, bis, datum), wirk, status: "" });
const R2 = (x) => Math.round(x * 100) / 100;
const zu = (L, name) => { const z = L.zu.list.filter((x) => x.name === name); return { h: R2(z.reduce((s, x) => s + x.h, 0)), eur: R2(z.reduce((s, x) => s + x.eur, 0)) }; };

describe("LN-ABGLEICH · der Stichtag", () => {
  it("Standard 01.09.2026, je Regel einstellbar, « aus » = nie", () => {
    expect(LN_ABGLEICH_AB).toBe("2026-09-01");
    expect(lnAbgleichAb({}, "vmaAb")).toBe("2026-09-01");
    expect(lnAbgleichAb({ lnAbgleichAb: "2026-10-01" }, "vmaAb")).toBe("2026-10-01");
    expect(lnAbgleichAb({ lnAbgleichAb: "2026-10-01", vmaAb: "2026-12-01" }, "vmaAb")).toBe("2026-12-01");
    expect(lnAbgleichGilt({}, "vmaAb", "2026-08")).toBe(false);
    expect(lnAbgleichGilt({}, "vmaAb", "2026-09")).toBe(true);
    expect(lnAbgleichGilt({ lnAbgleichAb: "aus" }, "vmaAb", "2027-05")).toBe(false);
  });
});

describe("LN-ABGLEICH · Zuschlagsregeln als datierte Versionen (normSd)", () => {
  const sd = normSd(roh());
  it("NZ 23–06, FZ 100 %, ÜZ 25 % über 8 h — ab 01.09.2026, die gespeicherten Regeln bleiben davor", () => {
    const ids = sd.zuschlaege.regeln.map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining(["z-nacht", "z-fei", LN_ZUSCHLAG_IDS.nacht, LN_ZUSCHLAG_IDS.feiertag, LN_ZUSCHLAG_IDS.uez]));
    expect(ids).not.toContain(LN_ZUSCHLAG_IDS.sonntag);   // SZ 50 % 0–24 h : die Hausregel sagt es schon
    const aug = zuschlagRegelnAm(sd, "2026-08-15"), sep = zuschlagRegelnAm(sd, "2026-09-15");
    expect(aug.find((r) => r.typ === "nacht").von).toBe("22:00");
    expect(sep.find((r) => r.typ === "nacht").von).toBe("23:00");
    expect(aug.find((r) => r.typ === "feiertag").proz).toBe(125);
    expect(sep.find((r) => r.typ === "feiertag").proz).toBe(100);
    expect(aug.some((r) => r.typ === "ueberstunden")).toBe(false);
    expect(sep.find((r) => r.typ === "ueberstunden")).toMatchObject({ proz: 25, referenzStunden: 8 });
    expect(sd.lnAbgleichRegeln).toBeUndefined();   // normSd erfindet keinen Schlüssel : eingespielt heißt « eine ln-abgleich-Version ist gespeichert »
    expect(normSd(sd).zuschlaege.regeln).toEqual(sd.zuschlaege.regeln);   // idempotent
  });
  it("einmal gespeichert, kommt eine gelöschte Version nicht wieder ; « aus » spielt nichts ein", () => {
    const gespeichert = { ...roh(), zuschlaege: { ...roh().zuschlaege, regeln: sd.zuschlaege.regeln.filter((r) => r.id !== LN_ZUSCHLAG_IDS.uez) } };
    expect(normSd(gespeichert).zuschlaege.regeln.some((r) => r.id === LN_ZUSCHLAG_IDS.uez)).toBe(false);
    expect(normSd(roh({ lnAbgleichAb: "aus" })).zuschlaege.regeln.length).toBe(ZUSCHLAG_DEF.regeln.length);
  });
});

describe("LN-ABGLEICH · Pause und Nacht (Entscheid 4) — August anteilig, September ganz aus dem Nachtteil", () => {
  const sd = normSd(roh());
  it("Di 22:00–06:00 (8 h brutto, 30 min Pause, 7,5 h netto)", () => {
    const aug = new Date(2026, 7, 18), sep = new Date(2026, 8, 15);
    const La = lohnVoll(sd, schicht("22:00", "06:00", aug), aug, null);
    const Ls = lohnVoll(sd, schicht("22:00", "06:00", sep), sep, null);
    expect(La.net).toBe(450); expect(Ls.net).toBe(450);
    // August : Fenster 22–06 = 8 h × 450/480 = 7,5 h ; Basis Satz 16 €, 25 % → 30,00 €
    expect(zu(La, "Nachtzuschlag")).toEqual({ h: 7.5, eur: 30 });
    // September : Fenster 23–06 = 7 h − 0,5 h Pause = 6,5 h × 16 € × 25 % = 26,00 €
    expect(zu(Ls, "Nachtzuschlag")).toEqual({ h: 6.5, eur: 26 });
  });
  it("So 06:00–16:00 (10 h brutto, 60 min Pause) : SZ 9 h, und ÜZ 1 h über 8 h nur im September", () => {
    const aug = new Date(2026, 7, 16), sep = new Date(2026, 8, 13);   // zwei Sonntage
    const La = lohnVoll(sd, schicht("06:00", "16:00", aug), aug, null), Ls = lohnVoll(sd, schicht("06:00", "16:00", sep), sep, null);
    expect(zu(La, "Sonntagszuschlag").h).toBe(9); expect(zu(Ls, "Sonntagszuschlag").h).toBe(9);
    expect(zu(Ls, "Sonntagszuschlag").eur).toBe(72);   // 9 h × 16 € × 50 %
    expect(zu(La, "Überstundenzuschlag").h).toBe(0);
    expect(zu(Ls, "Überstundenzuschlag")).toEqual({ h: 1, eur: 4 });   // 1 h × 16 € × 25 %
  });
  it("FZ : Feiertag 03.10.2026 (Sa) 100 %, 01.05.2026 (Fr) noch 125 %", () => {
    const mai = new Date(2026, 4, 1), okt = new Date(2026, 9, 3);
    expect(zu(lohnVoll(sd, schicht("07:00", "15:00", mai), mai, null), "Feiertagszuschlag")).toEqual({ h: 7.5, eur: 150 });
    expect(zu(lohnVoll(sd, schicht("07:00", "15:00", okt), okt, null), "Feiertagszuschlag")).toEqual({ h: 7.5, eur: 120 });
  });
});

describe("LN-ABGLEICH · Pausenregel der Nachweise : 30 min bis 9 h brutto", () => {
  it("07:00–16:00 (genau 9 h) : August 45 min, September 30 min ; 9,5 h bleibt 45, 10 h bleibt 60", () => {
    normSd(roh());
    expect(netMinutes("07:00", "16:00", new Date(2026, 7, 18))).toBe(495);
    expect(netMinutes("07:00", "16:00", new Date(2026, 8, 15))).toBe(510);
    expect(netMinutes("07:00", "16:30", new Date(2026, 8, 15))).toBe(525);
    expect(netMinutes("07:00", "17:00", new Date(2026, 8, 15))).toBe(540);
    expect(netMinutes("07:00", "16:00")).toBe(495);   // ohne Datum : die Regel wie bisher
  });
  it("eine eigene Pausenregel des Lohnmanagers bleibt seine", () => {
    normSd(roh({ pausenregel: [{ h: 6, min: 30 }, { h: 9, min: 45 }] }));
    expect(netMinutes("07:00", "16:00", new Date(2026, 8, 15))).toBe(495);
    normSd(roh());
  });
});

describe("LN-ABGLEICH · VMA 8 € je Tag ab 8 h, ausgezahlt", () => {
  it("August : Hinweis 14 € (wie bisher) ; September : Auszahlung 8 €", () => {
    const sd = normSd(roh());
    expect(vmaRegelAm(sd, "2026-08")).toMatchObject({ modus: "hinweis", satz: 14 });
    expect(vmaRegelAm(sd, "2026-09")).toMatchObject({ modus: "auszahlung", satz: 8, schwelle: 8 });
    // eine SPÄTERE Version des Lohnmanagers gewinnt
    const eigen = normSd(roh({ vma: { versionen: [{ satz: 10, schwelle: 8, gueltigAb: "2026-12-01" }] } }));
    expect(vmaRegelAm(eigen, "2026-12")).toMatchObject({ satz: 10 });
  });
});

describe("LN-ABGLEICH · Feiertag nicht gearbeitet (Entscheid 3) — 8 h Vollzeit, nie Minijob", () => {
  const sd = normSd(roh());
  const feiertage = sd.zuschlaege.feiertage;
  const kats = (ma, monat, buero = []) => kategorienAusDaten({ monat, ma, feiertage, einsaetze: [], sd, buero }).filter((k) => k.kuerzel === "Feiertag");
  it("Baustelle Vollzeit : Mai (vorher) nichts, Dezember 2 × 8 h", () => {
    expect(kats(VZ, "2026-05")).toEqual([]);
    expect(kats(VZ, "2026-12").map((k) => [k.datum, k.stunden, !!k.buero])).toEqual([["2026-12-25", 8, false]]);   // 26.12. ist ein Samstag
  });
  it("Minijob : nie — auch mit Büro-Tag", () => {
    expect(kats(MJ, "2026-12")).toEqual([]);
    expect(kats(MJ, "2026-12", [{ maId: MJ.id, datum: "2026-12-02", stunden: 8, geprueft: true }])).toEqual([]);
  });
  it("Büro Vollzeit : auch ohne Büro-Tag im Monat, als Büro-Tag", () => {
    expect(kats(BU, "2026-12").map((k) => [k.datum, !!k.buero])).toEqual([["2026-12-25", true]]);
  });
});

describe("LN-ABGLEICH · Fronleichnam (Hessen)", () => {
  it("ab 2027 berechnet, 2026 (vor dem Stichtag) nicht", () => {
    expect(deutscheFeiertage(2027)).toContain("2027-05-27");
    expect(deutscheFeiertage(2026)).not.toContain("2026-06-04");
  });
});
