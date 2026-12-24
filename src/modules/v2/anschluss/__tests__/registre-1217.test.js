// V2-RACCORD · LOT 3 · concept 4.4 : le registre de livraison est GÉNÉRÉ par script, depuis le dépôt et read_from.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const R = resolve(__dirname, "../../../../..");
const SKRIPT = join(R, "scripts/v2-registre/registre.mjs");
const tmp = mkdtempSync(join(tmpdir(), "registre-"));
const lauf = (...a) => execFileSync("node", [SKRIPT, "--prod", "HEAD", "--integration", "HEAD", ...a], { cwd: R, encoding: "utf8", env: { ...process.env, REGISTRE_GIT_MEMO: join(tmp, "git.json") } });
const RF = join(tmp, "rf.json");
writeFileSync(RF, JSON.stringify({ gelesen_am: "2026-12-18T15:40+01:00", prod: { "concept:v2_personal_1216": "an", "concept:v2_echte_daten_1217": null }, staging: { "concept:v2_personal_1216": "an" } }));
const AUS = join(tmp, "registre.md");
lauf("--aus", AUS, "--read-from", RF);
const md = readFileSync(AUS, "utf8");
const zeile = (id) => md.split("\n").find((l) => l.startsWith(`| ${id} |`));
const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === "__tests__" ? [] : alle(p)) : /\.(m?js|jsx)$/.test(n) ? [p] : []; });

describe("4.4 · registre de livraison", () => {
  it("chaque section du concept a exactement une ligne", () => {
    const konzept = readFileSync(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8");
    const nr = [...konzept.matchAll(/^### (\d{1,2})\.(\d) /gm)].map((m) => `${Number(m[1])}.${m[2]}`);
    expect(nr.length).toBeGreaterThan(100);
    for (const n of nr) expect(md.split("\n").filter((l) => l.startsWith(`| ${n} |`))).toHaveLength(1);
  });
  it("chaque clé concept:v2_* du code a sa fonction, avec les colonnes de 4.4", () => {
    const keys = new Set(alle(join(R, "src/modules/v2")).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/"(concept:v2_[a-z0-9_]+_121[67])"/g)].map((m) => m[1])));
    for (const k of keys) expect(md).toContain(`\`${k}\``);
    expect(md).toMatch(/\| Fonction \| Stand \| Revision \| Module · Écran \(hôte\) \| Clé principale \| Clés dépendantes \| Profil \(Fiche\) \| Migration \| Bancs \(dans prod \/ total\) \| Staging \| Prod \(Aktivierung\) \| Intégration \| Rückweg \|/);
  });
  it("aktiviert seulement si read_from de prod dit « an » ; « beobachtet » jamais déduit", () => {
    expect(zeile("personal")).toMatch(/\| \*\*aktiviert\*\* \|/);
    expect(zeile("ziel")).toMatch(/\| \*\*getestet\*\* \|/);        // clé absente de l'instantané → AUS
    expect(zeile("anschluss")).toMatch(/`concept:v2_echte_daten_1217`/);
    expect(md).not.toMatch(/\*\*beobachtet\*\*/);
  });
  it("sans read_from : « nicht gelesen », rien n'est « aktiviert »", () => {
    const aus2 = join(tmp, "ohne.md");
    lauf("--aus", aus2, "--read-from", join(tmp, "fehlt.json"));
    const t = readFileSync(aus2, "utf8");
    expect(t).not.toMatch(/\*\*aktiviert\*\*/);
    expect(t).toMatch(/read_from : nicht gelesen/);
  });
  it("--check : à jour → 0 ; modifié à la main → 1", () => {
    expect(lauf("--aus", AUS, "--read-from", RF, "--check")).toMatch(/à jour/);
    writeFileSync(AUS, `${md}\nà la main\n`);
    expect(() => lauf("--aus", AUS, "--read-from", RF, "--check")).toThrow();
  }, 60000);   // C2 22.12 : deux lancements du script (≈ 9 s au repos) ; sous la charge d'une suite complète, > 20 s
  it("l'instantané read_from du dépôt ne garde que des clés citées par la V2 (aucun secret)", () => {
    const j = JSON.parse(readFileSync(join(R, "docs/v2-1216/registre/read_from.json"), "utf8"));
    const cite = alle(join(R, "src/modules/v2")).map((f) => readFileSync(f, "utf8")).join("\n");
    for (const welt of ["prod", "staging"]) for (const [k, v] of Object.entries(j[welt])) {
      expect(k).toMatch(/^[a-z0-9]+:[a-z0-9_]+$/);
      expect(cite).toContain(k);
      expect(v === null || /^[a-z0-9_]{1,12}$/.test(v)).toBe(true);
    }
  });
});
