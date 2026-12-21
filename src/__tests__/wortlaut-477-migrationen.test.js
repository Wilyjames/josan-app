// ============================================================
//  WORTLAUT 477 · LES MIGRATIONS, LEUR REGISTRE ET LEUR PORTE.
//
//  « tu doisaussi untersuchen le systeme de notification...et les migration
//  si tout es ok sinon tu les verbessern et les optimise » (08.10.2026,
//  Proprietaire, CEO, à 4 h 34).
//
//  Ce banc lit les FICHIERS, sans base et sans réseau. L'effet sur les deux
//  mondes est mesuré ailleurs, en lecture seule, par
//  scripts/v10/balayage/migrationen-477-audit.mjs et par la garde
//  scripts/v10/balayage/migrations-wache.mjs ; ce qu'il garde ici, c'est que
//  le texte du dépôt continue de dire ce que l'audit du 08.10 a établi :
//   ① chaque fichier de supabase/migrations suit la convention, ne vide
//     aucune table par truncate cascade et n'accorde rien à PUBLIC ;
//   ② la migration de registre inscrit EXACTEMENT les versions du dépôt
//     antérieures au 08.10, avec leur nom, et porte sa marque ;
//   ③ les cinq fonctions de reprise reposées au staging sont, octet pour
//     octet, celles des fichiers d'origine (la copie ne dérive pas) ;
//   ④ la porte des fonctions ne rend jamais rien à PUBLIC ;
//   ⑤ chaque migration W477 a son fichier de retour ;
//   ⑥ l'outil d'audit refuse toute requête qui écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { nurLesen, vergleiche, karte, ohneSpur } from "../../scripts/v10/balayage/migrationen-477-audit.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MIG = join(RACINE, "supabase", "migrations");
const DATEIEN = readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const lies = (f) => readFileSync(join(MIG, f), "utf8");
/** Le texte qui AGIT : commentaires de ligne retirés. */
const wirkt = (t) => t.replace(/--[^\n]*/g, " ");

const A = "20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql";
const B = "20261008110000_w477_anon_fuehrt_keine_funktion_mehr_aus.sql";
const C = "20261008120000_w477_register_luegt_nicht_mehr.sql";
const W477 = [A, B, C];

describe("W477 ① chaque fichier de migration", () => {
  it("suit la convention <14 chiffres>_<nom>.sql", () => {
    expect(DATEIEN.filter((f) => !/^\d{14}_[a-z0-9_]+\.sql$/.test(f))).toEqual([]);
  });
  it("ne vide aucune table par truncate ... cascade, ni à plat ni dans la DERNIÈRE définition d'une fonction", () => {
    // À plat : hors des corps de fonction et hors des chaînes (un commentaire
    // de fonction peut citer le mot pour dire qu'on ne le fait pas).
    const aPlat = DATEIEN.filter((f) => /\btruncate\b[^;]*\bcascade\b/i.test(
      wirkt(lies(f)).replace(/\$([a-z_]*)\$[\s\S]*?\$\1\$/gi, " ").replace(/'(?:[^']|'')*'/g, "''")));
    expect(aPlat).toEqual([]);
    // Dans les corps : 20260912320000 et 330000 ont porté un truncate cascade
    // (wiederherstellung_tabellen, werksreset_tabellen), remplacé le même jour
    // par 370000 et 380000. Ce qui compte est la définition qui reste.
    const letzte = new Map();
    for (const f of DATEIEN) {
      const t = wirkt(lies(f));
      for (const m of t.matchAll(/create\s+or\s+replace\s+function\s+public\.([a-z_0-9]+)\s*\(([\s\S]*?)\$([a-z_]*)\$([\s\S]*?)\$\3\$/gi)) {
        letzte.set(m[1], { f, cascade: /\btruncate\b[\s\S]*?\bcascade\b/i.test(m[4].split(";").filter((s) => /truncate/i.test(s)).join(";")) });
      }
    }
    expect([...letzte].filter(([, v]) => v.cascade).map(([k, v]) => `${k} (${v.f})`)).toEqual([]);
  });
  it("n'accorde rien à PUBLIC (grant ... to public)", () => {
    const fautifs = DATEIEN.filter((f) => /\bgrant\b[^;]*\bto\s+public\b/i.test(wirkt(lies(f))));
    expect(fautifs).toEqual([]);
  });
  it("les trois W477 sont rejouables : rien qu'un create or replace, un revoke/grant, un on conflict", () => {
    for (const f of W477) expect(/\r/.test(lies(f)), f).toBe(false);
    // A : hors des corps de fonction, rien que create or replace function, revoke et grant.
    const aussen = wirkt(lies(A)).replace(/\$\$[\s\S]*?\$\$/g, "''").split(";").map((x) => x.trim()).filter(Boolean);
    expect(aussen.filter((x) => !/^(create or replace function|revoke|grant)\b/i.test(x))).toEqual([]);
    // B et C : ni drop, ni delete, ni update, ni create de table ou de fonction.
    for (const f of [B, C]) {
      const t = wirkt(lies(f));
      expect(/\bdrop\b|\bdelete\s+from\b|\bupdate\s+\w|\bcreate\s+(table|function)\b/i.test(t), f).toBe(false);
    }
    expect(/on\s+conflict\s*\(version\)\s*do\s+nothing/i.test(lies(C))).toBe(true);
  });
  it("les guillemets dollar s'ouvrent et se ferment par paires", () => {
    for (const f of W477) {
      const n = (wirkt(lies(f)).match(/\$[a-z_]*\$/gi) || []).length;
      expect(n % 2, f).toBe(0);
    }
  });
});

describe("W477 ② le registre ne ment plus", () => {
  // 06.11.2026 (lot rouges-toleres) : les fichiers DATÉS d'avant le 08.10 mais NÉS après lui. Le registre C est
  // posé (on ne le retouche pas) : il dit la vérité du 08.10, et ne peut pas nommer un fichier qui n'existait pas.
  // Chaque entrée nomme sa naissance ; le banc vérifie aussi qu'elle n'est PAS dans C (la liste ne sert pas d'oubli).
  const NACHGETRAGEN = {
    "20260912155000": "LOT T10 (24.10.2026), repris par HYGIÈNE BASE 6cf57ddcc : tankbeleg_zuordnungen doit naître avant 20260912160000 ; nom plus petit pour l'ordre d'application",
  };
  const avant = DATEIEN.filter((f) => f < "20261008" && !NACHGETRAGEN[f.slice(0, 14)]).map((f) => f.match(/^(\d{14})_(.+)\.sql$/));
  const inscrits = [...lies(C).matchAll(/\('(\d{14})', '([a-z0-9_]+)'\)/g)].map((m) => [m[1], m[2]]);

  it("inscrit exactement les versions du dépôt d'avant le 08.10, chacune avec son nom", () => {
    for (const [v, warum] of Object.entries(NACHGETRAGEN)) {
      expect(DATEIEN.some((f) => f.startsWith(v + "_")), `${v} existe (${warum})`).toBe(true);
      expect(inscrits.some(([iv]) => iv === v), `${v} est né après le 08.10 : C ne peut pas l'inscrire`).toBe(false);
    }
    expect(inscrits.length).toBe(avant.length);
    expect(inscrits).toEqual(avant.map((m) => [m[1], m[2]]));
  });
  it("chaque ligne porte la marque qui la distingue de la chaîne (décision 7 tenue)", () => {
    expect(lies(C)).toMatch(/-- W477 nachgetragen am 08\.10\.2026/);
    expect(readFileSync(join(RACINE, "docs/AUTOPILOT/MIGRATION-477/retour/20261008120000-retour.sql"), "utf8"))
      .toMatch(/statements\[1\] like '-- W477 nachgetragen am 08\.10\.2026%'/);
  });
  it("refuse un monde où les objets récents ne répondent pas", () => {
    const t = lies(C);
    expect(t.indexOf("raise exception")).toBeGreaterThan(0);
    expect(t.indexOf("raise exception")).toBeLessThan(t.indexOf("insert into supabase_migrations"));
  });
});

describe("W477 ③ les cinq reprises sont la copie exacte du dépôt", () => {
  const a = lies(A);
  const bloecke = [...a.matchAll(/-- \d\) public\.([a-z_]+), copie de supabase\/migrations\/([0-9a-z_]+\.sql), lignes (\d+) a (\d+)\./g)];
  it("cinq blocs annoncés", () => {
    expect(bloecke.map((m) => m[1])).toEqual([
      "reprise_material_aus_kv", "reprise_durchfuehrung_aus_kv", "reprise_lohn_buero_aus_kv",
      "reprise_lohn_buero_pruefen", "uebernahme_chat_notif_dateien",
    ]);
  });
  it.each([0, 1, 2, 3, 4])("bloc %i identique aux lignes citées du fichier d'origine", (i) => {
    const [, , datei, von, bis] = bloecke[i];
    const orig = lies(datei).replace(/\r/g, "").split("\n").slice(Number(von) - 1, Number(bis)).join("\n");
    expect(a.includes(orig)).toBe(true);
  });
});

describe("W477 ④ la porte des fonctions", () => {
  const b = wirkt(lies(B));
  it("retire à PUBLIC et à anon, accorde à authenticated et service_role, jamais à PUBLIC", () => {
    expect(b).toMatch(/revoke execute on function %s from public, anon'/);
    expect(b).toMatch(/grant execute on function %s to authenticated, service_role'/);
    expect(/to\s+public/i.test(b)).toBe(false);
  });
  it("nomme les 44 fonctions mesurées et les six droits du staging", () => {
    const sig = [...b.matchAll(/'public\.[a-z_]+\([a-z, ]*\)'/g)].map((m) => m[0]);
    expect(sig.length).toBe(50);
    expect(new Set(sig).size).toBe(50);
  });
  it("se relit elle-même : plus aucune fonction de public exécutable par anon", () => {
    expect(b).toMatch(/has_function_privilege\('anon', pr\.oid, 'EXECUTE'\)/);
  });
});

describe("W477 ⑤ chaque migration a son retour", () => {
  it.each([
    "20261008100000-retour-staging.sql", "20261008110000-retour.sql", "20261008120000-retour.sql",
  ])("%s existe", (f) => {
    expect(existsSync(join(RACINE, "docs/AUTOPILOT/MIGRATION-477/retour", f))).toBe(true);
  });
});

describe("W477 ⑥ l'outil d'audit ne sait que lire", () => {
  it.each([
    "insert into app_state values (1)", "update app_state set value = '' where key = 'x'",
    "delete from app_state", "select 1; drop table x", "truncate app_state cascade",
    "grant execute on function f() to anon", "with x as (delete from t returning *) select * from x",
  ])("refuse « %s »", (q) => {
    expect(() => nurLesen(q)).toThrow(/refus/);
  });
  it("laisse passer un select qui cite un mot d'écriture dans une chaîne", () => {
    expect(nurLesen("select 'delete from x' as k")).toBe("select 'delete from x' as k");
  });
  it("compare deux photos : un seul côté, et ce qui diffère", () => {
    const s = karte("indexe", [{ k: "a", v: "1" }, { k: "b", v: "2" }]);
    const p = karte("indexe", [{ k: "b", v: "3" }, { k: "c", v: "4" }]);
    expect(vergleiche(s, p)).toEqual({ nurA: ["a"], nurB: ["c"], anders: ["b"] });
  });
  it("un objet dont le nom n'est nulle part au dépôt se nomme", () => {
    expect(ohneSpur(["public.app_state", "public.inconnu_xyz(text)"], "create table app_state")).toEqual(["public.inconnu_xyz(text)"]);
  });
});
