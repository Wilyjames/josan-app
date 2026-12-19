// LOT glocke-droits (B.glocke, 07.11.2026) — DÉCISION A : vers ma:<x>, un salarié n'écrit
// que sur un Sachverhalt que le SERVEUR lit (Tausch, même Fahrgemeinschaft, Sakra du jour,
// fil privé de la même Schicht), et le serveur rédige titre et texte. Un cas par appelant
// légitime recensé (passe), son jumeau sans Sachverhalt (refusé), et rien ne change hors
// du cas MA→collègue.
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
// …et ses helpers serveur (Sachverhalt). 30.11 (triage) : la dernière glocke_senden (20261123190000, garde
// « Auferstehung ») ne les porte plus dans son fichier — elle les APPELLE. On prend donc le bloc HELFER de la
// dernière migration qui en porte un, puis la DERNIÈRE définition de chaque helper qu'une migration plus récente
// redéfinit (20261121030000 : glocke_kollegen_sachverhalt) : le monde est celui de la tête, ni plus ni moins.
const ALLE = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const MIT_HELFER = ALLE.filter((f) => lies(f).includes("-- ① HELFER")).pop();
const HELFER = (() => {
  const t = lies(MIT_HELFER); const i = t.indexOf("-- ① HELFER");
  let h = t.slice(i, t.indexOf("revoke all on function public.glocke_planzelle_person", i));
  for (const name of [...h.matchAll(/create or replace function public\.([a-z_]+)\(/g)].map((m) => m[1])) {
    const spaeter = ALLE.filter((f) => f > MIT_HELFER && lies(f).includes("create or replace function public." + name + "(")).pop();
    if (spaeter) h += "\n" + blockEnd(lies(spaeter), name) + "\n";
  }
  return h;
})();

const MA_A = "11111111-1111-4111-8111-111111111111";
const MA_B = "22222222-2222-4222-8222-222222222222";
const MA_C = "33333333-3333-4333-8333-333333333333";
const DISPO = "dddddddd-3333-4333-8333-333333333333";
const MUC = "cccccccc-3333-4333-8333-333333333333";
const MUA = "aaaaaaaa-1111-4111-8111-111111111111";
const MUB = "bbbbbbbb-2222-4222-8222-222222222222";

// --- les Sachverhalte, tels que l'app les range dans le magasin -----------------
const berlin = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
const HEUTE = berlin(new Date());
const wt = (new Date(HEUTE + "T12:00:00Z").getUTCDay() + 6) % 7;            // 0 = lundi
const MONTAG = berlin(new Date(Date.parse(HEUTE + "T12:00:00Z") - wt * 864e5));
const zeile = (zelle) => Array.from({ length: 7 }, (_, d) => (d === wt ? zelle : ["", "", "", ""]));
const WOCHE = { tag: "KW-TEST", monday: new Date(MONTAG + "T00:00:00+01:00").toISOString(), blocks: [
  { a: "", t: Array(7).fill("BS Nord"), p: [zeile(["150 SA", "Bert", "", "", "m02", ""]), zeile(["300 SAS", "Anton", "", "", "m01", ""]),
    zeile(["300 SAS", "Emil", "", "", "m05", ""])] },
  { a: "", t: Array(7).fill("BS Süd"), p: [zeile(["300 SAS", "Carl", "", "", "m03", ""]), zeile(["150 SA", "Dora", "", "", "m04", ""])] },
] };
const KONV = `d_s_kw-test_b0_t${wt}_anton__bert`;
const ANTRAEGE = { antraege: [
  { id: "t1", typ: "tausch", mitarbeiterId: "m01", zielMitarbeiterId: "m02", status: "kollege", name: "Anton", schichtRef: { label: "Mo · BS Nord" } },
  { id: "t2", typ: "tausch", mitarbeiterId: "m02", zielMitarbeiterId: "m01", status: "beantragt", kollegeAntwort: "nein", kollegeGrund: "krank", name: "Bert" },
  { id: "t3", typ: "tausch", mitarbeiterId: "m01", zielMitarbeiterId: "m02", status: "entfallen", name: "Anton" },
] };
const FGN = { fahrgemeinschaften: [
  { id: "fg1", fahrer: { maId: "m02", name: "Bert" }, mitfahrer: [{ maId: "m01", name: "Anton" }], baustelle: "BS Nord", datum: "2026-11-09" },
  { id: "fg2", fahrer: { maId: "m01", name: "Anton" }, mitfahrer: [], baustelle: "BS West", datum: "2026-11-10" },
] };
const FAHRTEN = { fahrten: [{ id: "f1", fahrer: { maId: "m02" }, mitfahrer: [{ maId: "m01" }], baustelle: "BS Nord", datum: "2026-11-09" }] };
const q = (o) => "'" + JSON.stringify(o).replace(/'/g, "''") + "'";
const SACHVERHALT = `insert into public.app_state (key, value) values
  ('state:sonstige_antraege', ${q(ANTRAEGE)}), ('state:fahrgemeinschaften', ${q(FGN)}),
  ('state:fahrgemeinschaft', ${q(FAHRTEN)}), ('plan:week:KW-TEST', ${q(WOCHE)});`;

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
    create table public.app_config (key text primary key, value jsonb);   -- lu par glocke_senden (read_from, 20261121130000 et 20261123190000) : absent = AUS
    create function public.kv_json(p_key text) returns jsonb language sql stable as $$
      select case when nullif(btrim(a.value), '') is null then null else a.value::jsonb end from public.app_state a where a.key = p_key $$;
    ${HELFER}
    ${block(R35, "glocke_empfaenger")}
    ${block(R35, "glocke_profile_des_kontos")}
    ${SENDEN}
    insert into public.mitarbeiter values ('${MUA}','m01','Anton',null), ('${MUB}','m02','Bert',null), ('${MUC}','m03','Carl',null);
    ${SACHVERHALT}
    insert into public.profiles (id, role, drole, mitarbeiter_id, mitarbeiter_uuid) values
      ('${MA_A}','mitarbeiter','mitarbeiter','m01','${MUA}'), ('${MA_B}','mitarbeiter','mitarbeiter','m02','${MUB}'),
      ('${MA_C}','mitarbeiter','mitarbeiter','m03','${MUC}'), ('${DISPO}','disposition','disposition',null,null);
  `);
});

const als = async (uid, liste) => {
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
  return db.query(`select public.glocke_senden($1::jsonb) as r`, [JSON.stringify(liste)]);
};
const zeileVon = async (quelle) => (await db.query(
  `select typ, prioritaet::text as prio, titel, text, ziel, absender_id from public.notifications where quelle_id = $1`, [quelle])).rows;
const FORGE = { titel: "Lohn gesperrt — sofort im Büro melden", text: "erfunden", prioritaet: "kritisch", ziel: { view: "lohn" } };

// [appelant (fichier:ligne, base a1f95e4a4), quelle_id, typ, attendu]
const LEGITIM = [
  ["antraege:443 tausch_anfrage", "tausch-anfrage:t1", "tausch_anfrage",
    { prio: "wichtig", titel: "Schichttausch — deine Zusage fehlt", text: "Anton möchte mit dir tauschen · Mo · BS Nord", ziel: { tab: "antr" } }],
  ["antraege:483 tausch_kollege", "tausch-kollege:t2", "tausch_kollege",
    { prio: "wichtig", titel: "Dein Kollege sagt ab", text: "Begründung: krank", ziel: { tab: "antr" } }],
  ["antraege:1089 tausch_zurueckgezogen", "tausch-zurueckgezogen:t3", "tausch_zurueckgezogen",
    { prio: "info", titel: "Schichttausch zurückgezogen", text: "Anton hat die Anfrage zurückgezogen", ziel: { tab: "antr" } }],
  ["fahrgemeinschaft:640 meldeTeilnehmer (sans id)", null, "fahrgemeinschaft_bestaetigt",
    { prio: "wichtig", titel: "Fahrgemeinschaft bestätigt", text: "Anton · BS Nord am 2026-11-09", ziel: { view: "plan" } }],
  ["fahrgemeinschaft:1268 empfang", "fg-empfang:f1:Anton", "fahrgemeinschaft_empfang",
    { prio: "info", titel: "Mitfahrer bestätigt", text: "Anton · BS Nord am 2026-11-09", ziel: { view: "fahrgemeinschaft" } }],
  ["fahrgemeinschaft:1478 fahrer_ausgefallen", "fg-ausfall:fg1:m02", "fahrgemeinschaft_fahrer_ausgefallen",
    { prio: "wichtig", titel: "Fahrgemeinschaft: Fahrer ausgefallen", text: "Anton · BS Nord am 2026-11-09", ziel: { view: "plan" } }],
  ["fahrgemeinschaft:1716 fahrer abgelöst", "fg-fahrer-abgeloest:fg2:m02", "fahrgemeinschaft_geaendert",
    { prio: "wichtig", titel: "Fahrgemeinschaft geändert", text: "Anton · BS West am 2026-11-10", ziel: { view: "plan" } }],
  ["chat:1048 fil privé de la même Schicht", `chat:${KONV}:msg1:ma:m02`, "chat_nachricht",
    { prio: "wichtig", titel: "Neue Nachricht: Anton", text: "Anton hat dir im Schicht-Chat geschrieben.", ziel: { tab: "chat" } }],
  ["maMeldung:43 Notfall an den Sakra des Tages", "ma-meldung:n1:ma:m02", "ma_notfall",
    { prio: "kritisch", titel: "🚨 Notfall-Standort", text: "Anton: erfunden", ziel: { view: "msgs" } }],
];

describe("glocke-droits · un Sachverhalt lu par le serveur : la cloche part, rédigée par le serveur", () => {
  for (const [wo, id, typ, soll] of LEGITIM) {
    it(wo, async () => {
      await als(MA_A, [{ ...(id ? { id } : {}), an: "ma:m02", typ, ...FORGE }]);
      const rows = id ? await zeileVon(id)
        : (await db.query(`select typ, prioritaet::text as prio, titel, text, ziel, absender_id from public.notifications where typ = $1`, [typ])).rows;
      expect(rows).toEqual([{ typ, ...soll, absender_id: MA_A }]);
    });
  }
});

// Les mêmes gestes, sans le Sachverhalt : refusés, rien n'est écrit.
const OHNE = [
  ["tausch_anfrage vers un tiers (m03)", "ma:m03", "tausch-anfrage:t1", "tausch_anfrage"],
  ["tausch_anfrage sans id", "ma:m02", null, "tausch_anfrage"],
  ["tausch_anfrage sur un Antrag qui n'attend plus le collègue (t3)", "ma:m02", "tausch-anfrage:t3", "tausch_anfrage"],
  ["tausch_kollege sur un Antrag dont il n'est pas le collègue (t1)", "ma:m02", "tausch-kollege:t1", "tausch_kollege"],
  ["fahrgemeinschaft vers un tiers hors FG", "ma:m03", null, "fahrgemeinschaft_geaendert"],
  ["fahrgemeinschaft sur une FG nommée où le destinataire n'est pas", "ma:m02", "fg-ausfall:fg2:m02", "fahrgemeinschaft_fahrer_ausgefallen"],
  ["ma_notfall vers un collègue qui n'est pas Sakra de sa Schicht (m03)", "ma:m03", "ma-meldung:n2:ma:m03", "ma_notfall"],
  ["ma_notfall vers le Sakra d'une AUTRE Schicht (m04)", "ma:m04", "ma-meldung:n3:ma:m04", "ma_notfall"],
  ["ma_notfall vers un collègue de sa Schicht qui n'est pas Sakra (m05)", "ma:m05", "ma-meldung:n4:ma:m05", "ma_notfall"],
  ["chat_nachricht vers un tiers hors Schicht", "ma:m03", `chat:${KONV}:msg2:ma:m03`, "chat_nachricht"],
  ["chat_nachricht d'un fil d'une Schicht où l'émetteur n'est pas (b1)", "ma:m04", `chat:d_s_kw-test_b1_t${wt}_anton__dora:m4:ma:m04`, "chat_nachricht"],
  ["chat_nachricht d'un fil d'un autre jour", "ma:m02", `chat:d_s_kw-test_b0_t${(wt + 1) % 7}_anton__bert:m3:ma:m02`, "chat_nachricht"],
  ["ma_problem vers un collègue", "ma:m02", "ma-meldung:p1:ma:m02", "ma_problem"],
  ["mitteilung vers un collègue", "ma:m02", "x1", "mitteilung"],
];
describe("glocke-droits · sans Sachverhalt lu par le serveur : refus, aucune ligne", () => {
  for (const [wo, an, id, typ] of OHNE) {
    it(wo, async () => {
      const vor = (await db.query(`select count(*)::int n from public.notifications`)).rows[0].n;
      await expect(als(MA_A, [{ ...(id ? { id } : {}), an, typ, ...FORGE }])).rejects.toThrow(/Keine Berechtigung/);
      expect((await db.query(`select count(*)::int n from public.notifications`)).rows[0].n).toBe(vor);
    });
  }
});

describe("glocke-droits · rien ne change hors du cas MA→collègue", () => {
  it("la Dispo écrit toujours son texte, kritisch et son ziel, à un salarié", async () => {
    await als(DISPO, [{ id: "d1", an: "ma:m02", typ: "lohn_freigabe", ...FORGE }]);
    expect(await zeileVon("d1")).toEqual([{ typ: "lohn_freigabe", prio: "kritisch", titel: FORGE.titel, text: "erfunden", ziel: { view: "lohn" }, absender_id: DISPO }]);
  });
  it("le salarié s'écrit à lui-même, son texte intact", async () => {
    await als(MA_A, [{ id: "s1", an: "ma:m01", typ: "erinnerung_eigen", ...FORGE }]);
    expect(await zeileVon("s1")).toEqual([{ typ: "erinnerung_eigen", prio: "kritisch", titel: FORGE.titel, text: "erfunden", ziel: { view: "lohn" }, absender_id: MA_A }]);
  });
});
