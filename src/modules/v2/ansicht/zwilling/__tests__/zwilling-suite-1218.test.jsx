// ============================================================
//  V2 · LOT D suite (fenêtre P, 18.12.2026) — clé concept:v2_zwilling_suite_1218 :
//   AUS (absente, « aus », « AN », « true », « », « ein ») : les écrans D-2 rendent EXACTEMENT la même chose qu'avec la clé absente ;
//   AN : « Was wäre, wenn … » (Belastungsprobe) et « 16:40 » dans l'entrée unique (écrans de la crise complète, leur clé),
//        « Ziel suchen » calculé (zielSuche sur l'exercice ch. 09 : 320 € / 465 € / +145 €, mandat 400 € dépassé),
//        le lien Ergebniskontrolle actif seulement si l'écran V2 est allumé.
//  Aucune écriture, aucune paie, aucun <select>, aucun px hors 1px.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE } from "../schalter.js";
import { V2Steuerung, V2Szenarien, V2Modi } from "../V2Zwilling.jsx";
import { fragenListe, ergebnisLink, FRAGEN } from "../modell.js";
import { zielBild, mandatAusWahl, uebungZustand } from "../zielUebung.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const D2 = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an" };
const TABS = [["ziele", "Ziele"], ["szenarien", "Szenarien"], ["uebersicht", "Übersicht"]];
const alle = () => [r(h(V2Steuerung, { tabs: TABS, zuTab: () => {} })), r(h(V2Szenarien)), r(h(V2Modi))].join("\n");

describe("clé AUS : D-2 à l'identique", () => {
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente, à l'octet", (v) => {
    schalterLeserSetzen(() => D2);
    const ohne = alle();
    schalterLeserSetzen(() => ({ ...D2, [V2_ZWILLING_SUITE]: v }));
    expect(alle()).toBe(ohne);
  });
  it("AUS : les 6 questions de D-2, le lien Ergebniskontrolle désactivé", () => {
    expect(fragenListe(false)).toBe(FRAGEN);
    schalterLeserSetzen(() => D2);
    const html = alle();
    expect((html.match(/data-frage=/g) || []).length).toBe(6);
    expect(html).toMatch(/<span class="v2e-knopf" data-klein="" data-ziel-anker="v2.ergebnis" aria-disabled="true">/);
  });
});

describe("clé AN", () => {
  it("8 questions : Belastungsprobe et 16:40 après la Krise ; Ziel suchen calculé ici", () => {
    expect(fragenListe(true).map((f) => f.id)).toEqual(["krise", "belastung", "1640", "vergleich", "neu", "buero", "ziel", "strategie"]);
    expect(fragenListe(true).find((f) => f.id === "ziel").art).toBe("hier");
    expect(fragenListe(true).filter((f) => f.art === "offen").map((f) => f.id)).toEqual(["buero", "strategie"]);
  });
  it("Ergebniskontrolle : actif seulement si suite ET écran V2", () => {
    const l = { label: "x", anker: "v2.ergebnis", verfuegbar: false };
    expect(ergebnisLink(l, { suite: true, ergebnis: false }).verfuegbar).toBe(false);
    expect(ergebnisLink(l, { suite: false, ergebnis: true }).verfuegbar).toBe(false);
    expect(ergebnisLink(l, { suite: true, ergebnis: true }).verfuegbar).toBe(true);
    schalterLeserSetzen(() => ({ ...D2, [V2_ZWILLING_SUITE]: "an", "concept:v2_ergebnis_1218": "an" }));
    expect(r(h(V2Steuerung, { tabs: TABS }))).toContain('data-geste="v2-steuerung-ergebnis"');
  });
  it("rendu : 8 questions dans l'entrée unique", () => {
    schalterLeserSetzen(() => ({ ...D2, [V2_ZWILLING_SUITE]: "an" }));
    expect((r(h(V2Szenarien)).match(/data-frage=/g) || []).length).toBe(8);
  });
});

describe("Ziel suchen (jumeau inversé, E1-404) sur l'exercice ch. 09", () => {
  it("sans plafond : Referenz 320 €, Sparsam 465 € (+145 €), Robust 545 € qui tient si E-A se retire", () => {
    const b = zielBild();
    expect(b.varianten.map((v) => [v.key, v.deckt.join(), v.stunden, v.kosten, v.mehr])).toEqual([
      ["referenz", "A,B", "32 Std.", "320 €", "Referenz"], ["sparsam", "A,B,C", "48 Std.", "465 €", "+145 €"], ["robust", "A,B,C", "48 Std.", "545 €", "+225 €"]]);
    expect(b.varianten.find((v) => v.key === "robust").widersteht).toEqual(["E-A sagt ab"]);
    expect(b.annahmen.join(" ")).toMatch(/Keine Kostengrenze/);
    expect(b.schreibt).toBe(false);
  });
  it("plafond 400 € : Sparsam et Robust le dépassent, nouvelle Freigabe nécessaire", () => {
    const b = zielBild({ obergrenze: 400 });
    expect(b.varianten.find((v) => v.key === "referenz").mandat).toBe("Innerhalb der Grenze von 400 €.");
    expect(b.varianten.find((v) => v.key === "sparsam").mandat).toMatch(/um 65 € überschritten/);
  });
  it("sans Mietwagen ni Bett : C n'est pas tenable, rien n'est inventé", () => {
    const b = zielBild({ hebel: ["verstaerkung"] });
    expect(b.varianten.map((v) => v.key)).toEqual(["referenz"]);
    expect(b.satz).toMatch(/nicht haltbar/);
  });
  it("mêmes codes que kriseWelt, prix « Testdaten » de krise/uebung.js, aucune paie", () => {
    const z = uebungZustand();
    expect(z.ressourcen.filter((x) => x.eigenschaften.kosten).every((x) => x.eigenschaften.kosten.quelle === "Testdaten")).toBe(true);
    expect(mandatAusWahl().geschuetzt).toEqual(["A", "B"]);
    const src = lies("src/modules/v2/ansicht/zwilling/zielUebung.js");
    expect(src).not.toMatch(/lohn|\.rpc\(|supabase|fetch\(/i);
  });
});

describe("règles maison", () => {
  it("aucun <select>, aucun px hors 1px ; hôtes inchangés en lignes", () => {
    const src = ["V2Zwilling.jsx", "modell.js", "zielUebung.js", "schalter.js"].map((f) => lies(`src/modules/v2/ansicht/zwilling/${f}`)).join("\n");
    expect(src).not.toMatch(/<select/);
    expect(src.match(/\b\d*\.?\d+px\b/g)?.filter((x) => x !== "1px") || []).toEqual([]);
    expect(lies("src/modules/zwillingRegler/etape7/ReglerSeite.jsx").split("\n").length - 1).toBe(524);
    expect(lies("src/modules/tagesbericht/components/TagesberichteTeam.jsx").split("\n").length - 1).toBe(573);
  });
});
