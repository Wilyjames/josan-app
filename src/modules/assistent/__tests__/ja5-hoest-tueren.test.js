// ============================================================
//  12.11.2026 · SMART JA5 v2 — les portes de l'hôte (handelnTueren.js + PATCH App.jsx),
//  sur T37 (`lib/arbzgSchreiben.js`) et JA4 v2 (`arbzgZelle.js`). UN SEUL JUGE.
//  ① clés éteintes (josan.arbzg_tor, planung:arbzg_streng — l'une OU l'autre) : `tueren` est le
//     MÊME objet ; josan.handeln AUS : aucune porte Antrag ;
//  ② allumées : l'aperçu juge la cellule que `planSchreiben` écrirait, par `arbzgSchreibPruefung` de
//     T37 : plus de dix heures / repos trop court → verweigert, avec le texte MOT POUR MOT de T37 ;
//     journée légale → frei ; la semaine n'est pas touchée ;
//  ③ AUCUNE seconde porte : `planSchreiben` est la porte d'origine (T37 juge au dépôt) ;
//     le brouillon JA5 est BLOQUÉ (pas de oui) ;
//  ④ le droit d'exception (sonder.arbzg_ausnahme) : l'aperçu refuse quand même et dit où la poser ;
//  ⑤ Mitarbeiter : le oui ouvre le formulaire Urlaub ; lecture seule : refus ;
//  ⑥ la source : App.jsx pose les deux portes (bureau ×2, MA ×1), sans arbzgTor.
//  ROUGE sans le PATCH App.jsx (⑥) et sur l'ancien handelnTueren (② ③ ④).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => KARTE }));
const T = await import("../handelnTueren.js");
const { handelnBefehl } = await import("../handeln.js");
const { zuAuftrag } = await import("../../../lib/assistent/auftragKatalog.js");
const { emptyBlock } = await import("../../../lib/woche.js");
const { arbzgSchreibPruefung, ARBZG_STRENG } = await import("../../../lib/arbzgSchreiben.js");
const { arbzgRefusText, wocheMitZelle } = await import("../arbzgZelle.js");
const { setJosanSchalterLeser, JOSAN_SCHALTER } = await import("../josanSchalter.js");

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Un Kasten : un horaire par jour ; `name` sur la ligne 0 de ces jours ; puis une ligne libre (fonction posée). */
function kasten(titel, stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = name ? [zeile(name), zeile("")] : [zeile("")];
  return b;
}
/** KW 40/2026 (inventée) : Adel jeudi 07–15 ; « Lang » mercredi 05–18 (plus de dix heures) ;
 *  « Nacht » vendredi 01–07 (dix heures de repos après jeudi 15 h) ; « Mitte » mardi 07–15 (légal). */
const WEEKS = () => [{ tag: "KW40", monday: new Date(2026, 8, 28).toISOString(), blocks: [
  kasten("Musterstadt Nord", { 3: "07:00-15:00" }, "Adel Muster"),
  kasten("Musterstadt Lang", { 2: "05:00-18:00" }),
  kasten("Musterstadt Nacht", { 4: "01:00-07:00" }),
  kasten("Musterstadt Mitte", { 1: "07:00-15:00" }),
] }];
const STAMM = { mitarbeiter: [{ id: "m1", name: "Adel Muster" }, { id: "m2", name: "Stefan Beispiel" }] };
const args = (person, ort, iso) => ({ was: "plane", person, ort, zeit: { iso }, von: "Eva Einsatz" });
const LANG = args("Stefan Beispiel", "Musterstadt Lang", "2026-09-30");
const NACHT = args("Adel Muster", "Musterstadt Nacht", "2026-10-02");
const MITTE = args("Adel Muster", "Musterstadt Mitte", "2026-09-29");

let josan = {};
beforeEach(() => { josan = { [JOSAN_SCHALTER.ARBZG_TOR]: "ein" }; setJosanSchalterLeser(() => josan); KARTE = {}; });
afterEach(() => { setJosanSchalterLeser(null); });

function host({ streng = true, drole = "einsatzleiter", recht = () => false, weeks = WEEKS() } = {}) {
  const ruf = { planSchreiben: 0 };
  const planSchreiben = async () => { ruf.planSchreiben += 1; return { ok: true }; };
  const tueren = { planSchreiben, logEreignis: async () => {} };
  const ctx = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => STAMM, darf: () => ({ erlaubt: true }),
    drole, schalter: (k) => k === ARBZG_STRENG && streng, recht };
  return { tueren, ctx, ruf, weeks, planSchreiben };
}

describe("① clés éteintes : rien ne change", () => {
  it("planung:arbzg_streng éteint : le même objet `tueren`", () => {
    const { tueren, ctx } = host({ streng: false });
    expect(T.mitArbzgTor(tueren, ctx)).toBe(tueren);
  });
  it("josan.arbzg_tor éteint : le même objet `tueren`", () => {
    josan = {};
    const { tueren, ctx } = host();
    expect(T.mitArbzgTor(tueren, ctx)).toBe(tueren);
  });
  it("josan.handeln AUS : aucune porte Antrag", () => {
    expect(T.antragTuer({ oeffne: () => {} })).toEqual({});
  });
});

describe("② allumées : l'aperçu par le juge de T37", () => {
  it("plus de dix heures : verweigert, texte MOT POUR MOT de T37", async () => {
    const { tueren, ctx, weeks } = host();
    const v = await T.mitArbzgTor(tueren, ctx).arbzgVorschau(LANG);
    const w = weeks[0];
    const attendu = arbzgRefusText(arbzgSchreibPruefung({ alt: w, neu: wocheMitZelle(w, 1, 0, 2, "gemeldet", "Stefan Beispiel") }).verstoesse);
    expect(v).toEqual({ urteil: "verweigert", grund: attendu });
    expect(v.grund).toContain("ArbZG: Speichern verweigert");
  });
  it("repos trop court : verweigert ; journée légale : frei", async () => {
    const { tueren, ctx } = host();
    const t = T.mitArbzgTor(tueren, ctx);
    expect((await t.arbzgVorschau(NACHT)).urteil).toBe("verweigert");
    expect(await t.arbzgVorschau(MITTE)).toEqual({ urteil: "frei", grund: null });
  });
  it("l'aperçu ne touche pas la semaine", async () => {
    const { tueren, ctx, weeks } = host();
    const avant = JSON.stringify(weeks);
    await T.mitArbzgTor(tueren, ctx).arbzgVorschau(LANG);
    expect(JSON.stringify(weeks)).toBe(avant);
  });
});

describe("③ un seul juge : aucune seconde porte, le brouillon est bloqué", () => {
  it("planSchreiben est la porte d'origine, inchangée (T37 juge au dépôt)", () => {
    const { tueren, ctx, planSchreiben } = host();
    const t = T.mitArbzgTor(tueren, ctx);
    expect(t.planSchreiben).toBe(planSchreiben);
    expect(Object.keys(t).sort()).toEqual(["arbzgVorschau", "logEreignis", "planSchreiben"]);
  });
  it("le brouillon JA5 d'une Schicht illégale est bloqué (pas de oui), 0 écriture", async () => {
    KARTE = { "josan.handeln": "ein" };
    const { tueren, ctx, ruf } = host();
    const t = T.mitArbzgTor(tueren, ctx);
    const lesart = { verb: "plane", person: "Stefan Beispiel", ort: "Musterstadt Lang", zeit: { iso: "2026-09-30" }, funktion: "100 SI" };
    const b = await handelnBefehl({ ...zuAuftrag(lesart, { tueren: ["planSchreiben", "logEreignis"] }), titel: null, lesart }, { tueren: t });
    expect(b.blockiert).toBe(true);
    expect(b.pruefungen.find((p) => p.art === "arbzg").text).toContain("ArbZG: Speichern verweigert");
    expect(ruf.planSchreiben).toBe(0);
  });
});

describe("④ le droit d'exception de T37", () => {
  it("la GF (droit sonder.arbzg_ausnahme) : refus quand même, et le lieu de l'exception est dit", async () => {
    const { tueren, ctx } = host({ drole: "chefin", recht: (r, d) => r === "sonder.arbzg_ausnahme" && d === "chefin" });
    const v = await T.mitArbzgTor(tueren, ctx).arbzgVorschau(LANG);
    expect(v.urteil).toBe("verweigert");
    expect(v.grund.endsWith(T.AUSNAHME_HINWEIS)).toBe(true);
  });
  it("sans le droit : refus, sans la phrase de l'exception", async () => {
    const { tueren, ctx } = host();
    expect((await T.mitArbzgTor(tueren, ctx).arbzgVorschau(LANG)).grund).not.toContain(T.AUSNAHME_HINWEIS);
  });
});

describe("⑤ Mitarbeiter : le oui ouvre le formulaire Urlaub", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein" }; });
  it("EIN : 1 ouverture, « urlaub »", async () => {
    const auf = [];
    const r = await T.antragTuer({ oeffne: (m) => auf.push(m), nurLesen: () => false }).antragVorbereiten({ art: "urlaub" });
    expect(auf).toEqual(["urlaub"]);
    expect(r).toMatchObject({ ok: true, geoeffnet: "urlaub" });
  });
  it("lecture seule : refus, rien ouvert", async () => {
    const auf = [];
    await expect(T.antragTuer({ oeffne: (m) => auf.push(m), nurLesen: () => true }).antragVorbereiten({})).rejects.toMatchObject({ code: "nur_lesen" });
    expect(auf).toEqual([]);
  });
});

describe("⑥ la source : App.jsx pose les portes (PATCH A.chef-uniques)", () => {
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const CTX = "{weeks:()=>data.weeks,anzeige:()=>wi,stammdaten:()=>data.stammdaten,darf:planTuerDarf,verf:()=>props.verf,antraege:()=>props.antraege,dokumente:()=>({maDokumente:vwAssistent.maDokumente,dokumentTypen:vwAssistent.dokumentTypen,qualis:props.qualis,schulungen:vwAssistent.schulungen}),drole})";   // S5 (24.12.) : l'aperçu lit aussi Verfügbarkeit, Anträge et Nachweise
  it("l'import des portes JA5", () => {
    expect(APP).toContain('import { mitArbzgTor, antragTuer, ANTRAG_TUER_ARTEN } from "../modules/assistent/handelnTueren.js";');   // G3 (12.11) : la liste fermée des formulaires
  });
  it("les deux hôtes du bureau ajoutent l'aperçu ; planSchreibenTuer reste la porte qui écrit", () => {
    expect(APP.split("tueren={mitArbzgTor({empfaengerFuer:").length - 1).toBe(2);
    expect(APP.split(CTX).length - 1).toBe(2);
    expect(APP.split("planSchreiben:planSchreibenTuer(").length - 1).toBe(2);
  });
  it("aucune seconde porte : ni arbzgTor ni import de lib/planung", () => {
    expect(APP).not.toMatch(/arbzgTor\b/);
    expect(APP).not.toContain("lib/planung/arbzgTor");
  });
  it("l'hôte du Mitarbeiter ouvre le formulaire Urlaub, en respectant la lecture seule", () => {
    expect(APP).toContain('...antragTuer({oeffne:(m)=>setModal(ANTRAG_TUER_ARTEN.includes(m)?m:"urlaub"),nurLesen:()=>nurLesen})');   // G3 (12.11) : la porte ouvre le formulaire NOMMÉ (urlaub, krank, sonstige), « urlaub » sinon
  });
});
