// ============================================================
//  PLANSPIEL · KONZEPT P3 — lesen/lernen1221.js (concept V2 ch. 15). Lecteur pur, données INVENTÉES ; le calcul des semaines
//  alignées est celui de la V2 (v2/gedaechtnis/wochen.js), injecté comme par l'hôte.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenLernen1221, gliederLernen, lektionenAus, warumEinsatz, warumBahnhof, beweisStufen, BEWEIS_STUFEN, ABSICHTEN, LERNEN_SCHALTER, LERNEN_ORTE } from "../lernen1221.js";
import { engagementsAus, gliederAus } from "../engagement1221.js";
import { zusammenhangAusgerichtet, methodenVergleich, reihenAusHistorie } from "../../../v2/gedaechtnis/wochen.js";
import { STUFEN } from "../../../v2/gedaechtnis/beweis.js";

const posten = (o) => ({ iso: "2026-12-17", baustelle: "Probestrecke Nord", block: 0, von: "22:00", bis: "06:00", stunden: 8, funktion: "SAKRA", besetzt: true, bestaetigt: true, ...o });
const ENG = engagementsAus([posten({ besetzt: false, bestaetigt: false, funktion: "Sipo" }), posten({ bestaetigt: false }), posten({ baustelle: "Probestrecke Süd" }),
  posten({ iso: "2026-12-14", bestaetigt: false, durchgefuehrt: false }), posten({ iso: "2026-12-14", baustelle: "Probestrecke Ost", bestaetigt: false })], { heute: "2026-12-16" });
// Essai fictif Q6 du concept (15.1) : S1..S6, base 100 h — Bestätigt 75/90/75/90/75/— ; Nachgewiesen —/35/60/35/60/35
const MO = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
const Q6 = { 3: [75, 90, 75, 90, 75, null].map((v, i) => ({ montag: MO[i], wert: v == null ? null : v / 100 })), 4: [35, 60, 35, 60, 35, 60].map(() => null).map((_, i) => ({ montag: MO[i], wert: [null, 35, 60, 35, 60, 35][i] == null ? null : [null, 35, 60, 35, 60, 35][i] / 100 })) };

describe("ch. 15 · apprendre depuis le Planspiel", () => {
  it("clés littérales ; lieux existants ; null sans quellen", () => {
    expect(LERNEN_SCHALTER).toBe("planspiel:konzept_lernen_1221");
    expect(LERNEN_ORTE).toEqual({ gedaechtnis: "org.gedaechtnis", assistent: "org.stimme" });
    expect(lesenLernen1221(null)).toBe(null);
  });
  it("15.1 : six niveaux de preuve, les mêmes codes que la V2, dans le même ordre", () => {
    expect(BEWEIS_STUFEN.map((s) => s.code)).toEqual(STUFEN.map((s) => s.code));
    expect(beweisStufen(STUFEN).v2Gleich).toBe(true);
    expect(beweisStufen(null).v2Gleich).toBe(null);
    expect(beweisStufen(null).regel).toMatch(/keinen Gewinn/);
  });
  it("15.1 Q6 : semaines ALIGNÉES — 4 communes sur 6, gegenläufig (r = −1), jamais le +1 de l'alignement par la fin", () => {
    const g = gliederLernen(Q6, { zusammenhang: zusammenhangAusgerichtet, vergleich: methodenVergleich })[4];
    expect(g.paarMit).toBe(3);
    expect(g.zusammenhang.messbar).toBe(true);
    expect(g.zusammenhang.n).toBe(4); expect(g.zusammenhang.gesamt).toBe(6);
    expect(g.zusammenhang.r).toBeCloseTo(-1, 6);
    expect(g.zusammenhang.text).toMatch(/4 gemeinsame Wochen von 6 · gegenläufig/);
    expect(g.zusammenhang.text).toMatch(/kein Beleg für eine Wirkung/);
    expect(g.zusammenhang.ausgeschlossen.join(" ")).toMatch(/02\.11\.2026/);   // TT.MM.JJJJ
    expect(g.wochen.find((w) => w.montag === "2026-11-02").wertText).toBe("—");   // nicht gemessen, pas un faux 0
  });
  it("15.1 : sans historique → « nicht gelesen », rien d'inventé", () => {
    const g = gliederLernen(null, { zusammenhang: zusammenhangAusgerichtet })[3];
    expect(g.wochen).toEqual([]); expect(g.zusammenhang.text).toMatch(/nicht gelesen/);
    const r = lesenLernen1221({ engagement: null }, { heute: "2026-12-16" });
    expect(r.historie.gelesen).toBe(false); expect(r.einsatzzusagen).toBe("aus"); expect(r.lektionen).toEqual([]);
  });
  it("15.1 : un zéro mesuré reste 0 (reihenAusHistorie de la V2)", () => {
    const R = reihenAusHistorie([{ montag: "2026-12-07", glied: 1, stunden: 100 }, { montag: "2026-12-07", glied: 3, stunden: 0 }]);
    const g = gliederLernen(R, { zusammenhang: zusammenhangAusgerichtet })[3];
    expect(g.wochen[0].wertText).toBe("0 %");
  });
  it("15.2 : une fiche par condition ouverte ; un cas non clos ne devient jamais un succès", () => {
    const L = lektionenAus(ENG);
    const b = L.find((l) => l.knoten === "Bestätigungen");
    expect(b).toBeTruthy();
    for (const k of ["frage", "art", "bedingungen", "handlung", "ausgeschlossen", "faelle", "auswertbar", "unguenstig", "wirkung", "revision", "wer"]) expect(b).toHaveProperty(k);
    expect(b.faelle).toBe(3); expect(b.auswertbar).toBe(1); expect(b.unguenstig).toBe(1); expect(b.nichtAbgeschlossen).toBe(2);
    expect(b.wirkung).toMatch(/Keine Wirkung geschätzt/);
    expect(b.regel).toMatch(/Nie einen nötigen Einsatz verzögern/);
  });
  it("15.3 : « Warum? » sur une Einsatzzusage — date, périmètre, source, calcul, manquant, action ; l'équipe entière compte", () => {
    const e = ENG.find((x) => x.baustelle === "Probestrecke Nord" && x.iso === "2026-12-17");
    const a = warumEinsatz(e, { heute: "2026-12-16" });
    expect(a.datum).toBe("16.12.2026");
    expect(a.umfang).toMatch(/Probestrecke Nord · 17\.12\.2026/);
    expect(a.quelle).toBe("Wochenplan der App");
    expect(a.rechnung).toMatch(/Es zählt das ganze Team: 1 von 2 besetzt/);
    expect(a.fehlend.join(" ")).toMatch(/Material/);
    expect(a.aktion.ort).toBe("org.stimme");
    expect(a.rechnung).not.toMatch(/%/);
  });
  it("15.3 : « Warum? » sur un Bahnhof — sa chaîne P1 et ses semaines alignées ; valeur absente → manquant dit", () => {
    const G = gliederAus({ kette: null, schichten: [], gelesen: {}, heute: "2026-12-16" });
    const a = warumBahnhof(G.find((g) => g.nr === 4), gliederLernen(Q6, { zusammenhang: zusammenhangAusgerichtet })[4], { heute: "2026-12-16", kw: "KW 51" });
    expect(a.frage).toMatch(/Bahnhof 4 · Durchgeführt/);
    expect(a.saetze.join(" ")).toMatch(/gegenläufig/);
    expect(a.fehlend.join(" ")).toMatch(/nicht gelesen/);
    expect(a.aktion.ort).toBe("org.gedaechtnis");
  });
  it("trois intentions distinctes ; le lecteur complet ; aucun montant, aucune écriture", () => {
    expect(ABSICHTEN.map((a) => a.id)).toEqual(["frage", "uebung", "anwendung"]);
    const r = lesenLernen1221({ engagement: { engagements: ENG, glieder: gliederAus({ heute: "2026-12-16" }), kw: "KW 51" }, reihen: Q6, zusammenhang: zusammenhangAusgerichtet, vergleich: methodenVergleich }, { heute: "2026-12-16" });
    expect(Object.keys(r.einsatz)).toHaveLength(ENG.length);
    expect(Object.keys(r.bahnhof)).toHaveLength(7);
    expect(r.historie.wochen).toBe(6);
    expect(JSON.stringify(r)).not.toMatch(/€|EUR\b/);
  });
});
