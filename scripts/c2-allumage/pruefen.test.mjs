// C2-ALLUMAGE-ORDRE (lot F47, 19.12.2026) — banc de scripts/c2-allumage/pruefen.mjs (contrôle d'un document d'allumage).
// Dépôts factices dans un dossier temporaire (aucune fiche réelle n'est modifiée), puis la liste corrigée du rapport
// docs/plan-1217/audit/ALLUMAGE-ORDRE.md relue contre le vrai dépôt.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pruefen, depotLesen, tableLesen, prodLesen } from "./pruefen.mjs";

const SKRIPT = path.resolve("scripts/c2-allumage/pruefen.mjs");
let root;
const schreib = (rel, s) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const fiche = (k, { empf = true, rueck = true, extra = "" } = {}) =>
  schreib(`docs/schalter/${k.replace(/[:._]/g, "-")}.md`,
    `# ${k}\n\n**Clé** : \`read_from["${k}"] = "an"\` — AUS par défaut.${empf ? " **Empfehlung: an**." : ""} ${extra}\n\n${rueck ? "**Rückweg** : clé absente → rien.\n" : "Retour : clé absente.\n"}\n## Détail\nLohn/Projekte : manuell, auf Wunsch des Chefs.\n`);
const leser = (k, nom, extra = "") => schreib(`src/x/${nom}/schalter.js`,
  `import { schalterAn } from "../k.js";\nexport const ${nom.toUpperCase()}_SCHALTER = "${k}";\n${extra}\nexport const an = () => schalterAn(${nom.toUpperCase()}_SCHALTER);\n`);
const doc = (lignes) => `## Ordre\n\n| # | Clé | Côté | Prérequis |\n|---|-----|------|-----------|\n${lignes.map((l) => `| ${l[0]} | \`${l[1]}\` | client | ${l[2] || "—"} |`).join("\n")}\n`;
const prod = (an = []) => ({ an: new Set(an), quelle: ["test"], bekannt: true });
const lauf = (lignes, an = []) => pruefen(doc(lignes), depotLesen(root), prod(an));
const codes = (r) => r.ecarts.map((e) => `${e.code}:${e.cle}`);

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "c2-allumage-"));
  for (const [k, n] of [["concept:a_1", "a"], ["concept:b_1", "b"], ["concept:c_1", "c"], ["vernetzung:pont_1218", "pont"], ["concept:basis_1", "basis"]]) { fiche(k); leser(k, n); }
  // garde du code : d n'est vraie qu'avec b (constante importée), et e exige c AUS
  fiche("concept:d_1"); leser("concept:d_1", "d", 'import { B_SCHALTER } from "../b/schalter.js";\nexport const dAn = () => schalterAn(D_SCHALTER) && schalterAn(B_SCHALTER);');
  fiche("concept:e_1"); leser("concept:e_1", "e", 'const C_KEY = "concept:c_1";\nexport const eAn = () => schalterAn(E_SCHALTER) && !schalterAn(C_KEY);');
  // fiche : f dit « Effet seulement avec `concept:a_1` », g dit « avec `concept:a_1` » (ensemble), h dit Ne PAS allumer
  fiche("concept:f_1", { extra: "Effet seulement avec `concept:a_1`." }); leser("concept:f_1", "f");
  fiche("concept:g_1", { extra: "À allumer avec `concept:a_1`." }); leser("concept:g_1", "g");
  fiche("concept:h_1", { extra: "**⚠ Ne PAS allumer** avant la lecture réelle." }); leser("concept:h_1", "h");
  fiche("concept:sansform_1", { empf: false, rueck: false }); leser("concept:sansform_1", "sansform");
  fiche("concept:lohn_rechner_1"); leser("concept:lohn_rechner_1", "lohnr");
  fiche("concept:ohneleser_1");
  leser("concept:ohnefiche_1", "ohnefiche");
  schreib("src/modules/zwillingRegler/messung/schalterManifest.json", JSON.stringify({ ohneFiche: [], ohneRueckweg: [] }));
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

describe("C2-ALLUMAGE-ORDRE · pruefen.mjs", () => {
  it("① ordre juste, dépendances avant : aucun écart ; la table est lue dans l'ordre, ligne à deux clés comprise", () => {
    const r = lauf([["1", "concept:a_1"], ["2", "concept:b_1", "`concept:a_1`"], ["3", "concept:f_1", "1"]]);
    expect(r.ecarts).toEqual([]);
    expect(r.cles.map((c) => c.cle)).toEqual(["concept:a_1", "concept:b_1", "concept:f_1"]);
    const t = tableLesen("| # | Clé | Côté | Prérequis |\n|---|---|---|---|\n| B.8 | `concept:a_1` → `concept:b_1` | client | b_1 : B.8 a |\n");
    expect(t[0].keys).toEqual(["concept:a_1", "concept:b_1"]);
  });

  it("② (b) dépendance allumée APRÈS : écart ; déjà « an » en prod : pas d'écart", () => {
    expect(codes(lauf([["1", "concept:b_1", "`concept:a_1`"], ["2", "concept:a_1"]]))).toEqual(["b:concept:b_1"]);
    expect(lauf([["1", "concept:b_1", "`concept:a_1`"]], ["concept:a_1"]).ecarts).toEqual([]);
    expect(codes(lauf([["1", "concept:b_1", "`concept:a_1`"]]))).toEqual(["b:concept:b_1"]);
  });

  it("③ (b) dépendances du CODE (&&, constante importée) et de la FICHE ; « avec » = ensemble, ordre libre", () => {
    expect(codes(lauf([["1", "concept:d_1"], ["2", "concept:b_1"]]))).toEqual(["b:concept:d_1"]);
    expect(lauf([["1", "concept:b_1"], ["2", "concept:d_1"]]).ecarts).toEqual([]);
    // la garde de d ne crée pas de dépendance inverse b → d
    expect(lauf([["1", "concept:b_1"]]).cles[0].deps).toEqual([]);
    expect(codes(lauf([["1", "concept:f_1"], ["2", "concept:a_1"]]))).toEqual(["b:concept:f_1"]);
    expect(lauf([["1", "concept:g_1"], ["2", "concept:a_1"]]).ecarts).toEqual([]);
    expect(codes(lauf([["1", "concept:g_1"]]))).toEqual(["b:concept:g_1"]);
  });

  it("④ (b) clé exigée AUS : « an » en prod ou allumée par la liste → écart ; prérequis ciblé « x : … » ne vaut que pour x", () => {
    expect(codes(lauf([["1", "concept:e_1"]], ["concept:c_1"]))).toEqual(["b:concept:e_1"]);
    expect(codes(lauf([["1", "concept:c_1"], ["2", "concept:e_1"]]))).toEqual(["b:concept:e_1"]);
    expect(lauf([["1", "concept:e_1"]]).ecarts).toEqual([]);
    const t = "| # | Clé | Côté | Prérequis |\n|---|---|---|---|\n| B.1 | `concept:c_1` | client | — |\n| B.8 | `concept:a_1` → `concept:b_1` | client | b_1 : B.8 a, et B.1 **AUS** |\n";
    const r = pruefen(t, depotLesen(root), prod());
    expect(codes(r)).toEqual(["b:concept:b_1"]);
    expect(r.cles[2].deps).toEqual(["concept:a_1"]);
  });

  it("⑤ (d) le pont avec vernetzung:wirkung_projekte_1217 « an » : écart, même si le document ne la cite pas", () => {
    expect(codes(lauf([["1", "vernetzung:pont_1218"]], ["vernetzung:wirkung_projekte_1217"]))).toEqual(["d:vernetzung:pont_1218"]);
    expect(lauf([["1", "vernetzung:pont_1218"]]).ecarts).toEqual([]);
    expect(codes(lauf([["1", "vernetzung:pont_1218", "`vernetzung:wirkung_projekte_1217` **AUS**"]], ["vernetzung:wirkung_projekte_1217"])))
      .toEqual(["b:vernetzung:pont_1218", "d:vernetzung:pont_1218"]);
  });

  it("⑥ (c) clé de paie ou de projets : écart ; wirkung_projekte dans la liste : écart", () => {
    expect(codes(lauf([["1", "concept:lohn_rechner_1"]]))).toEqual(["c:concept:lohn_rechner_1"]);
    expect(codes(lauf([["1", "concept:a_1"], ["2", "vernetzung:wirkung_projekte_1217"]]))).toContain("c:vernetzung:wirkung_projekte_1217");
  });

  it("⑦ (e) doublon", () => {
    expect(codes(lauf([["1", "concept:a_1"], ["2", "concept:a_1"]]))).toEqual(["e:concept:a_1"]);
  });

  it("⑧ (f) Empfehlung: an et **Rückweg** absents ; « Ne PAS allumer » dans la fiche", () => {
    const r = lauf([["1", "concept:sansform_1"], ["2", "concept:h_1"]]);
    expect(codes(r)).toEqual(["f:concept:sansform_1", "f:concept:sansform_1", "f:concept:h_1"]);
    expect(r.ecarts[1].msg).toMatch(/autrement/);
  });

  it("⑨ (g) déjà « an » en prod : écart, sauf ligne marquée FAIT", () => {
    expect(codes(lauf([["1", "concept:a_1"]], ["concept:a_1"]))).toEqual(["g:concept:a_1"]);
    expect(lauf([["1", "concept:a_1", "**FAIT** : allumée 22:19Z"]], ["concept:a_1"]).ecarts).toEqual([]);
  });

  it("⑩ (a) sans fiche, sans lecteur, hors manifeste", () => {
    expect(codes(lauf([["1", "concept:ohnefiche_1"]]))).toEqual(["a:concept:ohnefiche_1"]);
    const r = lauf([["1", "concept:ohneleser_1"]]);
    expect(codes(r)).toEqual(["a:concept:ohneleser_1", "a:concept:ohneleser_1"]);
    expect(r.ecarts.map((e) => e.msg).join(" ")).toMatch(/manifeste.*lecteur|lecteur.*manifeste/);
  });

  it("⑪ prodLesen : relevé + allumages de COORD ; CLI : sortie 1 sur écart, 0 sinon, 2 sans --check", () => {
    schreib("p.json", JSON.stringify({ gelesen_am: "t", read_from: { "concept:a_1": "an", "concept:b_1": "aus" } }));
    schreib("c.json", JSON.stringify({ an: [{ cle: "concept:c_1" }], aus: [{ cle: "concept:a_1" }] }));
    expect([...prodLesen(path.join(root, "p.json"), path.join(root, "c.json")).an]).toEqual(["concept:c_1"]);
    schreib("ok.md", doc([["1", "concept:a_1"], ["2", "concept:b_1", "`concept:a_1`"]]));
    schreib("ko.md", doc([["1", "concept:b_1", "`concept:a_1`"]]));
    const run = (f) => { try { execFileSync("node", [SKRIPT, "--check", path.join(root, f), "--root", root, "--prod", path.join(root, "leer.json"), "--coord", path.join(root, "leer.json")], { stdio: "pipe" }); return 0; } catch (e) { return e.status; } };
    expect(run("ok.md")).toBe(0);
    expect(run("ko.md")).toBe(1);
    let code = 0; try { execFileSync("node", [SKRIPT], { stdio: "pipe" }); } catch (e) { code = e.status; }
    expect(code).toBe(2);
  });

  it("⑫ la LISTE CORRIGÉE du rapport, contre le vrai dépôt : aucun écart (b)(c)(d)(e)(g), ni pont, ni clé « Ne PAS allumer »", () => {
    const text = fs.readFileSync("docs/plan-1217/audit/ALLUMAGE-ORDRE.md", "utf8");
    const d = path.resolve("scripts/c2-allumage");
    const r = pruefen(text, depotLesen(process.cwd()), prodLesen(path.join(d, "prod-an-extrait.json"), path.join(d, "allumages-coord.json")));
    expect(r.cles.length).toBe(30);
    expect(r.ecarts.filter((e) => /[bcdeg]/.test(e.code))).toEqual([]);
    expect(r.ecarts.filter((e) => /Ne PAS/.test(e.msg))).toEqual([]);
    const keys = r.cles.map((c) => c.cle);
    for (const k of ["vernetzung:pont_1218", "vernetzung:wirkung_projekte_1217", "vernetzung:wirkung_lohn_1217", "concept:v2_modell_1218", "concept:v2_ergebnis_1218", "planspiel:pupitre_regeln_1217", "planspiel:pupitre_motor_1217", "fix:v2_geld_sicht_1218", "fix:abwesenheit_fremd_maid_1218"]) expect(keys).not.toContain(k);
    // ce qui reste n'est que la forme des fiches (E11–E13)
    expect(r.ecarts.every((e) => /manifeste|Empfehlung|Rückweg/.test(e.msg))).toBe(true);
    // le bloc « copie brute » donne exactement le même ordre que la table
    const brut = /Copie brute[\s\S]*?```\n([\s\S]*?)```/.exec(text)[1].trim().split("\n");
    expect(brut).toEqual(keys);
  });
});
