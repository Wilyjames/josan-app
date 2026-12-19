// concept 7.5 + concept 8.2 · C2-ECRAN-CHOIX (lot 26) — l'écran du degré de certitude et du choix « Kosten vor Reserve »,
// sous le Vergleich, par-dessus mitStrategie (c2-inverse). Monde ENTIÈREMENT FICTIF, aucun prix inventé.
// ① clé AUS = hôte V2Vergleich identique à l'octet (même élément) ; ② 7.5 : trois niveaux, cas atteint, ce qui manque,
// « optimal » non prouvé ; ③ 8.2 : la proposition et le choix inversent Robust/Sparsam, la règle de chaque comparaison
// est gardée, la référence reste derrière ; ④ interface (pas de <select>, pas de px, « Std. », « nicht gemessen »).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_VERGLEICH } from "../../schalter.js";
import { V2Vergleich } from "../../V2Vergleich.jsx";
import { V2_INVERSE } from "../../inverse/schalter.js";
import { V2_ECRAN_CHOIX, v2ChoixAn } from "../schalter.js";
const V2_FAISABLE_SCHALTER = "concept:v2_faisable_1219";   // en clair : ce banc n'importe pas la porte (exception nommée du banc faisable-1219 = choixWelt.js seul)
import { mitChoix, Inhalt } from "../Choix.jsx";
import { gewissheitTafel, abwaegungTafel, abwaegungsWelt, kostenText, lesbar } from "../choixWelt.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const als = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

describe("concept 7.5 + 8.2 · ① clé AUS = hôte identique", () => {
  it("clé AUS : V2Vergleich rend exactement ce qu'il rendait (avec ou sans la Strategie de c2-inverse)", () => {
    for (const [d, inv] of [["disposition", "aus"], ["chefin", "an"]]) {
      als(d);
      karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: inv });
      const ohne = r(h(V2Vergleich));
      expect(ohne).not.toMatch(/data-v2-choix/);
      karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: inv, [V2_ECRAN_CHOIX]: "aus" });
      expect(r(h(V2Vergleich))).toBe(ohne);
    }
  });
  it("mitChoix rend le même objet si la clé est absente, ≠ « an » ou la carte illisible", () => {
    const el = h("div");
    karte({}); expect(mitChoix(el)).toBe(el);
    karte({ [V2_ECRAN_CHOIX]: "aus" }); expect(mitChoix(el)).toBe(el);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(v2ChoixAn()).toBe(false); expect(mitChoix(el)).toBe(el);
  });
  it("Vergleich AUS : rien du tout, même avec la clé du choix AN", () => {
    karte({ [V2_ECRAN_CHOIX]: "an" });
    expect(r(h(V2Vergleich))).toBe("");
  });
  it("AN : le bloc s'ajoute sous le Vergleich, et sous la Strategie pour la Geschäftsführung (enveloppe par-dessus)", () => {
    als("disposition");
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_ECRAN_CHOIX]: "an" });
    const html = r(h(V2Vergleich));
    expect(html).toMatch(/data-v2-choix/);
    expect(html.indexOf('data-anker="v2.vergleich"')).toBeLessThan(html.indexOf("data-v2-choix"));
    als("chefin");
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: "an", [V2_ECRAN_CHOIX]: "an" });
    const gf = r(h(V2Vergleich));
    expect(gf.indexOf("data-v2-inverse")).toBeGreaterThan(0);
    expect(gf.indexOf("data-v2-inverse")).toBeLessThan(gf.indexOf("data-v2-choix"));
  });
  it("l'hôte ne change que d'une ligne d'appel : mitChoix(mitStrategie(…))", () => {
    const src = lies("src/modules/v2/ansicht/V2Vergleich.jsx");
    expect(src).toMatch(/return mitChoix\(mitStrategie\(datenWahl\(/);
  });
});

describe("concept 7.5 · degré de certitude affiché sur trois niveaux", () => {
  // La carte 7.5 rappelle le moteur de la demande PAR SA PORTE (szenario/anfrageTor.js) : sa clé doit être « an » aussi.
  beforeEach(() => karte({ [V2_FAISABLE_SCHALTER]: "an" }));
  it("concept:v2_faisable_1219 AUS : la carte 7.5 n'est pas montrée, rien n'est calculé ; la carte 8.2 reste", () => {
    karte({});
    expect(gewissheitTafel()).toBeNull();
    expect(gewissheitTafel({ fuhrparkGelesen: false })).toBeNull();
    const html = r(h(Inhalt));
    expect(html).not.toMatch(/data-choix="gewissheit"/);
    expect(html).toMatch(/data-v2-choix/);
    expect(html).toContain("Kosten oder Reserve zuerst?");
  });
  it("Fuhrpark gelesen : solution conditionnelle, niveau 2, conditions et dates dites, jamais « optimal »", () => {
    const t = gewissheitTafel();
    expect(t.antwort).toBe("plaene");
    expect(t.gewissheit).toMatchObject({ fall: "bedingt", stufe: 2, stufeText: "Unter Bedingungen", optimal: false, optimalText: "Nicht als optimal bewiesen." });
    expect(t.gewissheit.text).toMatch(/^Möglich, wenn bestätigt ist: Annahme E-B \+ V-L; .*Annahmen verbrauchen keine echte Ressource\.$/);
    expect(t.gewissheit.fuerNaechsteStufe).toEqual(["Annahme E-B + V-L bestätigen", "B: Personal bis 2026-12-14 bestätigen", "C: Fahrzeug, Unterkunft bis 2026-12-14 bestätigen"]);
    expect(t.bester.name).toBe("E-B + V-L");
    expect(t.bester.abdeckung).toMatch(/^Neu: 0 Std\. bereit, 16 Std\. unter Bedingungen von 16 Std\./);
    expect(t.geltung).toBe("Gültig für 2026-12-14 bis 2026-12-15 (Fenster ±11 Std.), 3 Engagements, geprüft: personal, fahrzeug, betten.");
    expect(t.kopie).toBe(true); expect(t.schreibt).toBe(false);
  });
  it("Fuhrpark nicht gelesen : sources insuffisantes, niveau 1, aucun verdict complet ; pour monter : lire les véhicules", () => {
    const t = gewissheitTafel({ fuhrparkGelesen: false });
    expect(t.antwort).toBe("unvollstaendig");
    expect(t.gewissheit).toMatchObject({ fall: "quellen_fehlen", stufe: 1, stufeText: "Kein vollständiges Verdikt", fuerNaechsteStufe: ["Fahrzeuge lesen"] });
    expect(t.gewissheit.text).toBe("Es fehlen Fahrzeuge. Kein vollständiges Verdikt.");
    expect(t.geltung).toMatch(/geprüft: personal, betten; nicht gelesen: Fahrzeuge\.$/);
    expect(lesbar("x")).toBe("x");
  });
  it("le rendu : les trois niveaux, le niveau atteint marqué (aria-current), ce qui manque, le domaine de validité", () => {
    const html = r(h(Inhalt));
    expect(html).toMatch(/data-fall="bedingt" data-stufe="2"/);
    for (const s of ["Stufe 3 · Geprüft", "Stufe 2 · Unter Bedingungen", "Stufe 1 · Kein vollständiges Verdikt"]) expect(html).toContain(s);
    expect(html).toMatch(/<li data-stufe-zeile="2" aria-current="step"><b>Stufe 2/);
    expect((html.match(/aria-current=/g) || []).length).toBe(1);
    expect(html).toContain("Annahme E-B + V-L bestätigen");
    expect(html).toContain("Nicht als optimal bewiesen.");
    expect(html).toContain("Fenster ±11 Std.");
    expect(html).toMatch(/data-fuhrpark="gelesen"[^>]*>|aria-pressed="true" data-fuhrpark="gelesen"/);
  });
});

describe("concept 8.2 · ordre recommandé et choix « Kosten vor Reserve »", () => {
  it("proposition par défaut (Reserve vor Kosten) : Robust, Sparsam, référence ; la règle de chaque comparaison est gardée", () => {
    const t = abwaegungTafel();
    expect(t.vorrang).toBe("reserve");
    expect(t.zeilen.map((z) => z.key)).toEqual(["robust", "sparsam", "referenz"]);
    expect(t.vergleiche).toEqual(["„Robust“ vor „Sparsam“: entschieden durch „Reserve erhalten“.",
      "„Sparsam“ vor „Bestehende Zusagen halten“: entschieden durch „Möglichst viel neuer Dienst, der wirklich trägt“."]);
    expect(t.regel[3]).toBe("Reserve erhalten");
  });
  it("choix du décideur (Kosten vor Reserve) : Sparsam passe devant Robust ; la référence (16 Std.) reste dernière", () => {
    const t = abwaegungTafel({ vorrang: "kosten" });
    expect(t.zeilen.map((z) => z.key)).toEqual(["sparsam", "robust", "referenz"]);
    expect(t.vergleiche[0]).toBe("„Sparsam“ vor „Robust“: entschieden durch „Bekannte Mehrkosten, dann unbekannte Kosten“.");
    expect(t.regel.slice(3, 5)).toEqual(["Bekannte Mehrkosten, dann unbekannte Kosten", "Reserve erhalten"]);
    expect(t.zeilen.map((z) => z.dienst)).toEqual(["32 Std.", "32 Std.", "16 Std."]);
    expect(abwaegungTafel({ vorrang: "egal" }).vorrang).toBe("reserve");
  });
  it("aucun montant inventé : la location sans prix dans l'app est « nicht gemessen », jamais « 0 € »", () => {
    const t = abwaegungTafel();
    const robust = t.zeilen.find((z) => z.key === "robust");
    expect(robust.kosten).toBe("nicht gemessen (V-L: kein Preis in der App)");
    expect(robust.widersteht).toBe(true);
    expect(t.zeilen.find((z) => z.key === "sparsam").kosten).toBe("keine Mehrkosten modelliert");
    expect(kostenText(null)).toBe("nicht gemessen");
    const preise = abwaegungsWelt().zustand.ressourcen.map((x) => x.eigenschaften.kosten).filter(Boolean);
    expect(preise).toEqual([{}]);
    expect(r(h(Inhalt))).not.toMatch(/\d\s*€/);
  });
  it("le rendu : deux boutons (aria-pressed), la proposition active par défaut, les règles affichées", () => {
    const html = r(h(Inhalt));
    expect(html).toMatch(/aria-pressed="true" data-vorrang-knopf="reserve"/);
    expect(html).toMatch(/aria-pressed="false" data-vorrang-knopf="kosten"/);
    expect(html).toContain("Kosten vor Reserve (Wahl der Entscheidung)");
    expect(html).toContain("entschieden durch „Reserve erhalten“");
  });
});

describe("concept 7.5 + 8.2 · ④ interface et périmètre", () => {
  const dateien = ["schalter.js", "choixWelt.js", "Choix.jsx"].map((f) => lies(`src/modules/v2/ansicht/choix/${f}`));
  it("pas de <select>, pas de px (sauf 1px), « Std. » et jamais « h » d'heures, rien d'écrit", () => {
    const html = r(h(Inhalt));
    expect(html).not.toMatch(/<select/);
    for (const s of [...dateien, html]) expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b/);
    expect(html).not.toMatch(/\d\s*h\b/);
    for (const s of dateien) expect(s).not.toMatch(/supabase|fetch\(|localStorage|\.insert\(|\.update\(/);
  });
  it("aucun import de paie ni de zone interdite ; fiche de la clé avec Profil et Empfehlung: an", () => {
    for (const s of dateien) expect(s).not.toMatch(/lohn|woche\.js|vertretungQuelle|signale1216|anschluss|planspiel1215/i);
    const fiche = lies("docs/schalter/concept-v2-ecran-choix-1219.md");
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
    expect(fiche).toMatch(/Empfehlung: an/);
    expect(fiche).toContain(V2_ECRAN_CHOIX);
  });
});
