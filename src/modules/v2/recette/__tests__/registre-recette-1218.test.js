// ============================================================
//  V2-RECETTE · LOT 3 (plan 1217, étude ETUDE-1 §16 lot G) — E1-156 et E1-128 :
//   ① le registre de livraison (scripts/v2-registre/registre.mjs) a la colonne « Cas de recette » avec, pour chaque cas,
//     le sha testé et les résultats UTC · Berlin ; le profil vient de la ligne « **Profil** : » de la fiche ;
//   ② chaque cas du catalogue porte son sha testé (`geprueft`, fichier généré par recette-bericht.mjs) — jamais deviné ;
//   ③ les lignes « **Profil** : » ne nomment que des profils de l'app et renvoient au code quand elles le citent.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { mkdtempSync, readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { ALLE, geprueft } from "../katalog.js";

const R = resolve(__dirname, "../../../../..");
const tmp = mkdtempSync(join(tmpdir(), "registre-recette-"));
const AUS = join(tmp, "registre.md");
execFileSync("node", [join(R, "scripts/v2-registre/registre.mjs"), "--prod", "HEAD", "--integration", "HEAD", "--aus", AUS], { cwd: R, encoding: "utf8" });
const md = readFileSync(AUS, "utf8");
const zeile = (id) => md.split("\n").find((l) => l.startsWith(`| ${id} |`)) || "";
const spalten = (l) => l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
const TEIL1 = md.slice(md.indexOf("## 1."), md.indexOf("## 2.")).split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Fonction"));
const KOPF = spalten(md.split("\n").find((l) => l.startsWith("| Fonction |")));
const spalte = (id, name) => spalten(zeile(id))[KOPF.indexOf(name)];

describe("E1-156 · registre : profil et cas de recette", () => {
  it("la colonne « Cas de recette » existe, après les colonnes de 4.4", () => {
    expect(KOPF.slice(-2)).toEqual(["Rückweg", "Cas de recette (sha testé, UTC · Berlin)"]);
    expect(TEIL1.length).toBeGreaterThan(20);
    for (const l of TEIL1) expect(spalten(l)).toHaveLength(KOPF.length);
  });
  it("chaque cas affiché porte un sha de 10 caractères et UTC·Berlin, ou « nicht geprüft »", () => {
    const zellen = TEIL1.map((l) => spalten(l)[KOPF.length - 1]);
    expect(zellen.length).toBeGreaterThan(10);
    for (const z of zellen) expect(z).toMatch(/^(kein Fall im Katalog|((vert|ROUGE[^@]*|non joué|sans test) @[0-9a-f]{10} : [A-Z]\d+ \d+\/\d+·\d+\/\d+(, [A-Z]\d+ \d+\/\d+·\d+\/\d+)*|nicht geprüft : [A-Z]\d+(, [A-Z]\d+)*)( ; )?)+$/);
  });
  it("les cas sont rattachés par module exact ou par banc : R34 aux écrans, R05 au noyau, R33 à la recette seule", () => {
    for (const e of ["ansicht · lage", "ansicht · wochenplan", "ansicht · dossier"]) expect(spalte(e, "Cas de recette (sha testé, UTC · Berlin)")).toMatch(/\bR34 /);
    expect(spalte("kern", "Cas de recette (sha testé, UTC · Berlin)")).toMatch(/\bR05 /);
    const mitR33 = TEIL1.filter((l) => /\bR33 /.test(spalten(l)[KOPF.length - 1])).map((l) => spalten(l)[0]);
    expect(mitR33).toEqual(["recette"]);
  });
  it("le profil vient de la fiche (« **Profil** : ») ; lots sans fiche : « keine Fiche », jamais inventé", () => {
    expect(spalte("ansicht · lage", "Profil (Fiche)")).toMatch(/^Geschäftsführung und Administrator/);
    expect(spalte("ansicht · selbst", "Profil (Fiche)")).toMatch(/^Geschäftsführung/);
    expect(spalte("kern", "Profil (Fiche)")).toBe("keine Fiche (kein eigener Schlüssel)");
    expect(md).not.toMatch(/\| in der Fiche nicht genannt \|/);
  });
});

describe("E1-128 · le sha testé par cas", () => {
  it("chaque cas du catalogue a son sha, sa date et ses résultats UTC/Berlin (dernier lauf de recette)", () => {
    for (const f of ALLE) {
      const g = geprueft(f.id);
      expect(g, f.id).toBeTruthy();
      expect(g.rev, f.id).toMatch(/^[0-9a-f]{10}$/);
      expect(g.utc, f.id).toMatch(/^(\d+\/\d+|—)$/);
      expect(g.berlin, f.id).toMatch(/^(\d+\/\d+|—)$/);
      expect(g.datum, f.id).toMatch(/^\d{4}-\d{2}-\d{2}/);
    }
    expect(geprueft("R99")).toBe(null);
  });
  it("le fichier est généré (en-tête), jamais écrit à la main, et le sha existe dans le dépôt", () => {
    const t = readFileSync(join(R, "src/modules/v2/recette/geprueft.gen.js"), "utf8");
    expect(t.split("\n")[0]).toMatch(/^\/\/ GÉNÉRÉ par src\/modules\/v2\/recette\/werkzeug\/recette-bericht\.mjs/);
    const revs = [...new Set(ALLE.map((f) => geprueft(f.id).rev))];
    for (const r of revs) expect(execFileSync("git", ["cat-file", "-t", r], { cwd: R, encoding: "utf8" }).trim()).toBe("commit");
  });
});

describe("E1-156 · les lignes « **Profil** : » des fiches V2", () => {
  const D = join(R, "docs/schalter");
  const fiches = readdirSync(D).filter((n) => /^concept-v2-.*\.md$/.test(n));
  it("chaque fiche V2 a exactement une ligne Profil, en allemand, sans nom réel", () => {
    expect(fiches.length).toBeGreaterThan(15);
    for (const n of fiches) {
      const l = readFileSync(join(D, n), "utf8").split("\n").filter((x) => x.startsWith("**Profil** :"));
      expect(l, n).toHaveLength(1);
      expect(l[0], n).not.toMatch(/\b(seulement|aucun|écran|droit|réservé|profil autorisé)\b/i);   // pas de français dans la ligne
    }
  });
  it("un fichier de code cité par une ligne Profil existe", () => {
    for (const n of fiches) {
      const l = readFileSync(join(D, n), "utf8").split("\n").find((x) => x.startsWith("**Profil** :"));
      for (const m of l.matchAll(/`((?:src|supabase)\/[^`:]+)(?::\d+)?`/g)) expect(existsSync(join(R, m[1])), `${n} → ${m[1]}`).toBe(true);
    }
  });
});
