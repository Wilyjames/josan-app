// ============================================================
//  05.09.2026 · DÉCISION n°20 — LE TIROIR QUI MANQUAIT AU SCHÉMA, ET LA
//  MIGRATION QUI L'OUVRE. Banc sous VRAI PostgreSQL (PGlite, en mémoire).
//
//  LA DÉCISION (ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 20, ≠ reco) :
//  « Pünktlichkeit — PROPOSITION PUIS DÉCISION HUMAINE : `puenktlichkeit`
//  quitte AUTO_QUELLEN, la note ne bouge qu'après un OK humain. »
//
//  CE QUE LE SCHÉMA RENDAIT IMPOSSIBLE. `public.ma_bewertung_ereignisse` (p5,
//  l. 352) porte des POINTS DE NOTE, et son trigger `trg_50_recalc` recalcule
//  `mitarbeiter.zuverlaessigkeit` à CHAQUE écriture. Y ranger un retard non
//  encore décidé, c'est faire descendre la note à l'instant du pointage — la
//  signature d'échec de S65 (« la note tombe à 96 AVANT toute décision
//  humaine »). Il n'existait aucune table pour un CONSTAT en attente.
//
//  CE QUE CE BANC MESURE, ET POURQUOI DEUX FOIS :
//   ① le TEXTE : la migration ouvre des TIROIRS, pas des droits — aucun grant,
//     aucune policy, aucune ligne déplacée, et surtout AUCUN trigger sur la
//     table neuve (un trigger y remettrait le recalcul automatique que la
//     décision retire) ;
//   ② l'EFFET sur une vraie base : la table existe, une proposition s'y écrit
//     SANS toucher `zuverlaessigkeit`, et le même check-in ne s'y écrit pas
//     deux fois ;
//   ③ la DOUBLE APPLICATION : une migration se rejoue (reprise après coupure,
//     staging puis prod, `db-apply.mjs` qui déroule tout le dossier). Rejouée,
//     elle ne doit ni lever ni dupliquer.
//
//  RIEN N'EST RECOPIÉ : les fichiers SQL sont lus dans `supabase/migrations/`.
//  Si quelqu'un les change, ce banc suit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { AUTO_QUELLEN, VORSCHLAG_STATUS } from "../logic.js";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const lies = (n) => fs.readFileSync(path.join(MIG, n), "utf8");

const P5 = "20260718400000_p5_dokumente_kosten_notation_todos.sql";
const E20 = "20260905150000_e20_noten_vorschlag_vor_der_note.sql";
const E20_SQL = lies(E20);

/** L'enum des sources de note, prélevé dans SA migration d'origine — pas
 *  recopié ici. C'est le décor de départ. */
function geburtDerQuelle() {
  const m = lies(P5).match(
    /do \$\$ begin\s*create type public\.bewertung_quelle as enum \([\s\S]*?\);[\s\S]*?end \$\$;/);
  if (!m) throw new Error("p5 ne déclare plus public.bewertung_quelle — ce banc a perdu son décor");
  return m[0];
}

let db;
const spalten = async (tabelle) => (await db.query(`
  select column_name from information_schema.columns
   where table_schema = 'public' and table_name = $1
   order by column_name`, [tabelle])).rows.map((r) => r.column_name);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create schema if not exists public;`);
  await db.exec(geburtDerQuelle());
  // Le décor minimal des tables RÉFÉRENCÉES. Les vraies (`mitarbeiter`,
  // `profiles`, `stellungnahmen`, `ma_bewertung_ereignisse`) traînent avec
  // elles la moitié du schéma : on garde d'elles ce que la migration touche —
  // leur clé, et pour `mitarbeiter` la colonne que la décision protège.
  await db.exec(`
    create table public.profiles (id uuid primary key default gen_random_uuid());
    create table public.mitarbeiter (
      id uuid primary key default gen_random_uuid(),
      zuverlaessigkeit numeric not null default 100);
    create table public.stellungnahmen (id uuid primary key default gen_random_uuid());
    create table public.ma_bewertung_ereignisse (
      id uuid primary key default gen_random_uuid(),
      mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
      quelle public.bewertung_quelle not null,
      delta numeric not null default 0,
      ref_id uuid,
      created_at timestamptz not null default now());`);
  // Le trigger de p5, réduit à ce qu'il fait ici : la note SUIT les points.
  // C'est lui qui rend la décision 20 mesurable — s'il se déclenchait sur une
  // proposition, la note bougerait sans décision.
  await db.exec(`
    create function public.recalc() returns trigger language plpgsql as $$
    begin
      update public.mitarbeiter m
         set zuverlaessigkeit = 100 + coalesce((
               select sum(e.delta) from public.ma_bewertung_ereignisse e
                where e.mitarbeiter_id = m.id), 0)
       where m.id = coalesce(new.mitarbeiter_id, old.mitarbeiter_id);
      return new;
    end $$;
    create trigger trg_50_recalc after insert or update or delete
      on public.ma_bewertung_ereignisse
      for each row execute function public.recalc();`);
}, 60000);

afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  ① LE TEXTE — ce que la migration promet de ne PAS faire.
// ------------------------------------------------------------
describe("décision 20 ① la migration ouvre des tiroirs, pas des droits", () => {
  // Le texte est plein de commentaires qui NOMMENT ces mots pour dire qu'ils
  // sont écartés : on ne mesure donc que le SQL exécutable.
  const code = E20_SQL.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");

  it("elle crée les deux tables, sous la forme idempotente", () => {
    expect(code).toMatch(/create table if not exists public\.ma_noten_vorschlaege/);
    expect(code).toMatch(/create table if not exists public\.stellungnahme_antworten/);
    expect(code).toMatch(/create type public\.notenvorschlag_status as enum/);
    expect(code, "chaque index se pose aussi en `if not exists`")
      .not.toMatch(/create (unique )?index (?!if not exists)/);
  });

  it("… et elle ne touche NI droit, NI policy, NI ligne existante", () => {
    for (const verboten of [/\bgrant\b/i, /\bcreate policy\b/i, /\balter policy\b/i,
      /\bupdate\s+public\./i, /\bdelete\s+from\b/i, /\binsert\s+into\b/i,
      /\balter table\b/i, /\bdrop\s+(table|trigger|type)\b/i]) {
      expect(code, `un tiroir neuf n'écrit pas ${verboten}`).not.toMatch(verboten);
    }
  });

  it("LE POINT DE LA DÉCISION : aucun trigger sur la table des propositions", () => {
    // Un trigger de recalcul ici remettrait exactement ce que la décision 20
    // retire à la machine : la note qui bouge sans qu'un homme ait tranché.
    expect(code, "aucun trigger n'est créé par cette migration")
      .not.toMatch(/\bcreate trigger\b/i);
    expect(code, "…et elle ne touche pas celui de p5")
      .not.toMatch(/trg_50_recalc/);
  });

  it("le miroir JS dit la même chose que le schéma", () => {
    // Les trois états de l'enum SQL sont ceux de `logic.js` — deux listes qui
    // divergent, c'est une décision appliquée à moitié.
    for (const w of VORSCHLAG_STATUS) expect(code, `« ${w} » est dans l'enum`).toContain(`'${w}'`);
    expect(AUTO_QUELLEN, "et la ponctualité a bien quitté les sources objectives")
      .not.toContain("puenktlichkeit");
  });
});

// ------------------------------------------------------------
//  ② + ③ L'EFFET, ET LE REJEU.
// ------------------------------------------------------------
describe("décision 20 ② la base : un constat qui ne coûte rien, tant que personne n'a tranché", () => {
  it("AVANT la migration, il n'existe aucun endroit pour un constat non décidé", async () => {
    const r = await db.query(`select to_regclass('public.ma_noten_vorschlaege') as t`);
    expect(r.rows[0].t, "l'état dénoncé par S65 : tout point écrit fait bouger la note").toBeNull();
  });

  it("première application : les deux tables existent, avec leurs colonnes", async () => {
    await db.exec(E20_SQL);
    const v = await spalten("ma_noten_vorschlaege");
    for (const c of ["status", "delta", "minuten_verspaetung", "baustelle", "am",
      "entschieden_von", "entschieden_am", "begruendung", "ereignis_id"]) {
      expect(v, `« ${c} » manque au constat`).toContain(c);
    }
    const a = await spalten("stellungnahme_antworten");
    for (const c of ["text", "sprache", "beantwortet_am", "erfasst_am", "erfasst_von"]) {
      expect(a, `« ${c} » manque à la réponse`).toContain(c);
    }
  });

  it("LA DÉCISION, MESURÉE : une proposition n'abaisse PAS la note", async () => {
    const ma = (await db.query(
      `insert into public.mitarbeiter default values returning id`)).rows[0].id;
    const ref = "11111111-1111-4111-8111-111111111111";
    await db.query(`
      insert into public.ma_noten_vorschlaege
        (mitarbeiter_id, quelle, delta, minuten_verspaetung, ref_tabelle, ref_id, status)
      values ($1, 'puenktlichkeit', -5, 38, 'checkins', $2, 'vorgeschlagen')`, [ma, ref]);
    const n = await db.query(`select zuverlaessigkeit from public.mitarbeiter where id = $1`, [ma]);
    expect(Number(n.rows[0].zuverlaessigkeit), "la note n'a pas bougé d'un point").toBe(100);

    // …et c'est la DÉCISION qui la fait bouger, par la table des points.
    const e = (await db.query(`
      insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta, ref_id)
      values ($1, 'puenktlichkeit', -5, $2) returning id`, [ma, ref])).rows[0].id;
    await db.query(`
      update public.ma_noten_vorschlaege
         set status = 'angenommen', begruendung = 'Kein Nachweis', ereignis_id = $2
       where mitarbeiter_id = $1`, [ma, e]);
    const n2 = await db.query(`select zuverlaessigkeit from public.mitarbeiter where id = $1`, [ma]);
    expect(Number(n2.rows[0].zuverlaessigkeit), "MAINTENANT, et seulement maintenant").toBe(95);
  });

  it("le même check-in ne fait pas DEUX propositions (l'index unique partiel)", async () => {
    const ma = (await db.query(
      `insert into public.mitarbeiter default values returning id`)).rows[0].id;
    const ref = "22222222-2222-4222-8222-222222222222";
    const pose = () => db.query(`
      insert into public.ma_noten_vorschlaege (mitarbeiter_id, quelle, delta, ref_id)
      values ($1, 'puenktlichkeit', -5, $2)`, [ma, ref]);
    await pose();
    await expect(pose(), "un pointage rejoué ne se propose pas deux fois").rejects.toBeTruthy();
    // …mais une proposition SANS référence (posée à la main) n'a rien à opposer.
    const ohne = () => db.query(`
      insert into public.ma_noten_vorschlaege (mitarbeiter_id, quelle, delta)
      values ($1, 'manuell', -3)`, [ma]);
    await expect(ohne()).resolves.toBeTruthy();
    await expect(ohne(), "l'index est partiel : il ne bride que ce qui a une référence")
      .resolves.toBeTruthy();
  });

  it("la réponse d'un homme est UNE par affaire — la seconde remplace, elle n'empile pas", async () => {
    const st = (await db.query(
      `insert into public.stellungnahmen default values returning id`)).rows[0].id;
    const ma = (await db.query(
      `insert into public.mitarbeiter default values returning id`)).rows[0].id;
    await db.query(`
      insert into public.stellungnahme_antworten (stellungnahme_id, mitarbeiter_id, text, sprache)
      values ($1, $2, 'Pociąg z Hanau odwołany', 'pl')`, [st, ma]);
    await expect(db.query(`
      insert into public.stellungnahme_antworten (stellungnahme_id, mitarbeiter_id, text)
      values ($1, $2, 'zweite Fassung')`, [st, ma])).rejects.toBeTruthy();
  });

  it("DOUBLE APPLICATION — rejouée, la migration ne lève rien et ne double rien", async () => {
    const vorher = (await db.query(
      `select count(*)::int as n from public.ma_noten_vorschlaege`)).rows[0].n;
    await expect(db.exec(E20_SQL),
      "une migration se rejoue : reprise, staging puis prod, db-apply.mjs").resolves.toBeTruthy();
    const nachher = (await db.query(
      `select count(*)::int as n from public.ma_noten_vorschlaege`)).rows[0].n;
    expect(nachher, "aucune ligne perdue, aucune ajoutée").toBe(vorher);
    const w = (await db.query(`
      select e.enumlabel as w from pg_enum e join pg_type t on t.oid = e.enumtypid
       where t.typname = 'notenvorschlag_status' order by e.enumsortorder`)).rows.map((r) => r.w);
    expect(w, "trois états, pas six").toEqual(["vorgeschlagen", "angenommen", "abgelehnt"]);
  });
});
