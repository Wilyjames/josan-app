// ============================================================
//  V10 · LA GARDE LIT AUSSI LES EFFETS SILENCIEUX.
//
//  12.09.2026. Quatre migrations reelles rendaient UNBEKANNT : aucune ne
//  pose de fonction, de table ou de RLS litterale, les trois seules formes
//  que wirkungenAusSql savait lire jusqu'ici. Lues une par une :
//   · 20260912350000 pose sept `create policy` (le verrou des clotures de
//     paie, "le verrou suit la matiere qu'il ferme").
//   · 20260912250000 ferme cinq tables par une boucle PL/pgSQL sur un
//     tableau litteral (`foreach t in array array[...] loop ... execute
//     format('alter table public.%I enable row level security', t)`), pas
//     par un ALTER TABLE ecrit en clair.
//   · 20260912310000 et 340000 ne posent aucun objet de schema : ce sont
//     des UPDATE/INSERT de lignes dans un catalogue de classement
//     (tabellen_klassen). Une autre nature de migration, que ce banc ne
//     pretend pas couvrir.
//
//  CE QUE CE BANC PROUVE : les cinq formes ajoutees a wirkungenAusSql
//  (policy, index, colonne ajoutee, trigger, type), la lecture de la boucle
//  PL/pgSQL, et les trois comportements demandes explicitement : un
//  commentaire qui PARLE d'une policy n'en pose pas ; une base a moitie
//  remplie rend TEILWEISE ; un objet absent de la base rend NIE_GESETZT.
//
//  CE QU'IL NE PROUVE PAS : que 20260912310000 et 340000 doivent un jour
//  sortir d'UNBEKANNT. Le test ⑪ fige au contraire qu'elles y restent : si
//  un futur appelant s'attend a les voir basculer, c'est que le fichier de
//  migration a change de nature, pas que cette fonction a regresse.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { wirkungenAusSql, wirkungStand } from "../../scripts/v10/balayage/migrations-wache.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const migration = (f) => readFileSync(join(RACINE, "supabase", "migrations", f), "utf8");

describe("V10 · la garde lit aussi les effets silencieux", () => {
  it("① create policy se lit, rattachee a sa table : 20260912350000 ferme sept portes", () => {
    // Fichier reel. Sans cette lecture, les sept policies du verrou des
    // clotures de paie resteraient invisibles et la migration rendrait
    // UNBEKANNT alors qu'elle ferme reellement sept portes.
    const w = wirkungenAusSql(migration("20260912350000_k5_abschluesse_folgen_ihrer_materie.sql"));
    expect(w.policies, "les sept verrous de cloture, chacun rattache a sa table").toEqual(expect.arrayContaining([
      "monatsabschluesse.monatsabschluesse_kein_loeschen",
      "monatsabschluss_kennzahlen.monatsabschluss_kennzahlen_kein_loeschen",
      "monatsabschluss_verlauf.monatsabschluss_verlauf_kein_loeschen",
      "wochen_abschluesse.wochen_abschluesse_kein_loeschen",
      "buero_monatsabschluss.buero_monatsabschluss_kein_loeschen",
      "wochen_abschluss_verlauf.wochen_abschluss_verlauf_kein_loeschen",
      "buero_abschluss_verlauf.buero_abschluss_verlauf_kein_loeschen",
    ]));
    expect(w.policies.length, "sept dans le fichier, sept lues : aucune policy fantome, aucune oubliee").toBe(7);
  });

  it("② une boucle PL/pgSQL sur un tableau litteral pose la RLS meme sans nom ecrit en clair", () => {
    // Fichier reel, 20260912250000. Le nom de table y est un espace reserve
    // (%I) passe a `format()`, jamais une chaine litterale : sans la lecture
    // de la boucle, ces six tables ne seraient JAMAIS vues, quelle que soit
    // la richesse du reste de wirkungenAusSql.
    const w = wirkungenAusSql(migration("20260912250000_fuenf_tische_ohne_politik_werden_geschlossen.sql"));
    expect(w.rls, "les six tables de la boucle, lues dans le tableau litteral").toEqual(expect.arrayContaining([
      "agg_kosten_baustelle", "agg_kraftstoff", "agg_ma_stunden",
      "event_idempotenz", "geo_cache", "dokumentation_nummernkreise",
    ]));
  });

  it("③ create index et create unique index se lisent, un nom par index", () => {
    const w = wirkungenAusSql("create unique index idx_foo_bar on public.foo (bar);\ncreate index idx_baz on public.baz(qux);");
    expect(w.indexe, "sans cette forme, toute migration qui ne fait qu'indexer rendrait UNBEKANNT")
      .toEqual(["idx_foo_bar", "idx_baz"]);
  });

  it("④ alter table add column rattache la colonne a sa table, pas seulement a son nom", () => {
    const w = wirkungenAusSql("alter table public.foo add column if not exists bar text;");
    expect(w.spalten, "sans le rattachement table.colonne, deux tables portant une colonne du meme nom se confondraient")
      .toEqual(["foo.bar"]);
  });

  it("⑤ create trigger rattache le declencheur a sa table, meme ecrit sur plusieurs lignes", () => {
    const w = wirkungenAusSql("create trigger trg_foo\n  before insert or update on public.foo\n  for each row execute function foo_bf();");
    expect(w.trigger, "un trigger n'est unique que PAR TABLE en Postgres : sans la table, deux triggers de meme nom sur deux tables se confondraient")
      .toEqual(["foo.trg_foo"]);
  });

  it("⑥ create type se lit", () => {
    const w = wirkungenAusSql("create type public.mon_statut as enum ('a', 'b');");
    expect(w.typen, "sans cette forme, une migration qui ne fait que poser un enum rendrait UNBEKANNT").toEqual(["mon_statut"]);
  });

  it("⑦ un commentaire qui PARLE d'une policy n'en cree pas", () => {
    // Meme faute que celle deja gardee pour fonction/table/RLS (banc
    // v10.das-register-ist-kein-beweis.test.js, cas ②), etendue ici aux
    // cinq formes nouvelles. Sans le retrait prealable des commentaires, une
    // prose qui DECRIT une policy compterait comme si elle la posait, et un
    // fichier qui ne fait qu'en PARLER se lirait comme s'il fermait une
    // porte qu'il ne ferme pas.
    const w = wirkungenAusSql("-- create policy jamais_posee on public.imaginaire for delete using (true);\nselect 1;");
    expect(w.policies, "une ligne de commentaire ne pose jamais de policy").toEqual([]);
  });

  it("⑧ une migration dont la moitie des objets est en base rend TEILWEISE", () => {
    // Deux policies attendues, une seule en base. Sans TEILWEISE distinct de
    // NIE_GESETZT et AUSSERHALB_REGISTER, ce cas se confondrait avec l'un des
    // deux extremes et cacherait precisement l'etat le plus dangereux : une
    // migration coupee en deux, ni posee ni absente.
    const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set(), policies: new Set(["foo.p1"]) };
    const r = wirkungStand({ funktionen: [], tabellen: [], rls: [], policies: ["foo.p1", "foo.p2"] }, base);
    expect(r.stand, "une policy sur deux en base doit rendre TEILWEISE, ni NIE_GESETZT ni AUSSERHALB_REGISTER").toBe("TEILWEISE");
    expect(r.grund).toMatch(/PARTIELLE/);
  });

  it("⑨ un objet inconnu de la base rend NIE_GESETZT", () => {
    // Un index attendu, base vide. Sans NIE_GESETZT, un index jamais cree se
    // lirait comme mesure sans jamais dire qu'il manque : le vrai trou se
    // tairait.
    const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set(), indexe: new Set() };
    const r = wirkungStand({ funktionen: [], tabellen: [], rls: [], indexe: ["idx_jamais_cree"] }, base);
    expect(r.stand, "aucun index en base : NIE_GESETZT, le vrai manque").toBe("NIE_GESETZT");
  });

  it("⑩ bout en bout sur un fichier reel : sept policies en base rendent AUSSERHALB_REGISTER", () => {
    // Enchaine wirkungenAusSql puis wirkungStand sur 20260912350000, sans
    // rien inventer entre les deux. Si la chaine perdait une paire en route,
    // ce test rendrait TEILWEISE ou NIE_GESETZT au lieu du hors-registre
    // attendu, et le dirait.
    const w = wirkungenAusSql(migration("20260912350000_k5_abschluesse_folgen_ihrer_materie.sql"));
    const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set(), policies: new Set(w.policies) };
    const r = wirkungStand(w, base);
    expect(r.stand, "sept policies attendues, sept en base : posee hors registre, pas un manque").toBe("AUSSERHALB_REGISTER");
  });

  it("⑪ 20260912310000 et 340000 restent UNBEKANNT : ce sont des lignes, pas un schema", () => {
    // Ce que cette extension NE PRETEND PAS resoudre, fige ici plutot que
    // suppose. Ces deux fichiers ne posent ni fonction, ni table, ni RLS, ni
    // policy, ni index, ni colonne, ni trigger, ni type : leur effet reel
    // est un UPDATE/INSERT dans tabellen_klassen (classement pour la sortie
    // d'usine). Si ce test casse un jour, c'est que l'un des deux fichiers a
    // change de nature (il pose desormais un objet de schema), pas que la
    // lecture a regresse.
    for (const f of [
      "20260912310000_zwei_tische_wechseln_die_klasse.sql",
      "20260912340000_k4c_die_zwei_neuen_tische_bekommen_ihre_klasse.sql",
    ]) {
      const w = wirkungenAusSql(migration(f));
      const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set() };
      const r = wirkungStand(w, base);
      expect(r.stand, `${f} ne pose aucun objet de schema : UNBEKANNT est la mesure juste, pas un manque de cette fonction`).toBe("UNBEKANNT");
    }
  });
});
