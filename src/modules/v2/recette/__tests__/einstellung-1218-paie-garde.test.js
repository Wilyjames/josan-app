// ============================================================
//  EINSTELLUNG 1218 · garde de paie DANS le code (C3, 19.12.2026, ordre COORD3) — scripts/einstellung-1218/paie.mjs,
//  schalter.mjs, inventaire.mjs. Un faux arbre (mkdtemp) porte des fichiers de paie FACTICES (noms seulement, contenu
//  inventé) : le parcours et la collecte des clés ne les ouvrent jamais (lectures espionnées). Contre-épreuves : la même
//  clé posée dans un fichier normal est vue ; une liste d'exclusion vide est refusée.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { istPaieWeg, migrationPaie, ausschlussPruefen, MIG_AUSSCHLUSS, sicherLesen, PaieRefus } from "../../../../../scripts/einstellung-1218/paie.mjs";
import { schluesselOhnePaie } from "../../../../../scripts/einstellung-1218/schalter.mjs";

const SCRIPTS = path.join(process.cwd(), "scripts/einstellung-1218");

function baum() {
  const w = fs.mkdtempSync(path.join(os.tmpdir(), "einst-garde-"));
  const leg = (rel, t) => { fs.mkdirSync(path.dirname(path.join(w, rel)), { recursive: true }); fs.writeFileSync(path.join(w, rel), t); };
  // fichiers normaux : une clé chacun
  leg("supabase/migrations/20261201000000_normal.sql", "select (value->>'test:mig_normal') from app_config;");
  leg("src/modules/x/normal.js", 'schalterAn("test:src_normal");');
  // fichiers de paie FACTICES : une clé chacun, qui ne doit JAMAIS apparaître
  leg("supabase/migrations/20261201000001_lohn_kram.sql", "select (value->>'test:mig_paie_mitte') from app_config;");
  leg("supabase/migrations/20261201000002_LOHN.sql", "select (value->>'test:mig_paie_gross') from app_config;");
  leg("src/modules/lohn/a.js", 'schalterAn("test:paie_modul");');
  leg("src/lib/lohnKram.js", 'schalterAn("test:paie_lib");');
  leg("src/lib/woche.js", 'schalterAn("test:paie_woche");');
  leg("src/modules/abwesenheit/components/AbwesenheitenView.jsx", 'schalterAn("test:paie_abw");');
  // REFUS A3 12:24Z : « lohn » au MILIEU du nom
  leg("src/a/bLohnC.js", 'schalterAn("test:paie_mitte_src");');
  leg("src/modules/x/kontoLohnSicht.jsx", 'schalterAn("test:paie_mitte_jsx");');
  return w;
}
function mitSpion(f) {
  const orig = fs.readFileSync, gelesen = [];
  fs.readFileSync = function (p, ...r) { gelesen.push(String(p)); return orig.call(this, p, ...r); };
  try { return { r: f(), gelesen }; } finally { fs.readFileSync = orig; }
}

describe("EINSTELLUNG 1218 · garde de paie (paie.mjs)", () => {
  it("chemins de paie reconnus, insensible à la casse ; un chemin normal passe", () => {
    for (const p of ["src/modules/lohn/x.js", "src/lib/lohnPruefung.js", "src/lib/woche.js", "src/LIB/WOCHE.JS", "docs/schalter/lohn-a.md", "a/Lohnsaetze.json", "x/AbwesenheitenView.jsx", "src/lib/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js"])
      expect(istPaieWeg(p), p).toBe(true);
    for (const p of ["src/modules/v2/zeit/zeitachse.js", "scripts/einstellung-1218/schalter.mjs", "docs/schalter/ETAT-CIBLE.json"]) expect(istPaieWeg(p), p).toBe(false);
  });
  it("REFUS A3 : « lohn » au MILIEU du nom est refusé (docs/schalter/x-lohn-y.md, src/a/bLohnC.js, …)", () => {
    for (const p of ["docs/schalter/x-lohn-y.md", "src/a/bLohnC.js", "src/modules/zeitbefund/maLOHNsicht.js", "docs/schalter/concept-azk-lohn-ausgleich.md", "C:\\a\\bLohnC.js"])
      expect(istPaieWeg(p), p).toBe(true);
    // contre-épreuve : l'ancienne garde /(^|\/)lohn/i les laissait passer
    const ALT = /(^|\/)lohn/i;
    expect(ALT.test("docs/schalter/x-lohn-y.md")).toBe(false);
    expect(ALT.test("src/a/bLohnC.js")).toBe(false);
  });
  it("REFUS A3 : sicherLesen refuse un chemin « lohn au milieu » SANS l'ouvrir", () => {
    const w = baum();
    const { gelesen } = mitSpion(() => {
      expect(() => sicherLesen(fs, path.join(w, "src/a/bLohnC.js"), w)).toThrow(PaieRefus);
      expect(() => sicherLesen(fs, path.join(w, "src/modules/x/kontoLohnSicht.jsx"), w)).toThrow(PaieRefus);
    });
    expect(gelesen.some((p) => /lohn/i.test(p))).toBe(false);
  });
  it("migrations *lohn* exclues par le NOM (milieu, majuscules) ; une migration normale passe", () => {
    expect(migrationPaie("20261101_lohn_satz.sql")).toBe(true);
    expect(migrationPaie("20261101_AZK_LOHN.sql")).toBe(true);
    expect(migrationPaie("20261101_lohn.sql")).toBe(true);
    expect(migrationPaie("20261101_netz_signale.sql")).toBe(false);
  });
  it("la liste d'exclusion est non vide ; une liste vide ou blanche est refusée (contre-épreuve)", () => {
    expect(MIG_AUSSCHLUSS.length).toBeGreaterThan(0);
    expect(() => ausschlussPruefen([])).toThrow(/vide/);
    expect(() => ausschlussPruefen([""])).toThrow(/vide/);
    expect(() => ausschlussPruefen(null)).toThrow(/vide/);
  });
  it("sicherLesen refuse un chemin de paie SANS l'ouvrir, et lit un chemin normal", () => {
    const w = baum();
    const { gelesen } = mitSpion(() => {
      expect(() => sicherLesen(fs, path.join(w, "src/lib/woche.js"), w)).toThrow(PaieRefus);
      expect(sicherLesen(fs, path.join(w, "src/modules/x/normal.js"), w)).toContain("test:src_normal");
    });
    expect(gelesen.some((p) => /woche/i.test(p))).toBe(false);
  });
});

describe("EINSTELLUNG 1218 · collecte des clés sur un faux arbre", () => {
  it("les clés des fichiers normaux sont vues ; aucune clé d'un fichier de paie, aucun fichier de paie ouvert", () => {
    const w = baum();
    const { r: keys, gelesen } = mitSpion(() => schluesselOhnePaie(w));
    expect(keys).toEqual(["test:mig_normal", "test:src_normal"]);
    expect(gelesen.filter((p) => istPaieWeg(path.relative(w, p)) || migrationPaie(p))).toEqual([]);
    expect(gelesen.length).toBe(2);
  });
  it("contre-épreuve : la même clé dans un fichier normal est vue (la garde ne masque pas le reste)", () => {
    const w = baum();
    fs.writeFileSync(path.join(w, "src/modules/x/zwei.js"), 'schalterAn("test:paie_woche");');
    expect(schluesselOhnePaie(w)).toContain("test:paie_woche");
  });
});

describe("EINSTELLUNG 1218 · aucun accès direct restant dans les scripts", () => {
  it("schalter.mjs et inventaire.mjs ne lisent plus que par sicherLesen ; plus d'import de schluesselSammeln ; plus de parcours de la paie", () => {
    for (const n of ["schalter.mjs", "inventaire.mjs"]) {
      const t = fs.readFileSync(path.join(SCRIPTS, n), "utf8");
      expect(t, n).not.toMatch(/fs\.readFileSync\(/);
      expect(t, n).not.toMatch(/import\s*\{[^}]*schluesselSammeln/);
      expect(t, n).not.toMatch(/PAIE_TEXTE/);
    }
    expect(fs.readFileSync(path.join(SCRIPTS, "inventaire.mjs"), "utf8")).toMatch(/filter\(\(n\) => n\.endsWith\("\.sql"\) && !migrationPaie\(n\)\)/);
  });
});
