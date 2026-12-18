// C2-REGISTRE (lot 30, compte 2) · banc du script scripts/c2-registre/c2registre.mjs — concept 4.4 (registre de livraison) :
// le registre des branches C2 est GÉNÉRÉ depuis le bus PRETS.md et les objets git, jamais écrit à la main.
// Dépôt git jetable (tmp) : aucune dépendance aux branches distantes, aucun réseau.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { sektionenIn, sektionenSpalte, pretsLesen, ficheLesen, PAIE_RE } from "../c2registre.mjs";

const SKRIPT = resolve(__dirname, "../c2registre.mjs");
const T = mkdtempSync(join(tmpdir(), "c2registre-"));
const g = (...a) => execFileSync("git", ["-c", "user.name=BANC", "-c", "user.email=banc@bus", "-c", "commit.gpgsign=false", ...a], { cwd: T, encoding: "utf8" }).trim();
const schreib = (p, t) => { mkdirSync(dirname(join(T, p)), { recursive: true }); writeFileSync(join(T, p), t); };

// la base : un concept à 3 sections, un registre du compte 1 avec leur Stand, un registre.mjs avec la ligne à corriger
g("init", "-q", "-b", "basis");
mkdirSync(join(T, "scripts/c2-registre"), { recursive: true });
copyFileSync(SKRIPT, join(T, "scripts/c2-registre/c2registre.mjs"));
schreib("docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md", "# Concept\n\n### 7.6 Comment prouver qu’une équipe existe vraiment\n\n### 7.7 Nouveau chantier\n\n### 13.1 Plusieurs horizons\n");
schreib("docs/v2-1216/REGISTRE-LIVRAISON.md", "| § | Titre | Propriétaire | Fonctions | Stand | Bancs |\n|---|---|---|---|---|---|\n| 7.6 | x | R-B | personal | codiert | kein Banc nennt die Section |\n| 7.7 | x | R-B | szenario | getestet | x |\n");
schreib("scripts/v2-registre/registre.mjs", "// tête\n  const eigen = [...new Set([...text.matchAll(/[\"'`](concept:v2_[a-z0-9_]+_121[67])[\"'`]/g)].map((m) => m[1]))]\n");
schreib("src/modules/v2/personal/motor.js", "export const PERSONAL = \"concept:v2_personal_1216\";\n");
g("add", "docs", "scripts", "src"); g("commit", "-q", "-m", "basis");
// la branche C2 : une clé neuve avec sa fiche, un moteur, un banc qui cite « concept 7.6 », et un fichier de paie (jamais lu)
g("checkout", "-q", "-b", "c2");
schreib("src/modules/v2/personal/equipe.js", "export const EQUIPE = \"concept:v2_equipe_1219\";\n// concept 7.6 : preuve d'équipe\nexport const altKey = \"concept:v2_personal_1216\";\n");
schreib("src/modules/v2/personal/__tests__/team-1219.test.js", "// concept 7.6 · banc\nit(\"concept 7.6\", () => {});\n");
schreib("docs/schalter/concept-v2-equipe-1219.md", "# concept:v2_equipe_1219\n\n**Clé** : AUS. **Empfehlung: an**.\n\n**Profil** : Einsatzleitung und Geschäftsführung.\n\n**Lohn/Projekte : manuell, auf Wunsch des Chefs.**\n\n**Rückweg** : clé absente → rien ne change.\n");
schreib("src/modules/lohn/geheim.js", "export const GEHEIM_LOHNSATZ = 99;\n");
g("add", "docs", "src"); g("commit", "-q", "-m", "c2");
const SHA = g("rev-parse", "HEAD");
g("checkout", "-q", "basis");

const zeile = (branche, sha, sek, besoin) => `| 2026-12-18 20:53 | C2-EQUIPE | ${branche} @ ${sha} | ${sek} | — | x | x | x | ${besoin} |`;
const PRETS = join(T, "prets.md");
writeFileSync(PRETS, ["| a | b | c | d | e | f | g | h | i |", "|---|---|---|---|---|---|---|---|---|",
  zeile("reprise/c2-equipe-1219", "0000000aaa", "7.6", "ancien besoin"),
  zeile("reprise/c2-equipe-1219", SHA.slice(0, 10), "7.6, 7.7 (13.1 déjà là)", "signalPlan.js : team_posten_ohne_loesung"),
  zeile("reprise/c2-fantome-1219", "abcdef1234", "7.7", "—")].join("\n"));
const AUS = join(T, "out/REGISTRE-C2.md");
const lauf = (...a) => spawnSync("node", ["scripts/c2-registre/c2registre.mjs", "--base", "basis", "--prets", PRETS, "--aus", AUS, ...a], { cwd: T, encoding: "utf8" });
const r = lauf();
const md = readFileSync(AUS, "utf8");
const sekZeilen = (n) => md.split("\n").filter((l) => l.startsWith(`| ${n} |`));

describe("C2-REGISTRE · fonctions pures", () => {
  it("colonne Sections du bus : plages, listes, mentions « déjà là »", () => {
    expect([...sektionenSpalte("9.1–9.6 (déjà complets)")]).toEqual(["9.1", "9.2", "9.3", "9.4", "9.5", "9.6"]);
    expect([...sektionenSpalte("16.6 (ajout) ; 16.7, 16.8 déjà là")]).toEqual(["16.6", "16.7", "16.8"]);
    expect([...sektionenSpalte("—")]).toEqual([]);
  });
  it("citation : même règle que registre.mjs (ligne avec « concept », sections 1 à 20)", () => {
    expect([...sektionenIn("// concept 7.6 et 13.1\nconst x = 2.5;\n// version 1.2")]).toEqual(["7.6", "13.1"]);
  });
  it("bus : le dernier sha d'une branche l'emporte, les BESOIN s'accumulent", () => {
    const m = pretsLesen(readFileSync(PRETS, "utf8"));
    expect(m.get("reprise/c2-equipe-1219").sha).toBe(SHA.slice(0, 10));
    expect(m.get("reprise/c2-equipe-1219").besoin).toEqual(["ancien besoin", "signalPlan.js : team_posten_ohne_loesung"]);
    expect(m.size).toBe(2);
  });
  it("fiche : Profil, Empfehlung, Rückweg, Lohn/Projekte manuell", () => {
    const f = ficheLesen("**Empfehlung: an**.\n**Profil** : Einsatzleitung.\n**Lohn/Projekte : manuell**\n**Rückweg** : clé AUS.");
    expect(f).toEqual({ profil: "Einsatzleitung.", empfehlung: "an", rueckweg: "clé AUS.", manuell: true });
    expect(ficheLesen("")).toBeNull();
  });
  it("garde de paie : les chemins lohn* et les fichiers nommés ne sont jamais ouverts", () => {
    for (const p of ["src/modules/lohn/geheim.js", "src/lib/lohnsaetze.js", "x/AbwesenheitenView.jsx", "src/lib/woche.js", "a/vertretungQuelle.js", "a/lohnPruefung.js"]) expect(PAIE_RE.test(p)).toBe(true);
    expect(PAIE_RE.test("src/modules/v2/personal/equipe.js")).toBe(false);
  });
});

describe("C2-REGISTRE · le fichier généré (concept 4.4)", () => {
  it("le script finit sans erreur", () => { expect(r.status).toBe(0); });
  it("une ligne par (section, branche) lue : 7.6 et 7.7 avec branche @ sha10, 13.1 du PRÊT aussi", () => {
    expect(sekZeilen("7.6")).toHaveLength(1);
    expect(sekZeilen("7.7")).toHaveLength(2);   // la branche lue + la branche absente « nicht gelesen »
    expect(sekZeilen("13.1")).toHaveLength(1);
    expect(sekZeilen("7.6")[0]).toContain(`reprise/c2-equipe-1219 @ ${SHA.slice(0, 10)}`);
  });
  it("Stand du registre du compte 1 repris tel quel, absent → « nicht gelesen »", () => {
    expect(sekZeilen("7.6")[0]).toContain("| codiert |");
    expect(sekZeilen("13.1")[0]).toContain("| nicht gelesen |");
  });
  it("banc qui cite « concept 7.6 », clé neuve de la branche seulement, fiche lue", () => {
    const z = sekZeilen("7.6")[0];
    expect(z).toContain("`v2/personal/__tests__/team-1219.test.js`");
    expect(z).toContain("`concept:v2_equipe_1219`");
    expect(z).not.toContain("concept:v2_personal_1216");
    expect(z).toContain("Einsatzleitung und Geschäftsführung.");
    expect(z).toContain("| an |");
    expect(z).toContain("clé absente → rien ne change.");
    expect(z).toContain("signalPlan.js : team_posten_ohne_loesung");
    expect(sekZeilen("7.7").find((l) => l.includes("@ " + SHA.slice(0, 10)))).toContain("kein Banc nennt die Section");
  });
  it("un sha absent n'est pas inventé : « nicht gelesen »", () => {
    expect(sekZeilen("7.7").find((l) => l.includes("c2-fantome"))).toContain("nicht gelesen");
  });
  it("la paie n'est jamais lue : aucun contenu du fichier lohn dans la sortie (le chemin est seulement compté)", () => {
    expect(md).not.toContain("GEHEIM_LOHNSATZ");
    expect(md).toMatch(/\| 4 \(Code 2, Bancs 1, Docs 1\) \|/);
  });
  it("BESOIN COMPTE 1 : correctif exact de registre.mjs, avec le numéro de ligne lu dans la base", () => {
    expect(md).toContain("(l. 2)");
    expect(md).toContain("+  const eigen = kandidaten.filter((k) => Number(k.slice(-4)) === erste);");
    expect(md).toContain("`concept:v2_equipe_1219`");
  });
  it("--check : vert si à jour, rouge (code 1) sinon", () => {
    expect(lauf("--check").status).toBe(0);
    writeFileSync(AUS, `${md}x`);
    expect(lauf("--check").status).toBe(1);
    writeFileSync(AUS, md);
  });
});
