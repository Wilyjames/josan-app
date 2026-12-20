// Lot c3/v2-assistent-typen-1220 — concept 15.3 (l. 1170, 15-24) : « Le moteur métier produit les chiffres. L'assistant […] prépare un exercice. »
// AUS : IDENTITÉ (mitUebung rend le même objet) et JSON identique à l'exécution entre clé absente (référence, même processus), « aus » et lecteur illisible.
// AN : un exercice préparé pour les cinq types calculés, jamais exécuté ; le type 6 (relecture du dossier) n'en a pas ; aucun chiffre ajouté.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Antworten, V2_DOMAENE } from "../assistent.js";
import { frageTyp, absichtErkennen } from "../../gedaechtnis/assistent.js";
import { ZIEL_UEBUNG } from "../../gedaechtnis/einstellen.js";
import { mitUebung, uebungFuer, typenAn, TYPEN_SCHALTER, VERGLEICH_SCHALTER, UEBUNG_TYPEN, NICHT_VERFUEGBAR } from "../assistentUebung1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

const ECHT = "concept:v2_echte_daten_1217";
let aktuell = null;
const karte = (k) => { aktuell = k; schalterLeserSetzen(() => k); };
// Référence « avant » = la MÊME fonction, clé du lot absente, le reste de la carte inchangé : calculée à l'exécution, rien de figé.
const ohneLot = (f) => { const k = aktuell; const sans = k ? Object.fromEntries(Object.entries(k).filter(([n]) => n !== TYPEN_SCHALTER)) : null; schalterLeserSetzen(sans ? () => sans : null); try { return f(); } finally { schalterLeserSetzen(k ? () => k : null); } };
afterEach(() => { aktuell = null; schalterLeserSetzen(null); });

const DI_MITTAG = Date.parse("2026-12-15T11:00:00Z");
const welt = (s = echtStand()) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG) });
const FRAGEN = {
  baustelle_annehmen: "Kann ich die Baustelle am Montag annehmen?",
  bestaetigungen_sinken: "Warum sinken die Bestätigungen?",
  entscheidungen_vor: "Welche Entscheidungen muss ich vor 18 Uhr treffen?",
  fahrer_faellt_aus: "Wenn der Fahrer fällt aus, wer kommt noch rechtzeitig?",
  investition: "Wo soll ich investieren, um die meisten Stunden zu halten?",
  nach_entscheidung: "Was ist nach meiner Entscheidung passiert?",
};
const ALLE = [...Object.values(FRAGEN), "Als Übung: wenn der Fahrer fällt aus?", "Personal einstellen?", "Welche Schichten sind diese Woche nicht möglich?", "Mach das jetzt: Baustelle annehmen"];
const json = (texte) => JSON.stringify(texte.map((text) => v2Antworten({ text }, welt())));

describe("les questions du banc visent bien les six types", () => {
  for (const [typ, text] of Object.entries(FRAGEN)) it(`« ${text} » → ${typ}`, () => { expect(frageTyp(text).typ).toBe(typ); });
  it("« Als Übung … » est une intention d'exercice", () => { expect(absichtErkennen("Als Übung: wenn der Fahrer fällt aus?")).toBe("uebung"); });
});

describe("AUS = octet de la prod", () => {
  for (const basis of [{}, { [ECHT]: "an" }, { [ECHT]: "an", [VERGLEICH_SCHALTER]: "an" }]) {
    it(`carte ${JSON.stringify(basis)} : clé absente, « aus », lecteur illisible → même JSON (référence calculée à l'exécution)`, () => {
      karte({ ...basis }); const absent = json(ALLE);
      karte({ ...basis, [TYPEN_SCHALTER]: "aus" }); expect(json(ALLE)).toBe(absent);
      karte({ ...basis, [TYPEN_SCHALTER]: "AN" }); expect(json(ALLE)).toBe(absent);
    });
  }
  it("lecteur de clés illisible : même JSON que sans carte", () => {
    const absent = json(ALLE);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(json(ALLE)).toBe(absent);
  });
  it("la clé est AUS par défaut ; mitUebung rend le MÊME objet (identité)", () => {
    expect(typenAn()).toBe(false);
    const a = { gemessen: true, zeilen: [], ziel: { view: "plan" } };
    const t = frageTyp(FRAGEN.fahrer_faellt_aus);
    expect(mitUebung(a, t, "frage")).toBe(a);
    expect(mitUebung(a, t, "frage", () => false)).toBe(a);
    expect(mitUebung(a, t, "frage", () => { throw new Error("x"); })).toBe(a);
    expect(mitUebung(a, t, "frage", () => "an")).toBe(a);
  });
  it("clé AN : réponse non mesurée, sans type ou type 6 → MÊME objet", () => {
    const a = { gemessen: true, zeilen: [] }, n = { gemessen: false, zeilen: [] };
    expect(mitUebung(n, frageTyp(FRAGEN.investition), "frage", () => true)).toBe(n);
    expect(mitUebung(a, null, "frage", () => true)).toBe(a);
    expect(mitUebung(a, frageTyp(FRAGEN.nach_entscheidung), "frage", () => true)).toBe(a);
  });
  it("le lecteur du domaine (enveloppe mitRahmenLeser) rend le même JSON, clé absente ou « aus »", () => {
    const f = () => JSON.stringify(ALLE.map((text) => V2_DOMAENE.leser({ text }, welt())));
    const absent = f(); karte({ [TYPEN_SCHALTER]: "aus" }); expect(f()).toBe(absent);
  });
});

describe("AN : l'assistant prépare un exercice (15-24)", () => {
  it("cinq types calculés : une ligne d'exercice en plus, le reste = la réponse de la prod (chiffres du moteur inchangés)", () => {
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an", [VERGLEICH_SCHALTER]: "an" });
    for (const typ of UEBUNG_TYPEN) {
      const text = FRAGEN[typ];
      const a = v2Antworten({ text }, welt()), v = ohneLot(() => v2Antworten({ text }, welt()));
      expect(a.zeilen.slice(0, -1)).toEqual(v.zeilen);
      expect(a.rahmen).toEqual(v.rahmen);
      expect(a.rahmen.zahlen.every((z) => z.quelle === "motor")).toBe(true);
      const z = a.zeilen[a.zeilen.length - 1];
      expect(z).toEqual({ text: `Übung vorbereitet (angenommen, nichts gespeichert): ${frageTyp(text).rechnung}`, ziel: ZIEL_UEBUNG });
      expect(a.uebung).toMatchObject({ typ, ausgefuehrt: false, ziel: ZIEL_UEBUNG });
      expect(a.ziel).toEqual(v.ziel);
      expect(a.rahmen.ausgefuehrt).toBe(false);
    }
  });
  it("type 6 (relecture du dossier) : aucun exercice, même JSON que clé absente", () => {
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an", [VERGLEICH_SCHALTER]: "an" });
    const text = FRAGEN.nach_entscheidung;
    expect(JSON.stringify(v2Antworten({ text }, welt()))).toBe(JSON.stringify(ohneLot(() => v2Antworten({ text }, welt()))));
  });
  it("vue Vergleich éteinte (prod) : l'exercice est préparé, sans lien, et le dit ; aucun mot « Kopie »", () => {
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an" });
    const a = v2Antworten({ text: FRAGEN.fahrer_faellt_aus }, welt());
    const z = a.zeilen[a.zeilen.length - 1];
    expect(z).toEqual({ text: `Übung vorbereitet (angenommen, nichts gespeichert): ${frageTyp(FRAGEN.fahrer_faellt_aus).rechnung} · ${NICHT_VERFUEGBAR}` });
    expect(a.uebung.ziel).toBeNull();
    expect(JSON.stringify(a)).not.toMatch(/Kopie/);
  });
  it("données V2 non réelles (echte AUS) : « (Kopie) » et le lien vers l'exercice", () => {
    karte({ [TYPEN_SCHALTER]: "an" });
    const a = v2Antworten({ text: FRAGEN.investition }, welt());
    expect(a.zeilen[a.zeilen.length - 1]).toEqual({ text: `Übung vorbereitet (Kopie): ${frageTyp(FRAGEN.investition).rechnung}`, ziel: ZIEL_UEBUNG });
  });
  it("intention « üben » : l'exercice devient le but de la réponse quand le lien existe ; sinon le but reste celui de la prod", () => {
    const text = "Als Übung: wenn der Fahrer fällt aus?";
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an", [VERGLEICH_SCHALTER]: "an" });
    expect(v2Antworten({ text }, welt()).ziel).toEqual(ZIEL_UEBUNG);
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an" });
    expect(v2Antworten({ text }, welt()).ziel).toEqual(ohneLot(() => v2Antworten({ text }, welt())).ziel);
  });
  it("demande d'application : rien n'est exécuté, le refus de la prod reste", () => {
    karte({ [TYPEN_SCHALTER]: "an", [ECHT]: "an" });
    const a = v2Antworten({ text: "Mach das jetzt: Baustelle annehmen" }, welt());
    expect(a.kopf).toMatch(/Ausführen kann ich das nicht/);
    expect(a.uebung.ausgefuehrt).toBe(false);
    expect(a.rahmen.ausgefuehrt).toBe(false);
  });
  it("uebungFuer : type inconnu ou sans calcul → null ; lecteurs de clé qui jettent → prudence (pas de lien sous echte)", () => {
    expect(uebungFuer(null)).toBeNull();
    expect(uebungFuer({ typ: "nach_entscheidung", rechnung: "x" })).toBeNull();
    expect(uebungFuer({ typ: "investition", rechnung: "" })).toBeNull();
    const u = uebungFuer({ typ: "investition", rechnung: "R" }, { echt: () => true, vergleich: () => { throw new Error("x"); } });
    expect(u.ziel).toBeNull();
  });
  it("aucune écriture, aucun réseau : le module est pur", () => {
    expect(/fetch|supabase|localStorage|sessionStorage|insert|update\(|upsert|rpc\(/.test(readFileSync(new URL("../assistentUebung1220.js", import.meta.url), "utf8"))).toBe(false);
  });
});
