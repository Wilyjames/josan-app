// ============================================================
//  Z1 · LA MIGRATION `zeitbefunde`, SOUS UN VRAI POSTGRESQL (PGlite).
//  29.09.2026 · update 17, clause 226 ; fondation F3 du concept (Wortlaut 219).
//
//  POURQUOI UN BANC DE BASE ET PAS UNE LECTURE DE TEXTE. Une migration se
//  relit très bien et se trompe quand même : un `check` mal écrit passe la
//  relecture et laisse entrer « vielleicht » dans la présence, un index oublié
//  laisse naître deux Befunde pour un seul homme, une policy dont la fonction
//  n'existe pas fait tomber la migration au premier monde. [[migrations-le-
//  registre-ment]] : on juge par l'EFFET dans le schéma, jamais par le journal
//  ni par le texte.
//
//  CE QUI EST MESURÉ :
//   ① la table naît, avec ses colonnes et son unicité par IDENTITÉ (F1) ;
//   ② ses gardes tiennent : `praesenz` et `durchfuehrung` refusent un mot
//      inconnu, la forme de la clé est vérifiée, et un Befund sans `sid` NI
//      `tag` n'existe pas ;
//   ③ la classe `betrieb` est posée avec sa clé source — sans quoi la
//      sauvegarde ne prendrait pas la journée et la sortie d'usine la
//      laisserait survivre (les deux contraires de la doctrine du 41bis) ;
//   ④ les droits sont EXACTEMENT ceux de la matrice JS (clause 226), traduits
//      dans le vocabulaire du serveur — deux listes qui divergent, c'est une
//      décision appliquée à moitié ;
//   ⑤ les policies existent et passent par `authorize` ;
//   ⑥ REJOUÉE, elle ne lève pas et ne duplique rien (reprise après coupure,
//      staging puis production, `db-apply.mjs` qui déroule tout le dossier).
//
//  LA MIGRATION N'EST APPLIQUÉE SUR AUCUN MONDE : ce banc monte un Postgres
//  en mémoire, et rien d'autre. Le fichier SQL est LU dans
//  `supabase/migrations/` — si quelqu'un le change, ce banc suit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { PRAESENZ_STATUS, DURCH_STATUS } from "../logic.js";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const DATEI = "20260929011000_zeitbefunde_tabelle_und_klasse.sql";
const SQL = fs.readFileSync(path.join(MIG, DATEI), "utf8");

/** Le vocabulaire du serveur pour les six profils de la clause 226.
 *  C'est la SEULE traduction ; le reste se lit dans la matrice JS. */
const SERVER_ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung",
  teamleiter: "teamleiter", einsatzleiter: "einsatzleiter", lohn: "lohn",
  lnb: "ln_manager" };

let db;
const spalten = async (tabelle) => (await db.query(`
  select column_name from information_schema.columns
   where table_schema = 'public' and table_name = $1
   order by column_name`, [tabelle])).rows.map((r) => r.column_name);

beforeAll(async () => {
  db = new PGlite();
  // ------------------------------------------------------------
  //  LE DÉCOR. Les vraies tables traînent avec elles la moitié du schéma : on
  //  garde d'elles ce que la migration TOUCHE — leur clé, l'enum des rôles, le
  //  catalogue des classes, et `authorize`, dont les policies dépendent.
  //
  //  ET LE DÉCOR EST COMPLET, SA CLASSE COMPRISE : la migration vérifie
  //  elle-même qu'aucune table du schéma ne reste sans classe. Un décor
  //  incomplet ferait rougir ce banc sur le décor et non sur la livraison —
  //  un faux rouge est aussi coûteux qu'un faux vert.
  // ------------------------------------------------------------
  await db.exec(`
    create type public.rolle as enum (
      'administrator','geschaeftsfuehrung','teamleiter','einsatzplaner','einsatzleiter',
      'statistiker','kraftstoff','fuhrpark','verwaltung','lohn','materialwirtschaft',
      'ln_manager','mitarbeiter');
    create table public.profiles (id uuid primary key default gen_random_uuid());
    create table public.mitarbeiter (id uuid primary key default gen_random_uuid());
    create table public.schichten (id uuid primary key default gen_random_uuid());
    create table public.role_permissions (
      rolle public.rolle not null, permission text not null,
      primary key (rolle, permission));
    create table public.tabellen_klassen (
      tabelle text primary key,
      klasse text not null check (klasse in ('referenz','betrieb','gemischt','system')),
      begruendung text not null,
      quelle_key text,
      ordnung int not null default 0,
      geaendert_am timestamptz not null default now());
    insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
      ('profiles','system','decor du banc'),
      ('mitarbeiter','gemischt','decor du banc'),
      ('schichten','betrieb','decor du banc'),
      ('role_permissions','referenz','decor du banc'),
      ('tabellen_klassen','system','decor du banc');
    create or replace function public.authorize(p text) returns boolean
      language sql stable as $$ select exists (
        select 1 from public.role_permissions
         where permission = p
           and rolle::text = coalesce(current_setting('josan.rolle', true), '')) $$;
    create role authenticated;
    create role anon;`);
}, 120000);

afterAll(async () => { if (db) await db.close(); });

describe("Z1 · la migration, avant et après", () => {
  it("AVANT : il n'existe aucun endroit pour la journée d'un homme", async () => {
    const r = await db.query(`select to_regclass('public.zeitbefunde') as t`);
    expect(r.rows[0].t, "les quatre magasins KV sont encore seuls").toBeNull();
  });

  it("① première application : la table naît avec ses colonnes", async () => {
    await db.exec(SQL);
    const s = await spalten("zeitbefunde");
    for (const c of ["befund_schluessel", "sid", "tag", "ma_schluessel", "ma_name",
      "woche_tag", "block_idx", "tag_idx", "pos_idx",
      "praesenz", "praesenz_grund", "praesenz_quelle",
      "ist_von", "ist_bis", "ist_pause", "ist_abgleich", "ist_quelle",
      "durchfuehrung", "durchfuehrung_grund", "durchfuehrung_notiz", "durchfuehrung_quelle",
      "abwesenheit_art", "abwesenheit_von", "abwesenheit_bis", "abwesenheit_antrag",
      "korrekturen", "klaerung_ref"]) {
      expect(s, `« ${c} » manque au Zeitbefund`).toContain(c);
    }
    // LE PLAN N'EST PAS ICI, et c'est la fondation F2 : il vit dans
    // `schichten`, cette table porte le BEFUND. Une copie du plan ici en
    // ferait une seconde autorité qui divergerait au premier déplacement.
    for (const c of ["plan_von", "plan_bis", "plan_funktion", "geplant_von"]) {
      expect(s, `« ${c} » : le plan n'a rien à faire dans le Befund`).not.toContain(c);
    }
  });

  it("① l'unicité porte sur l'IDENTITÉ (F1), pas sur la position dans un bloc", async () => {
    const cle = "s:sid-erfunden-1|p:nora falkenbach";
    await db.query(`insert into public.zeitbefunde
      (befund_schluessel, sid, tag, ma_schluessel, ma_name, woche_tag, block_idx, tag_idx, pos_idx)
      values ($1, 'sid-erfunden-1', '2026-09-21', 'nora falkenbach', 'Nora Falkenbach',
              '21.09-27.09.26', 0, 0, 0)`, [cle]);
    // Le MÊME homme, la MÊME Schicht, DÉPLACÉE dans un autre Kasten : un seul
    // Befund. C'est tout l'intérêt du `sid` (F1).
    await expect(db.query(`insert into public.zeitbefunde
      (befund_schluessel, sid, tag, ma_schluessel, ma_name, woche_tag, block_idx, tag_idx, pos_idx)
      values ($1, 'sid-erfunden-1', '2026-09-21', 'nora falkenbach', 'Nora Falkenbach',
              '21.09-27.09.26', 3, 0, 1)`, [cle])).rejects.toThrow();
  });

  it("① la valeur d'ignorance est `offen` — et c'est le DÉFAUT du schéma", async () => {
    const r = await db.query(`select praesenz, durchfuehrung, korrekturen
      from public.zeitbefunde where befund_schluessel = $1`,
    ["s:sid-erfunden-1|p:nora falkenbach"]);
    expect(r.rows[0].praesenz, "un magasin muet ne dit jamais « anwesend »").toBe("offen");
    expect(r.rows[0].durchfuehrung).toBe("offen");
    // `[]` = personne n'a corrigé. Ce n'est pas `null`, et ce n'est pas rien.
    expect(r.rows[0].korrekturen).toEqual([]);
  });
});

describe("Z1 ② les gardes du schéma tiennent", () => {
  const poser = (champs, valeurs) => db.query(
    `insert into public.zeitbefunde (befund_schluessel, ma_schluessel, ma_name, ${champs.join(", ")})
     values ($1, 'x', 'X (erfunden)', ${champs.map((_, i) => `$${i + 2}`).join(", ")})`,
    valeurs);

  it("un mot inconnu n'entre ni dans la présence ni dans le constat", async () => {
    await expect(poser(["sid", "praesenz"], ["s:a|p:b", "sid-a", "vielleicht"])).rejects.toThrow();
    await expect(poser(["sid", "durchfuehrung"], ["s:c|p:d", "sid-c", "halb"])).rejects.toThrow();
  });

  it("les trois mots du schéma sont EXACTEMENT ceux du module JS", () => {
    const code = SQL.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    for (const w of PRAESENZ_STATUS) expect(code, `« ${w} » est dans le check`).toContain(`'${w}'`);
    for (const w of DURCH_STATUS) expect(code, `« ${w} » est dans le check`).toContain(`'${w}'`);
  });

  it("une identité vide n'existe pas : ni `sid`, ni `tag`, et l'insertion tombe", async () => {
    await expect(poser(["praesenz"], ["s:e|p:f", "offen"])).rejects.toThrow();
  });

  it("une clé de forme inconnue est refusée — on ne range pas ce qu'on ne saura pas relire", async () => {
    await expect(poser(["sid"], ["n importe quoi", "sid-g"])).rejects.toThrow();
    // …et les deux formes légitimes passent (Schicht, et jour sans Schicht).
    await poser(["sid"], ["s:sid-h|p:tomasz wierzbicki", "sid-h"]);
    await poser(["tag"], ["t:2026-09-23|p:tomasz wierzbicki", "2026-09-23"]);
  });
});

describe("Z1 ③ la classe, et la clé dont la table est la copie", () => {
  it("`betrieb`, avec `state:zeitbefunde` pour source", async () => {
    const r = await db.query(`select klasse, quelle_key from public.tabellen_klassen
      where tabelle = 'zeitbefunde'`);
    expect(r.rows).toHaveLength(1);
    // `betrieb` : la journée part à la sortie d'usine ET entre dans la
    // sauvegarde. Sous `system` elle aurait fait les deux contraires.
    expect(r.rows[0].klasse).toBe("betrieb");
    expect(r.rows[0].quelle_key).toBe("state:zeitbefunde");
  });

  it("la clé est NOMMÉE par cette migration — la garde ④ de wache2", () => {
    expect(SQL, "sans ce nom, la sortie d'usine viderait une clé que rien ne déclare")
      .toContain("state:zeitbefunde");
  });
});

describe("Z1 ④ les droits du serveur disent la même chose que la matrice JS", () => {
  it("écrire : EXACTEMENT les six profils de la clause 226, traduits", async () => {
    const attendu = SCHREIB_BEREICHE.zeitbefund.standard.map((d) => SERVER_ROLLE[d]).sort();
    expect(attendu, "chaque profil de la matrice a son rôle serveur").not.toContain(undefined);
    const r = await db.query(`select rolle::text as rolle from public.role_permissions
      where permission = 'zeitbefund.write' order by 1`);
    expect(r.rows.map((x) => x.rolle)).toEqual(attendu);
  });

  it("lire est plus large qu'écrire — et jamais l'inverse", async () => {
    const lire = (await db.query(`select rolle::text as r from public.role_permissions
      where permission = 'zeitbefund.select'`)).rows.map((x) => x.r);
    const ecrire = (await db.query(`select rolle::text as r from public.role_permissions
      where permission = 'zeitbefund.write'`)).rows.map((x) => x.r);
    for (const r of ecrire) expect(lire, `${r} écrit mais ne lit pas`).toContain(r);
    expect(lire.length).toBeGreaterThan(ecrire.length);
  });

  it("le Sakra n'est pas ici : ses bornes vivent à la porte de l'application", async () => {
    const r = await db.query(`select count(*)::int as n from public.role_permissions
      where permission like 'zeitbefund.%' and rolle = 'mitarbeiter'`);
    expect(r.rows[0].n, "lui ouvrir la table lui ouvrirait toutes les journées").toBe(0);
  });

  it("`durchfuehrung.write` n'a PAS été élargi au passage", async () => {
    const r = await db.query(`select count(*)::int as n from public.role_permissions
      where permission = 'durchfuehrung.write'`);
    expect(r.rows[0].n, "un droit large pour un besoin étroit : jamais").toBe(0);
  });
});

describe("Z1 ⑤ les policies passent par `authorize`, et elles décident vraiment", () => {
  it("les deux policies existent, sur `authorize`", async () => {
    const r = await db.query(`select policyname, qual, with_check from pg_policies
      where schemaname = 'public' and tablename = 'zeitbefunde' order by policyname`);
    expect(r.rows.map((x) => x.policyname)).toEqual(["zeitbefunde_schreiben", "zeitbefunde_select"]);
    expect(r.rows[0].qual).toContain("zeitbefund.write");
    expect(r.rows[0].with_check).toContain("zeitbefund.write");
    expect(r.rows[1].qual).toContain("zeitbefund.select");
  });

  it("RLS est armée sur la table", async () => {
    const r = await db.query(`select relrowsecurity from pg_class
      where oid = 'public.zeitbefunde'::regclass`);
    expect(r.rows[0].relrowsecurity).toBe(true);
  });

  it("MESURÉ : la Lohnbuchhaltung écrit, la Verwaltung lit sans écrire", async () => {
    // `authorize` du décor lit le rôle de la session : on joue les deux.
    await db.exec(`grant usage on schema public to authenticated;
      grant select, insert, update, delete on public.zeitbefunde to authenticated;
      grant select on public.role_permissions to authenticated;`);
    const alsRolle = async (rolle, sql, params) => {
      await db.exec(`set local role authenticated`);
      await db.query(`select set_config('josan.rolle', $1, true)`, [rolle]);
      return db.query(sql, params);
    };
    await db.exec("begin");
    await alsRolle("lohn", `insert into public.zeitbefunde
      (befund_schluessel, sid, ma_schluessel, ma_name)
      values ('s:sid-rls|p:selin aydemir', 'sid-rls', 'selin aydemir', 'Selin Aydemir (erfunden)')`);
    await db.exec("commit");
    await db.exec("begin");
    await expect(alsRolle("verwaltung", `insert into public.zeitbefunde
      (befund_schluessel, sid, ma_schluessel, ma_name)
      values ('s:sid-rls2|p:selin aydemir', 'sid-rls2', 'selin aydemir', 'Selin Aydemir (erfunden)')`),
    "la Verwaltung n'écrit pas la journée d'un homme").rejects.toThrow();
    await db.exec("rollback");
    // …et elle la LIT : le droit de regarder est plus large que celui d'écrire.
    await db.exec("begin");
    const r = await alsRolle("verwaltung",
      `select count(*)::int as n from public.zeitbefunde where sid = 'sid-rls'`);
    expect(r.rows[0].n).toBe(1);
    await db.exec("rollback");
  });
});

describe("Z1 ⑥ rejouée, elle ne lève pas et ne duplique rien", () => {
  it("seconde application : même schéma, mêmes droits, une seule ligne de classe", async () => {
    const avantSpalten = await spalten("zeitbefunde");
    const zeilen = (await db.query(`select count(*)::int as n from public.zeitbefunde`)).rows[0].n;
    await db.exec(SQL);
    expect(await spalten("zeitbefunde")).toEqual(avantSpalten);
    expect((await db.query(`select count(*)::int as n from public.zeitbefunde`)).rows[0].n,
      "aucune ligne n'a été touchée").toBe(zeilen);
    const k = await db.query(`select count(*)::int as n from public.tabellen_klassen
      where tabelle = 'zeitbefunde'`);
    expect(k.rows[0].n).toBe(1);
    const d = await db.query(`select count(*)::int as n from public.role_permissions
      where permission = 'zeitbefund.write'`);
    expect(d.rows[0].n).toBe(6);
  });
});
