// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — LE RÉGLAGE PAR BAUSTELLE.
//
//  Cas fictifs : 7 jours, 2 semaines, 1 mois, 2 mois à cheval sur la fin de
//  mois et la fin d'année. Ce que le banc tient :
//   ① sans réglage, la fassung est EXACTEMENT celle d'avant (même LN, mêmes
//     Checklisten, même chaîne) ;
//   ② « Je Tag » donne une pièce par jour, « Baustelle » et « Woche » une seule
//     pour 7 jours ; 2 semaines, 1 mois et 2 mois donnent une pièce par période,
//     chacune sur SA chaîne (Zeitraum « gewaehlt ») ;
//   ③ le réglage se pose et se retire dans les Stammdaten, sans toucher au reste.
// ============================================================
import "../_tz-berlin.js";   // M9 (01.12) rouges-base-5 : fuseau de Berlin posé par le banc (hier : rouge sous TZ=UTC)
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { lnZeitraumBaustelleSetzen } from "../../lib/lnZeitraumSchalter.js";   // P3 P74 (T41)
import { welt, plus } from "./_welt.js";
import { planAbleiten } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { lnwVorbereiten } from "../../lib/lnw.js";
import {
  LN_ZEITRAUM, lnZeitraumPerioden, lnZeitraumEinstellung, mitLnZeitraum,
  lnZeitraumNormieren, lnZeitraumAnzahl, monateDerPeriode,
} from "../../lib/lnZeitraum.js";
import { zeitraumKennung } from "../../lib/dokument/zeitraumKette.js";

const tageVon = (start, n) => Array.from({ length: n }, (_, i) => plus(start, i));
const mit = (data, art, extra = {}) => ({ ...data, stammdaten: mitLnZeitraum(data.stammdaten, "Fiktivhausen Bf", { art, ...extra }) });
const ableiten = (data) => {
  const gs = checklisteGrappen({ weeks: data.weeks }).filter((g) => /fiktivhausen/i.test(g.baustelle || ""));
  expect(gs.length).toBe(1);
  return planAbleiten(data, gs[0]);
};


// 14.11.2026 · TRAIN 41 · P3 P74 — RÉÉCRITURE DÉCLARÉE : le réglage par Baustelle n'est lu que sous
// ln:zeitraum_baustelle (AUS par défaut) ; ces cas le forcent AN. Le cas AUS : t41-ln-a-1114/p74-zeitraum-aus.
beforeEach(() => lnZeitraumBaustelleSetzen(true));
afterEach(() => lnZeitraumBaustelleSetzen(null));

describe("① les périodes, pures", () => {
  const sieben = tageVon("2026-11-02", 7); // lundi → dimanche
  it("standard et « Baustelle » ne découpent pas (null = chemin d'hier)", () => {
    expect(lnZeitraumPerioden({ tage: sieben, einstellung: null })).toBeNull();
    expect(lnZeitraumPerioden({ tage: sieben, einstellung: { art: "standard" } })).toBeNull();
    expect(lnZeitraumPerioden({ tage: sieben, einstellung: { art: "baustelle" } })).toBeNull();
    expect(lnZeitraumAnzahl(sieben, null)).toBe(1);
  });
  it("7 jours : Tag → 7, Woche → 1", () => {
    expect(lnZeitraumPerioden({ tage: sieben, einstellung: { art: "tag" } })).toHaveLength(7);
    const w = lnZeitraumPerioden({ tage: sieben, einstellung: { art: "woche" } });
    expect(w).toHaveLength(1);
    expect([w[0].von, w[0].bis, w[0].art]).toEqual(["2026-11-02", "2026-11-08", "gewaehlt"]);
  });
  it("2 semaines : 1 période « 2 Wochen », 2 périodes « Woche »", () => {
    const t = tageVon("2026-11-02", 14);
    expect(lnZeitraumPerioden({ tage: t, einstellung: { art: "zwei_wochen" } }).map((p) => [p.von, p.bis])).toEqual([["2026-11-02", "2026-11-15"]]);
    expect(lnZeitraumPerioden({ tage: t, einstellung: { art: "woche" } })).toHaveLength(2);
  });
  it("1 mois : 1 période, du 1er au dernier jour", () => {
    const p = lnZeitraumPerioden({ tage: tageVon("2026-11-01", 30), einstellung: { art: "monat" } });
    expect(p.map((x) => [x.von, x.bis])).toEqual([["2026-11-01", "2026-11-30"]]);
  });
  it("2 mois à cheval sur la fin de mois ET la fin d'année : 1 période « 2 Monate »", () => {
    const t = tageVon("2026-12-01", 62); // 01.12.2026 → 31.01.2027
    const p = lnZeitraumPerioden({ tage: t, einstellung: { art: "zwei_monate" } });
    expect(p.map((x) => [x.von, x.bis])).toEqual([["2026-12-01", "2027-01-31"]]);
    expect(lnZeitraumPerioden({ tage: t, einstellung: { art: "monat" } }).map((x) => x.von)).toEqual(["2026-12-01", "2027-01-01"]);
    expect(monateDerPeriode("2026-12-01", "2027-01-31")).toEqual(["2026-12", "2027-01"]);
  });
  it("les bornes ne bougent pas quand le plan s'allonge (pas une chaîne par jour ajouté)", () => {
    const a = lnZeitraumPerioden({ tage: tageVon("2026-11-04", 2), einstellung: { art: "woche" } });
    const b = lnZeitraumPerioden({ tage: tageVon("2026-11-04", 4), einstellung: { art: "woche" } });
    expect(zeitraumKennung(a[0])).toBe(zeitraumKennung(b[0]));
    const m1 = lnZeitraumPerioden({ tage: tageVon("2026-11-10", 3), einstellung: { art: "zwei_monate" } });
    const m2 = lnZeitraumPerioden({ tage: tageVon("2026-11-10", 40), einstellung: { art: "zwei_monate" } });
    expect(zeitraumKennung(m1[0])).toBe(zeitraumKennung(m2[0]));
  });
  it("période libre : la période choisie, et le reste sur une période à part (aucun jour perdu)", () => {
    const p = lnZeitraumPerioden({ tage: tageVon("2026-11-02", 10), einstellung: { art: "frei", von: "2026-11-02", bis: "2026-11-08" } });
    expect(p.map((x) => [x.von, x.bis, !!x.rest])).toEqual([["2026-11-02", "2026-11-08", false], ["2026-11-09", "2026-11-11", true]]);
    expect(p.flatMap((x) => x.einsatzTage)).toHaveLength(10);
  });
  it("un réglage incohérent retombe sur standard (jamais une invention)", () => {
    expect(lnZeitraumNormieren({ art: "frei", von: "2026-11-09", bis: "2026-11-01" }).art).toBe("standard");
    expect(lnZeitraumNormieren({ art: "quartal" }).art).toBe("standard");
  });
});

describe("② le réglage dans les Stammdaten", () => {
  it("absent = standard ; posé, il se relit ; « standard » le retire ; le reste ne bouge pas", () => {
    const sd = { kunden: ["X"], baustellenAdr: { a: "b" } };
    expect(lnZeitraumEinstellung(sd, "Fiktivhausen Bf")).toMatchObject({ art: "standard", gesetzt: false });
    const sd2 = mitLnZeitraum(sd, "  Fiktivhausen   Bf ", { art: "monat" }, { am: "2026-11-11T20:00:00Z", wer: "Disposition" });
    expect(lnZeitraumEinstellung(sd2, "fiktivhausen bf")).toMatchObject({ art: "monat", gesetzt: true, wer: "Disposition" });
    expect(sd2.kunden).toEqual(["X"]);
    expect(sd2.baustellenAdr).toEqual({ a: "b" });
    const sd3 = mitLnZeitraum(sd2, "Fiktivhausen Bf", { art: "standard" });
    expect(sd3.lnZeitraeume).toEqual({});
    expect(lnZeitraumEinstellung(sd3, "Fiktivhausen Bf").gesetzt).toBe(false);
  });
});

describe("③ ce que le Wochenplan dérive (planAbleiten)", () => {
  // Une A-Nummer par jour : le cas du terrain qui donnait 7 Checklisten.
  const sieben = welt({ start: "2026-11-02", tage: 7, anr: (i) => `A-91${i}` });

  it("SANS réglage : exactement la fassung d'avant — 1 LN sur tout le Leistungszeitraum, 1 Checkliste par A-Nummer", () => {
    const vorher = ableiten(sieben);
    const nachher = ableiten({ ...sieben, stammdaten: mitLnZeitraum(sieben.stammdaten, "Fiktivhausen Bf", { art: "standard" }) });
    expect(vorher.ln).toHaveLength(1);
    expect(vorher.ln[0].entwurf.zeitraum).toMatchObject({ von: "2026-11-02", bis: "2026-11-08", art: "leistungszeitraum" });
    expect(vorher.checklisten).toHaveLength(7);
    expect(JSON.stringify(nachher)).toBe(JSON.stringify(vorher));
  });
  it("« Je Tag » : 7 LN et 7 Checklisten, chacun sur sa chaîne", () => {
    const a = ableiten(mit(sieben, "tag"));
    expect(a.ln).toHaveLength(7);
    expect(new Set(a.ln.map((v) => zeitraumKennung(v.entwurf.zeitraum))).size).toBe(7);
    expect(a.checklisten).toHaveLength(7);
  });
  it("« Baustelle » : 1 LN (le Leistungszeitraum entier)", () => {
    const a = ableiten(mit(sieben, "baustelle"));
    expect(a.ln).toHaveLength(1);
    expect(a.ln[0].entwurf.zeitraum).toMatchObject({ von: "2026-11-02", bis: "2026-11-08" });
  });
  it("« Woche » : 1 LN et 1 Checkliste pour les 7 jours, toutes A-Nummern comprises", () => {
    const a = ableiten(mit(sieben, "woche"));
    expect(a.ln).toHaveLength(1);
    expect(a.ln[0].entwurf.zeitraum).toMatchObject({ von: "2026-11-02", bis: "2026-11-08", art: "gewaehlt" });
    expect(a.checklisten).toHaveLength(1);
    expect(a.checklisten[0].zeitraum).toMatchObject({ von: "2026-11-02", bis: "2026-11-08", art: "gewaehlt" });
    // Les 7 A-Nummern sont nommées, et l'absence d'une A-Nummer unique ne bloque pas.
    const anr = a.checklisten[0].zuErgaenzen.find((z) => /A-Nummern im Zeitraum/.test(z.label || ""));
    expect(anr && anr.pflicht).toBe(false);
  });
  it("2 semaines : 1 LN « 2 Wochen », 2 LN « Woche »", () => {
    const w = welt({ start: "2026-11-02", tage: 14 });
    expect(ableiten(mit(w, "zwei_wochen")).ln).toHaveLength(1);
    expect(ableiten(mit(w, "woche")).ln).toHaveLength(2);
    expect(ableiten(w).ln).toHaveLength(1); // sans réglage : comme avant
  });
  it("1 mois : 1 LN « Monat », du 1er au 30", () => {
    const a = ableiten(mit(welt({ start: "2026-11-01", tage: 30 }), "monat"));
    expect(a.ln.map((v) => [v.entwurf.zeitraum.von, v.entwurf.zeitraum.bis])).toEqual([["2026-11-01", "2026-11-30"]]);
  });
  it("2 mois à cheval sur fin de mois et fin d'année : 1 LN « 2 Monate », ses lignes couvrent décembre ET janvier", () => {
    const w = welt({ start: "2026-12-01", tage: 62 });
    const a = ableiten(mit(w, "zwei_monate"));
    expect(a.ln).toHaveLength(1);
    expect(a.ln[0].entwurf.zeitraum).toMatchObject({ von: "2026-12-01", bis: "2027-01-31" });
    const daten = a.ln[0].zeilen.map((z) => z.datum || "").filter(Boolean).sort();
    expect(daten[0] <= "2026-12-01").toBe(true);
    expect(daten[daten.length - 1] >= "2027-01-31").toBe(true);
    expect(ableiten(mit(w, "monat")).ln).toHaveLength(2);
  });
  it("l'écran et le planFolger découpent pareil (lnwVorbereiten reçoit le même réglage)", () => {
    const r = lnwVorbereiten({ kunde: { name: "InfraGo", lnwTyp: "infrago" }, einsaetze: tageVon("2026-11-02", 7).map((d, i) => ({ id: "e" + i, datum: d, name: "Fiktiv Eins", funktion: "100 SI", von: "07:00", bis: "15:00", status: "Erfolgreich" })), lnZeitraum: { art: LN_ZEITRAUM.TAG } });
    if (r.refus) { expect(r.refus.code).toBe("kein_muster"); return; }
    expect(r.vorbereitungen).toHaveLength(7);
  });
});
