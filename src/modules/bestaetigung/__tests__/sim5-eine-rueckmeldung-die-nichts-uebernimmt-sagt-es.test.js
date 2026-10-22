// ============================================================
//  22.10.2026 · SIM5 — « LA BESTÄTIGUNG PAR L'EINSATZLEITER NE FONCTIONNE
//  PAS » (Wilfrid, production, 17 h 15) : LE GESTE QUI NE PORTE PAS SE TAIT.
//
//  D'OÙ VIENT CE BANC. Le diagnostic du coordinateur cloud, repondéré par O4
//  (sim5/korrektur-o4 0a3bddd5b, ROUTAGE vers O3, ligne inactive) : le défaut
//  FORT du tableau des non-confirmés est la forme `if (res) { … }` SANS else,
//  trois fois (UnbestaetigtBoard.jsx : `erfasse`, `validiere`, `nimmZurueck`).
//  Les portes du registre rendent `null` quand le retour n'est plus dans l'état
//  attendu — `validieren` quand il n'est plus « offen »
//  (bestaetigung/repository.js, `if (!rueck || !week) return null;`),
//  `zuruecknehmen` quand il n'est plus « validiert ». C'est ATTEIGNABLE : un
//  second onglet, un collègue, ou le même geste rejoué l'a déjà décidé.
//  L'écran se taisait alors, fermait le panneau, rafraîchissait comme si le
//  geste avait porté. L'Einsatzleitung clique, rien ne se passe, aucun mot.
//
//  LE SOLL. Un geste qui ne porte pas le DIT, dans la langue de l'écran : un
//  toast d'erreur qui nomme le fait (« nicht mehr offen — es wurde nichts
//  übernommen »), jamais le silence.
//
//  TROIS ÉTAGES.
//   KETTE  — les vraies portes rendent bien `null` sur un retour déjà décidé
//            (le cas est atteignable, ce n'est pas un rouge d'intention) ;
//   SOURCE — les trois gestionnaires portent un `else` qui toaste le motif ;
//   SPRACHE — les deux phrases sont au dictionnaire (i18n.auto.js), cinq langues, traduites.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { rueckRepository } from "../repository.js";
import { neueRueckmeldung } from "../rueck.js";
import auto from "../../../i18n.auto.js";

const UB = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");

const NICHT_MEHR_OFFEN = "Diese Rückmeldung ist nicht mehr offen — es wurde nichts übernommen";
const NICHT_MEHR_GUELTIG = "Diese Entscheidung ist nicht mehr gültig — es wurde nichts zurückgenommen";
const SCHON_UEBERNOMMEN = "Diese Rückmeldung wurde bereits übernommen — nichts doppelt angewendet";
const HOOKS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/bestaetigung/hooks.js"), "utf8");

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

/** Le bloc `if (res) { … }` d'un gestionnaire, et ce qui le suit. */
function nachIfRes(k) {
  const i = k.indexOf("if (res) {");
  if (i < 0) return { gefunden: false, danach: "" };
  const open = k.indexOf("{", i);
  let tiefe = 0;
  for (let j = open; j < k.length; j++) {
    if (k[j] === "{") tiefe++;
    else if (k[j] === "}") { tiefe--; if (!tiefe) return { gefunden: true, danach: k.slice(j + 1, j + 420) }; }
  }
  return { gefunden: true, danach: "" };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
});

describe("SIM5 · KETTE — le cas qui rend null est atteignable", () => {
  it("① valider un retour qu'un autre a déjà écarté rend null (rien n'est appliqué)", async () => {
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: "2026-11-02", name: "Alex Nguefack", umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Disposition" }));
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung (zweites Gerät)" });
    const res = await rueckRepository.validieren({ id: r.id, week: { tag: "2026-11-02", monday: "2026-11-02", blocks: [] },
      entschiedenVon: "Einsatzleitung" });
    expect(res).toBe(null);
  });

  it("② reprendre une décision qui n'est plus « validiert » rend null", async () => {
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: "2026-11-02", name: "Alex Nguefack", umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Disposition" }));
    const res = await rueckRepository.zuruecknehmen({ id: r.id, week: { tag: "2026-11-02", monday: "2026-11-02", blocks: [] },
      entschiedenVon: "Einsatzleitung", grund: "Irrtum" });
    expect(res).toBe(null);
  });
});

describe("SIM5 · KETTE — le rejeu d'un geste qui A porté (revue O4 ①, 36df90e8e)", () => {
  it("⑤ la même clef d'envoi rend le retour DÉJÀ validé, et validieren rend null — « rien repris » serait faux", async () => {
    const r = await rueckRepository.erfassen({ ...neueRueckmeldung({
      tag: "2026-11-02", name: "Alex Nguefack", umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Disposition" }), clientRequestId: "r-rejeu-1" });
    const week = { tag: "2026-11-02", monday: "2026-11-02", blocks: [] };
    await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Einsatzleitung" });
    const wieder = await rueckRepository.erfassen({ ...neueRueckmeldung({
      tag: "2026-11-02", name: "Alex Nguefack", umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Disposition" }), clientRequestId: "r-rejeu-1" });
    expect(wieder.st).toBe("validiert");
    expect(await rueckRepository.validieren({ id: wieder.id, week, entschiedenVon: "Einsatzleitung" })).toBe(null);
  });
});

describe("SIM5 · SOURCE — un geste qui ne porte pas le dit", () => {
  for (const [name, deklaration, satz] of [
    ["erfasse", "const erfasse = async (name, umfang, antwort, schichtKey) => {", NICHT_MEHR_OFFEN],
    ["validiere", "const validiere = async (r) => {", NICHT_MEHR_OFFEN],
    ["nimmZurueck", "const nimmZurueck = async (r) => {", NICHT_MEHR_GUELTIG],
  ]) {
    it(`③ ${name} : après \`if (res) { … }\`, un else qui toaste le motif en erreur`, () => {
      const k = korpus(UB, deklaration);
      expect(k, `${name} introuvable`).not.toBe("");
      const { gefunden, danach } = nachIfRes(k);
      expect(gefunden, `${name} : plus de \`if (res) {\``).toBe(true);
      if (name === "erfasse") expect(danach, "erfasse : le rejeu d'un geste qui a porté n'est pas « rien repris »")
        .toMatch(/^\s*else\s+if\s*\(erfasst && erfasst\.st === "validiert"\)\s*toast\(tt\("Diese Rückmeldung wurde bereits übernommen/);
      else expect(danach, `${name} : le cas null se tait`).toMatch(/^\s*else\s*\{?\s*toast\(/);
      expect(danach).toContain(`tt("${satz}")`);
      expect(danach).toMatch(/"err"\)/);
    });
  }
});

describe("SIM5 · SOURCE — les cinq réserves de la revue O4 (36df90e8e)", () => {
  const handler = [
    ["erfasse", "const erfasse = async (name, umfang, antwort, schichtKey) => {"],
    ["validiere", "const validiere = async (r) => {"],
    ["nimmZurueck", "const nimmZurueck = async (r) => {"],
  ];
  it("⑥ ② « Ganze Woche » : le panneau ne se ferme et le motif ne s'efface qu'APRÈS un geste qui a porté", () => {
    const k = korpus(UB, handler[0][1]);
    const ifRes = k.indexOf("if (res) {");
    expect(ifRes).toBeGreaterThan(0);
    expect(k.indexOf("setErfassenFuer(null)"), "fermé avant de savoir").toBeGreaterThan(ifRes);
  });
  it("⑦ ④ `res.angewendet` est gardé partout — pas de TypeError sur le chemin du succès", () => {
    expect(UB).not.toMatch(/res\.angewendet\.length/);
  });
  for (const [name, deklaration] of handler) {
    it(`⑧ ③⑥ ${name} : l'exception parle la langue de l'écran, et le bouton ne se rouvre qu'après la relecture`, () => {
      const k = korpus(UB, deklaration);
      expect(k).not.toMatch(/toast\(e\.message/);
      expect(k).toContain('toast(tt(e.message), "err")');
      expect(k).toContain("await ub.refresh()");
    });
  }
  it("⑨ ⑥ le refresh de useUnbestaetigt rend une promesse qui attend les deux relectures", () => {
    expect(HOOKS).toMatch(/const refresh = \(\) => Promise\.all\(\[/);
  });
});

describe("SIM5 · SPRACHE — les phrases parlent les cinq langues", () => {
  for (const satz of [NICHT_MEHR_OFFEN, NICHT_MEHR_GUELTIG, SCHON_UEBERNOMMEN]) {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      it(`④ ${lang} : « ${satz.slice(0, 40)}… »`, () => {
        const t = auto[lang] && auto[lang][satz];
        expect(t, "au dictionnaire").toBeTruthy();
        expect(t, "et ce n'est pas l'allemand recopié").not.toBe(satz);
      });
    }
  }
});
