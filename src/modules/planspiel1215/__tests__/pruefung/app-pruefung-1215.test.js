// ============================================================
//  PLANSPIEL 1215 · O11 — le banc de bout en bout de l'app intégrée (scripts/planspiel-1215/app-pruefen.mjs).
//   ① la référence de la maquette (maquette-soll.json) : 51 lieux, 4 onglets, 1300 éléments, 1535 lignes, 1270 réglages,
//      les nombres du banc de la maquette (docs/planspiel-1215/plan/PRUEFUNG.md sur reprise/planspiel-maquette-1215) ;
//   ② les fonctions pures du banc (couverture, DOM normalisé, verdict) — données INVENTÉES ;
//   ③ si l'app porte le module (ce dépôt, ou PLANSPIEL_APP=<dossier>) : couverture lue dans les sources (chaque lieu, ligne
//      et réglage de la maquette est dans la ville générée ; la clé ; la porte autour de « Mein Zwilling ») ;
//   ④ PRUEFUNG_BROWSER=1 (et une app avec node_modules) : la tournée Playwright complète (--schnell), aucun réseau. Sauté par défaut : VOULU (12 min de Chromium, hors série courte). 19.12 (C, décision COORD : l'app a raison) : une ligne « geste » sans valeur libre peut être sans Probe SEULEMENT si elle est dans la liste fermée OHNE_PROBE_ERLAUBT avec la raison lue dans la page (schloss / daten) ; toute autre reste rouge, pas de seuil.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { abdeckung, normalisieren, unterschiede, richter, argumente, fehlerOrt, fremd, domVergleich, urteilen, bericht, REITER, SCHALTER, KARTE_GRUND, SOLL_DATEI, GROESSEN, ohneProbeOffen, OHNE_PROBE_ERLAUBT, OHNE_PROBE_GRUENDE } from "../../../../../scripts/planspiel-1215/app-pruefen.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const SOLL = JSON.parse(fs.readFileSync(path.join(HIER, "maquette-soll.json"), "utf8"));
const APP = process.env.PLANSPIEL_APP ? path.resolve(process.env.PLANSPIEL_APP) : WURZEL;
const GEN = path.join(APP, "src/modules/planspiel1215/host/planspiel.gen.js");
const MIT_MODUL = fs.existsSync(GEN);

describe("① la référence de la maquette", () => {
  it("les nombres du banc de la maquette, sans doublon", () => {
    expect(path.resolve(SOLL_DATEI)).toBe(path.join(HIER, "maquette-soll.json"));
    expect(SOLL._sha).toMatch(/^[0-9a-f]{40}$/);
    expect([SOLL.orte.length, SOLL.reiter.length, SOLL.elemente.length, SOLL.zeilen.length, SOLL.stellen.length]).toEqual([51, 4, 1300, 1535, 1270]);
    for (const k of ["orte", "reiter", "elemente", "zeilen", "stellen"]) expect(new Set(SOLL[k]).size).toBe(SOLL[k].length);
    expect(SOLL.reiter).toEqual([...REITER]);
    expect(SOLL.orte).toContain("prof.lohn");   // la paie a son bâtiment (gris), jamais un réglage
    expect(SOLL.orte.filter((o) => /^g[1-7]$/.test(o))).toHaveLength(7);
  });
  it("la clé et les tailles du banc", () => {
    expect(SCHALTER).toBe("concept:planspiel_1215");
    expect(Object.keys(KARTE_GRUND).sort()).toEqual(["tagesbericht:modul", "zwilling:mein_zwilling_1205"]);
    expect(GROESSEN.map((g) => g[1])).toEqual([1440, 390]);
  });
});

describe("② les fonctions pures du banc", () => {
  it("abdeckung : ce qui manque, ce qui est en plus", () => {
    const a = abdeckung({ orte: ["a", "b"], reiter: ["was"], elemente: ["x"], zeilen: [], stellen: ["k1", "k2"] }, { orte: ["a", "c"], reiter: ["was"], elemente: ["x"], zeilen: [], stellen: ["k1", "k2"] });
    expect(a.orte).toEqual({ soll: 2, ist: 2, fehlt: ["b"], extra: ["c"] });
    expect(a.ok).toBe(false);
    expect(abdeckung(SOLL, SOLL).ok).toBe(true);
    expect(abdeckung(SOLL, {}).elemente.fehlt).toHaveLength(1300);
  });
  it("normalisieren / unterschiede : chiffres et identifiants ne comptent pas", () => {
    expect(normalisieren(["<span> Heute 15.12. 21:04  ", "", "<div data-anker=x> 3 offen"])).toEqual(["<span> Heute 0.0. 0:0", "<div data-anker=x> 0 offen"]);
    expect(normalisieren(["id 0a1b2c3d-1111-2222-3333-444455556666"])).toEqual(["id <id>"]);
    expect(unterschiede(["a", "b"], ["a", "c", "d"])).toEqual([{ n: 1, a: "b", b: "c" }, { n: 2, a: "∅", b: "d" }]);
    expect(unterschiede(["a"], ["a"])).toEqual([]);
  });
  it("argumente, fehlerOrt, richter", () => {
    expect(argumente(["/app", "--basis", "/b", "--schnell", "--aus", "/o"])).toEqual({ app: "/app", basis: "/b", aus: "/o", schnell: true, soll: null, nurAus: false, groesse: null, geschichten: "mit", telPremium: false });
    expect([argumente(["--ohne-geschichten"]).geschichten, argumente(["--nur-geschichten"]).geschichten]).toEqual(["ohne", "nur"]);
    expect(argumente(["/app", "--groesse", "390"]).groesse).toBe("390");
    expect(argumente(["--nur-aus", "/app"]).nurAus).toBe(true);
    expect(argumente(["/app", "--tel-premium"]).telPremium).toBe(true);
    expect([fremd("/src/x.js"), fremd("ws://127.0.0.1:5173/"), fremd("http://localhost/a"), fremd("https://beispiel.invalid/rest/v1"), fremd("ws://beispiel.invalid/")]).toEqual([false, false, false, true, true]);
    expect(fehlerOrt("Boom", { url: "http://127.0.0.1:5173/src/x.jsx?t=1", lineNumber: 41 })).toBe("Boom (src/x.jsx:42)");
    expect(fehlerOrt("Boom", null)).toBe("Boom");
    const J = richter(); J.pruef(true, "eins", 1, 1); J.pruef(false, "zwei", 2, 0, "warum");
    expect(J.rot).toEqual(["zwei — warum"]); expect(J.zeilen).toHaveLength(2);
  });
  it("domVergleich : l'écran ligne à ligne, la page comme ensemble (l'ordre du menu ne compte pas)", () => {
    const a = { inhalt: ["<h2> Mein digitaler Zwilling", "<p> 3 offen"], seite: ["<nav>", "<b> Lage", "<b> Team"] };
    const b = { inhalt: ["<h2> Mein digitaler Zwilling", "<p> 4 offen"], seite: ["<nav>", "<b> Team", "<b> Lage"] };
    expect(domVergleich(a, b)).toMatchObject({ inhaltGleich: true, seiteGleich: true });
    const c = domVergleich({ ...a, inhalt: [...a.inhalt, "<div class=ps1215-tor>"], seite: [...a.seite, "<b> Planspiel"] }, b);
    expect(c.inhaltGleich).toBe(false); expect(c.seiteGleich).toBe(false); expect(c.nurApp).toEqual(["<b> Planspiel"]); expect(c.inhaltDiff[0]).toMatchObject({ n: 2, a: "∅" });
  });
  it("urteilen : AUS avec onglet, erreur console, requête sortante, couverture manquante → rouge ; le rapport le dit", () => {
    const aus = { tor: 1, stil: 0, ps: 0, vars: [], mz: 1, fehler: ["Boom (src/x.jsx:1)"], raus: ["GET https://beispiel.invalid/rest"], netz: [], vergleich: { inhaltGleich: false, inhaltDiff: [{ n: 3, a: "<div> alt", b: "<div> neu" }], seiteGleich: true, nurBasis: [], nurApp: [], zeilen: [10, 11, 50, 50] } };
    const R = { sha: "a".repeat(40), basisSha: "b".repeat(40), zeiten: { x: 1 }, soll: { sha: SOLL._sha }, laeufe: { "aus-1440": aus, "aus-390": { __fehler: "Timeout" }, "an-1440": { __fehler: "Timeout" }, "an-390": { __fehler: "Timeout" }, einsatzleiter: { __fehler: "Timeout" } }, abdeckung: abdeckung(SOLL, { ...SOLL, orte: SOLL.orte.slice(1) }), abdeckung390: null };
    const J = urteilen(R);
    const rot = J.rot.join("\n");
    expect(rot).toContain("1440 · AUS : « Mein digitaler Zwilling » d'hier");
    expect(rot).toContain("écran « Mein digitaler Zwilling » (DOM normalisé, ligne à ligne) identique");
    expect(rot).not.toContain("page entière");
    expect(rot).toContain("1440 · AUS : erreurs console");
    expect(rot).toContain("requêtes sortantes");
    expect(rot).toContain("Couverture orte");
    expect(rot).toContain("390 · Couverture contre la maquette");
    const md = bericht(R, J);
    expect(md).toMatch(/^# Planspiel 1215/); expect(md).toContain("**ROUGE"); expect(md).not.toMatch(/\| undefined/);
  });
  it("ohneProbeOffen : seule une ligne de la liste fermée, avec la MÊME raison lue (schloss / daten), est excusée ; rien d'autre (données inventées)", () => {
    const liste = { "a.x@ort.eins": "schloss", "b.y@ort.zwei": "daten", "c.z@ort.drei": "frei" };
    const st = { ohneProbe: ["a.x@ort.eins", "b.y@ort.zwei", "c.z@ort.drei", "d.w@ort.vier", "a.x@ort.fuenf"], ohneProbeWarum: { "a.x@ort.eins": "schloss", "b.y@ort.zwei": "schloss", "c.z@ort.drei": "frei", "d.w@ort.vier": "daten", "a.x@ort.fuenf": "schloss" } };
    expect(ohneProbeOffen(st, liste)).toEqual(["b.y@ort.zwei", "c.z@ort.drei", "d.w@ort.vier", "a.x@ort.fuenf"]);   // raison différente · raison hors liste fermée · ligne hors liste · autre lieu
    expect(ohneProbeOffen({ ohneProbe: ["a.x@ort.eins"] }, liste)).toEqual(["a.x@ort.eins"]);                             // raison non lue → rouge
    expect(ohneProbeOffen({}, liste)).toEqual([]);
    expect(OHNE_PROBE_GRUENDE).toEqual(["schloss", "daten"]);
    for (const [k, g] of Object.entries(OHNE_PROBE_ERLAUBT)) { expect(k).toMatch(/^[a-z0-9_.]+@[a-z0-9_.]+$/); expect(OHNE_PROBE_GRUENDE).toContain(g); }
  });
});

describe.skipIf(!MIT_MODUL)("③ couverture lue dans les sources de l'app", () => {
  const gen = MIT_MODUL ? fs.readFileSync(GEN, "utf8") : "";
  it("chaque lieu, chaque ligne du catalogue et chaque réglage de la maquette est dans la ville générée", () => {
    const fehlt = (l) => l.filter((x) => !gen.includes(x));
    expect(fehlt(SOLL.orte)).toEqual([]);
    expect(fehlt(SOLL.zeilen)).toEqual([]);
    // KORREKTUR 16.12 (audit 4 §6.1) : les 57 réglages « prog:false » du relevé (l'app ne les connaît pas) sont retirés de la ville
    //  de l'app par app-bauen.mjs (stellFuerApp) — attendus ABSENTS ; tous les autres restent présents.
    const quelle = path.join(APP, "docs/planspiel-1215/stadt/schicht-stell.js");
    const nichtGebaut = fs.existsSync(quelle) ? JSON.parse(/window\.ZS_STELL = (\[[\s\S]*\]);/.exec(fs.readFileSync(quelle, "utf8"))[1]).filter((e) => e.prog === false || ["Korrekturen", "Umsetzung", "Schalter", "Anschlüsse"].includes(e.g)).map((e) => e.k) : [];
    if (fs.existsSync(quelle)) expect(nichtGebaut.length).toBeGreaterThanOrEqual(57);   // + les réglages de l'histoire du chantier (même liste qu'app-bauen.mjs)
    expect(fehlt(SOLL.stellen.filter((k) => !k.includes("@") && !nichtGebaut.includes(k)))).toEqual([]);
    expect(nichtGebaut.filter((k) => gen.includes(`{"k":${JSON.stringify(k)},`))).toEqual([]);
  });
  it("la clé AN/AUS et la porte autour de « Mein Zwilling »", () => {
    expect(fs.readFileSync(path.join(APP, "src/modules/planspiel1215/host/schalter.js"), "utf8")).toContain(`"${SCHALTER}"`);
    expect(fs.readFileSync(path.join(APP, "src/modules/tagesbericht/index.js"), "utf8")).toMatch(/MeinZwilling = mitLoeschResten\(mitPlanspiel\(/);
  });
});

const BROWSER = process.env.PRUEFUNG_BROWSER === "1" && MIT_MODUL && fs.existsSync(path.join(APP, "node_modules/vite"));
describe.skipIf(!BROWSER)("④ la tournée dans Chromium (app-pruefen.mjs --schnell)", () => {
  it("vert : AUS d'hier, la ville AN en 1440 et 390, essais rejetés, 0 écriture, 0 erreur, 0 réseau", () => {
    const aus = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "app-pruefen-vitest-"));
    const args = [path.join(WURZEL, "scripts/planspiel-1215/app-pruefen.mjs"), APP, "--schnell", "--aus", aus];
    if (process.env.PRUEFUNG_BASIS) args.push("--basis", process.env.PRUEFUNG_BASIS);
    const r = spawnSync(process.execPath, args, { encoding: "utf8", timeout: 1500000 });
    const md = fs.existsSync(path.join(aus, "ERGEBNIS.md")) ? fs.readFileSync(path.join(aus, "ERGEBNIS.md"), "utf8") : r.stderr;
    expect(r.status, md.slice(0, 4000)).toBe(0);
  }, 1600000);
});
