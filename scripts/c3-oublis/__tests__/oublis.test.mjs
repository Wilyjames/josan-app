// ============================================================
//  A5 (COMPTE 3) — banc de scripts/c3-oublis/oublis.mjs sur un dépôt git TEMPORAIRE (branches factices, refs
//  refs/remotes/origin/* posées à la main, dates de commit fixées). Aucun fichier de l'app n'est lu.
//   ① classement : DEDANS-ESSAI, SANS-VERDICT, VERDICT (VERDICTS-OUBLIES / LOTS-OUBLIES INTÉGRÉ / PRETS / LIVRAISON §A / FILE-PROD.tsv),
//      PÉRIMÉ (verdict sur l'ancien sha), branche trop vieille ignorée ;
//   ② ce qui n'est PAS un verdict : colonne verdict vide, LOTS-OUBLIES « À VÉRIFIER », une ligne de LIVRAISON §B ;
//   ③ commits hors essai et « fichiers ≠ essai » ; un fichier de paie de la branche n'est ni compté ni nommé ;
//   ④ --cles : clé absente signalée, clé de §B / de fiche (nom ou texte) non signalée, bancs ignorés, paie jamais lue ;
//   ⑤ --md : tableaux ; ⑥ contre-épreuves : on pose le verdict manquant → SANS VERDICT tombe à 0 ; on met la pointe
//      à jour dans le registre → le PÉRIMÉ disparaît ; la clé d'un fichier de paie n'apparaît jamais ; le banc exige le surveillant (NODE_OPTIONS).
//  À lancer SOUS SURVEILLANT : node --import <…>/paie-garde.wache.mjs node_modules/.bin/vitest run <ce fichier> --maxWorkers=1
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lancer, rendre, estPaie, parseArgs } from "../oublis.mjs";
import { unterWache } from "../../../src/__tests__/_unter-wache-1221.js";   // C2-ROUGES-SUITE (21.12) : hors surveillant, le banc se relance sous lui
const blk = unterWache({ wache: "scripts/bank-wache.mjs", datei: import.meta.url, mindestens: 6 });

let R; // dépôt temporaire
const g = (args, env = {}) => execFileSync("git", args, { cwd: R, encoding: "utf8", env: { ...process.env, ...env } }).trim();
const quand = (d) => ({ GIT_AUTHOR_DATE: `${d}T10:00:00+0000`, GIT_COMMITTER_DATE: `${d}T10:00:00+0000` });
const ecrire = (f, t) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), t); };
const commit = (fichiers, msg, d = "2026-12-19") => { for (const [f, t] of Object.entries(fichiers)) { ecrire(f, t); g(["add", "--", f]); } g(["commit", "-q", "-m", msg], quand(d)); return g(["rev-parse", "HEAD"]); };
const pose = (nom, sha) => g(["update-ref", `refs/remotes/origin/${nom}`, sha]);
const court = (s) => s.slice(0, 10);
let S = {}; // shas
let nBus = 0;

function bus({ verdictOubli = "", shaBouge = null } = {}) {
  g(["checkout", "-q", "--orphan", `bus${++nBus}`]); g(["rm", "-rq", "--cached", "."]);
  for (const f of fs.readdirSync(R)) if (f !== ".git") fs.rmSync(path.join(R, f), { recursive: true, force: true });
  const D = "docs/plan-1217";
  const sha = commit({
    [`${D}/PROD-SHA`]: `${S.prod}\n# commentaire\n`,
    [`${D}/compte3/VERDICTS-OUBLIES.md`]: [
      "| branche | sha | verdict | preuve | par | heure |", "|---|---|---|---|---|---|",
      `| reprise/juge-1219 | ${court(S.juge)} | DÉJÀ DEDANS | diff vide | A1 | 10:00Z |`,
      `| reprise/vide-1219 | ${court(S.vide)} |  |  |  |  |`,
      `| reprise/oubli-1219 | ${court(S.oubli)} | ${verdictOubli} |  |  |  |`,
    ].join("\n"),
    [`${D}/compte3/verdicts/A1.md`]: ["| branche | sha | verdict | preuve | par | heure |", "|---|---|---|---|---|---|",
      `| reprise/bouge-1219 | ${court(shaBouge || S.bougeAvant)} | À LIVRER | code absent | A1 | 10:05Z |`].join("\n"),
    [`${D}/LIVRAISON-COMPLETE.md`]: ["# L", "## A. Branches", "| branche | sha | date | + | verdict | par |", "|---|---|---|---|---|---|",
      `| reprise/livree-1219 | ${court(S.livree)} | 2026-12-19 | +1 | **LIVRER** #12 | ROUGES |`,
      "## B. Clés", "| clé | écran |", "|---|---|", "| fix:connue_1219 | x |",
      `| reprise/seulementb-1219 | ${court(S.seulementb)} | **LIVRER** |`].join("\n"),
    [`${D}/PRETS.md`]: `## COORD2\n- PRÊT X reprise/prete-1219 ${court(S.prete)} (bancs 3/3)\n`,
    [`${D}/controle/FILE-PROD.tsv`]: `date\tbranche\tsha\tfenetre\tcompte\tstatut\n2026-12-19T10:50Z\tc3/fichee-1219\t${court(S.fichee)}\tA9\tC3\tCONTROLE-OK\t-\n`,
    [`${D}/coord-compte1/LOTS-OUBLIES.md`]: ["# LOTS", "## À VÉRIFIER (oubli possible) — COMPTE 1 — 1", "| branche | sha | d | a | f | s |", "|---|---|---|---|---|---|",
      `| averifier-1219 | ${court(S.averifier)} | x | x | 1/1 | sujet |`,
      "## INTÉGRÉ autrement — 1", "| branche | sha | d | a | f | s |", "|---|---|---|---|---|---|",
      `| integree-1219 | ${court(S.integree)} | x | x | 0 | sujet |`].join("\n"),
  }, "bus", "2026-12-19");
  pose("reprise/plan-1217", sha);
  g(["checkout", "-q", "main"]);
}


const etat = (res, nom) => res.lignes.find((l) => l.nom === `reprise/${nom}`);

blk("A5 · oublis.mjs", () => {
  // C2-ROUGES-SUITE (21.12) : préparation et ménage DANS le bloc (ils ne tournent que sous le surveillant)
  beforeAll(() => {
    expect(process.env.NODE_OPTIONS || "", "le banc doit tourner SOUS le surveillant de paie").toMatch(/paie-garde\.wache\.mjs|bank-wache\.mjs/);   // K-TOUT-4a (20.12) : scripts/bank-wache.mjs (K-WACHE-FILS 70c0d03fd5) REMPLACE paie-garde.wache.mjs et le transmet aux fils par NODE_OPTIONS
    R = fs.mkdtempSync(path.join(os.tmpdir(), "c3-oublis-"));
    g(["init", "-q", "-b", "main"]); g(["config", "user.name", "banc"]); g(["config", "user.email", "banc@local"]);
    const base = commit({ "src/a.js": "export const a = 1;\n", "docs/schalter/concept-fiche-1219.md": "# fiche\n", "docs/schalter/autre.md": "cite `perf:citee_1219`\n" }, "base", "2026-12-12");   // borne : ≥ --depuis (12.12) compte
    // essai = base + un commit
    S.prod = base;
    const branche = (nom, fichiers, d = "2026-12-19") => { g(["checkout", "-q", "-B", `w-${nom}`, base]); const s = commit(fichiers, nom, d); pose(`reprise/${nom}`, s); return s; };
    S.essai = (g(["checkout", "-q", "-B", "essai", base]), commit({
      "src/cles.js": "if (an('fix:connue_1219') || an(\"perf:inconnue_1219\") || an('concept:fiche_1219') || an(`perf:citee_1219`)) {}\n",
      "src/__tests__/x.test.js": "an('fix:banc_1219')\n",
      "src/lib/lohnTabelle.js": "an('fix:paie_1219')\n",
      "src/modules/x/austrittLohnGlocke.js": "an('fix:mitte_paie_1219')\n",
      "docs/schalter/f2-gruppe-lohn-buero.md": "`fix:inconnue_paie_1219`\n",
    }, "essai", "2026-12-18"));
    pose("reprise/pose-1218-n-essai", S.essai);
    pose("reprise/dedans-1219", base);                                    // ancêtre de l'essai (et de la prod)
    S.oubli = branche("oubli-1219", { "src/oubli.js": "1\n", "src/modules/lohn/geheim.js": "x\n" });
    S.juge = branche("juge-1219", { "src/juge.js": "1\n" });
    S.vide = branche("vide-1219", { "src/vide.js": "1\n" });
    S.bougeAvant = branche("bouge-1219", { "src/bouge.js": "1\n" });
    S.bouge = (g(["checkout", "-q", "w-bouge-1219"]), commit({ "src/bouge.js": "2\n" }, "bouge 2")); pose("reprise/bouge-1219", S.bouge);
    S.livree = branche("livree-1219", { "src/livree.js": "1\n" });
    S.prete = branche("prete-1219", { "src/prete.js": "1\n" });
    S.integree = branche("integree-1219", { "src/integree.js": "1\n" });
    S.averifier = branche("averifier-1219", { "src/averifier.js": "1\n" });
    S.fichee = (g(["checkout", "-q", "-B", "w-fichee", base]), commit({ "src/fichee.js": "1\n" }, "fichee")); pose("c3/fichee-1219", S.fichee);   // lot_fini → FILE-PROD.tsv
    S.seulementb = branche("seulementb-1219", { "src/b.js": "1\n" });
    S.vieille = branche("vieille-1210", { "src/vieille.js": "1\n" }, "2026-12-10");
    // une branche dont le contenu est déjà dans l'essai par un autre sha (cherry -)
    g(["checkout", "-q", "-B", "w-copie", S.essai]); const c = commit({ "src/copie.js": "1\n" }, "copie");
    g(["checkout", "-q", "-B", "essai", S.essai]); g(["cherry-pick", c], quand("2026-12-19")); S.essai = g(["rev-parse", "HEAD"]); pose("reprise/pose-1218-n-essai", S.essai);
    g(["checkout", "-q", "-B", "w-copie2", base]); g(["cherry-pick", c], quand("2026-12-19")); S.copie = g(["rev-parse", "HEAD"]); pose("reprise/copie-1219", S.copie);
    g(["checkout", "-q", "-B", "main", base]);
    bus();
  });
  afterAll(() => { if (R) fs.rmSync(R, { recursive: true, force: true }); });
  it("① classement des branches", () => {
    const res = lancer({ repo: R });
    expect(res.prod).toBe(S.prod);                          // défaut = 1re ligne de PROD-SHA du bus
    expect(etat(res, "dedans-1219").etat).toBe("DEDANS-ESSAI");
    expect(etat(res, "oubli-1219").etat).toBe("SANS-VERDICT");
    expect(etat(res, "juge-1219").etat).toBe("VERDICT");
    expect(etat(res, "livree-1219").etat).toBe("VERDICT");
    expect(etat(res, "prete-1219").etat).toBe("VERDICT");
    expect(etat(res, "integree-1219").etat).toBe("VERDICT");
    expect(res.lignes.find((l) => l.nom === "c3/fichee-1219").etat).toBe("VERDICT");   // FILE-PROD.tsv (sortie de lot_fini)
    expect(etat(res, "bouge-1219")).toMatchObject({ etat: "PERIME", shaVerdict: court(S.bougeAvant) });
    expect(etat(res, "vieille-1210")).toBeUndefined();
    expect(res.lignes.find((l) => l.nom === "reprise/plan-1217" || l.nom === "reprise/pose-1218-n-essai")).toBeUndefined();
  });
  it("② ce qui n'est pas un verdict", () => {
    const res = lancer({ repo: R });
    expect(etat(res, "vide-1219").etat).toBe("SANS-VERDICT");          // colonne verdict vide
    expect(etat(res, "averifier-1219").etat).toBe("SANS-VERDICT");     // LOTS-OUBLIES « À VÉRIFIER »
    expect(etat(res, "seulementb-1219").etat).toBe("SANS-VERDICT");    // cité seulement dans §B
    expect(etat(res, "copie-1219").etat).toBe("SANS-VERDICT");
  });
  it("③ commits hors essai, fichiers ≠ essai, paie ni comptée ni nommée", () => {
    const res = lancer({ repo: R });
    expect(etat(res, "oubli-1219")).toMatchObject({ horsEssai: 1, fichiers: 1, fichiersDiff: 1 });
    expect(etat(res, "copie-1219")).toMatchObject({ horsEssai: 1, fichiers: 1, fichiersDiff: 0 })   // contenu déjà dans l'essai par un autre sha : 0 fichier ≠;
    expect(etat(res, "bouge-1219")).toMatchObject({ horsEssai: 2 });
    const txt = rendre(res, { md: true, tous: true });
    expect(txt).not.toMatch(/lohn|geheim/i);
    expect(estPaie("src/modules/lohn/geheim.js") && estPaie("src/lib/woche.js") && estPaie("docs/schalter/lohn-x.md") && estPaie("dist/assets/LohnView-1.js") && estPaie("src/x/AbwesenheitenView.jsx")).toBe(true);
    expect(estPaie("src/modules/v2/zeit/zeit.js")).toBe(false);
    expect(estPaie("src/modules/stammdaten/austrittLohnGlocke.js") && estPaie("docs/schalter/f2-gruppe8-lohn-buero.md") && estPaie("supabase/migrations/2026_x_lohn_rollen.sql")).toBe(true);   // lohn au milieu (12:06Z)
  });
  it("④ --cles", () => {
    const res = lancer({ repo: R, cles: true });
    expect(res.cles.absentes).toEqual(["perf:inconnue_1219"]);     // connue (§B), fiche (nom), citee (texte d'une fiche) ; banc et paie ignorés
    expect(res.cles.lues).toBe(4);
    expect(rendre(res, {})).toMatch(/CLE-SANS-REGISTRE perf:inconnue_1219/);
  });
  it("⑤ sortie texte et --md", () => {
    const res = lancer({ repo: R });
    const t = rendre(res, {});
    expect(t).toMatch(new RegExp(`SANS-VERDICT reprise/oubli-1219 ${court(S.oubli)}`));
    expect(t).toMatch(/TOTAL \d+ branches .* PÉRIMÉ 1 · SANS VERDICT 5$/m);
    const m = rendre(res, { md: true });
    expect(m).toMatch(/^## SANS VERDICT — 5$/m);
    expect(m).toMatch(new RegExp(`^\\| reprise/bouge-1219 \\| ${court(S.bouge)} \\| ${court(S.bougeAvant)} \\| verdicts/A1\\.md \\|`, "m"));
    expect(parseArgs(["--md", "--prod", "abc", "--cles"])).toEqual({ md: true, prod: "abc", cles: true });
    expect(() => parseArgs(["--nimmt"])).toThrow(/inconnue/);
  });
  it("⑥ contre-épreuves", () => {
    bus({ verdictOubli: "À LIVRER", shaBouge: S.bouge });
    const res = lancer({ repo: R });
    expect(etat(res, "oubli-1219").etat).toBe("VERDICT");
    expect(etat(res, "bouge-1219").etat).toBe("VERDICT");
    expect(rendre(res, {})).toMatch(/PÉRIMÉ 0 · SANS VERDICT 4$/m);
    // la clé du fichier de paie de l'essai n'est jamais vue (le fichier n'est pas lu) ; on ôte la clé de §B → elle est signalée
    const avec = lancer({ repo: R, cles: true });
    expect(avec.cles.absentes).not.toContain("fix:paie_1219");
    expect(avec.cles.absentes).not.toContain("fix:mitte_paie_1219");   // lohn au milieu du nom : jamais lu
    expect(avec.cles.absentes).toEqual(["perf:inconnue_1219"]);
  });
});
