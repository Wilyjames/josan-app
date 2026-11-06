// LOT glocke-droits (B.glocke, 07.11.2026) — NON-RÉGRESSION de la liste fermée
// (migration 20261107170000) : chaque appelant légitime MA→collègue recensé passe,
// avec SON ziel et sa priorité ; la Dispo et l'adresse propre ne changent pas.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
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

const MA_A = "11111111-1111-4111-8111-111111111111";
const MA_B = "22222222-2222-4222-8222-222222222222";
const DISPO = "dddddddd-3333-4333-8333-333333333333";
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
    ${block(R35, "glocke_empfaenger")}
    ${block(R35, "glocke_profile_des_kontos")}
    ${SENDEN}
    insert into public.mitarbeiter values ('${MUA}','m01','Anton',null), ('${MUB}','m02','Bert',null);
    insert into public.profiles (id, role, drole, mitarbeiter_id, mitarbeiter_uuid) values
      ('${MA_A}','mitarbeiter','mitarbeiter','m01','${MUA}'), ('${MA_B}','mitarbeiter','mitarbeiter','m02','${MUB}'),
      ('${DISPO}','disposition','disposition',null,null);
  `);
});

const als = async (uid, liste) => {
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
  return db.query(`select public.glocke_senden($1::jsonb) as r`, [JSON.stringify(liste)]);
};
const zeile = async (quelle) => (await db.query(
  `select typ, prioritaet::text as prio, ziel, absender_id from public.notifications where quelle_id = $1`, [quelle])).rows;

// Les appelants recensés (fichier:ligne au 06.11, base a1f95e4a4), payload tel que l'app l'écrit.
const LEGITIM = [
  ["antraege:443 tausch_anfrage", "tausch_anfrage", "wichtig", { tab: "antr" }],
  ["antraege:483 tausch_kollege", "tausch_kollege", "info", { tab: "antr" }],
  ["antraege:1089 tausch_zurueckgezogen", "tausch_zurueckgezogen", "info", { tab: "antr" }],
  ["fahrgemeinschaft:636 bestaetigt", "fahrgemeinschaft_bestaetigt", "wichtig", { view: "plan" }],
  ["fahrgemeinschaft:640 geaendert", "fahrgemeinschaft_geaendert", "wichtig", { view: "plan" }],
  ["fahrgemeinschaft:949 bestaetigung_aufgehoben", "fahrgemeinschaft_bestaetigung_aufgehoben", "wichtig", { view: "plan" }],
  ["fahrgemeinschaft:1478 fahrer_ausgefallen", "fahrgemeinschaft_fahrer_ausgefallen", "wichtig", { view: "plan" }],
  ["fahrgemeinschaft:1268 empfang", "fahrgemeinschaft_empfang", "info", { view: "fahrgemeinschaft" }],
  ["chat:1048 privater Faden", "chat_nachricht", "wichtig", { tab: "chat" }],
  ["maMeldung:43 Notfall an den Sakra", "ma_notfall", "kritisch", { view: "msgs" }],
];

describe("glocke-droits · les envois MA→collègue de l'app passent", () => {
  for (const [wo, typ, prio, ziel] of LEGITIM) {
    it(wo, async () => {
      const id = "nr:" + typ;
      await als(MA_A, [{ id, an: "ma:m02", typ, prioritaet: prio, titel: "T " + typ, text: "x", ziel }]);
      expect(await zeile(id)).toEqual([{ typ, prio, ziel, absender_id: MA_A }]);
    });
  }
});

describe("glocke-droits · vers un collègue, le TYPE fixe le ziel et kritisch reste au Notfall", () => {
  it("un ziel forgé est remplacé par celui du type", async () => {
    await als(MA_A, [{ id: "z1", an: "ma:m02", typ: "tausch_anfrage", prioritaet: "wichtig", titel: "t", ziel: { view: "lohn" } }]);
    expect((await zeile("z1"))[0].ziel).toEqual({ tab: "antr" });
  });
  it("une cloche sans ziel reçoit celui du type", async () => {
    await als(MA_A, [{ id: "z2", an: "ma:m02", typ: "chat_nachricht", titel: "t" }]);
    expect((await zeile("z2"))[0].ziel).toEqual({ tab: "chat" });
  });
  it("kritisch hors Notfall devient wichtig", async () => {
    await als(MA_A, [{ id: "p1", an: "ma:m02", typ: "fahrgemeinschaft_geaendert", prioritaet: "kritisch", titel: "t" }]);
    expect((await zeile("p1"))[0].prio).toBe("wichtig");
  });
  it("mitteilung et anschlag restent refusés vers un collègue", async () => {
    for (const typ of ["mitteilung", "anschlag"])
      await expect(als(MA_A, [{ id: "r-" + typ, an: "ma:m02", typ, titel: "t" }])).rejects.toThrow(/Keine Berechtigung/);
  });
  it("un typ hors liste (ma_problem) vers un collègue est refusé", async () => {
    await expect(als(MA_A, [{ id: "r-p", an: "ma:m02", typ: "ma_problem", titel: "t" }])).rejects.toThrow(/Keine Berechtigung/);
  });
});

describe("glocke-droits · rien ne change hors du cas MA→collègue", () => {
  it("la Dispo écrit toujours n'importe quel typ kritisch à un salarié, son ziel intact", async () => {
    await als(DISPO, [{ id: "d1", an: "ma:m02", typ: "lohn_freigabe", prioritaet: "kritisch", titel: "t", ziel: { view: "lohn" } }]);
    expect(await zeile("d1")).toEqual([{ typ: "lohn_freigabe", prio: "kritisch", ziel: { view: "lohn" }, absender_id: DISPO }]);
  });
  it("le salarié s'écrit à lui-même n'importe quel typ, kritisch et ziel intacts", async () => {
    await als(MA_A, [{ id: "s1", an: "ma:m01", typ: "erinnerung_eigen", prioritaet: "kritisch", titel: "t", ziel: { view: "lohn" } }]);
    expect(await zeile("s1")).toEqual([{ typ: "erinnerung_eigen", prio: "kritisch", ziel: { view: "lohn" }, absender_id: MA_A }]);
  });
});
