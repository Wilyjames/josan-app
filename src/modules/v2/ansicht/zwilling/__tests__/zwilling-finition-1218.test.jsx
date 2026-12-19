// ============================================================
//  V2 · Lot P-B « finitions crise » (fenêtre P, 18.12.2026) — clé concept:v2_krise_finition_1218 :
//   AUS (absente, « aus », « AN », « true », « », « ein ») : Krise (avec 16:40, chronologie, Belastungsprobe), Drei Pläne,
//   Ziel suchen, Strategie rendent la même chose, à l'octet ; les fonctions rendent leur entrée ;
//   AN · profil Geld : une seule vérité — l'exemple est marqué « Beispielpreis (Testdaten) » (465 € dans « Drei Pläne »,
//   plus de « nicht gemessen » contradictoire) ; titres en mots ; 16:25 dit le repli et son prix ; Belastung : dieselbe Lösung,
//   « vorher +225 € » ; 9.2 « A oder B » ;
//   AN · hors Geld ou sans profil : AUCUN € dans aucun de ces écrans (« Betrag nicht freigegeben »).
//  Les fichiers V2 / TERRAIN gardent leur nombre de lignes (lignes complétées seulement).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2Krise } from "../../V2Krise.jsx";
import { KriseChronik } from "../../krise/KriseChronik.jsx";
import { KriseBelastung } from "../../krise/KriseBelastung.jsx";
import { chronikBild, belastung } from "../../krise/uebung.js";
import { kriseBild } from "../../krise.js";
import { PlaeneNebeneinander, ZielSuchen, StrategieEcht } from "../V2Zwilling.jsx";
import { V2_KRISE_FINITION, festSatz, chronikFinition, belastungFinition, bild1640Finition, kostenZelle, bildFuerProfil, ohneBetrag } from "../kriseFinition.js";
import { bild1640 } from "../../krise/uebung.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const BASIS = { "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an" };
const karte = (fin) => schalterLeserSetzen(() => (fin === undefined ? { ...BASIS } : { ...BASIS, [V2_KRISE_FINITION]: fin }));
const profil = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
const alle = () => [r(h(V2Krise)), r(h(KriseChronik)), r(h(KriseBelastung)), r(h(PlaeneNebeneinander)), r(h(ZielSuchen)), r(h(StrategieEcht, { stand: null, heute: "2026-12-18" }))].join("\n");
const EURO = /€|\bEUR\b/;

describe("clé AUS : à l'identique", () => {
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente, à l'octet (profil hors Geld)", (v) => {
    profil("einsatzleiter");
    karte(undefined); const ohne = alle();
    karte(v); expect(alle()).toBe(ohne);
  });
  it("les fonctions rendent leur entrée telle quelle", () => {
    karte(undefined);
    const c = chronikBild(), b = belastung("ea-weg"), d = bild1640({});
    expect(chronikFinition(c, { geld: false })).toBe(c);
    expect(belastungFinition(b, { geld: false })).toBe(b);
    expect(bild1640Finition(d)).toBe(d);
    expect(bildFuerProfil(b, { geld: false })).toBe(b);
    expect(festSatz("B bleibt als fester Einsatz offen")).toBe("B bleibt als fester Einsatz offen");
  });
  it("les fichiers V2 / TERRAIN : même nombre de lignes qu'à la base 6a43136fc0", () => {
    for (const f of ["src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/krise/Krise1640.jsx", "src/modules/v2/ansicht/krise/KriseChronik.jsx", "src/modules/v2/ansicht/krise/KriseBelastung.jsx"]) {
      let basis;
      try { basis = execFileSync("git", ["show", `6a43136fc0:${f}`], { cwd: WURZEL, encoding: "utf8" }); } catch { continue; }   // clone sans l'historique : banc sauté
      expect(fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n").length, f).toBe(basis.split("\n").length);
    }
  });
});

describe("AN · profil Geld : une seule vérité", () => {
  it("« Drei Pläne » : 465 € marqué Beispielpreis, plus de « nicht gemessen · 2 von 3 Preisen fehlen »", () => {
    karte("an"); profil("chefin");
    const html = r(h(V2Krise));
    expect(html).toContain('data-kosten-zelle="beispiel"');
    expect(html).toMatch(/<b>465 €<\/b> · Beispielpreis \(Testdaten\)/);
    expect(html).not.toContain("2 von 3 Preisen fehlen");
    expect(html).toContain("Für C fehlt noch: ein Bett und eine neue Freigabe.");
    expect(html.replace(/data-[a-z-]+="[^"]*"/g, "")).not.toContain("Bett-C");   // l'identifiant ne reste que dans un attribut de banc
    expect(kostenZelle("P0", { geld: true }).text).toBe("320 €");
    expect(kostenZelle("P2", { geld: true }).text).toBe("545 €");
  });
  it("9.2 : « A oder B » au lieu de l'engagement que la répartition a choisi", () => {
    karte("an");
    const s = festSatz(kriseBild("P1").bedeutungSatz);
    expect(s).toContain("A oder B bleibt als fester Einsatz offen");
    expect(s).toContain("Bei A oder B fehlt 1 × SI");
    expect(s).not.toContain(": B bleibt");
  });
  it("9.5 : la marque, « Mietwagen V-L erhalten », le repli et son prix dès 16:25", () => {
    karte("an");
    const c = chronikFinition(chronikBild(), { geld: true });
    expect(c.marke).toBe("Beispielpreis (Testdaten)");
    expect(c.schritte.find((s) => s.art === "bestaetigt" && s.option === "V-L").text).toBe("Mietwagen V-L erhalten.");
    expect(c.schritte.find((s) => s.art === "gescheitert").text).toContain("Rückfall auf A und B jetzt: 320 € plus Storno des Mietwagens (nicht gemessen).");
  });
  it("9.4 : E-A sagt ab → dieselbe Lösung, et l'écart d'avant", () => {
    karte("an");
    const b = belastungFinition(belastung("ea-weg"), { geld: true });
    expect(b.satz).toContain("Vorher lag P2 +225 € über P0.");
    expect(b.satz).toContain("P1 und P2 sind dieselbe Lösung, keine zwei Alternativen.");
    expect(belastungFinition(belastung("vl-weg"), { geld: true }).gleich).toEqual([]);
  });
});

describe("AN · hors Geld : aucun montant", () => {
  it.each([["einsatzleiter"], ["fuhrpark"], [null]])("profil %s : aucun € dans Krise, 16:40, chronologie, Belastung, Drei Pläne, Ziel, Strategie", (p) => {
    karte("an"); profil(p);
    const html = alle();
    expect(html).not.toMatch(EURO);
    expect(html).toContain("Betrag nicht freigegeben");
    expect(html).toContain('data-ohne-geld=""');
    expect(html).not.toContain("data-grenze=");     // pas de plafond en € à choisir
    expect(html).not.toContain("data-kosten=");     // pas de saisie de coût
  });
  it("chaque perturbation, sans montant (texte et nombres)", () => {
    karte("an");
    for (const id of ["ea-weg", "vl-weg", "bett-material", "s1-weg", "vr-weg", "c-abgelehnt"]) {
      const b = belastungFinition(belastung(id), { geld: false });
      expect(JSON.stringify(b), id).not.toMatch(EURO);
      expect(b.plaene.every((x) => x.kosten == null && x.gegenReferenz == null), id).toBe(true);
    }
    expect(JSON.stringify(chronikFinition(chronikBild(), { geld: false }))).not.toMatch(EURO);
    expect(ohneBetrag("P1: 465 € (+145 €)")).toBe("P1: Betrag nicht freigegeben (Betrag nicht freigegeben)");
  });
});
