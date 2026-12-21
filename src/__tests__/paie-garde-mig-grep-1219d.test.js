// C 1219d (COORD2 11:58Z et 11:39Z) — ① une migration *lohn* (supabase/migrations|rollback, nom, toute casse) n'est LUE que pour être
// APPLIQUÉE (anwendenOhneLesen) : toute autre lecture est REFUSÉE (faille trouvée par le compte 3 : pupitre-1217 lisait 79 migrations
// *lohn*.sql sans être vu). ④ sous le surveillant, un git grep dont les pathspecs n'excluent pas la paie est refusé avant de partir.
// Le texte d'une migration de paie n'est ni affiché ni affirmé ici : seul son TYPE (string) l'est, sous anwendenOhneLesen.
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { istPaieMigration, anwendenOhneLesen, gardeKind } from "../../scripts/paie-garde.mjs";
import { unterWache } from "./_unter-wache-1221.js";   // C2-ROUGES-SUITE (21.12) : hors surveillant, le banc se relance sous lui
const blk = unterWache({ wache: "scripts/paie-garde.wache.mjs", datei: import.meta.url, mindestens: 7 });
const vider = () => (globalThis.__paieWacheVersuche || []).splice(0);   // les refus voulus ici ne font pas rougir ce banc
const MIG = path.join(process.cwd(), "supabase", "migrations");

blk("① migrations de paie", () => {
  const name = fs.readdirSync(MIG).find((n) => /lohn/i.test(n) && n.endsWith(".sql"));   // un NOM (la liste n'est pas une lecture)
  it("la règle reconnaît une migration ou un inverse *lohn* (toute casse), et pas les autres", () => {
    expect(name).toBeTruthy();
    expect(istPaieMigration(`supabase/migrations/${name}`)).toBe(true);
    expect(istPaieMigration("supabase/rollback/20990101000000_LOHN_x_inverse.sql")).toBe(true);
    expect(istPaieMigration("supabase/migrations/20990101000000_zeit.sql")).toBe(false);
  });
  it("contre-épreuve : la lire hors application est REFUSÉ", () => {
    expect(() => fs.readFileSync(path.join(MIG, name), "utf8")).toThrow(/garde de paie/);
    vider();
  });
  it("l'appliquer (anwendenOhneLesen) est permis : le texte va au moteur, on n'en affirme que le type", () => {
    const t = anwendenOhneLesen(() => fs.readFileSync(path.join(MIG, name), "utf8"));
    expect(typeof t).toBe("string");
  });
});

blk("④ git grep sous le surveillant", () => {
  const faux = (namen) => { const appels = []; const cp = { execFileSync: (f, a) => { appels.push([f, ...a]); return a[0] === "ls-files" ? namen.join("\0") : ""; }, execSync() {}, spawnSync() { return {}; }, execFile() {}, exec() {}, spawn() {} }; gardeKind(cp, () => true, { pathspecStreng: true }); return { cp, appels }; };
  const VOLL = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"];
  it("tout l'arbre sans exclusion : refusé", () => { expect(() => faux([]).cp.execFileSync("git", ["grep", "-n", "x"])).toThrow(/git grep sans exclusion/); });
  it("l'ancienne pathspec (sans les dossiers *lohn* de bancs) : refusée", () => {
    expect(() => faux([]).cp.execFileSync("git", ["grep", "-n", "x", "--", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"])).toThrow(/git grep sans exclusion/);
  });
  it("pathspec complète : permis", () => { expect(() => faux([]).cp.execFileSync("git", ["grep", "-n", "x", "--", ...VOLL])).not.toThrow(); });
  it("un dossier sans aucun nom de paie : permis ; un dossier qui en contient : refusé", () => {
    expect(() => faux(["src/modules/v2/kern/a.js"]).cp.execFileSync("git", ["grep", "-n", "x", "--", "src/modules/v2/kern"])).not.toThrow();
    expect(() => faux(["src/lib/a.js", "src/lib/woche.js"]).cp.execFileSync("git", ["grep", "-n", "x", "--", "src/lib"])).toThrow(/git grep sans exclusion/);
    expect(() => faux([]).cp.execFileSync("git", ["grep", "x", "src/modules/lohn"])).toThrow(/git grep sans exclusion/);
  });
});
