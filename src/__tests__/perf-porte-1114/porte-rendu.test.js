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
  git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "--allow-empty", "-m", `base ${Math.random()}`, "--no-verify");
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
const neu0 = neu;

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

  // Le message du commit de base porte un nombre tiré au hasard : sans cela, deux
  // dépôts créés dans la MÊME seconde donnent au commit vide le même sha (même
  // arbre, même auteur, même horodatage), les histoires ne sont plus étrangères et
  // ce banc passait par chance. Trouvé le 14.11 en resserrant la porte.
  it("⑤ une base qui n'est PAS un ancêtre : REFUS rendu, et rien ne plante", () => {
    const { wo } = neu({ "src/main.jsx": "// x\n" });
    const fremd = neu({ "src/main.jsx": "// y\n" });
    const fremdSha = git(fremd.wo, "rev-parse", "HEAD").trim();
    git(wo, "remote", "add", "f", fremd.wo); git(wo, "fetch", "-q", "f");
    const r = porte(wo, ["--base", fremdSha, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/n'est PAS un ancêtre/);
    expect(r.aus, "le verdict est rendu, la porte ne plante pas").toMatch(/VERDICT : REFUS/);
    expect(r.aus, "aucune trace de plantage de node").not.toMatch(/no merge base|node:internal/);
  });

  it("⑥ un secret, un identifiant de modèle, un refus du propriétaire", () => {
    for (const [inhalt, muster] of [
      // le faux jeton est COMPOSÉ : aucune chaîne en forme de JWT ne vit dans le dépôt
      [`export const k = "${"eyJ" + "hbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"}";\n`, /jeton JWT/],
      // le littéral est COMPOSÉ : un nom de modèle ne doit pas vivre dans le dépôt, même en appât de banc
      [`// écrit par ${["claude", "opus", "5-5"].join("-")}\n`, /identifiant de modèle/],
      ['export const m = "kvs:lohnsaetze";\n', /kvs:lohnsaetze/],
      ['export const v = "030100";\n', /030100/],
    ]) {
      const { wo, base } = neu({ "src/main.jsx": inhalt });
      const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
      expect(r.code, inhalt).toBe(1);
      expect(r.aus, inhalt).toMatch(muster);
    }
  });

  it("⑦ter une clé CLIENT n'a QUE sa fiche ; une clé SERVEUR a fiche ET ETAT-CIBLE (M4 11:46Z)", () => {
    const fiche = "# perf:tout_neuf\nune fiche qui nomme perf:tout_neuf\n";
    // ① clé client, fiche seule → PASSE (aucune migration ne la lit)
    const a = neu0({
      "src/lib/imLeerlauf.js": 'export const MON_SCHALTER = "perf:tout_neuf";\n',
      "docs/schalter/perf-tout-neuf.md": fiche,
    });
    const ra = porte(a.wo, ["--base", a.base, "--couloir", "PERF", "--ohne-build"]);
    expect(ra.aus, "client : la fiche suffit").toMatch(/PASSE\s+7\./);
    expect(ra.aus).toMatch(/client : fiche seule/);
    // ② la MÊME clé, lue par une migration → SERVEUR → ETAT-CIBLE exigée en plus
    const b = neu0({
      "src/lib/imLeerlauf.js": 'export const MON_SCHALTER = "perf:tout_neuf";\n',
      "docs/schalter/perf-tout-neuf.md": fiche,
      "supabase/migrations/20261114100000_x.sql": "-- lit read_from['perf:tout_neuf']\nselect 1;\n",
    });
    const rb = porte(b.wo, ["--base", b.base, "--couloir", "SQL", "--ohne-build"]);
    expect(rb.code, "serveur sans ETAT-CIBLE : REFUS").toBe(1);
    expect(rb.aus).toMatch(/clé SERVEUR/);
    expect(rb.aus).toMatch(/absente d'ETAT-CIBLE\.json/);
  });

  it("⑦ un interrupteur NEUF qui n'est déclaré nulle part", () => {
    const { wo, base } = neu({ "src/lib/imLeerlauf.js": 'export const MON_SCHALTER = "perf:tout_neuf";\nexport const an = () => schalterAn(MON_SCHALTER);\n' });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/perf:tout_neuf/);
    expect(r.aus).toMatch(/absente de docs\/schalter/);
  });

  it("⑦bis une chaîne en « a:b » qui n'est PAS un interrupteur ne réclame aucune fiche", () => {
    // Trouvé le 14.11 sur la t41 de PERF : la porte réclamait une fiche pour node:fs,
    // 127.0.0.1, state:msgs, registry.npmjs.org:443… Une clé se reconnaît à sa PLACE.
    const { wo, base } = neu0({ "src/lib/imLeerlauf.js": [
      'import fs from "node:fs";', 'const h = "127.0.0.1";', 'const k = "state:msgs";',
      'const r = "registry.npmjs.org:443";', 'export const x = () => schalterAn("perf:start_nach_laden");', "",
    ].join("\n") });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    for (const faux of ["node:fs", "127.0.0.1", "state:msgs", "registry.npmjs.org"]) {
      expect(r.aus, faux).not.toMatch(new RegExp(`${faux.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} → absent`));
    }
    expect(r.aus, "la VRAIE clé, elle, est réclamée").toMatch(/perf:start_nach_laden \(clé client\) → absente/);
  });

  it("⑦quater un mot d'interrupteur SANS aucune clé lisible : « NE SAIT PAS », jamais un vert muet", () => {
    // Diagnostic ⑦ (VERLAUF, 14.11) : 99 lectures neuves sur 109 invisibles au 41.
    // schalterWort est vrai dès qu'un MOT d'interrupteur paraît, mais une clé n'est
    // reconnue qu'à sa PLACE (*_SCHALTER = "littéral", schalterAn("littéral")…).
    // Une clé passée par une VARIABLE laissait donc l'ensemble des clés VIDE : rien
    // à reprocher, donc fehlt vide, donc PASSE — la porte disait oui sans avoir rien lu.
    const { wo, base } = neu0({ "src/lib/imLeerlauf.js": [
      'import { DOMAENE } from "./domaene.js";',
      "export const an = () => schalterAn(DOMAENE);",
      "",
    ].join("\n") });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.aus, "vert muet : la porte a dit PASSE sans avoir lu une seule clé").not.toMatch(/PASSE\s+7\./);
    expect(r.aus, "elle doit dire qu'elle ne sait pas").toMatch(/NE SAIT PAS\s+7\./);
    expect(r.aus, "et nommer la raison, pas seulement se taire").toMatch(/aucune clé n'a pu être lue/);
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

describe("la porte : les messages de commit et le train (E64, E59)", () => {
  /** Un dépôt jetable dont le commit du rendu porte le message donné. */
  function depotMitBotschaft(botschaft) {
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, "src"), { recursive: true });
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n");
    git(wo, "init", "-q", "-b", "haupt"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "socle", "--no-verify");
    const base = git(wo, "rev-parse", "HEAD").trim();
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n// un commentaire\n");
    git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", botschaft, "--no-verify");
    return { wo, base };
  }

  it("⑭ une ligne d'attribution dans un message de commit : REFUS (E64)", () => {
    for (const [botschaft, muster] of [
      [`H4\n\nCo-Authored-By: Claude <noreply@anthropic.com>`, /Co-Authored-By/i],
      [`H4\n\nClaude-Session: https://claude.ai/code/session_x`, /Claude-Session|session/i],
      [`H4 — relu par ${["Op", "us"].join("")} 5`, /identifiant de modèle/],
      [`H4\n\n🤖 Generated with Claude Code`, /Generated with/i],
    ]) {
      const { wo, base } = depotMitBotschaft(botschaft);
      const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build"]);
      expect(r.code, botschaft.slice(0, 40)).toBe(1);
      expect(r.aus, botschaft.slice(0, 40)).toMatch(muster);
      expect(r.aus).toMatch(/REFUS\s+9\./);
    }
  });

  it("⑭bis un message qui PARLE de la règle n'est pas un message qui la viole", () => {
    // Mon commit 153f746809 décrivait le contrôle ⑨ et citait les mots interdits
    // dans une phrase : la porte l'a refusé. Un pied d'attribution est un trailer
    // git (début de ligne, « Clé: valeur »), pas un mot au milieu d'un texte.
    const prose = [
      "porte-rendu : deux contrôles de plus",
      "",
      "Une branche dont un message porte « Co-Authored-By », « Claude-Session » ou",
      "« Generated with » est refusée. Un nom de modèle non plus n'y a sa place.",
    ].join("\n");
    const { wo, base } = depotMitBotschaft(prose);
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build"]);
    expect(r.aus, "une phrase qui explique la règle passe").toMatch(/PASSE\s+9\. messages de commit/);
  });

  it("⑭ter mais le VRAI pied, en début de ligne, est toujours refusé", () => {
    for (const [botschaft, muster] of [
      ["H4\n\nCo-Authored-By: Quelquun <x@y>", /Co-Authored-By/i],
      ["H4\n\nClaude-Session: https://exemple.invalid/x", /Claude-Session/i],
      ["H4\n\n🤖 Generated with un outil", /Generated with/i],
      [`H4 — relu sur ${["Op", "us"].join("")} 5`, /identifiant de modèle/],
    ]) {
      const { wo, base } = depotMitBotschaft(botschaft);
      const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build"]);
      expect(r.code, botschaft.slice(0, 30)).toBe(1);
      expect(r.aus, botschaft.slice(0, 30)).toMatch(muster);
    }
  });

  it("⑮ un message propre passe ce contrôle", () => {
    const { wo, base } = depotMitBotschaft("H4 : la veille de version ne part plus au milieu du démarrage");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build"]);
    expect(r.aus).toMatch(/PASSE\s+9\. messages de commit/);
  });

  it("⑯ sans --registre, la porte ne juge PAS le train (elle ne passe pas)", () => {
    const { wo, base } = depotMitBotschaft("H4 : un pas de plus");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build"]);
    expect(r.aus).toMatch(/NE SAIT PAS\s+10\./);
    expect(r.aus).toMatch(/aucun --registre/);
  });

  it("⑰ un item ABSENT du registre du train : REFUS (E59)", () => {
    const { wo, base } = depotMitBotschaft("H4 : un pas de plus");
    const reg = path.join(wo, "TRAIN-41.txt");
    writeFileSync(reg, "P2 H6 | Démarrage salarié | 41 | PERF | —\nP2 H5 | L-PERF-C2 | 41 | jeton | —\n");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build", "--registre", reg]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/item H4 absent du registre/);
  });

  it("⑱ un item AU registre : ce contrôle passe", () => {
    const { wo, base } = depotMitBotschaft("H4 : un pas de plus");
    const reg = path.join(wo, "TRAIN-41.txt");
    writeFileSync(reg, "P2 H4 | l-perf : préchargement Kraftstoff après load | 41 | PERF | —\n");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--item", "H4", "--ohne-build", "--registre", reg]);
    expect(r.aus).toMatch(/PASSE\s+10\. rien hors du train/);
  });

  it("⑲ une migration hors registre : REFUS, même pour le couloir SQL", () => {
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    git(wo, "init", "-q", "-b", "haupt"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "socle", "--no-verify");
    const base = git(wo, "rev-parse", "HEAD").trim();
    mkdirSync(path.join(wo, "supabase/migrations"), { recursive: true });
    writeFileSync(path.join(wo, "supabase/migrations/20261114090000_a1_neu.sql"), "select 1;\n");
    git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "A1 : une table", "--no-verify");
    const reg = path.join(wo, "TRAIN-41.txt");
    writeFileSync(reg, "P2 A1 | une table | 41 | SQL | —\n");
    const r = porte(wo, ["--base", base, "--couloir", "SQL", "--item", "A1", "--ohne-build", "--registre", reg]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/migration 20261114090000_a1_neu\.sql absente du registre/);
  });
});

describe("la porte : ses propres appâts ne comptent pas, et un nom de variable n'est pas un secret", () => {
  it("㉓ le NOM SUPABASE_SERVICE_ROLE_KEY avec une valeur courte et factice passe ; une valeur longue est refusée", () => {
    const court = neu0({ "src/main.jsx": 'const e = { SUPABASE_SERVICE_ROLE_KEY: "faux" };\n' });
    const rc = porte(court.wo, ["--base", court.base, "--couloir", "PERF", "--ohne-build"]);
    expect(rc.aus, "un nom de variable n'est pas un secret").not.toMatch(/service_role/);
    const lang = neu0({ "src/main.jsx": `const e = { SUPABASE_SERVICE_ROLE_KEY: "${"a".repeat(42)}" };\n` });
    const rl = porte(lang.wo, ["--base", lang.base, "--couloir", "PERF", "--ohne-build"]);
    expect(rl.code, "une valeur assez longue pour être une vraie clé : REFUS").toBe(1);
    expect(rl.aus).toMatch(/valeur de service_role/);
  });

  it("㉔ les appâts de la porte elle-même ne réclament ni fiche ni refus, et le rapport le DIT", () => {
    // La porte est jouée sur un dépôt où SON banc contient « perf:tout_neuf » et
    // des motifs interdits : ce sont des appâts, pas du code livré.
    const appat = [
      'const faux = \'export const MON_SCHALTER = "perf:tout_neuf";\';',
      'const interdit = "030100";',
    ].join("\n") + "\n";
    const { wo, base } = neu0({
      "src/__tests__/perf-porte-1114/porte-rendu.test.js": appat,
      "src/lib/imLeerlauf.js": "export const a = 1;\nexport const b = 2;\n",
    });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.aus, "aucune fiche réclamée pour un appât").not.toMatch(/perf:tout_neuf/);
    expect(r.aus, "aucun refus pour un appât").not.toMatch(/REFUS\s+8\./);
    expect(r.aus, "et la porte dit ce qu'elle a écarté").toMatch(/ligne\(s\) de la porte elle-même écartée\(s\)/);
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

describe("la porte : les deux soupapes (exception accordée, borne E64)", () => {
  it("⑳ --ausnahme SANS --wegen ne vaut rien ; AVEC, le fichier passe et la raison est ÉCRITE", () => {
    const { wo, base } = neu0({ "scripts/profils-1111/lanceur-sur.sh": "#!/usr/bin/env bash\necho x\n" });
    const ohne = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build",
      "--ausnahme", "scripts/profils-1111/lanceur-sur.sh"]);
    expect(ohne.code, "sans raison, pas d'exception").toBe(1);
    expect(ohne.aus).toMatch(/SANS --wegen/);
    const mit = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build",
      "--ausnahme", "scripts/profils-1111/lanceur-sur.sh", "--wegen", "E52, décision M4"]);
    expect(mit.aus, "l'exception est écrite, jamais tue").toMatch(/EXCEPTION ACCORDÉE pour scripts\/profils-1111\/lanceur-sur\.sh/);
    expect(mit.aus).toMatch(/E52, décision M4/);
    expect(mit.aus).toMatch(/PASSE\s+2\. les fichiers touchés/);
  });

  it("㉑ --e64-depuis ne lit que les commits d'après la borne, et la borne est écrite", () => {
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, "src"), { recursive: true });
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n");
    git(wo, "init", "-q", "-b", "haupt"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", `socle ${Math.random()}`, "--no-verify");
    const base = git(wo, "rev-parse", "HEAD").trim();
    // un commit D'AVANT la borne, avec la ligne interdite
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n// un\n"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "H4 avant\n\nCo-Authored-By: X <x@y>", "--no-verify");
    const borne = git(wo, "rev-parse", "HEAD").trim();
    // un commit D'APRÈS, propre
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n// un\n// deux\n"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "H4 apres : propre", "--no-verify");

    const ohne = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(ohne.aus, "sans borne, le commit d'avant est refusé").toMatch(/REFUS\s+9\./);
    const mit = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--e64-depuis", borne]);
    expect(mit.aus, "avec la borne, seul l'après est lu").toMatch(/PASSE\s+9\. messages de commit/);
    expect(mit.aus, "et la borne est écrite").toMatch(new RegExp(`seuls les commits après ${borne.slice(0, 10)}`));
  });

  it("⑳bis --ausnahme RÉPÉTÉ garde TOUTES ses valeurs (et --bancs aussi)", () => {
    // Trouvé par ASM-40 le 14.11 : « --ausnahme a --ausnahme b » ne gardait que a,
    // et b restait refusé en silence.
    const { wo, base } = neu0({
      "scripts/profils-1111/lanceur-sur.sh": "#!/usr/bin/env bash\necho x\n",
      "scripts/profils-1111/proxy-piege.mjs": "export const x = 1;\n",
    });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build",
      "--ausnahme", "scripts/profils-1111/lanceur-sur.sh",
      "--ausnahme", "scripts/profils-1111/proxy-piege.mjs",
      "--wegen", "E52, décision M4"]);
    expect(r.aus, "les DEUX sont accordées").toMatch(/EXCEPTION ACCORDÉE pour scripts\/profils-1111\/lanceur-sur\.sh, scripts\/profils-1111\/proxy-piege\.mjs/);
    expect(r.aus, "et plus aucun hors-couloir").not.toMatch(/hors couloir PERF/);
    expect(r.aus).toMatch(/PASSE\s+2\. les fichiers touchés/);
  });

  it("㉑bis --e64-depuis accepte une DATE, et c'est ce qu'il faut entre deux branches parallèles", () => {
    // Trouvé le 14.11 sur ma propre t41 : une borne-COMMIT posée sur la t40 ne
    // couvre pas la t41 (branches parallèles), et ses commits d'avant E64 restaient
    // refusés. E64 est une règle d'HEURE : la date la dit mieux.
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, "src"), { recursive: true });
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n");
    git(wo, "init", "-q", "-b", "haupt"); git(wo, "add", "-A");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", `socle ${Math.random()}`, "--no-verify");
    const base = git(wo, "rev-parse", "HEAD").trim();
    const alt = { ...process.env, GIT_COMMITTER_DATE: "2026-11-14T10:00:00Z", GIT_AUTHOR_DATE: "2026-11-14T10:00:00Z" };
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n// un\n");
    execFileSync("git", ["add", "-A"], { cwd: wo });
    execFileSync("git", ["-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "H4 avant\n\nCo-Authored-By: X <x@y>", "--no-verify"], { cwd: wo, env: alt });
    writeFileSync(path.join(wo, "src/main.jsx"), "// socle\n// un\n// deux\n");
    execFileSync("git", ["add", "-A"], { cwd: wo });
    execFileSync("git", ["-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", "H6 apres : propre", "--no-verify"],
      { cwd: wo, env: { ...process.env, GIT_COMMITTER_DATE: "2026-11-14T12:00:00Z", GIT_AUTHOR_DATE: "2026-11-14T12:00:00Z" } });

    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--e64-depuis", "2026-11-14T11:30:00Z"]);
    expect(r.aus, "le commit d'avant 11:30Z est laissé de côté").toMatch(/PASSE\s+9\. messages de commit/);
    expect(r.aus).toMatch(/1 d'avant la borne laissé\(s\) de côté/);
    expect(r.aus, "et la borne est écrite").toMatch(/après 2026-11-14T11:30:00\.000Z/);
  });

  it("㉒ une borne qui n'est pas sur la branche ne cache rien : la porte le dit et lit tout", () => {
    const { wo, base } = neu0({ "src/main.jsx": "// x\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--e64-depuis", "pas-un-commit-ni-une-date"]);
    expect(r.aus).toMatch(/ni un commit ni une date/);
  });
});

describe("la porte : le dist qu'un banc exige (SONDES_DIST)", () => {
  it("㉕ sans build joué, la porte ne désigne AUCUN dist — un dist d'hier ne vaut pas mieux que rien", () => {
    const { wo, base } = neu0({
      "src/lib/imLeerlauf.js": "export const a = 1;\nexport const b = 2;\n",
      "src/__tests__/perf-neuf-1114/b.test.js": 'import { it, expect } from "vitest";\nit("x", () => expect(1).toBe(1));\n',
    });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.aus, "jamais « préparé » quand rien n'a été construit").not.toMatch(/dist préparé par la porte/);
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

describe("la porte en ESCALIER : le banc et la fiche que CE couloir a écrits", () => {
  // Défaut trouvé le 14.11 sur le t42 de PERF : un train se bâtit sur le précédent
  // du MÊME couloir, donc le banc que ce couloir a créé au train d'avant existe
  // DÉJÀ dans la base — et la porte refusait à son auteur de le corriger
  // (« modifié, pas créé »). Avec --gel et les `marques` du couloir, elle le
  // reconnaît. Les témoins ci-dessous prouvent qu'elle ne reconnaît QUE celui-là.

  /** gel → (t41 : crée les fichiers) → (t42 : les modifie). Rend les trois refs. */
  function escalier(neufs, aenderung, loeschen = []) {
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, "src/lib"), { recursive: true });
    writeFileSync(path.join(wo, "src/lib/imLeerlauf.js"), "export const a = 1;\n");
    writeFileSync(path.join(wo, "package.json"), JSON.stringify({ name: "x", scripts: { build: "true" } }));
    const c = (m) => { git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", m, "--no-verify"); return git(wo, "rev-parse", "HEAD").trim(); };
    git(wo, "init", "-q", "-b", "haupt");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "--allow-empty", "-m", `gel ${Math.random()}`, "--no-verify");
    const gel = c("gel");
    for (const [f, txt] of Object.entries(neufs)) { mkdirSync(path.join(wo, path.dirname(f)), { recursive: true }); writeFileSync(path.join(wo, f), txt); }
    const base = c("t41 : le couloir crée son banc");
    for (const [f, txt] of Object.entries(aenderung)) { mkdirSync(path.join(wo, path.dirname(f)), { recursive: true }); writeFileSync(path.join(wo, f), txt); }
    for (const f of loeschen) rmSync(path.join(wo, f), { force: true });
    c("t42 : son auteur le corrige");
    return { wo, gel, base };
  }

  it("⑳ né après le gel, marqué par le couloir, modifié par son auteur : PASSE, et la porte le DIT", () => {
    const f = "src/__tests__/perf-h6-1114/h6-tabbar.test.js";
    const { wo, gel, base } = escalier({ [f]: "// t41\n" }, { [f]: "// t41\n// six onglets, pas sept\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.aus, "le point ② doit passer").toMatch(/PASSE\s+2\. les fichiers touchés/);
    expect(r.aus, "et elle nomme le fichier et le gel, elle ne le tait pas").toMatch(/nés après le gel/);
    expect(r.aus).toContain(f);
  });

  it("㉑ le même, SANS --gel : REFUS — la porte reste stricte par défaut", () => {
    const f = "docs/schalter/perf-ma-heute-wartet.md";
    const { wo, base } = escalier({ [f]: "# t41\n" }, { [f]: "# t41\n\n## une section de plus\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build"]);
    expect(r.code).toBe(1);
    expect(r.aus).toMatch(/modifié, pas créé/);
    expect(r.aus, "et elle dit comment lever le doute").toMatch(/donne --gel/);
  });

  it("㉒ né après le gel mais SANS la marque du couloir : REFUS — c'est le banc d'une autre fenêtre", () => {
    const f = "src/__tests__/a11y-1114/contraste.test.js";
    const { wo, gel, base } = escalier({ [f]: "// t41 d'une autre fenêtre\n" }, { [f]: "// retouché par PERF\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.code, "un banc sans la marque de PERF n'est pas à PERF").toBe(1);
    expect(r.aus).toMatch(/pas né après le gel sous une marque de PERF/);
  });

  it("㉔ un banc marqué PERF qui existait DÉJÀ au gel et que le t42 modifie : REFUS", () => {
    const f = "src/__tests__/perf-ancien/perf-vieux-banc.test.js";
    const wo = mkdtempSync(path.join(os.tmpdir(), "porte-")); welt.push(wo);
    mkdirSync(path.join(wo, "scripts"), { recursive: true });
    cpSync(KARTE, path.join(wo, "scripts/porte-rendu.couloirs.json"));
    mkdirSync(path.join(wo, path.dirname(f)), { recursive: true });
    mkdirSync(path.join(wo, "src/lib"), { recursive: true });
    writeFileSync(path.join(wo, "src/lib/imLeerlauf.js"), "export const a = 1;\n");
    writeFileSync(path.join(wo, "package.json"), JSON.stringify({ name: "x", scripts: { build: "true" } }));
    writeFileSync(path.join(wo, f), "// un banc d'avant le programme\n");
    const c = (m) => { git(wo, "add", "-A"); git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "-m", m, "--no-verify"); return git(wo, "rev-parse", "HEAD").trim(); };
    git(wo, "init", "-q", "-b", "haupt");
    git(wo, "-c", "user.name=b", "-c", "user.email=b@b", "commit", "-q", "--allow-empty", "-m", `gel ${Math.random()}`, "--no-verify");
    const gel = c("gel, avec le vieux banc");
    const base = gel;
    writeFileSync(path.join(wo, f), "// un banc d'avant le programme\n// retouché par PERF\n");
    c("t42 : PERF y touche");
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.code, "un banc qui existait au gel appartient à son auteur").toBe(1);
    expect(r.aus).toMatch(/modifié, pas créé/);
  });
  // ---- v2 : les trois trous trouvés par a2-droits le 14.11, chacun borné ----

  it("㉕ --gel introuvable : la porte NE JUGE PAS (code 2), elle ne laisse pas tout passer", () => {
    const f = "src/__tests__/perf-h6-1114/h6-tabbar.test.js";
    const { wo, base } = escalier({ [f]: "// t41\n" }, { [f]: "// t41\n// corrigé\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", "d0d0d0d0d0"]);
    expect(r.code, "un gel qu'on ne peut pas lire n'est pas un gel").toBe(2);
    expect(r.aus).toMatch(/--gel « d0d0d0d0d0 » est introuvable/);
    expect(r.aus, "et elle dit pourquoi elle s'arrête").toMatch(/ne juge pas/);
  });

  it("㉕bis --gel qui n'est PAS un ancêtre de la base : code 2 aussi", () => {
    const f = "src/__tests__/perf-h6-1114/h6-tabbar.test.js";
    const { wo, base } = escalier({ [f]: "// t41\n" }, { [f]: "// t41\n// corrigé\n" });
    const tete = git(wo, "rev-parse", "HEAD").trim();   // descendant de la base, donc pas un ancêtre
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", tete]);
    expect(r.code).toBe(2);
    expect(r.aus).toMatch(/n'est PAS un ancêtre de la base/);
  });

  it("㉖ un banc marqué, né après le gel puis SUPPRIMÉ : REFUS — retirer n'est pas corriger", () => {
    const f = "src/__tests__/perf-h6-1114/h6-tabbar.test.js";
    const { wo, gel, base } = escalier({ [f]: "// t41\n" }, {}, [f]);
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.code, "une suppression de banc passe par quatre yeux, toujours").toBe(1);
    expect(r.aus).toMatch(/modifié, pas créé/);
  });

  it("㉗ la marque ne vaut qu'au DÉBUT d'un segment : m3-perf-lohn-1114 n'est pas à PERF", () => {
    const f = "src/__tests__/m3-perf-lohn-1114/lohn.test.js";
    const { wo, gel, base } = escalier({ [f]: "// t41, fenêtre M3\n" }, { [f]: "// retouché par PERF\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.code, "« perf- » en milieu de nom n'est pas la marque de PERF").toBe(1);
    expect(r.aus).toMatch(/pas né après le gel sous une marque de PERF/);
  });

  it("㉘ et la marque vraie marche toujours : perf-h6-1114/ passe", () => {
    const f = "src/__tests__/perf-h6-1114/h6-tabbar.test.js";
    const { wo, gel, base } = escalier({ [f]: "// t41\n" }, { [f]: "// t41\n// six onglets\n" });
    const r = porte(wo, ["--base", base, "--couloir", "PERF", "--ohne-build", "--gel", gel]);
    expect(r.aus).toMatch(/PASSE\s+2\. les fichiers touchés/);
    expect(r.aus).toMatch(/nés après le gel/);
  });
});
