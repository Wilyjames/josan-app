// C2-ALLUMAGE-POSE-N (lot I39, compte 2, 19.12.2026) — banc du mode --pose=n de scripts/c2-allumage/pruefen.mjs.
// Un petit dépôt git factice (dossier temporaire) porte deux commits : « n » (la pose n à blanc) et « autre » (une branche qui
// apporte une clé de plus). Puis la liste livrée docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md est relue (forme, blocs, exclusions).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { depotAusRef, poseNDepots, poseNPruefen, ausschlussLesen, dansNLesen, avantLesen, tableLesen, prereqLesen } from "./pruefen.mjs";

const SKRIPT = path.resolve("scripts/c2-allumage/pruefen.mjs");
let root;
const git = (...a) => execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", ...a], { stdio: "pipe" }).toString().trim();
const schreib = (rel, s) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const fiche = (k, { profil = true, extra = "" } = {}) =>
  schreib(`docs/schalter/${k.replace(/[:._]/g, "-")}.md`,
    `# ${k}\n\n**Clé** : \`read_from["${k}"] = "an"\` — AUS par défaut. **Empfehlung: an**. ${extra}\n\n${profil ? "**Profil** : Geschäftsführung.\n\n" : ""}**Rückweg** : clé absente → rien.\n\n## Détail\nLohn/Projekte : manuell, auf Wunsch des Chefs.\n`);
const leser = (k, nom, extra = "") => schreib(`src/x/${nom}/schalter.js`,
  `import { schalterAn } from "../k.js";\nconst K = "${k}";\n${extra}\nexport const an = () => schalterAn(K);\n`);
const doc = (lignes, aus = []) =>
  `## Ordre\n\n| # | Clé | Prérequis | Dans n |\n|---|-----|-----------|--------|\n${lignes.map((l, i) => `| ${i + 1} | \`${l[0]}\` | ${l[1] || "—"} | ${l[2] || "oui"} |`).join("\n")}\n\n` +
  `## Pas à poser\n\n| Clé | État | Raison |\n|---|---|---|\n${aus.map((a) => `| \`${a[0]}\` | ${a[1]} | ${a[2]} |`).join("\n")}\n`;
const prod = (an = []) => ({ an: new Set(an), quelle: ["test"], bekannt: true });
let pn;
const lauf = (lignes, aus = [], { an = [], avant = [] } = {}) => poseNPruefen(doc(lignes, aus), pn, prod(an), new Set(avant));
const codes = (r) => r.ecarts.map((e) => `${e.code}:${e.cle}`);

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "c2-pose-n-"));
  git("init", "-q", "-b", "n");
  schreib("src/modules/zwillingRegler/messung/schalterManifest.json", JSON.stringify({ ohneFiche: [], ohneRueckweg: [] }));
  for (const [k, n] of [["concept:v2_a_1219", "a"], ["concept:v2_b_1219", "b"], ["concept:v2_host_1217", "host"], ["vernetzung:pont_1218", "pont"]]) { fiche(k); leser(k, n); }
  // c dépend du pont (fiche) ; d dépend de c (table) → d dépend du pont indirectement
  fiche("concept:v2_c_1219", { extra: "Effet seulement avec `vernetzung:pont_1218`." }); leser("concept:v2_c_1219", "c");
  fiche("concept:v2_d_1219"); leser("concept:v2_d_1219", "d");
  fiche("concept:v2_sansprofil_1219", { profil: false }); leser("concept:v2_sansprofil_1219", "sansprofil");
  // un fichier de paie qui « lit » une clé : jamais ouvert, donc ni lecteur ni clé c2 comptée
  schreib("src/lib/lohnRechner.js", 'export const x = "concept:v2_lohnfalle_1219";\n');
  git("add", "."); git("commit", "-q", "-m", "n");
  git("checkout", "-q", "-b", "autre");
  fiche("concept:v2_neu_1219"); leser("concept:v2_neu_1219", "neu");
  git("add", "."); git("commit", "-q", "-m", "autre");
  pn = poseNDepots(["n", "autre"], root);
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

const ALLE = [["concept:v2_a_1219"], ["concept:v2_b_1219"], ["concept:v2_d_1219"], ["concept:v2_sansprofil_1219"], ["concept:v2_neu_1219", "", "non"]];
const AUS_C = [["concept:v2_c_1219", "à ne pas allumer", "dépend du pont"]];

describe("C2-ALLUMAGE-POSE-N · pruefen.mjs --pose=n", () => {
  it("⑬ depotAusRef lit un commit sans checkout ; un fichier de paie n'est jamais lu (ni lecteur, ni clé)", () => {
    const d = depotAusRef("n", root);
    expect(d.fiches.map((f) => f.n)).toContain("concept-v2-a-1219.md");
    expect(d.code.map((f) => f.p)).not.toContain("src/lib/lohnRechner.js");
    expect(pn.c2Cles().has("concept:v2_lohnfalle_1219")).toBe(false);
    expect(pn.dansN("concept:v2_a_1219")).toBe(true);
    expect(pn.dansN("concept:v2_neu_1219")).toBe(false);
    expect(pn.fuer("concept:v2_neu_1219").ref).toBe("autre");
  });

  it("⑭ liste juste : aucun écart, sauf (p) d'une fiche sans **Profil** ; une clé de la branche « autre » est lue là", () => {
    const r = lauf(ALLE, AUS_C);
    expect(codes(r)).toEqual(["p:concept:v2_sansprofil_1219"]);
    expect(r.cles.find((c) => c.cle === "concept:v2_neu_1219")).toMatchObject({ dansN: "non", depot: "autre" });
  });

  it("⑮ (n) colonne « Dans n » fausse, dans les deux sens", () => {
    const l = ALLE.map((x) => (x[0] === "concept:v2_a_1219" ? [x[0], "", "non"] : x[0] === "concept:v2_neu_1219" ? [x[0], "", "oui"] : x));
    expect(codes(lauf(l, AUS_C)).filter((c) => c.startsWith("n:"))).toEqual(["n:concept:v2_a_1219", "n:concept:v2_neu_1219"]);
  });

  it("⑯ (h) dépendance au pont, directe ou indirecte, et dépendance à une clé écartée", () => {
    const direct = lauf([...ALLE, ["concept:v2_c_1219"]], []);
    expect(codes(direct)).toContain("h:concept:v2_c_1219");
    const indirect = lauf([["concept:v2_c_1219"], ["concept:v2_d_1219", "`concept:v2_c_1219`"], ...ALLE.filter((x) => x[0] !== "concept:v2_d_1219")], []);
    expect(codes(indirect)).toContain("h:concept:v2_d_1219");
    const ecartee = lauf([["concept:v2_d_1219", "`concept:v2_c_1219`"], ...ALLE.filter((x) => x[0] !== "concept:v2_d_1219")], AUS_C);
    expect(ecartee.ecarts.find((e) => e.code === "h" && e.cle === "concept:v2_d_1219").msg).toMatch(/écartée/);
  });

  it("⑰ (i) complétude : clé c2 oubliée, clé à la fois dans l'ordre et écartée, écartée sans raison", () => {
    expect(codes(lauf(ALLE.slice(1), AUS_C))).toContain("i:concept:v2_a_1219");
    expect(codes(lauf(ALLE, [...AUS_C, ["concept:v2_b_1219", "en attente", "x"]]))).toContain("i:concept:v2_b_1219");
    expect(codes(lauf(ALLE, [["concept:v2_c_1219", "à ne pas allumer", " "]]))).toContain("i:concept:v2_c_1219");
  });

  it("⑱ (b) un prérequis n'est « avant » que par la prod ou une liste d'avant (pas une ligne EN ATTENTE)", () => {
    const l = [["concept:v2_a_1219", "`concept:v2_host_1217`"], ...ALLE.slice(1)];
    expect(codes(lauf(l, AUS_C))).toContain("b:concept:v2_a_1219");
    expect(codes(lauf(l, AUS_C, { avant: ["concept:v2_host_1217"] }))).not.toContain("b:concept:v2_a_1219");
    expect(codes(lauf(l, AUS_C, { an: ["concept:v2_host_1217"] }))).not.toContain("b:concept:v2_a_1219");
    const t = "| # | Clé | Prérequis |\n|---|---|---|\n| 1 | `concept:v2_host_1217` | — |\n| 2 | `concept:v2_x_1218` | **EN ATTENTE** (décision) |\n";
    expect([...avantLesen([t])]).toEqual(["concept:v2_host_1217"]);
    // une clé de la liste c2 garde son rang ici, même si une liste d'avant la cite
    const r = lauf([["concept:v2_b_1219", "`concept:v2_a_1219`"], ["concept:v2_a_1219"], ...ALLE.slice(2)], AUS_C, { avant: ["concept:v2_a_1219"] });
    expect(codes(r)).toContain("b:concept:v2_b_1219");
  });

  it("⑲ CLI --pose=… --refs … : sortie 0 sur liste juste, 1 sur écart", () => {
    const dir = path.join(root, "cfg");
    fs.mkdirSync(dir, { recursive: true });
    schreib("ok.md", doc(ALLE.filter((x) => x[0] !== "concept:v2_sansprofil_1219"), [...AUS_C, ["concept:v2_sansprofil_1219", "en attente", "pas de Profil"]]));
    schreib("ko.md", doc(ALLE.slice(1), AUS_C));
    schreib("leer.json", "{}");
    const run = (f) => {
      try {
        execFileSync("node", [SKRIPT, "--pose=n", "--refs", "n,autre", "--apres", path.join(root, "leer.json"), "--check", path.join(root, f), "--root", root,
          "--prod", path.join(root, "leer.json"), "--coord", path.join(root, "leer.json")], { stdio: "pipe" });
        return 0;
      } catch (e) { return e.status; }
    };
    expect(run("ok.md")).toBe(0);
    expect(run("ko.md")).toBe(1);
  });
});

describe("C2-ALLUMAGE-POSE-N · la liste livrée (docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md)", () => {
  const text = fs.readFileSync("docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md", "utf8");
  const rows = tableLesen(text);
  const keys = rows.flatMap((r) => r.keys);
  const aus = ausschlussLesen(text);

  // C2-A-PARTIELS (I81, pose n essai 101168038d) : + 3 clés c2 arrivées après I39 (n° 48–50) et les 2 clés du compte 1 de l'audit A28
  //  (n° 51–52) ; audit_12 et audit_10_4 sont entrées dans la pose n (« Dans n » = oui).
  // C2-ALLUMAGE-N-FINAL (I93, pose n essai e19e77461b) : + n° 53 alarm_vorrang, n° 54 pilot_p3 ; neuberechnen entrée dans n ;
  //  pas à poser + auftrag_ein_fakt (projets) et 3 clés du compte 1 (entscheidung_anlegen, glossar, projekte_deckel).
  it("⑳ 54 clés dans l'ordre, 9 pas à poser, 63 en tout, sans doublon ; la colonne « Dans n » dit 41 oui et 13 non", () => {
    expect(keys.length).toBe(54);
    expect(new Set(keys).size).toBe(54);
    expect(aus.length).toBe(9);
    expect(new Set([...keys, ...aus.map((a) => a.cle)]).size).toBe(63);
    const n = dansNLesen(text);
    expect([...n.values()].filter((v) => v === "oui").length).toBe(41);
    expect([...n.values()].filter((v) => v === "non").length).toBe(13);
    for (const a of aus) expect(a.raison.length).toBeGreaterThan(20);
  });

  it("㉑ ni pont, ni paie, ni projets, ni « Ne PAS allumer » : ni comme clé, ni comme prérequis", () => {
    const interdit = ["vernetzung:pont_1218", "vernetzung:wirkung_projekte_1217", "vernetzung:wirkung_lohn_1217", "concept:v2_modell_1218", "concept:v2_ergebnis_1218", "concept:v2_audit_18_20_1219", "concept:v2_events_factures_1219", "concept:v2_auftrag_ein_fakt_1219", "concept:v2_projekte_deckel_1219"];
    const pre = rows.flatMap((r) => { const p = prereqLesen(r, rows); return [...p.alle.flat(), ...p.mit, ...p.aus]; });
    for (const k of interdit) { expect(keys).not.toContain(k); expect(pre).not.toContain(k); }
    for (const k of keys) expect(k).not.toMatch(/lohn|projekt|auftrag|rechnung|factur/i);
  });

  it("㉒ les quatre blocs read_from donnent exactement l'ordre de la table (bloc 1 = n° 1–44, 2 = 45–47, 3 = 48–52, 4 = 53–54)", () => {
    const bloc = (titre) => new RegExp(`${titre}[^\\n]*\\n\\n\`\`\`\\n([\\s\\S]*?)\`\`\``).exec(text)[1].trim().split("\n");
    const b1 = bloc("Bloc 1"), b2 = bloc("Bloc 2"), b3 = bloc("Bloc 3"), b4 = bloc("Bloc 4");
    expect([...b1, ...b2, ...b3, ...b4]).toEqual(keys);
    expect(b4).toEqual(["concept:v2_alarm_vorrang_1219", "concept:v2_pilot_p3_1219"]);
    expect(b3).toEqual(["concept:v2_zugang_1219", "concept:v2_banc_croise_1219", "concept:v2_perf_1219", "v2audit:g7_vorpruefung_1218", "v2audit:k1_zweiter_1218"]);
    expect(b2).toEqual(["concept:v2_maxalter_1219", "concept:v2_pilot_profil_1219", "concept:v2_population_1219"]);
    expect(text).toMatch(/À NE PAS POSER PAR NOUS/);
  });

  it("㉓ chaque prérequis cité dans la table passe avant sa clé, ou n'est pas une clé c2 de cette liste", () => {
    const pos = new Map(keys.map((k, i) => [k, i]));
    for (const r of rows) {
      const p = prereqLesen(r, rows);
      for (const x of p.alle.flat()) if (pos.has(x)) expect(pos.get(x)).toBeLessThan(pos.get(r.keys[0]));
    }
  });
});
