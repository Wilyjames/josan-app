// ============================================================
//  V2 · Audit §09/§10 (fenêtre P, 18.12.2026) — clé concept:v2_audit_zwilling_1218 (docs/plan-1217/audit/AUDIT-09-10.md) :
//   AUS (absente, « aus », « AN », « true », « », « ein ») : les trois écrans D-2 rendent la même chose, à l'octet ;
//   AN : « Drei Pläne nebeneinander » (9.3) juste après la crise : 320 / 465 / 545 €, +145 / +225 €, la lecture de direction
//   (P1 80 € de moins que P2 ; les 320 € ne sont pas imputés une deuxième fois à C ; 145 € sur C) ; deux plans identiques
//   ne sont pas deux alternatives ; un plan inapplicable est dit ; Büro : l'heure de lecture et « Erneut lesen » (10.7).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING } from "../schalter.js";
import { V2Steuerung, V2Szenarien, V2Modi, PlaeneNebeneinander } from "../V2Zwilling.jsx";
import { fragenListe, fragenMitAudit, plaeneNebeneinander, FRAGEN } from "../modell.js";
import { plaeneRechnen, uebungOptionen, SUCHE } from "../../krise/uebung.js";
import { kriseWelt } from "../../kriseWelt.js";
import { stresstest } from "../../../szenario/krise.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const D2 = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an" };
const alle = () => [r(h(V2Steuerung, { tabs: [["ziele", "Ziele"]] })), r(h(V2Szenarien)), r(h(V2Modi))].join("\n");

describe("clé AUS : à l'identique", () => {
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente, à l'octet", (v) => {
    schalterLeserSetzen(() => D2);
    const ohne = alle();
    schalterLeserSetzen(() => ({ ...D2, [V2_AUDIT_ZWILLING]: v }));
    expect(alle()).toBe(ohne);
  });
  it("sans audit, la liste des questions est la même liste", () => {
    expect(fragenMitAudit(FRAGEN, false)).toBe(FRAGEN);
    const s = fragenListe(true);
    expect(fragenMitAudit(s, false)).toBe(s);
  });
});

describe("AN : les trois plans côte à côte (9.3)", () => {
  it("la question vient juste après la crise, avec ou sans la suite", () => {
    expect(fragenMitAudit(fragenListe(false), true).map((f) => f.id)).toEqual(["krise", "plaene", "vergleich", "neu", "buero", "ziel", "strategie"]);
    expect(fragenMitAudit(fragenListe(true), true).map((f) => f.id)).toEqual(["krise", "plaene", "belastung", "1640", "vergleich", "neu", "buero", "ziel", "strategie"]);
    schalterLeserSetzen(() => ({ ...D2, [V2_AUDIT_ZWILLING]: "an" }));
    expect((r(h(V2Szenarien)).match(/data-frage=/g) || []).length).toBe(9);
  });
  it("320 / 465 / 545 €, écarts +145 / +225 €, 32 / 48 / 48 Std.", () => {
    const b = plaeneNebeneinander(plaeneRechnen());
    expect(b.spalten.map((s) => [s.id, s.kosten, s.gegenP0, s.stunden])).toEqual([["P0", 320, null, "32 Std."], ["P1", 465, 145, "48 Std."], ["P2", 545, 225, "48 Std."]]);
    expect(b.spalten[1].teams).toEqual(["A: R-A + E-A", "B: R-B + S1", "C: R-C + S2"]);
    expect(b.spalten[2].teams).toEqual(["A: R-A + S1", "B: R-B + E-B", "C: R-C + S2"]);
    expect(b.spalten[1].offen).toEqual(["A · Personal", "C · Fahrzeug", "C · Bett"]);
  });
  it("la lecture de direction : 80 € de moins, la référence n'est pas imputée deux fois, 145 € sur C", () => {
    const b = plaeneNebeneinander(plaeneRechnen());
    expect(b.lesung[0]).toBe("P1 kostet 80 € weniger als P2.");
    expect(b.lesung[1]).toContain("nicht ein zweites Mal angerechnet");
    expect(b.lesung[1]).toContain("Auf C entfallen 145 €");
    expect(b.lesung[2]).toContain("keine Aussage über die Marge von C");
    expect(b.doppelt).toEqual([]);
  });
  it("E-A sagt ab : P1 et P2 deviennent la même solution, dite telle", () => {
    const st = stresstest(kriseWelt(), { optionen: uebungOptionen(), plaene: SUCHE, referenz: "P0" }, { ohneOptionen: ["E-A"] });
    const b = plaeneNebeneinander(st.vergleich);
    expect(b.spalten.map((s) => s.kosten)).toEqual([400, 545, 545]);
    expect(b.doppelt).toEqual(["P1 und P2 sind dieselbe Lösung, keine zwei Alternativen."]);
  });
  it("le véhicule de location manque : un plan inapplicable est dit, aucune lecture inventée", () => {
    const st = stresstest(kriseWelt(), { optionen: uebungOptionen(), plaene: SUCHE, referenz: "P0" }, { ohneOptionen: ["V-L"] });
    const b = plaeneNebeneinander(st.vergleich);
    expect(b.spalten.map((s) => s.anwendbar)).toEqual([true, false, false]);
    expect(b.lesung).toEqual(["Mindestens ein Plan ist mit den verfügbaren Optionen nicht anwendbar."]);
    expect(plaeneNebeneinander(null).spalten.every((s) => !s.anwendbar)).toBe(true);
  });
  it("le rendu : trois colonnes, la source des prix, aucune écriture", () => {
    const html = r(h(PlaeneNebeneinander));
    expect((html.match(/data-plan-spalte=/g) || []).length).toBe(3);
    expect(html).toContain("Testdaten");
    expect(html).toContain("465 €");
    expect(html).toContain("+145 € gegenüber P0");
    expect(html).not.toMatch(/<select/);
  });
});

describe("Büro (10.7) et règles des sources", () => {
  it("« Erneut lesen » et l'heure de lecture n'existent que sous la clé ; toujours une seule lecture serveur", () => {
    const src = lies("src/modules/v2/ansicht/zwilling/BueroEcht.jsx");
    expect((src.match(/audit \? /g) || []).length).toBe(1);
    expect((src.match(/audit && um \?/g) || []).length).toBe(1);
    expect((src.match(/supabase\.rpc\(/g) || []).length).toBe(1);
    expect(src).not.toMatch(/\.insert\(|\.update\(|\.upsert\(|\.delete\(/);
  });
  it("rem et 1px seulement, pas de <select>, Std. jamais h", () => {
    const d = "src/modules/v2/ansicht/zwilling";
    const src = ["V2Zwilling.jsx", "BueroEcht.jsx", "modell.js", "schalter.js"].map((f) => lies(`${d}/${f}`)).join("\n");
    expect(src.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    expect(src).not.toMatch(/<select/);
    expect(lies(`${d}/modell.js`)).not.toMatch(/\d+ h\b/);
  });
});
