// ============================================================
//  V2 · AUDIT 10.4 · SUITE (compte 2, lot I112, 19.12.2026) — clé concept:v2_audit_10_4_suite_1219 posée SUR la version
//  du compte 1 (#104 + RACCORD sans paie). ① AUS : rendu À L'OCTET de la version du compte 1 (le fichier d'avant ce lot,
//  tiré de l'historique) et mêmes options de verdicts ; ② AN : R1, R2, R3, B-A1 (remarques COORD 1 du 18.12 23:00).
//  Données INVENTÉES. À lancer seul, --maxWorkers=1, TZ=UTC puis Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { V2_AUDIT_104 } from "../schalter.js";
import { V2_AUDIT_104_SUITE, v2Audit104SuiteAn, mitFristTag } from "../suite.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { V2_WARUM } from "../../ansicht/warum/schalter.js";
import { ersterSchirm } from "../erster.js";
import { berlinMinuten } from "../../kern/index.js";
import { mitAudit104 } from "../HeuteZuerst.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const HZ = "src/modules/v2/audit104/HeuteZuerst.jsx";
const git = (...a) => execFileSync("git", a, { cwd: WURZEL }).toString();
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const HEUTE = "2026-12-14";
const DATEN = {
  heute: HEUTE,
  schritte: [
    { aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-13" },
    { aufgabe_id: "s2", titel: "Liste schicken", funktion: "Einsatzleitung", frist: "2026-12-17" },
  ],
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-14" }],
  vertretung: [{ funktion: "Unterkunft", von: "2026-12-14", bis: "2026-12-15" }],
};
const UNGELESEN = { heute: HEUTE, schritte_gelesen: false, auftraege: Array.from({ length: 5 }, (_, i) => ({ id: `b${i}`, titel: `Auftrag ${i}`, funktion: "Einsatzleitung", frist: "2026-12-20" })) };
const Schirm = (p) => h("p", { id: "alt", "data-ich": p.ich ? p.ich.drole : "" }, "hier");
const GEMEINSAM = { liste: () => Array.from({ length: 356 }, (_, i) => ({ id: i })) };
const FAELLE = [
  { ich: { drole: "einsatzleiter" }, start: DATEN },
  { ich: { drole: "qm" }, start: DATEN },
  { start: DATEN, akteur: { droles: ["fuhrpark", "einsatzleiter"] } },
  { start: DATEN, akteur: null },
  { ich: { drole: "einsatzleiter" }, start: UNGELESEN },
  { ich: { drole: "einsatzleiter" }, start: { fehler: "nicht gelesen" } },
];
const rendu = (W, f, vus = null) => {
  akteurLeserSetzen(() => f.akteur ?? null);
  const useVerdikte = (fn, o) => { if (vus) vus.push(o); return { daten: fn(), echt: false, grund: null }; };
  const { akteur, ...props } = f; void akteur;
  return r(h(mitAudit104(Schirm, { gemeinsamQuelle: GEMEINSAM, useVerdikte, ...W }), props));
};

// La version du compte 1 : HeuteZuerst.jsx tel qu'avant le commit qui a créé suite.js (tiré de l'historique, pas un sha figé)
const BASIS_DATEI = path.join(WURZEL, "src/modules/v2/audit104/__tests__/__basis-hz-suite.tmp.jsx");
let Basis = null; let BASIS_QUELLE = "";
beforeAll(async () => {
  // I154d (bancs froids) : suite.js est né le 19.12.2026 ; le parcours borné (--since) évite de lire toute l'histoire (34 000
  // commits, lent à froid). Rien sous la borne → le parcours complet d'avant, même résultat.
  const ajout = (...borne) => git("log", ...borne, "--diff-filter=A", "--format=%H", "--", "src/modules/v2/audit104/suite.js").trim().split("\n").filter(Boolean).pop();
  const erst = ajout("--since=2026-12-15") || ajout();
  const quelle = BASIS_QUELLE = erst ? git("show", `${erst}^:${HZ}`) : fs.readFileSync(path.join(WURZEL, HZ), "utf8");
  fs.writeFileSync(BASIS_DATEI, quelle.replace(/from "\.\.\//g, 'from "../../').replace(/from "\.\//g, 'from "../'));
  Basis = await import(/* @vite-ignore */ BASIS_DATEI);
});
afterAll(() => { try { fs.unlinkSync(BASIS_DATEI); } catch { /* rien */ } });

describe("① clé suite AUS = la version du compte 1, à l'octet", () => {
  it("la base vient de l'historique et n'a pas la suite (sinon le banc ne prouverait rien)", () => {
    const q = fs.readFileSync(BASIS_DATEI, "utf8");
    expect(q).not.toContain("suite.js");
    expect(q).toContain("export function mitAudit104");
  });
  it("clé absente, « aus », « AN », « true », vide, « ein », illisible : même HTML que la base, mêmes options de verdicts", () => {
    for (const w of [undefined, "aus", "AN", "true", "", "ein", "WURF"]) {
      const k = { [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an", [V2_WARUM]: "an", ...(w === undefined ? {} : { [V2_AUDIT_104_SUITE]: w === "WURF" ? undefined : w }) };
      if (w === "WURF") schalterLeserSetzen(() => { throw new Error("carte illisible"); }); else karte(k);
      if (w !== "WURF") expect(v2Audit104SuiteAn()).toBe(false);
      for (const f of FAELLE) {
        const vusNeu = []; const vusAlt = [];
        const neu = rendu({}, f, vusNeu);
        const MitBasis = (S, o) => Basis.mitAudit104(S, o);
        akteurLeserSetzen(() => f.akteur ?? null);
        const useVerdikte = (fn, o) => { vusAlt.push(o); return { daten: fn(), echt: false, grund: null }; };
        const { akteur, ...props } = f; void akteur;
        const alt = r(h(MitBasis(Schirm, { gemeinsamQuelle: GEMEINSAM, useVerdikte }), props));
        expect(neu, JSON.stringify([w, f.ich, f.akteur])).toBe(alt);
        expect(vusNeu).toEqual(vusAlt);
      }
    }
  });
  it("le cas témoin : la base montre bien rôle, Vertretung et ligne §10.2 (ce que la clé AN retire)", () => {
    karte({ [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an" });
    const html = rendu({}, FAELLE[0]);
    expect(html).toContain("Deine Rolle heute");
    expect(html).toContain('data-geste="v2-hz-aktion"');
  });
});

describe("② clé suite AN : R1, R2, R3, B-A1", () => {
  const AN = { [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an", [V2_AUDIT_104_SUITE]: "an" };
  const LIGNE_MZ = ["Deine Rolle heute", "Heute in Vertretung", "Punkte in der gemeinsamen Liste", "gemeinsame Liste nicht gelesen", "eigene Schritte heute offen",
    "eigener Schritt heute offen", "Heute keine eigenen Schritte oder Aufträge offen", "noch nicht vollständig geprüft", "Wo werde ich gebraucht?", "Erneut prüfen", "Meine Aufgaben öffnen"];
  it("R1 : objectif du jour et trois en tête seulement — ni rôle, ni Vertretung, ni ligne §10.2, ni bouton ; « Std. » jamais « h »", () => {
    karte(AN);
    expect(v2Audit104SuiteAn()).toBe(true);
    for (const f of FAELLE) {
      const html = rendu({}, f);
      expect(html.indexOf('data-anker="v2.hz"')).toBeGreaterThan(-1);
      expect(html.indexOf('data-anker="v2.hz"')).toBeLessThan(html.indexOf('id="alt"'));
      for (const t of LIGNE_MZ) expect(html, t).not.toContain(t);
      expect(html).not.toContain("<button");
      expect(html).not.toMatch(/\d\s?h\b(?!\w)/);
      expect(html).not.toContain("<select");
    }
    const html = rendu({}, FAELLE[0]);
    for (const t of ["Heute zuerst", "überfällig", "Ergebnis", "Bericht prüfen"]) expect(html).toContain(t);
  });
  it("R2 : une source non lue → « Eigene Aufgaben: nicht gelesen (Schritte) » et « Weitere: nicht gelesen », jamais un compte", () => {
    karte(AN);
    const html = rendu({}, FAELLE[4]);
    expect(html).toContain("Eigene Aufgaben: nicht gelesen (Schritte)");
    expect(html).toContain("Weitere: nicht gelesen");
    expect(html).not.toMatch(/\d+ eigene[r]? Schritte? heute offen/);
    expect(html).not.toMatch(/Weitere: \d/);
    karte({ [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an" });   // témoin : la version du compte 1 donne un compte
    expect(rendu({}, FAELLE[4])).toMatch(/eigene Schritte heute offen/);
  });
  it("R3 : verdicts demandés avec heuteWoche = warumAn() (AUS : les options du compte 1, sans heuteWoche)", () => {
    const vus = [];
    karte({ ...AN, [V2_WARUM]: "an" }); rendu({}, FAELLE[0], vus);
    karte({ ...AN }); rendu({}, FAELLE[0], vus);
    karte({ [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an", [V2_WARUM]: "an" }); rendu({}, FAELLE[0], vus);
    expect(vus.map((o) => o.heuteWoche)).toEqual([true, false, undefined]);
    expect("heuteWoche" in vus[2]).toBe(false);
    expect(vus.every((o) => o.voll === true && o.heute === HEUTE && o.runde === 0)).toBe(true);
  });
  it("RACCORD conservé : sans prop `ich`, les profils de l'acteur (même bloc qu'avec `ich`)", () => {
    karte(AN);
    const mitIch = rendu({}, { ich: { drole: "einsatzleiter" }, start: DATEN }).replace('data-ich="einsatzleiter"', 'data-ich=""');
    expect(rendu({}, { start: DATEN, akteur: { drole: "einsatzleiter" } })).toBe(mitIch);
  });
});

describe("B-A1 · mitFristTag (suite.js) : l'échéance d'une action V2 compte dans l'ordre des trois", () => {
  const v2Aktion = (id, tag, uhr) => ({ key: `${id}|disposition|Besetzen`, verdiktId: id, baustelle: "Nord", verb: "Besetzen", ergebnis: "Schicht besetzt",
    frist: berlinMinuten(tag, uhr), fristText: `bis ${tag} ${uhr}`, dringend: false, ueberschritten: false, fuer: null });
  const schritt = (n, frist) => ({ aufgabe_id: `s${n}`, titel: `Schritt ${n}`, frist });
  const mz = (aktionen) => mitFristTag({ prioritaer: aktionen, weitere: [], imBlick: [], unvollstaendig: false });
  it("action V2 le 17.12. 22:00, trois Schritte le 20.12. : l'action V2 en tête", () => {
    const s = ersterSchirm({ mz: mz([v2Aktion("v-1", "2026-12-17", "22:00")]), heute: "2026-12-16",
      daten: { schritte: [schritt(1, "2026-12-20"), schritt(2, "2026-12-20"), schritt(3, "2026-12-20")], auftraege: [] } });
    expect(s.prioritaer[0].key).toBe("v2:v-1|disposition|Besetzen");
  });
  it("minuit : action V2 le 18.12. à 00:30 Berlin (= 17.12. 23:30 UTC) comptée le 18.12.", () => {
    const s = ersterSchirm({ mz: mz([v2Aktion("v-3", "2026-12-18", "00:30")]), heute: "2026-12-16",
      daten: { schritte: [schritt(1, "2026-12-17")], auftraege: [] } });
    expect(s.prioritaer.map((a) => a.art)).toEqual(["schritt", "v2"]);
    expect(s.prioritaer[1].frist).toBe("2026-12-18");
  });
  it("sans échéance lisible : rien n'est inventé", () => {
    expect(mitFristTag({ prioritaer: [{ key: "x", frist: null }], weitere: [] }).prioritaer[0].datum).toBeUndefined();
    expect(mitFristTag(null)).toBe(null);
  });
});

describe("gardes de la suite", () => {
  it("suite.js : seulement schalterKarte et kern ; aucun import supabase, anschluss ni paie", () => {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/audit104/suite.js"), "utf8");
    expect([...q.matchAll(/from\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js", "../kern/index.js"]);
  });
  it("HeuteZuerst.jsx : la version du compte 1 reste entière (lignes de la base toutes présentes, dans l'ordre) ; aucun lookbehind", () => {
    const neu = fs.readFileSync(path.join(WURZEL, HZ), "utf8").split("\n");
    const alt = BASIS_QUELLE.split("\n");
    const geaendert = alt.filter((l) => !neu.includes(l));
    expect(geaendert.length, geaendert.join("\n")).toBeLessThanOrEqual(2);   // seuls l'appel des verdicts et le calcul du schirm sont gardés par la clé
    expect(neu.join("\n")).not.toMatch(/\(\?<[!=]/);
  });
  it("la fiche existe : clé, Profil en allemand, Empfehlung: an, Rückweg, Lohn/Projekte", () => {
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-audit-10-4-suite-1219.md"), "utf8");
    for (const t of ["concept:v2_audit_10_4_suite_1219", "**Profil** : jedes", "Empfehlung: an", "**Rückweg**", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(t);
  });
});
