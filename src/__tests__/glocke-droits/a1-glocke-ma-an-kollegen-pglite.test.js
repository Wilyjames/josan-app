// AUDIT-NOTIFICATIONS · A1 — un salarié pousse une cloche RÉDIGÉE PAR LUI à un
// collègue (typ libre, kritisch), contre QCM E1 « Salarié seulement vers la
// Dispo et vers lui-même ». ROUGE attendu sur a1f95e4a4.
// Copié de origin/coord/audit-notifications:bancs/ (C.aud-notif) par B.glocke ; seule la source de
// glocke_senden change : la dernière migration qui la définit.
import { describe, it, expect, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const lies = (f) => fs.readFileSync(path.join(MIG, f), "utf8");
const block = (src, name) => {
  const i = src.indexOf("create or replace function public." + name + "(");
  const j = src.indexOf("$$;", src.indexOf("$$", src.indexOf(" as $$", i) + 5) - 2);
  return src.slice(i, src.indexOf("$$;", i + 10) + 3);
};
const blockEnd = (src, name) => { // corps plpgsql "end $$;"
  const i = src.indexOf("create or replace function public." + name + "(");
  return src.slice(i, src.indexOf("end $$;", i) + 7);
};
const R35 = lies("20261029180800_r35_ma_konto_ohne_dispo_marke.sql");
// B.glocke 07.11 : la DERNIÈRE définition de glocke_senden (la prod d'abord, ensuite le correctif du lot).
const LETZTE = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
  .filter((f) => lies(f).includes("create or replace function public.glocke_senden(")).pop();
const SENDEN = blockEnd(lies(LETZTE), "glocke_senden");
// …et ses helpers serveur (Sachverhalt), quand la migration en porte.
const HELFER = (() => { const t = lies(LETZTE); const i = t.indexOf("-- ① HELFER"); return i < 0 ? "" : t.slice(i, t.indexOf("revoke all on function public.glocke_planzelle_person", i)); })();

const MA_A = "11111111-1111-4111-8111-111111111111";
const MA_B = "22222222-2222-4222-8222-222222222222";
const MUA = "aaaaaaaa-1111-4111-8111-111111111111";
const MUB = "bbbbbbbb-2222-4222-8222-222222222222";

let db;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create type public.notification_prioritaet as enum ('info','wichtig','kritisch');
    create table public.mitarbeiter (id uuid primary key, source_key text, name text, deleted_at timestamptz);
    create table public.profiles (id uuid primary key, role text, aktiv boolean default true, drole text,
      droles text[], mitarbeiter_id text, mitarbeiter_uuid uuid);
    create table public.notifications (id uuid primary key default gen_random_uuid(), empfaenger_id uuid, an text,
      typ text, prioritaet public.notification_prioritaet, titel text, text text, ziel jsonb, deadline timestamptz,
      daten jsonb, quelle_id text, absender_id uuid, created_at timestamptz default now(), gelesen_am timestamptz,
      bestaetigt_am timestamptz, abgelehnt_am timestamptz, ablehnung_grund text, zurueckgezogen_am timestamptz,
      push_gesendet_am timestamptz, push_ergebnis text, push_versuche int, push_naechster_versuch timestamptz,
      push_beansprucht_bis timestamptz, push_rest uuid[]);
    create unique index on public.notifications (empfaenger_id, quelle_id) where quelle_id is not null;
    create function public.eigene_mitarbeiter_id() returns uuid language sql stable as $$
      select p.mitarbeiter_uuid from public.profiles p where p.id = auth.uid() $$;
    create function public.ma_von_source(p_key text) returns uuid language sql stable as $$
      select m.id from public.mitarbeiter m where m.source_key = p_key $$;
    create table public.app_state (key text primary key, value text, updated_at timestamptz default now());
    create function public.kv_json(p_key text) returns jsonb language sql stable as $$
      select case when nullif(btrim(a.value), '') is null then null else a.value::jsonb end from public.app_state a where a.key = p_key $$;
    ${HELFER}
    ${block(R35, "glocke_empfaenger")}
    ${block(R35, "glocke_profile_des_kontos")}
    ${SENDEN}
    insert into public.mitarbeiter values ('${MUA}','m01','Anton',null), ('${MUB}','m02','Bert',null);
    insert into public.profiles (id, role, drole, mitarbeiter_id, mitarbeiter_uuid) values
      ('${MA_A}','mitarbeiter','mitarbeiter','m01','${MUA}'), ('${MA_B}','mitarbeiter','mitarbeiter','m02','${MUB}');
  `);
});

const alsA = async (liste) => {
  await db.exec(`select set_config('request.jwt.claim.sub', '${MA_A}', false)`);
  return db.query(`select public.glocke_senden($1::jsonb) as r`, [JSON.stringify(liste)]);
};

describe("A1 · E1 : un salarié n'écrit pas une cloche de sa plume à un collègue", () => {
  it("un salarié qui envoie une 'lohn_freigabe' kritisch inventée à un collègue est refusé", async () => {
    let refus = null;
    try {
      await alsA([{ an: "ma:m02", typ: "lohn_freigabe", prioritaet: "kritisch",
        titel: "Lohn gesperrt — sofort im Büro melden", text: "erfunden", ziel: { view: "lohn" } }]);
    } catch (e) { refus = e; }
    const { rows } = await db.query(`select typ, prioritaet::text, absender_id from public.notifications where empfaenger_id = $1`, [MA_B]);
    // ROUGE sur la prod : la ligne existe, poussée au téléphone de B
    expect({ refus: !!refus, lignes: rows.length }).toEqual({ refus: true, lignes: 0 });
  });
});
