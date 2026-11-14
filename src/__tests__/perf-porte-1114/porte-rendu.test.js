// ============================================================
//  LA PORTE DU RENDU, ELLE-MÊME AU BANC (ZERO-ERREUR § 3).
//  PERF, train 40 (14.11.2026).
//
//  Une porte qui laisse passer est pire que pas de porte. Ce banc fabrique de
//  petits dépôts git jetables et vérifie que la porte REFUSE ce qu'elle doit
//  refuser, et qu'elle PASSE un cas propre. Les contrôles lourds (build, bancs
//  sous le piège) sont écartés ici par --ohne-build : le banc contrôle alors
//  que la porte le DIT, et ne rend jamais « PASSE » sur un build non joué.
//  Codes de sortie : 0 PASSE · 1 REFUS · 2 « ne sait pas » / porte empêchée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const PORTE = path.join(process.cwd(), "scripts/porte-rendu.mjs");
const KARTE = path.join(process.cwd(), "scripts/porte-rendu.couloirs.json");
let welt;

const git = (wo, ...a) => execFileSync("git", a, { cwd: wo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
/** Joue la porte ; rend { code, aus } — jamais une exception sur un REFUS. */
function porte(wo, args) {
  try { return { code: 0, aus: execFileSync("node", [PORTE, ...args], { cwd: wo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) }; }
  catch (e) { return { code: e.status, aus: `${e.stdout || ""}${e.stderr || ""}` }; }
}
/** Un dépôt jetable : un commit de base, puis les fichiers donnés en un commit. */
function depot(dateien) {
  const wo = mkdtempSync(path.join(os.tmpdir(), "porte-"));
  mkdirSync(path.join(wo, "scripts"), { recursive: true });
  cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
  mkdirSync(path.join(wo, "src/lib"), { recursive: true });
  writeFileSync(path.join(wo, "src/lib/imLeerlauf.js"), "export const a = 1;\n");
  writeFileSync(path.join(wo, "package.json"), JSON.stringify({ name: "x", scripts: { build: "true" } }));
  git(wo, "init", "-q", "-b", "haupt");
  git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "--allow-empty", "-m", "base", "--no-verify");
  git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "socle", "--no-verify");
  const base = git(wo, "rev-parse", "HEAD").trim();
  for (const [p, t] of Object.entries(dateien)) {
    mkdirSync(path.join(wo, path.dirname(p)), { recursive: true });
    writeFileSync(path.join(wo, p), t);
  }
  git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "rendu", "--no-verify");
  return { wo, base };
}

beforeAll(() => { welt = []; });
afterAll(() => { for (const w of welt) rmSync(w, { recursive: true, force: true }); });
const neu = (d) => { const r = depot(d); welt.push(r.wo); return r; };

describe("la porte : ce qu'elle doit REFUSER", () => {
  it("① un fichier à JETON dans la branche", () => {
    const { wo, base } = neu({ "src/legacy/App.jsx": "// une ligne de plus\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code, "REFUS attendu").toBe(1);
    expect(r.aus).toMatch(/App\.jsx \(fichier à JETON\)/);
  });

  it("② une migration dans un couloir qui n'est pas SQL", () => {
    const { wo, base } = neu({ "supabase/migrations/20261114000000_x.sql": "select 1;\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/migration/);
  });

  it("③ echtzeitKarte.js, qui n'entre JAMAIS dans un lot — même pour SQL", () => {
    const { wo, base } = neu({ "src/lib/echtzeitKarte.js": "export const x = 1;\n" });
    const r = porte(wo, ["--base", base, "--couloir", "SQL", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/JAMAIS dans un lot/);
  });

  it("④ un fichier hors du couloir du porteur", () => {
    const { wo, base } = neu({ "src/lib/verlaufTabelle.js": "export const x = 1;\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/hors couloir PERF/);
  });

  it("⑤ une base qui n'est PAS un ancêtre", () => {
    const { wo } = neu({ "src/main.jsx": "// x\n" });
    const fremd = neu({ "src/main.jsx": "// y\n" });
    const fremdSha = git(fremd.wo, "rev-parse", "HEAD").trim();
    git(wo, "remote", "add", "f", fremd.wo); git(wo, "fetch", "-q", "f");
    const r = porte(wo, ["--base", fremdSha, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/n'est PAS un ancêtre/);
  });

  it("⑥ un secret, un identifiant de modèle, un refus du propriétaire", () => {
    for (const [inhalt, muster] of [
      ['export const k = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";\n', /jeton JWT/],
      ['// écrit par claude-opus-5-5\n', /identifiant de modèle/],
      ['export const m = "kvs:lohnsaetze";\n', /kvs:lohnsaetze/],
      ['export const v = "030100";\n', /030100/],
    ]) {
      const { wo, base } = neu({ "src/main.jsx": inhalt });
      const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
      expect(r.code, inhalt).toBe(1);
      expect(r.aus, inhalt).toMatch(muster);
    }
  });

  it("⑦ un interrupteur NEUF qui n'est déclaré nulle part", () => {
    const { wo, base } = neu({ "src/lib/imLeerlauf.js": 'export const MON_SCHALTER = "perf:tout_neuf";\nexport const an = () => schalterAn(MON_SCHALTER);\n' });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/perf:tout_neuf/);
    expect(r.aus).toMatch(/absent d'ETAT-CIBLE\.json|absent de docs\/schalter/);
  });

  it("⑧ un banc qui EXISTE et qu'on modifie : la porte ne tranche pas seule", () => {
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, "src/__tests__/alt"), { recursive: true });
    writeFileSync(path.join(wo, "src/__tests__/alt/a.test.js"), "// banc d'un autre\n");
    git(wo, "init", "-q", "-b", "haupt"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "socle", "--no-verify");
    const base = git(wo, "rev-parse", "HEAD").trim();
    writeFileSync(path.join(wo, "src/__tests__/alt/a.test.js"), "// banc d'un autre, changé\n");
    git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "rendu", "--no-verify");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/modifié, pas créé/);
  });
});

describe("la porte : ce qu'elle ne sait PAS juger, elle le dit", () => {
  it("⑨ un couloir décrit en mots (FEHLER) : « NE SAIT PAS », jamais PASSE", () => {
    const { wo, base } = neu({ "src/modules/lohn/x.js": "export const x = 1;\n" });
    const r = porte(wo, ["--base", base, "--couloir", "FEHLER", "--ohne-build"]);
    expect(r.code, "ni 0 ni 1 : 2").toBe(2);
    expect(r.aus).toMatch(/décrit en mots/);
    expect(r.aus).toMatch(/VERDICT : NE SAIT PAS/);
  });

  it("⑩ sans build joué, le verdict n'est JAMAIS PASSE", () => {
    const { wo, base } = neu({ "src/main.jsx": "// un commentaire\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.aus).toMatch(/le build N'A PAS été joué/);
    expect(r.aus).not.toMatch(/VERDICT : PASSE/);
    expect(r.code).not.toBe(0);
  });

  it("⑪ sans --base ou sans --couloir, la porte refuse de juger (code 2)", () => {
    const { wo, base } = neu({ "src/main.jsx": "// x\n" });
    expect(porte(wo, ["--couloir", "PERF"]).code).toBe(2);
    expect(porte(wo, ["--base", base]).code).toBe(2);
    expect(porte(wo, ["--base", base, "--couloir", "INCONNU"]).code).toBe(2);
  });

  it("⑫ un rendu sans aucun banc n'est pas jugé vert", () => {
    const { wo, base } = neu({ "src/main.jsx": "// un commentaire\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.aus).toMatch(/aucun banc trouvé/);
  });
});

describe("la porte : un cas propre", () => {
  it("⑬ un fichier du couloir, un banc NEUF à lui, aucun secret → les points jugés PASSENT", () => {
    const { wo, base } = neu({
      "src/lib/imLeerlauf.js": "export const a = 1;\nexport const b = 2;\n",
      "src/__tests__/perf-neuf-1114/b.test.js": 'import { it, expect } from "vitest";\nit("x", () => expect(1).toBe(1));\n',
    });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    const gut = ["1. la base est un ancêtre", "2. les fichiers touchés sont dans le couloir",
      "3. aucun fichier à jeton", "8. refus du propriétaire"];
    for (const g of gut) expect(r.aus, g).toMatch(new RegExp(`PASSE\\s+${g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    // Les seuls reproches admis dans ce dépôt jetable sont ceux que la porte N'A PAS PU jouer :
    // le build (--ohne-build) et les bancs, faute du lanceur-piège. Elle doit le DIRE, pas passer.
    expect(r.aus, "le lanceur-piège manque : la porte le nomme, avec son item").toMatch(/lanceur-piège .* n'est pas dans cette branche/);
    expect(r.aus).toMatch(/E52/);
    expect(r.aus, "aucun autre refus").not.toMatch(/REFUS\s+[12368]\./);
    expect(r.aus, "et le verdict n'est pas PASSE").not.toMatch(/VERDICT : PASSE/);
  });
});
