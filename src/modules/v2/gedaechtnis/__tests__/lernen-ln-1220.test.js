// ============================================================
//  CONCEPT V2 · §15.1 point 5 (C3 20.12.2026, clé concept:v2_lernen_ln_1220) — banc du lot.
//   ① clé AUS (absente = RÉFÉRENCE calculée ici ; "aus", "AN", "1", true) : même réponse à l'octet, « nicht gelesen », AUCUNE
//      donnée touchée (une entrée piégée n'est pas lue) ; aucun fichier de l'app n'importe le module.
//   ② clé AN : chaque pièce reliée à sa semaine de prestation (lundi ISO + année ISO, passage d'année compris), date de réception
//      GARDÉE (jour de Berlin), délai, médiane sur la première remise ; mêmes semaines et mêmes jours que le retour des LN.
//   ③ absent → « nicht gelesen » (réception, Leistungstag, lecture en erreur, justificatifs sans lecteur), jamais une date inventée.
//   ④ lecture seule : l'entrée n'est pas modifiée, aucun appel ni écriture dans le module.
//  Données de banc (forme de v2_ln_ruecklauf_lesen), aucune donnée de prod. UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { LERNEN_LN_SCHALTER, NICHT_GELESEN, NICHT_GEMESSEN, BELEGE_OHNE_LESER, ARTEN, lernenLn, lernenLnAn, stueckeJeWoche, leistungswoche, empfangTag } from "../lernenLn1220.js";
import { kwText, berlinTag } from "../../ln/ruecklauf.js";

const karte = (wert) => (k) => (k === LERNEN_LN_SCHALTER ? wert === "an" : false);
const roheKarte = (wert) => (k) => { const m = { [LERNEN_LN_SCHALTER]: wert }; return m[k] === "an"; };
const LN = Object.freeze({ zeilen: Object.freeze([
  Object.freeze({ tag: "2026-11-30", status: "eingereicht", version: 1, angefordert_am: null, eingereicht_am: "2026-12-02T09:00:00Z" }),
  Object.freeze({ tag: "2026-12-02", status: "eingereicht", version: 1, eingereicht_am: "2026-12-07T23:30:00Z" }),   // Berlin : 08.12.
  Object.freeze({ tag: "2026-12-03", status: "korrigiert", version: 2, eingereicht_am: "2026-12-15T10:00:00Z" }),
  Object.freeze({ tag: "2026-12-04", status: "offen", version: 1, eingereicht_am: null }),
  Object.freeze({ tag: "2026-12-31", status: "eingereicht", version: 1, eingereicht_am: "2027-01-04T08:00:00Z" }),
  Object.freeze({ tag: "2027-01-01", status: "eingereicht", version: 1, eingereicht_am: "2027-01-02T08:00:00Z" }),
  Object.freeze({ tag: "kein-tag", status: "eingereicht", version: 1, eingereicht_am: "2027-01-02T08:00:00Z" }),
]) });

describe("① clé AUS : « nicht gelesen », rien n'est touché, à l'octet", () => {
  it("référence (clé absente) = valeurs ≠ « an », même JSON ; une entrée piégée n'est jamais lue", () => {
    const falle = { get ln() { throw new Error("gelesen"); }, get belege() { throw new Error("gelesen"); } };
    const ref = JSON.stringify(lernenLn(undefined, { karte: roheKarte(undefined) }));
    expect(ref).toBe(JSON.stringify({ gelesen: false, text: NICHT_GELESEN, schreibt: false }));
    for (const w of ["aus", "AN", "1", true, null]) {
      expect(JSON.stringify(lernenLn({ ln: LN }, { karte: roheKarte(w) }))).toBe(ref);
      const gelesen = []; const spion = { zeilen: new Proxy([], { get(t, p) { gelesen.push(p); return t[p]; } }) };
      expect(JSON.stringify(lernenLn({ ln: spion, belege: spion }, { karte: roheKarte(w) }))).toBe(ref);
      expect(gelesen).toEqual([]);
    }
    expect(JSON.stringify(lernenLn(falle, { karte: roheKarte("aus") }))).toBe(ref);   // la clé est lue AVANT l'entrée
    expect(() => lernenLn(falle, { karte: roheKarte("an") })).toThrow("gelesen");   // contre-épreuve : clé AN, le piège est bien lu
    expect(lernenLnAn(roheKarte("an"))).toBe(true);
    expect(lernenLnAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("sans carte posée (carte globale vide) : « nicht gelesen »", () => {
    expect(lernenLn({ ln: LN })).toEqual({ gelesen: false, text: NICHT_GELESEN, schreibt: false });
  });
  it("aucun fichier de l'app (hors bancs) n'importe le module ni ne nomme la clé — git grep avec la pathspec de paie", () => {
    const P = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",
      ":!**/AbwesenheitenView.jsx", ":!**/vertretungQuelle.js", ":!**/maLohnSicht.js", ":!**/lohnPruefung.js"];
    let aus = "";
    try { aus = execFileSync("git", ["grep", "-lE", "lernenLn1220|v2_lernen_ln_1220", "--", "src", ...P], { encoding: "utf8" }); } catch (e) { aus = e.stdout || ""; }
    const app = aus.split("\n").filter(Boolean).filter((f) => !/__tests__|\.test\./.test(f));
    // TRAIN-PRET-7 (décision C3) : 1b2779b14c livre la fiche concept-v2-lernen-ln-1220.md ; fichenIndex.json, régénéré par son script
    // (scripts/zwilling-fichen-index.mjs), nomme désormais la clé — registre exact, liste complète.
    expect(app.sort()).toEqual(["src/modules/v2/gedaechtnis/lernenLn1220.js", "src/modules/v2/pilot/plan.js", "src/modules/zwillingRegler/leitstand/fichenIndex.json"]);
    const plan = fs.readFileSync("src/modules/v2/pilot/plan.js", "utf8").split("\n").filter((l) => l.includes("v2_lernen_ln_1220"));
    expect(plan.length).toBe(1);
    expect(plan[0]).toContain('phase: "vorbereitung", sieht: MOTOR');
  });
});

describe("② clé AN : semaine de prestation, date de réception gardée, délai", () => {
  const r = lernenLn({ ln: LN }, { karte: karte("an") });
  it("une observation par semaine (lundi ISO + année ISO), triées", () => {
    expect(r.gelesen).toBe(true); expect(r.schreibt).toBe(false);
    expect(r.ln.art).toBe(ARTEN.ln);
    expect(r.ln.wochen.map((w) => [w.montag, w.jahr, w.woche, w.text, w.stuecke, w.empfangen, w.ohneEmpfang])).toEqual([
      ["2026-11-30", 2026, 49, "KW 49/2026 (ab 30.11.2026)", 4, 3, 1],
      ["2026-12-28", 2026, 53, "KW 53/2026 (ab 28.12.2026)", 2, 2, 0],
    ]);
    expect(r.ln.ohneWoche).toBe(1);
    expect(r.ln.ohneWocheText).toBe(`1 ohne Leistungstag: Leistungswoche ${NICHT_GELESEN}`);
  });
  it("chaque date de réception est gardée (jour de Berlin, TT.MM.JJJJ), avec son délai ; la pièce corrigée hors médiane", () => {
    const w49 = r.ln.wochen[0];
    expect(w49.empfaenge).toEqual([
      { leistungstag: "2026-11-30", empfangen: "2026-12-02", text: "02.12.2026", verzugTage: 2, korrigiert: false },
      { leistungstag: "2026-12-02", empfangen: "2026-12-08", text: "08.12.2026", verzugTage: 6, korrigiert: false },
      { leistungstag: "2026-12-03", empfangen: "2026-12-15", text: "15.12.2026", verzugTage: 12, korrigiert: true },
    ]);
    expect(w49.medianTage).toBe(4);
    expect(w49.ohneEmpfangText).toBe(`1 ohne Eingang: Eingangsdatum ${NICHT_GELESEN}`);
    const w53 = r.ln.wochen[1];
    expect(w53.empfaenge.map((e) => [e.leistungstag, e.empfangen, e.verzugTage])).toEqual([["2027-01-01", "2027-01-02", 1], ["2026-12-31", "2027-01-04", 4]]);
    expect(w53.medianTage).toBe(2.5);
    expect(w53.ohneEmpfangText).toBe(null);
  });
  it("mêmes semaines et mêmes jours de réception que le retour des LN (ruecklauf.js kwText / berlinTag)", () => {
    for (const z of LN.zeilen.filter((x) => /^\d{4}-/.test(x.tag))) {
      expect(leistungswoche(z.tag).text.slice(0, 10)).toBe(kwText(z.tag));
      expect(empfangTag(z.eingereicht_am)).toBe(berlinTag(z.eingereicht_am));
    }
  });
  it("justificatifs : sans lecteur → « nicht gelesen » ; donnés déjà lus → même calcul", () => {
    expect(r.belege).toEqual({ gelesen: false, art: ARTEN.beleg, text: BELEGE_OHNE_LESER });
    const b = lernenLn({ ln: LN, belege: { zeilen: [{ tag: "2026-12-01", eingereicht_am: "2026-12-10T12:00:00Z" }] } }, { karte: karte("an") });
    expect(b.belege.wochen).toEqual([{ montag: "2026-11-30", jahr: 2026, woche: 49, text: "KW 49/2026 (ab 30.11.2026)", stuecke: 1, empfangen: 1, ohneEmpfang: 0,
      empfaenge: [{ leistungstag: "2026-12-01", empfangen: "2026-12-10", text: "10.12.2026", verzugTage: 9, korrigiert: false }], medianTage: 9, ohneEmpfangText: null }]);
  });
});

describe("③ absent → « nicht gelesen », jamais une date inventée", () => {
  it("lecture en erreur ou absente, semaine sans première remise", () => {
    for (const ln of [null, undefined, { fehler: true, code: "55000", text: "nicht gelesen" }, { zeilen: "x" }])
      expect(lernenLn({ ln }, { karte: karte("an") }).ln).toEqual({ gelesen: false, art: ARTEN.ln, text: NICHT_GELESEN });
    const nur = stueckeJeWoche({ zeilen: [{ tag: "2026-12-01", eingereicht_am: "" }, { tag: "2026-12-02", version: 3, eingereicht_am: "2026-12-05T10:00:00Z" }] }, ARTEN.ln);
    expect(nur.wochen[0]).toMatchObject({ stuecke: 2, empfangen: 1, ohneEmpfang: 1, medianTage: NICHT_GEMESSEN });
    expect(nur.wochen[0].empfaenge).toEqual([{ leistungstag: "2026-12-02", empfangen: "2026-12-05", text: "05.12.2026", verzugTage: 3, korrigiert: true }]);
    expect(stueckeJeWoche({ zeilen: [] }, ARTEN.ln)).toEqual({ gelesen: true, art: ARTEN.ln, wochen: [], ohneWoche: 0, ohneWocheText: null });
    expect(leistungswoche("2026-02-30")).toBe(null);
    expect(empfangTag("x")).toBe(null);
  });
});

describe("④ lecture seule", () => {
  it("l'entrée gelée n'est pas modifiée ; le module n'appelle ni rpc ni supabase et n'écrit rien", () => {
    const vorher = JSON.stringify(LN);
    lernenLn({ ln: LN }, { karte: karte("an") });
    expect(JSON.stringify(LN)).toBe(vorher);
    const s = fs.readFileSync("src/modules/v2/gedaechtnis/lernenLn1220.js", "utf8");
    expect([...s.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js", "../kern/zeit.js"]);
    expect(/\brpc\s*\(|supabase|fetch\(|\.insert\(|\.update\(|\.upsert\(/.test(s)).toBe(false);
  });
});
