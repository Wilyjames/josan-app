// ============================================================
//  V10 · LA DETTE N'EST PAS LE MANQUE — et une garde qui crie tout le temps
//  ne garde plus rien (mission B2, 01.10.2026).
//
//  CE QUI A ÉTÉ MESURÉ CE JOUR-LÀ, dans les deux mondes, en lecture seule. La
//  garde des migrations sortait ROUGE des deux côtés. Son rouge portait quatre
//  lignes : trente-six migrations POSÉES HORS REGISTRE en production (dix au
//  staging), quatre dont l'effet ne se lit pas, et UNE PARTIELLE. Les
//  trente-six sont une DETTE que la garde appelle elle-même, depuis le 12.09,
//  « pas un manque » et dit vouloir dire « sans faire peur » — elle les rangeait
//  pourtant dans les mêmes `gruende`, et le verdict rougissait dès que `gruende`
//  n'était pas vide. Elle criait au loup, quarante-huit fois par jour, pour ce
//  qu'elle appelait elle-même « pas un loup ».
//
//  CE QUE ÇA A COÛTÉ, et c'est la seule raison de ce banc. Sous ces trente-six
//  lignes dormait la seule vraie trouvaille : 20260925090000, la chaîne push, à
//  2 objets sur 19 dans les DEUX mondes. La garde le disait depuis le 25.09.
//  Personne ne l'a lu pendant six jours, parce que la ligne vraie était la
//  quatrième d'un rouge quotidien. Un faux rouge coûte aussi cher qu'un faux
//  vert : celui-ci a coûté six jours.
//
//  CE QUE CE BANC PROUVE, et ce qu'il refuse de prouver. Il juge des RÈGLES, pas
//  des bases : aucune requête, aucun monde, aucun réseau. L'étage UNITÉ donne à
//  `wacheVerdikt` des listes fabriquées et mesure le verdict ; l'étage CHAÎNE
//  lance les deux scripts et mesure leur CODE DE SORTIE réel, sur les seuls
//  chemins qui n'ont besoin d'aucun monde.
//
//  ET IL NE DESSERRE RIEN : chaque contrôle qui dit « ceci ne rougit plus » est
//  doublé d'un contrôle qui dit « ceci rougit toujours ». Une garde dont on
//  retire une voix doit prouver qu'elle a gardé les autres.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import process from "node:process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  wacheVerdikt, wirkungStand, registerVergleich,
} from "../../scripts/v10/balayage/migrations-wache.mjs";
import {
  versionUndName, registerEintragSql, anwendenUndRegistrieren,
} from "../../scripts/v10/balayage/migration-anwenden.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Une référence qui s'accorde avec l'empreinte : le verdict ne dépend alors
 *  que des listes, ce qui est exactement ce qu'on veut mesurer ici. */
const REF = { abdruck: "h1", migrationen: [] };
const verdict = (fehltInBasis, staende, fremdInBasis = []) => wacheVerdikt({
  referenz: { ...REF, migrationen: fehltInBasis },
  listen: { fehltInBasis, fremdInBasis },
  abdruck: "h1", depotListe: fehltInBasis, staende,
});

/** Trente-six dettes, comme en production le 01.10. */
const SCHULDEN = Array.from({ length: 36 }, (_, i) => `2026091200${String(i).padStart(4, "0")}`);
const alleSchulden = () => Object.fromEntries(SCHULDEN.map((v) => [v, { stand: "AUSSERHALB_REGISTER" }]));

describe("V10 · étage UNITÉ · la dette ne rougit plus, le manque rougit seul", () => {
  it("① une dette de registre SEULE ne rougit pas — et elle se dit quand même", () => {
    const v = verdict(["20260912120000"], { 20260912120000: { stand: "AUSSERHALB_REGISTER" } });
    expect(v.verdikt, "une migration dont tous les objets répondent en base n'est pas un manque").toBe("GRUEN");
    expect(v.gruende, "rien ne rougit").toEqual([]);
    expect(v.hinweise.join(" "), "mais elle est NOMMÉE : ne pas colorer n'est pas se taire").toMatch(/DETTE DE REGISTRE/);
    expect(v.zahlen.schulden).toBe(1);
  });

  it("② trente-six dettes ne rougissent pas davantage qu'une : ce n'est pas un seuil", () => {
    const v = verdict(SCHULDEN, alleSchulden());
    expect(v.verdikt).toBe("GRUEN");
    expect(v.gruende).toEqual([]);
    expect(v.zahlen.schulden).toBe(36);
  });

  it("③ une PARTIELLE rougit SEULE au milieu de trente-six dettes — le cas du 01.10", () => {
    // C'est littéralement l'état mesuré en production : 36 dettes et une seule
    // migration à moitié posée, 20260925090000. Elle doit sortir du bruit.
    const fehlt = [...SCHULDEN, "20260925090000"];
    const staende = { ...alleSchulden(), 20260925090000: { stand: "TEILWEISE" } };
    const v = verdict(fehlt, staende);
    expect(v.verdikt).toBe("ROT");
    expect(v.gruende, "une seule ligne rouge, et c'est la bonne").toHaveLength(1);
    expect(v.gruende[0]).toMatch(/PARTIELLEMENT posee\(s\) : 20260925090000/);
    expect(v.zahlen).toMatchObject({ schulden: 36, teilweise: 1 });
  });

  it("④ une migration JAMAIS POSÉE rougit, même noyée sous les dettes", () => {
    const fehlt = [...SCHULDEN, "20260925090000"];
    const staende = { ...alleSchulden(), 20260925090000: { stand: "NIE_GESETZT" } };
    const v = verdict(fehlt, staende);
    expect(v.verdikt).toBe("ROT");
    expect(v.gruende.join(" ")).toMatch(/JAMAIS posee/);
    expect(v.zahlen.nie_gesetzt).toBe(1);
  });

  it("⑤ une migration EN BASE INCONNUE DU DÉPÔT rougit — personne ne sait ce qu'elle a posé", () => {
    const v = verdict([], {}, ["20991231000000"]);
    expect(v.verdikt).toBe("ROT");
    expect(v.gruende.join(" ")).toMatch(/INCONNUE\(S\) du depot/);
    expect(v.zahlen.fremd).toBe(1);
  });

  it("⑥ la DÉRIVE de l'empreinte rougit toujours : la voix principale n'a pas été touchée", () => {
    // Le cœur historique de cette garde (leçon n371). Séparer la dette du
    // manque ne doit RIEN lui retirer : empreinte changée sans migration
    // nouvelle = réglage changé à la console, et c'est rouge.
    const v = wacheVerdikt({
      referenz: { abdruck: "h1", migrationen: ["a"] },
      listen: { fehltInBasis: [], fremdInBasis: [] },
      abdruck: "h2", depotListe: ["a"],
    });
    expect(v.verdikt).toBe("ROT");
    expect(v.gruende.join(" ")).toMatch(/DERIVE/);
  });

  it("⑦ la dérive rougit MÊME avec trente-six dettes au dossier", () => {
    const v = wacheVerdikt({
      referenz: { abdruck: "h1", migrationen: SCHULDEN },
      listen: { fehltInBasis: SCHULDEN, fremdInBasis: [] },
      abdruck: "AUTRE", depotListe: SCHULDEN, staende: alleSchulden(),
    });
    expect(v.verdikt, "une dette n'excuse pas une dérive").toBe("ROT");
    expect(v.gruende.join(" ")).toMatch(/DERIVE/);
  });

  it("⑧ UNBEKANNT ne devient JAMAIS vert : une migration de lignes reste non mesurée", () => {
    // Les quatre du 25 et du 29.09 n'écrivent que des lignes. Le catalogue
    // système ne les porte pas. Les compter posées serait affirmer une mesure
    // jamais faite ; les compter manquantes serait un rouge que rien n'éteint.
    const vide = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set() };
    const r = wirkungStand({ funktionen: [], tabellen: [], rls: [] }, vide);
    expect(r.stand, "ni posée, ni absente : non mesurée").toBe("UNBEKANNT");
    expect(r.stand).not.toBe("AUSSERHALB_REGISTER");
    const v = verdict(["20260925090100"], { 20260925090100: { stand: "UNBEKANNT" } });
    expect(v.gruende, "elle ne rougit pas").toEqual([]);
    expect(v.hinweise.join(" "), "et elle n'est pas tue non plus").toMatch(/CE QUE CETTE GARDE NE SAIT PAS/);
    expect(v.hinweise.join(" ")).toContain("20260925090100");
    expect(v.zahlen.unbekannt).toBe(1);
  });

  it("⑨ « je n'ai pas pu lire ce fichier » n'est pas « ce fichier n'écrit que des lignes »", () => {
    // Les deux rendaient UNBEKANNT et se taisaient de la même voix. Le second
    // est un constat ; le premier est un aveu, et il vaut un code 2.
    const v = verdict(["20260925090100"], {
      20260925090100: { stand: "UNBEKANNT", unlesbar: true, grund: "fichier illisible : EACCES" },
    });
    expect(v.unlesbar.join(" ")).toMatch(/n'a pas pu etre lu/);
    expect(v.hinweise, "elle ne se range pas chez les bénignes").toEqual([]);
    expect(v.gruende, "et elle ne se lit pas comme une dérive").toEqual([]);
    expect(v.zahlen.unlesbar).toBe(1);
  });

  it("⑩ une référence versionnée ILLISIBLE est un défaut de lecture, pas une dérive", () => {
    const v = wacheVerdikt({
      referenz: { nimportequoi: true },
      listen: { fehltInBasis: [], fremdInBasis: [] },
      abdruck: "h1", depotListe: [],
    });
    expect(v.verdikt).toBe("REFERENZ_NEU");
    expect(v.unlesbar.join(" ")).toMatch(/ILLISIBLE/);
    expect(v.gruende, "ne pas savoir n'est pas diverger").toEqual([]);
  });

  it("⑪ sans mesure d'effet, l'ancien mot tient : la garde ne devient pas muette", () => {
    // Rétro-compatibilité (banc du 12.09, contrôle ⑧) : un appelant qui ne
    // fournit pas les états obtient le comportement d'avant — tout ce qui
    // manque au registre est compté comme un manque, et rougit.
    const v = wacheVerdikt({
      referenz: { abdruck: "h1", migrationen: ["A"] },
      listen: { fehltInBasis: ["A"], fremdInBasis: [] }, abdruck: "h1", depotListe: ["A"],
    });
    expect(v.verdikt).toBe("ROT");
    expect(v.gruende.join(" ")).toMatch(/JAMAIS posee/);
  });
});

describe("V10 · étage UNITÉ · les deux registres comparés entre eux", () => {
  it("⑫ vingt-six d'un côté, zéro de l'autre : c'est la mesure du 01.10", () => {
    const prod = ["a", "b"];
    const stag = ["a", "b", ...Array.from({ length: 26 }, (_, i) => `s${i}`)];
    const r = registerVergleich(prod, stag);
    expect(r.nurInA).toEqual([]);
    expect(r.nurInB).toHaveLength(26);
    expect(r.gemeinsam).toBe(2);
    expect(r.einig).toBe(false);
  });

  it("⑬ deux registres identiques s'accordent, et l'ordre d'écriture ne compte pas", () => {
    const r = registerVergleich(["b", "a"], ["a", "b"]);
    expect(r.einig).toBe(true);
    expect(r.nurInA).toEqual([]);
    expect(r.nurInB).toEqual([]);
  });
});

describe("V10 · étage UNITÉ · la version s'inscrit APRÈS l'application, et seulement après", () => {
  /** Une porte de monde qui NOTE ce qu'on lui demande, et qui peut échouer où
   *  on veut. C'est tout ce qu'il faut pour mesurer un ORDRE à froid. */
  const porte = ({ scheiternBei = null, registerLeer = false } = {}) => {
    const gesehen = [];
    return {
      gesehen,
      ausfuehren: async (q) => {
        gesehen.push(q);
        if (scheiternBei !== null && gesehen.length === scheiternBei) throw new Error("la base refuse");
        if (/^select version from supabase_migrations/.test(q)) return registerLeer ? [] : [{ version: "20260925090000" }];
        return [];
      },
    };
  };

  it("⑭ l'application ÉCHOUE : rien, absolument rien, n'est écrit au registre", async () => {
    // La garde la plus importante de cet outil. Une ligne de registre posée
    // devant l'application dirait « posée » d'une migration qui a échoué, et la
    // garde des migrations la croirait : le registre deviendrait un menteur
    // avec un alibi.
    const p = porte({ scheiternBei: 1 });
    await expect(anwendenUndRegistrieren({
      ausfuehren: p.ausfuehren, roh: "create table x();", version: "20260925090000", name: "push_kette_zustellung",
    })).rejects.toThrow(/la base refuse/);
    expect(p.gesehen, "une seule requête est partie : le corps de la migration").toHaveLength(1);
    expect(p.gesehen.join(" "), "et pas un mot de registre").not.toMatch(/schema_migrations/);
  });

  it("⑮ l'application RÉUSSIT : la version s'inscrit, puis se relit", async () => {
    const p = porte();
    const r = await anwendenUndRegistrieren({
      ausfuehren: p.ausfuehren, roh: "create table x();", version: "20260925090000", name: "push_kette_zustellung",
    });
    expect(r).toMatchObject({ angewendet: true, registriert: true, grund: null });
    expect(p.gesehen[0], "① le corps, en premier").toBe("create table x();");
    expect(p.gesehen[1], "② l'insert, en second, et jamais deux lignes").toMatch(/insert into supabase_migrations\.schema_migrations[\s\S]*on conflict \(version\) do nothing/);
    expect(p.gesehen[2], "③ la relecture : un « inscrit » qui ne se relit pas ne prouve rien").toMatch(/^select version from supabase_migrations/);
  });

  it("⑯ l'inscription échoue après une application réussie : dit, et jamais confondu avec un échec de pose", async () => {
    const p = porte({ scheiternBei: 2 });
    const r = await anwendenUndRegistrieren({
      ausfuehren: p.ausfuehren, roh: "create table x();", version: "20260925090000", name: "push_kette_zustellung",
    });
    expect(r.angewendet, "la migration EST posée").toBe(true);
    expect(r.registriert).toBe(false);
    expect(r.grund).toMatch(/la base refuse/);
  });

  it("⑰ l'insert passe mais la relecture ne trouve rien : ce n'est PAS inscrit", async () => {
    const p = porte({ registerLeer: true });
    const r = await anwendenUndRegistrieren({
      ausfuehren: p.ausfuehren, roh: "create table x();", version: "20260925090000", name: "push_kette_zustellung",
    });
    expect(r.registriert, "un « inscrit » qui ne se relit pas ne prouve rien").toBe(false);
    expect(r.grund).toMatch(/relecture ne trouve PAS/);
  });

  it("⑱ un fichier hors convention ne s'inscrit PAS sous un numéro deviné", async () => {
    expect(versionUndName("supabase/migrations/pas_de_numero.sql")).toBeNull();
    const p = porte();
    const r = await anwendenUndRegistrieren({ ausfuehren: p.ausfuehren, roh: "select 1;", version: null, name: null });
    expect(r.angewendet).toBe(true);
    expect(r.registriert).toBe(false);
    expect(r.grund).toMatch(/hors convention/);
    expect(p.gesehen.join(" "), "et rien n'est parti au registre").not.toMatch(/schema_migrations/);
  });

  it("⑲ la ligne du registre REFUSE ce qu'elle ne peut pas écrire sûrement", () => {
    expect(versionUndName("/x/20260925090000_push_kette_zustellung.sql"))
      .toEqual({ version: "20260925090000", name: "push_kette_zustellung" });
    // Il n'y a pas de paramètre lié par cette porte d'API : on ne recoud pas
    // une chaîne, on refuse.
    expect(() => registerEintragSql("20260925090000", "x'); drop table y; --")).toThrow(/hors convention/);
    expect(() => registerEintragSql("12", "ok_nom")).toThrow(/hors convention/);
    expect(() => registerEintragSql(null, null)).toThrow(/hors convention/);
    expect(registerEintragSql("20260925090000", "push_kette_zustellung")).toMatch(/on conflict \(version\) do nothing$/);
  });
});

// ============================================================
//  ÉTAGE CHAÎNE — les scripts eux-mêmes, par leur CODE DE SORTIE réel.
//  Aucun de ces chemins ne touche un monde : ils s'arrêtent avant.
//  Un code de sortie lu derrière un tube est celui du tube ; on le lit ici sur
//  l'objet que `spawnSync` rend, et pas autrement.
// ============================================================
const lauf = (script, args) => spawnSync(process.execPath, [join("scripts", "v10", "balayage", script), ...args],
  { cwd: RACINE, encoding: "utf8", timeout: 60_000 });

describe("V10 · étage CHAÎNE · trois codes de sortie, et le 2 ne se confond avec aucun", () => {
  it("⑳ un monde inconnu rend 2 — ne pas savoir n'est pas diverger", () => {
    const r = lauf("migrations-wache.mjs", ["--ziel", "welt-die-es-nicht-gibt"]);
    expect(r.status, "2, et surtout pas 1").toBe(2);
    expect(r.stdout).toMatch(/inconnu/);
    expect(r.stdout, "et rien n'a été lu").toMatch(/rien n'a ete lu/);
  });

  it("㉑ ce tour-là n'écrit RIEN : ni la référence versionnée, ni le rapport", () => {
    // Le piège de cette garde : sans `--ziel` elle RE-POSE sa référence
    // versionnée, que d'autres fenêtres tiennent. Un tour qui sort en 2 ne doit
    // toucher aucun des deux fichiers.
    const fichiers = [
      join(RACINE, "docs", "AUTOPILOT", "V10", "MIGRATIONS-REFERENZ.json"),
      join(RACINE, "docs", "AUTOPILOT", "V10", "MIGRATIONS-WACHE-LETZTER-LAUF.json"),
    ];
    const avant = fichiers.map((f) => { try { return statSync(f).mtimeMs; } catch { return null; } });
    const r = lauf("migrations-wache.mjs", ["--ziel", "welt-die-es-nicht-gibt"]);
    expect(r.status).toBe(2);
    const apres = fichiers.map((f) => { try { return statSync(f).mtimeMs; } catch { return null; } });
    expect(apres).toEqual(avant);
  });

  it("㉒ l'outil d'application refuse sans monde ni fichier, et rend 2", () => {
    expect(lauf("migration-anwenden.mjs", []).status).toBe(2);
    expect(lauf("migration-anwenden.mjs", ["production"]).status).toBe(2);
    expect(lauf("migration-anwenden.mjs", ["mars", "x.sql"]).status).toBe(2);
    expect(lauf("migration-anwenden.mjs", ["production", "fichier-qui-nexiste-pas.sql"]).status).toBe(2);
  });

  it("㉓ un fichier de supabase/nur-staging/ ne part JAMAIS en production", () => {
    // La garde du 24.09. Elle vient avant toute lecture du monde, et le
    // remaniement du 01.10 (le main passe sous un garde-fou d'import) ne l'a
    // pas déplacée d'un cran.
    const r = lauf("migration-anwenden.mjs",
      ["production", join("supabase", "nur-staging", "irgendwas.sql"), "--anwenden"]);
    expect(r.status).toBe(2);
    // Le fichier n'existe pas : le refus du chemin OU le refus du fichier
    // absent, jamais une application. Aucun des deux ne touche un monde.
    expect(`${r.stdout}${r.stderr}`).toMatch(/REFUS|Datei fehlt/);
  });

  it("㉖ le code de sortie n'est pas une loterie : plus un seul process.exit derrière un fetch", () => {
    // MESURÉ cinq fois de suite le 01.10 : `--register-vergleich` rendait son
    // texte entier, juste, et sortait en 127. Ce node-ci fait tomber une
    // assertion de libuv quand `process.exit` ferme ses minuteries derrière
    // deux fetch menés de front. Toute cette garde vient d'apprendre que 0, 1
    // et 2 ne doivent jamais se confondre : un 127 à la place du 1 les confond
    // tous les trois, et la ronde l'aurait lu comme un outil en panne.
    const src = readFileSync(join(RACINE, "scripts", "v10", "balayage", "migrations-wache.mjs"), "utf8");
    expect(src.match(/process\.exit\(/g), "`process.exitCode`, et la fin arrive toute seule").toBeNull();
    expect(src).toMatch(/process\.exitCode = /);
  });

  it("㉕ viser un autre monde reste une LECTURE : la référence versionnée n'est re-posée que sans --ziel", () => {
    // Leçon du 12.09, payée sur-le-champ : viser le staging avait RE-POSÉ la
    // référence versionnée, qui suit la production. Une garde qui écrit sa
    // mémoire depuis une base qu'elle ne garde pas trouverait « normale », au
    // tour suivant, une dérive de la production. La mission B2 devait laisser
    // cette garde intacte ; ce contrôle est là pour qu'un remaniement futur ne
    // la défasse pas en passant.
    const src = readFileSync(join(RACINE, "scripts", "v10", "balayage", "migrations-wache.mjs"), "utf8");
    expect(src, "la re-pose est conditionnée par l'absence de --ziel")
      .toMatch(/if \(!ZIEL && \(v\.verdikt === "REFERENZ_NEU"/);
    const repose = src.split("writeFileSync(REFERENZ_DATEI");
    expect(repose, "un seul endroit écrit la référence").toHaveLength(2);
    expect(repose[0].slice(-600), "et il est sous le garde-fou !ZIEL").toMatch(/!ZIEL/);
  });

  it("㉔ importer ces deux scripts n'exécute PAS leur main", () => {
    // Le remaniement du 01.10 a mis le corps de `migration-anwenden.mjs` sous
    // un garde-fou d'import, pour que ce banc puisse l'appeler. Si ce garde-fou
    // sautait, importer le module ferait partir une application : ce contrôle
    // est la seule chose qui se trouve entre les deux.
    expect(typeof anwendenUndRegistrieren, "le module s'importe, et il n'a rien fait").toBe("function");
    expect(typeof wacheVerdikt).toBe("function");
  });
});
