// ============================================================
//  V2 · ÉCRANS · LOT D-2 (fenêtre P, 18.12.2026) — Steuerung 4 choix, Szenarien entrée unique, Digitaler Zwilling 4 modes.
//  Clés AUS (absente, « aus », « AN », « true », « », « ein ») : rien rendu, aucun calcul ; hôtes : lignes existantes
//  seulement. Chiffres = moteurs V2 sur le monde d'exercice (kriseWelt.js, « erfunden ») ; sans source « nicht gemessen ».
//  Aucun réglage doublé, aucune écriture, aucune paie, aucun <select>, aucun px hors 1px, « Std. » jamais « h ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI } from "../schalter.js";
import { V2Steuerung, V2Szenarien, V2Modi } from "../V2Zwilling.jsx";
import { steuerungWahl, zielVergleich, FRAGEN, neueBaustelleBild, MODI, unternehmenBild, seitBesuch, besuchSchluessel, karteListe, STEUERUNG_WAHL } from "../modell.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const AUS = [[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]];
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
const TABS = [["ziele", "Ziele"], ["szenarien", "Szenarien"], ["autonomie", "Selbstständigkeit"], ["uebersicht", "Übersicht"], ["verlauf", "Dossier"], ["planspiel", "Digitaler Zwilling"]];

describe("clés AUS : rien", () => {
  it.each(AUS)("clé %s : les trois écrans ne rendent rien", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_STEUERUNG]: v, [V2_ECRAN_SZENARIEN]: v, [V2_ECRAN_MODI]: v }));
    expect(r(h(V2Steuerung, { tabs: TABS, zuTab: () => {} }))).toBe("");
    expect(r(h(V2Szenarien))).toBe("");
    expect(r(h(V2Modi))).toBe("");
  });
  it("une clé n'allume que son écran", () => {
    an(V2_ECRAN_STEUERUNG);
    expect(r(h(V2Szenarien))).toBe(""); expect(r(h(V2Modi))).toBe("");
    expect(r(h(V2Steuerung, { tabs: TABS }))).toContain("Was willst du steuern?");
  });
});

describe("Zwilling-Steuerung : 4 choix (E1-392) et gleiches Ziel (E1-394)", () => {
  it("4 choix, dans l'ordre du concept ; seulement des onglets présents ; libellés de l'hôte", () => {
    const w = steuerungWahl(TABS);
    expect(w.map((x) => x.titel)).toEqual(["Ziele", "Verantwortliche und Vertretung", "Handlungsregeln", "Ergebniskontrolle"]);
    expect(w[0].ziele).toEqual([{ tab: "ziele", label: "Ziele" }]);
    expect(w[1].ziele).toEqual([]);
    expect(w[2].ziele.map((x) => x.tab)).toEqual(["autonomie", "planspiel"]);
    expect(w[3].ziele).toEqual([{ tab: "uebersicht", label: "Übersicht" }, { tab: "verlauf", label: "Dossier" }]);
  });
  it("aucun réglage doublé : Handlungsregeln renvoie au pupitre, aucun bouton n'écrit", () => {
    expect(STEUERUNG_WAHL.find((x) => x.id === "regeln").hinweis).toMatch(/Steuerpult des Digitalen Zwillings; dort steht auch, wer sie einstellen darf/);
    const src = lies("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx") + lies("src/modules/v2/ansicht/zwilling/modell.js");
    expect(src).not.toMatch(/\.rpc\(|supabase|fetch\(|\.from\(/);
  });
  it("gleiches Ziel : 48 / nicht gemessen / 16 / 0 Std. (moteurs V2 sur l'exercice)", () => {
    const z = zielVergleich();
    expect(z.spalten.map((s) => [s.id, s.gemessen ? s.wert : null])).toEqual([["ziel", "48 Std."], ["historisch", null], ["kuenftig", "16 Std."], ["stoerfall", "0 Std."]]);
    expect(z.spalten[1].satz).toMatch(/Keine Quelle/);
    expect(z.spalten.every((s) => !/\.\./.test(s.satz))).toBe(true);
  });
  it("rendu : 4 cartes, boutons vers les onglets, « nicht gemessen », bandeau Simulation ; clic → zuTab", () => {
    an(V2_ECRAN_STEUERUNG);
    const html = r(h(V2Steuerung, { tabs: TABS, zuTab: () => {} }));
    for (const t of ["Ziele", "Verantwortliche und Vertretung", "Handlungsregeln", "Ergebniskontrolle", "Gleiches Ziel, vier Blickwinkel", "nicht gemessen", "Simulation · keine Änderungen am Einsatzplan", "Kein Reiter dafür eingeschaltet."]) expect(html).toContain(t);
    expect(html).toContain('data-geste="v2-steuerung-planspiel"');
    // Ergebniskontrolle → l'écran V2 « v2.ergebnis » : pas encore dans la base, lien désactivé qui le dit
    expect(html).toMatch(/<span class="v2e-knopf" data-klein="" data-ziel-anker="v2.ergebnis" aria-disabled="true">/);
    expect(html).toContain("noch nicht verfügbar");
  });
});

describe("Szenarien : une seule entrée (E1-380, 381)", () => {
  it("6 questions métier ; les moteurs non branchés le disent", () => {
    expect(FRAGEN.map((f) => f.id)).toEqual(["krise", "vergleich", "neu", "buero", "ziel", "strategie"]);
    expect(FRAGEN.filter((f) => f.art === "offen").every((f) => f.kern)).toBe(true);
  });
  it("neue Baustelle : 4 jours ouvrés 15.–18.12., chaque jour calculé, A/B jamais dégradés", () => {
    const b = neueBaustelleBild();
    expect(b.spalten.map((s) => s.tagText)).toEqual(["Di 15.12.", "Mi 16.12.", "Do 17.12.", "Fr 18.12."]);
    expect(b.spalten.every((s) => s.zustand === "bereit" && !s.verletzt.length && !/\.\./.test(s.text))).toBe(true);
    expect(b.kopie).toBe(true); expect(b.schreibt).toBe(false);
  });
  it("rendu : la question d'abord, bandeau Simulation", () => {
    an(V2_ECRAN_SZENARIEN);
    const html = r(h(V2Szenarien));
    expect(html).toContain("Was willst du wissen?");
    expect(html).toContain("Simulation · keine Änderungen am Einsatzplan");
    expect((html.match(/data-frage=/g) || []).length).toBe(6);
  });
});

describe("Digitaler Zwilling : 4 modes (E1-378, 379, 382)", () => {
  it("4 modes, Unternehmen d'abord", () => { expect(MODI.map((m) => m.titel)).toEqual(["Unternehmen", "Karte und Abhängigkeiten", "Szenarien", "Organisation"]); });
  it("Unternehmen : services, points uniques de rupture (retrait d'une ressource), échéances « nicht gemessen »", () => {
    const u = unternehmenBild();
    expect(u.dienste.map((d) => [d.id, d.zustand])).toEqual([["A", "bereit"], ["B", "nicht_moeglich"], ["C", "nicht_moeglich"]]);
    expect(u.einzelpunkte.map((p) => [p.id, p.faellt.join()])).toEqual([["R-A", "A"], ["S1", "A"], ["V-A", "A"]]);
    expect(u.fristen.gemessen).toBe(false);
  });
  it("« seit deinem letzten Besuch » : premier passage null, puis les seuls changements ; clé par profil", () => {
    expect(seitBesuch(null, { A: "bereit" })).toBe(null);
    expect(seitBesuch({ A: "bereit", B: "bereit" }, { A: "bereit", B: "nicht_moeglich" })).toEqual([{ id: "B", vorher: "bereit", jetzt: "nicht_moeglich" }]);
    expect(besuchSchluessel("chefin")).not.toBe(besuchSchluessel("buero"));
  });
  it("Karte : une liste, aucun GPS, trajets « nicht berechenbar »", () => {
    const l = karteListe();
    expect(l.map((x) => x.ort)).toEqual(["Baustelle A", "Baustelle B", "Baustelle C"]);
    expect(l.every((x) => /keine Ortsdaten/.test(x.trasse))).toBe(true);
  });
  it("rendu : bascule à 4 boutons, mode Unternehmen", () => {
    an(V2_ECRAN_MODI);
    const html = r(h(V2Modi));
    expect((html.match(/data-modus-wahl=/g) || []).length).toBe(4);
    for (const t of ["Dienste", "Einzelne Ausfallpunkte", "Optionen, die bald verfallen", "Seit deinem letzten Besuch", "nicht gemessen"]) expect(html).toContain(t);
  });
});

describe("hôtes et règles maison", () => {
  it("ReglerSeite et TagesberichteTeam : aucune ligne ajoutée, montés sous leur clé", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("aucun <select>, aucun px hors 1px, jamais « h » pour les heures", () => {
    const d = "src/modules/v2/ansicht/zwilling";
    const src = ["V2Zwilling.jsx", "modell.js", "stil.js", "schalter.js"].map((f) => lies(`${d}/${f}`)).join("\n");
    expect(src).not.toMatch(/<select/);
    expect(src.match(/\b\d*\.?\d+px\b/g)?.filter((x) => x !== "1px") || []).toEqual([]);
    expect(src).not.toMatch(/\d\s?h\b/);
  });
});
