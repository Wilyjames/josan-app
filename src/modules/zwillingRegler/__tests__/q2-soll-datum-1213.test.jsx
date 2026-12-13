// ============================================================
//  Z1 · Q2 ligne 61 (13.12.2026) — chaque Soll affiche aussi sa DATE (clé zwilling:q2_konzept_1213).
//  Données inventées (hotfix-regler-1213.welt.js).
//   ① le calcul pur : Leitung → « festgelegt am » (geaendert_am, jour de Berlin) ; Gesamt → « Gesamt-Soll vom » ;
//      Historie → « Verlauf bis Woche vom » (dernière semaine servie) ; Vertrag / Fristen / Start → « ohne Datum »
//   ② les écrans du Leitstand (classique, D1 premium, Leitstand premium) : AUS à l'octet ; AN : la date à côté de
//      l'origine et de la valeur atteignable ; sans <select>, sans champ date
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { sollDatum, sollDatumText, verlaufBis } from "../q2/sollDatum.js";
import { LeitstandAnsicht } from "../leitstand/Leitstand.jsx";
import { LeitstandPremiumAnsicht } from "../leitstandPremium/LeitstandPremium.jsx";
import { leitstand } from "./hotfix-regler-1213.welt.js";

const HEUTE = "2026-12-16";
const karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
afterEach(() => karte(null));
const BASIS = { "zwilling:leitstand_voll_1213": "an" };
const MIT = (k) => ({ ...BASIS, ...k, [Q2_SCHALTER]: "an" });
const ROH = leitstand(HEUTE);
// le Soll serveur porte `stand` (zwilling_soll.geaendert_am) : 22:30 UTC le 06.12. = 23:30 à Berlin, toujours le 06.12.
const DATEN = { ...ROH, soll: { ...ROH.soll, soll: ROH.soll.soll.map((s) => ({ ...s, stand: "2026-12-06T22:30:00Z" })) } };
const FAELLE = [{ id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" } }];
const props = (nr) => ({ daten: DATEN, faelle: FAELLE, heute: HEUTE, jetzt: new Date(`${HEUTE}T10:00:00Z`), onGehZu: () => {}, offenStart: nr });
const ANKER = /data-zwilling="zwilling\.leitstand\.soll-datum">([^<]*)</;

describe("① le calcul pur", () => {
  const Z = [{ montag: "2026-11-23", glied: 1, stunden: 300 }, { montag: "2026-11-23", glied: 4, stunden: 280 },
    { montag: "2026-11-30", glied: 1, stunden: 300 }, { montag: "2026-11-30", glied: 4, stunden: 290 }, { montag: "2026-12-07", glied: 4, stunden: 100 }];
  it("Leitung et Gesamt : le jour de Berlin de geaendert_am", () => {
    expect(sollDatum({ quelle: "leitung", stand: "2026-12-06T23:30:00Z" })).toEqual({ art: "festgelegt", datum: "2026-12-07" });
    expect(sollDatumText(sollDatum({ quelle: "leitung", stand: "2026-12-06T23:30:00Z" }))).toBe("festgelegt am 07.12.2026");
    expect(sollDatumText(sollDatum({ quelle: "gesamt", stand: "2026-12-01T08:00:00Z" }))).toBe("Gesamt-Soll vom 01.12.2026");
  });
  it("Historie : la dernière semaine qui porte le maillon ET le maillon 1", () => {
    expect(verlaufBis(Z, 4)).toBe("2026-11-30");   // 07.12. sans maillon 1 : pas servie
    expect(sollDatumText(sollDatum({ quelle: "historie" }, { zeilen: Z, nr: 4 }))).toBe("Verlauf bis Woche vom 30.11.2026");
  });
  it("sans date tenue : « ohne Datum », jamais une date inventée", () => {
    for (const q of ["vertrag", "fristen", "start"]) expect(sollDatumText(sollDatum({ quelle: q, stand: "2026-12-01" }))).toBe("ohne Datum");
    expect(sollDatumText(sollDatum({ quelle: "leitung" }))).toBe("ohne Datum");
    expect(sollDatumText(sollDatum({ quelle: "historie" }, { zeilen: [], nr: 4 }))).toBe("ohne Datum");
    expect(sollDatum(null)).toBeNull();
  });
});

describe("② les écrans du Leitstand", () => {
  const SCHIRME = [
    ["classique", BASIS, LeitstandAnsicht],
    ["D1 premium", { ...BASIS, "zwilling:premium_ueberall_1213": "an" }, LeitstandAnsicht],
    ["Leitstand premium", { ...BASIS, "zwilling:leitstand_premium_1213": "an" }, LeitstandPremiumAnsicht],
  ];
  for (const [name, k, A] of SCHIRME) {
    it(`${name} : AUS à l'octet ; AN : Leitung datée, Historie datée, à côté de l'origine et de « erreichbar »`, () => {
      karte(k);
      const aus5 = r(h(A, props(5)));
      expect(aus5).not.toMatch(/soll-datum|festgelegt am/);
      karte(MIT(k));
      const an5 = r(h(A, props(5)));
      expect(an5.match(ANKER)[1]).toBe(" · festgelegt am 06.12.2026");
      expect(an5).toMatch(/Von der Leitung festgelegt/);
      expect(an5).toMatch(/erreichbar/);
      const an4 = r(h(A, props(4)));
      expect(an4.match(ANKER)[1]).toMatch(/^ · (Verlauf bis Woche vom \d\d\.\d\d\.\d{4}|ohne Datum)$/);
      for (const x of [an5, an4]) { expect(x).not.toMatch(/<select/i); expect(x).not.toMatch(/type="date"/); expect(x).not.toMatch(/undefined|NaN|Invalid Date/); }
      karte(k);
      expect(r(h(A, props(5)))).toBe(aus5);
    });
  }
});
