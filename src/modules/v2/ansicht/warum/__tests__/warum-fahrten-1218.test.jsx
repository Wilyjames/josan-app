// ============================================================
//  V2-MZ · LOT C · C (E1-176) — « un clic sur le véhicule affiche tous les trajets qui en dépendent » : le modèle (fahrten.js,
//  graph.js wasHaengtAb sur la copie du ch. 09), l'écran (FahrzeugFahrten.jsx) et l'hôte V2Krise.jsx (ligne complétée).
//  Clé concept:v2_warum_1218 AUS → l'écran Krise est identique à l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_ECRAN_KRISE } from "../../schalter.js";
import { V2_WARUM } from "../schalter.js";
import { fahrtenVon, fahrzeugeImPlan, fahrtBeziehungen } from "../fahrten.js";
import { NICHT_FREIGEGEBEN } from "../dossier.js";
import FahrzeugFahrten from "../FahrzeugFahrten.jsx";
import { V2Krise } from "../../V2Krise.jsx";
import { graphBauen, hinUndZurueck } from "../../../dossier/graph.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "80b7e6fb5a";   // reprise/pose-1217-l au départ du Lot C
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS = [[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]];

describe("① le modèle : les Fahrten qui dépendent d'un véhicule", () => {
  it("P1 : V-A porte la Fahrt A (eingeteilt, avec l'équipe) ; V-R porte B ; V-L porte C", () => {
    const a = fahrtenVon("V-A", { planId: "P1" });
    expect(a.fahrten.map((f) => [f.engagementId, f.wie])).toEqual([["A", "eingeteilt (Kopie)"]]);
    expect(a.fahrten[0].mitfahrer).toEqual(["R · R-A", "SI · E-A"]);
    expect(a.fahrten[0].zeit).toBe("Mo 14.12., 22–6 Uhr");
    expect(fahrtenVon("V-R", { planId: "P1" }).fahrten.map((f) => [f.engagementId, f.wie])).toEqual([["B", "eingeteilt (Kopie)"], ["C", "könnte fahren (nicht eingeteilt)"]]);
    expect(fahrtenVon("V-L", { planId: "P1" }).fahrten.map((f) => [f.engagementId, f.wie])).toEqual([["C", "eingeteilt (Kopie)"]]);
  });
  it("le véhicule à l'atelier (V-B) : la Fahrt B « fällt aus », rien n'est changé", () => {
    const b = fahrtenVon("V-B", { planId: "P1" });
    expect(b.text).toBe("in der Werkstatt");
    expect(b.fahrten.map((f) => [f.engagementId, f.wie])).toEqual([["B", "fällt aus: Fahrzeug in der Werkstatt"]]);
  });
  it("P0 n'a pas C : V-L n'existe pas, V-R ne porte que B", () => {
    expect(fahrzeugeImPlan("P0").map((f) => f.id)).toEqual(["V-A", "V-B", "V-R"]);
    expect(fahrtenVon("V-R", { planId: "P0" }).fahrten.map((f) => f.engagementId)).toEqual(["B"]);
    expect(fahrtenVon("V-L", { planId: "P0" })).toMatchObject({ text: "nicht im Plan", fahrten: [] });
  });
  it("chaque Fahrt garde son chemin (ids de relation du graphe) ; aller et retour lisent les mêmes relations", () => {
    const l = fahrtBeziehungen("P1");
    const ids = new Set(l.map((b) => b.id));
    for (const f of fahrtenVon("V-R", { planId: "P1" }).fahrten) { expect(f.pfad.length).toBe(1); expect(ids.has(f.pfad[0])).toBe(true); }
    const g = graphBauen(l);
    expect(hinUndZurueck(g, "fahrt:B", { ressourcenArten: ["fahrzeug"] }).gleich).toBe(true);
  });
  it("profil sans droit : Mitfahrer « nicht freigegeben », jamais l'identifiant", () => {
    const a = fahrtenVon("V-A", { planId: "P1", darf: false });
    expect(a.fahrten[0].mitfahrer).toEqual([`R · ${NICHT_FREIGEGEBEN}`, `SI · ${NICHT_FREIGEGEBEN}`]);
    expect(JSON.stringify(a.fahrten[0].mitfahrer)).not.toMatch(/R-A|E-A/);
  });
  it("même entrée → même sortie (ordre stable)", () => {
    expect(fahrtenVon("V-R", { planId: "P2" })).toEqual(fahrtenVon("V-R", { planId: "P2" }));
  });
});

describe("② l'écran", () => {
  it.each(AUS)("clé %s : rien", (v) => { karte(v === undefined ? {} : { [V2_WARUM]: v }); expect(r(h(FahrzeugFahrten, { planId: "P1", start: "V-A" }))).toBe(""); });
  it("AN sans choix : un bouton par véhicule (aria-pressed), l'invitation", () => {
    karte({ [V2_WARUM]: "an" });
    const html = r(h(FahrzeugFahrten, { planId: "P1" }));
    for (const id of ["V-A", "V-B", "V-R", "V-L"]) expect(html).toContain(`data-fahrzeug="${id}"`);
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("Tippe ein Fahrzeug an");
    expect(html).toContain('aria-live="polite"');
  });
  it("AN, véhicule choisi : la liste des Fahrten avec le chemin", () => {
    karte({ [V2_WARUM]: "an" });
    const html = r(h(FahrzeugFahrten, { planId: "P1", start: "V-R" }));
    expect(html).toContain('aria-pressed="true" data-geste="v2-fz-fahrten" data-fahrzeug="V-R"');
    expect(html).toContain('data-fahrt="B"');
    expect(html).toContain('data-fahrt="C"');
    expect(html).toContain("Mitfahrer");
    expect(html).toMatch(/data-pfad="[^"]+"/);
  });
  it("textes : pas de <select>, pas de px hors 1px, « Std. » jamais « h »", () => {
    for (const f of ["FahrzeugFahrten.jsx", "fahrten.js"]) {
      const s = lies(`src/modules/v2/ansicht/warum/${f}`);
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|localStorage|sessionStorage/i);
    }
  });
});

describe("③ l'hôte V2Krise.jsx", () => {
  it.each(AUS)("clé warum %s : l'écran Krise est celui de la base", (v) => {
    karte({ [V2_ECRAN_KRISE]: "an", ...(v === undefined ? {} : { [V2_WARUM]: v }) });
    const html = r(h(V2Krise));
    expect(html).not.toContain("data-fahrzeug-fahrten");
    expect(html).toContain("Drei Pläne");
  });
  it("clé warum AN : le bloc suit la rangée « Fahrzeuge »", () => {
    karte({ [V2_ECRAN_KRISE]: "an", [V2_WARUM]: "an" });
    const html = r(h(V2Krise));
    expect(html.indexOf("data-fahrzeug-fahrten")).toBeGreaterThan(html.indexOf(">Fahrzeuge<"));
  });
  it("aucune ligne ajoutée : deux lignes existantes complétées, rien d'autre", () => {
    const p = "src/modules/v2/ansicht/V2Krise.jsx";
    const neu = lies(p), alt = amBasis(p);
    expect(neu.split("\n").length).toBe(alt.split("\n").length);
    // C 19.12 : V2Krise a depuis été complété par d'autres lots (P-B fdd0b7c3a4, C2-MONTAGES 7c62bc90a8, b-pilot 8db89410d7,
    // A61 85e604e10d…), lignes complétées elles aussi. Le contrôle porte sur le commit du lot (b9dfe05d60) : son diff sur ce
    // fichier = exactement les deux compléments ; les deux sont toujours là, une fois chacun (nombre de lignes : base ci-dessus).
    const K = [' import FahrzeugFahrten from "./warum/FahrzeugFahrten.jsx";', "<FahrzeugFahrten planId={planId} />"];
    const vor = execFileSync("git", ["show", `b9dfe05d60^:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    const lot = execFileSync("git", ["show", `b9dfe05d60:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    expect(K.reduce((t, k) => t.replace(k, ""), lot) === vor ? "" : "b9dfe05d60 change V2Krise.jsx au-delà du complément").toBe("");
    for (const k of K) expect(neu.split(k).length - 1, k).toBe(1);
  });
});
