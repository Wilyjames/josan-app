// ============================================================
//  M9 · 30.11.2026 · C41 — banc de 20261130170200_psa_ausgabe_signatur.sql (+ 20261130170210_psa_ausgabe_cron.sql).
//  Une PSA REMISE à un Mitarbeiter, en attente de SA signature, sous read_from["psa:ausgabe_signatur_1130"] = "an".
//  Vrai Postgres (PGlite), TOUTES les migrations, puis les droits de table par défaut de Supabase rendus APRÈS
//  la migration (pire cas : la RLS doit tenir seule).
//   ① AUS (défaut) : les portes refusent, le tick ne lit ni n'écrit rien, la commande du job non plus ;
//   ② le bureau enregistre (psa.write) ; un Mitarbeiter ne le peut pas ; contrôles ; même clé = même remise ;
//   ③ RLS : un Mitarbeiter ne voit pas la remise d'un autre ; le bureau voit tout ; personne n'écrit en direct ;
//   ④ un Mitarbeiter ne signe que la sienne, et une seule fois ;
//   ⑤ relance : J+6 → rien ; J+7 → UNE cloche ; un rejeu → une seule ; signée → rien ; sous AUS → rien ;
//   ⑥ le jour de Berlin (hiver 00:30 = 23:30Z la veille, été 01:30 = 23:30Z, le 25.10) ;
//   ⑦ droits ; notification_upsert et glocke_empfaenger inchangées ;
//   ⑧ le job : garde sans pg_cron, rejouable ; ⑨ les inverses rendent le catalogue d'avant, à l'objet près ;
//   ⑩ le client (pur + rendu) : AUS ne rend rien ; la ligne « PSA erhalten — bitte unterschreiben ».
//  ROUGE sans la migration (table et fonctions absentes), VERT avec. Comptes, noms, articles INVENTÉS.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG as MIG_DIR, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { ausgabeFehler, ausgabeInstant, ausgabeZeile, meineOffenenAusgaben, ausgabeFehlerText, PSA_AUSGABE_SCHALTER } from "../psaAusgabe.js";
import PsaAusgabeUnterschreiben from "../../ma/PsaAusgabeUnterschreiben.jsx";
import PsaAusgabeErfassen from "../components/PsaAusgabeErfassen.jsx"; import { psaAusgabeSchreibrecht } from "../psaAusgabe.js";   // M9 (30.11) : + psaAusgabeSchreibrecht (hier : le composant seul)

const MIG = "20261130170200_psa_ausgabe_signatur.sql";
const MIG_CRON = "20261130170210_psa_ausgabe_cron.sql";
const ROLLBACK = path.join(process.cwd(), "supabase", "rollback");
const INV = path.join(ROLLBACK, "20261130170200_psa_ausgabe_signatur_inverse.sql");
const INV_CRON = path.join(ROLLBACK, "20261130170210_psa_ausgabe_cron_inverse.sql");
const SCHALTER = "psa:ausgabe_signatur_1130";
const VW = "00000000-0000-4000-8000-0000001130c1";   // Verwaltung (bureau)
const GF = "00000000-0000-4000-8000-0000001130c2";   // Geschäftsführung (Leitung)
const M1 = "00000000-0000-4000-8000-0000001130c3";   // Mitarbeiter « m-1 »
const M2 = "00000000-0000-4000-8000-0000001130c4";   // Mitarbeiter « m-2 »
const EL = "00000000-0000-4000-8000-0000001130c5";   // Einsatzleitung (sans droit PSA)

let db;
const da = { mig: false, cron: false };
let katalogVor, upsertVor, empfaengerVor;
const q = async (s, p) => (await db.query(s, p)).rows;
const eins = async (s, p) => (await q(s, p))[0];

async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
async function versuch(sub, fn) {
  try { return { ok: await als(sub, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; }
}
async function schalter(an) {
  if (an) await q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
}
const anlegen = (sub, a = {}) => versuch(sub, async () => (await q(
  "select public.psa_ausgabe_anlegen($1, $2, $3, $4, $5::timestamptz, $6) r",
  [a.ma === undefined ? "m-1" : a.ma, a.artikel === undefined ? "Warnweste Klasse 2 (erfunden)" : a.artikel, a.menge === undefined ? 2 : a.menge,
    a.ref || null, a.am === undefined ? "2026-11-20T09:00:00Z" : a.am, a.ruf || null]))[0].r);
const unterschreiben = (sub, id, sid = null) => versuch(sub, async () => (await q("select public.psa_ausgabe_unterschreiben($1::uuid, $2) r", [id, sid]))[0].r);
const sehen = (sub) => als(sub, async () => (await q("select id, mitarbeiter_id from public.psa_ausgaben order by ausgegeben_am, mitarbeiter_id")));
const ticken = async (jetzt) => (await eins("select public.psa_ausgabe_erinnern_ticken($1::timestamptz) r", [jetzt])).r;
const glocken = (quelle = null) => q(`select empfaenger_id, quelle_id, typ, prioritaet::text p, titel, text, ziel, gelesen_am, zurueckgezogen_am
  from public.notifications where typ = 'psa_ausgabe' ${quelle ? "and quelle_id = $1" : ""} order by quelle_id, empfaenger_id`, quelle ? [quelle] : []);
const katalog = async () => (await eins(`select jsonb_build_object(
  'rel', (select coalesce(jsonb_agg(x order by x), '[]') from (select c.relkind::text || ':' || c.relname x from pg_class c where c.relnamespace = 'public'::regnamespace) s),
  'fn',  (select coalesce(jsonb_agg(x order by x), '[]') from (select p.oid::regprocedure::text || ':' || md5(p.prosrc) || ':' || coalesce(array_to_string(p.proacl, ','), '') x from pg_proc p where p.pronamespace = 'public'::regnamespace) s),
  'pol', (select coalesce(jsonb_agg(x order by x), '[]') from (select tablename || '.' || policyname || ':' || md5(coalesce(qual, '') || '|' || coalesce(with_check, '')) x from pg_policies where schemaname = 'public') s),
  'trg', (select coalesce(jsonb_agg(x order by x), '[]') from (select t.tgrelid::regclass::text || '.' || t.tgname x from pg_trigger t where not t.tgisinternal) s),
  'typ', (select coalesce(jsonb_agg(x order by x), '[]') from (select t.typname::text x from pg_type t where t.typnamespace = 'public'::regnamespace) s),
  'kl',  (select coalesce(jsonb_agg(x order by x), '[]') from (select k.tabelle || ':' || k.klasse x from public.tabellen_klassen k) s)) k`)).k;
const prosrc = async (sig) => (await eins(`select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)`, [sig]))?.m;
const UPSERT = "public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)";
const EMPF = "public.glocke_empfaenger(text)";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  da.mig = alle.includes(MIG); da.cron = alle.includes(MIG_CRON);
  for (const f of alle) if (f !== MIG && f !== MIG_CRON && f !== "20261130235200_psa_ausgabe_storno.sql" && f !== "20261201000100_psa_storno_glocke_sofort.sql") await spielen(db, f);   // M9 (01.12) : sans la suite 2 non plus (elle redéfinit le storno)   // M9 (30.11) : sans la suite storno (elle altère psa_ausgaben, posée APRÈS le C41 ; son banc : psa-ausgabe-storno-pglite) (hier : toutes sauf les deux du C41)
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const [id, mail, role, drole, ma, name] of [[VW, "vw@c41.test", "disposition", "verwaltung", null, "Vera Waltung"],
    [GF, "gf@c41.test", "disposition", "chefin", null, "Gerda Fuehrung"], [M1, "m1@c41.test", "mitarbeiter", null, "m-1", "Testa Muster"],
    [M2, "m2@c41.test", "mitarbeiter", null, "m-2", "Erfa Beispiel"], [EL, "el@c41.test", "disposition", "einsatzleiter", null, "Eli Leitung"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)", [id, mail, role, drole, ma, name]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  katalogVor = await katalog();
  upsertVor = await prosrc(UPSERT); empfaengerVor = await prosrc(EMPF);
  if (da.mig) await spielen(db, MIG);
  if (da.cron) { await spielen(db, MIG_CRON); await spielen(db, MIG_CRON); }   // rejouable
  await supabaseTischrechte(db);   // pire cas : les droits de table par défaut de Supabase rendus APRÈS la migration
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("C41 · remise PSA en attente de signature — serveur", () => {
  it("les deux migrations existent et se jouent", () => {
    expect(da.mig, MIG).toBe(true);
    expect(da.cron, MIG_CRON).toBe(true);
  });

  it("① AUS (défaut) : les portes refusent, le tick et la commande du job ne font rien", async () => {
    expect((await eins("select value ->> $1 v from public.app_config where key = 'read_from'", [SCHALTER])).v).toBeNull();
    const a = await anlegen(VW);
    expect(a).toMatchObject({ fehler: "42501" });
    expect(a.text).toMatch(/ausgeschaltet/);
    expect(await unterschreiben(M1, "00000000-0000-4000-8000-000000000000")).toMatchObject({ fehler: "42501", text: expect.stringMatching(/ausgeschaltet/) });
    expect(await ticken("2026-12-31T12:00:00Z")).toEqual({ lauf: "aus" });
    const job = /\$job\$([\s\S]*?)\$job\$/.exec(__anwenden(() => fs.readFileSync(path.join(MIG_DIR, MIG_CRON), "utf8")))[1];
    expect(job.trim()).toBe("select public.psa_ausgabe_erinnern_ticken(now())");
    expect(Object.values((await q(job))[0])[0]).toEqual({ lauf: "aus" });
    expect((await eins("select count(*)::int n from public.psa_ausgaben")).n).toBe(0);
    expect(await glocken()).toHaveLength(0);
  });

  it("② le bureau enregistre ; un Mitarbeiter ou l'Einsatzleitung non ; contrôles ; même clé = même remise", async () => {
    await schalter(true);
    expect((await als(VW, () => q("select public.authorize('psa.write') w")))[0].w).toBe(true);
    expect((await anlegen(M1)).fehler).toBe("42501");
    expect((await anlegen(EL)).fehler).toBe("42501");
    expect(await anlegen(VW, { am: "2099-01-01T00:00:00Z" })).toMatchObject({ fehler: "22023", text: expect.stringMatching(/Zukunft/) });
    expect(await anlegen(VW, { artikel: "  " })).toMatchObject({ fehler: "22023", text: expect.stringMatching(/Artikel/) });
    expect(await anlegen(VW, { menge: 0 })).toMatchObject({ fehler: "22023", text: expect.stringMatching(/Menge/) });
    expect(await anlegen(VW, { ma: "ma:" })).toMatchObject({ fehler: "22023", text: expect.stringMatching(/Mitarbeiter/) });
    const r1 = await anlegen(VW, { ma: "ma:m-1", ruf: "ruf-r1" });            // « ma: » se range sans préfixe
    expect(r1.ok).toMatchObject({ neu: true });
    const r1b = await anlegen(VW, { ma: "m-1", ruf: "ruf-r1", artikel: "autre" });
    expect(r1b.ok).toMatchObject({ id: r1.ok.id, neu: false });             // double clic : la même remise
    const r2 = await anlegen(VW, { ma: "m-2", artikel: "Schutzhelm (erfunden)", menge: 1 });
    expect(r2.ok.neu).toBe(true);
    const z = await q("select mitarbeiter_id, artikel_name, menge::text, ausgegeben_am, ausgegeben_von::text, unterschrieben_am from public.psa_ausgaben order by mitarbeiter_id");
    expect(z).toEqual([
      { mitarbeiter_id: "m-1", artikel_name: "Warnweste Klasse 2 (erfunden)", menge: "2", ausgegeben_am: new Date("2026-11-20T09:00:00Z"), ausgegeben_von: VW, unterschrieben_am: null },
      { mitarbeiter_id: "m-2", artikel_name: "Schutzhelm (erfunden)", menge: "1", ausgegeben_am: new Date("2026-11-20T09:00:00Z"), ausgegeben_von: VW, unterschrieben_am: null },
    ]);
  });

  it("③ RLS : un Mitarbeiter ne voit pas la remise d'un autre ; bureau et Leitung voient tout ; personne n'écrit en direct", async () => {
    expect((await sehen(M1)).map((z) => z.mitarbeiter_id)).toEqual(["m-1"]);
    expect((await sehen(M2)).map((z) => z.mitarbeiter_id)).toEqual(["m-2"]);
    expect((await sehen(VW)).map((z) => z.mitarbeiter_id)).toEqual(["m-1", "m-2"]);
    expect((await sehen(GF)).map((z) => z.mitarbeiter_id)).toEqual(["m-1", "m-2"]);
    expect(await sehen(EL)).toEqual([]);
    // les droits de table de Supabase sont rendus : seule la RLS juge
    const ins = await versuch(M1, () => q("insert into public.psa_ausgaben (mitarbeiter_id, artikel_name, menge) values ('m-1', 'x', 1)"));
    expect(ins.fehler).toBe("42501");
    const insVw = await versuch(VW, () => q("insert into public.psa_ausgaben (mitarbeiter_id, artikel_name, menge) values ('m-1', 'x', 1)"));
    expect(insVw.fehler).toBe("42501");
    const upd = await versuch(M1, () => q("update public.psa_ausgaben set unterschrieben_am = now(), unterschrieben_von = $1 returning id", [M1]));
    expect(upd.ok || []).toHaveLength(0);
    const del = await versuch(VW, () => q("delete from public.psa_ausgaben returning id"));
    expect(del.ok || []).toHaveLength(0);
    expect((await eins("select count(*)::int n, count(unterschrieben_am)::int s from public.psa_ausgaben"))).toEqual({ n: 2, s: 0 });
    const anon = await (async () => { await db.exec("set role anon"); try { return await q("select count(*) from public.psa_ausgaben"); } catch (e) { return e.code; } finally { await db.exec("reset role"); } })();
    expect(anon).toBe("42501");
  });

  it("④ un Mitarbeiter ne signe que la sienne, et une seule fois", async () => {
    const id = (ma) => eins("select id from public.psa_ausgaben where mitarbeiter_id = $1", [ma]).then((r) => r.id);
    const r2 = await id("m-2");
    expect(await unterschreiben(M1, r2)).toMatchObject({ fehler: "42501", text: expect.stringMatching(/nicht deine/) });
    expect(await unterschreiben(VW, r2)).toMatchObject({ fehler: "42501" });             // le bureau ne signe pas à sa place
    expect(await unterschreiben(M1, "00000000-0000-4000-8000-000000000000")).toMatchObject({ fehler: "42501", text: expect.stringMatching(/nicht deine/) });
    const ok = await unterschreiben(M2, r2, "s1-erfunden");
    expect(ok.ok).toMatchObject({ id: r2 });
    const nach = await eins("select unterschrieben_am, unterschrieben_von::text v, unterschrift_sid from public.psa_ausgaben where id = $1", [r2]);
    expect(nach).toMatchObject({ v: M2, unterschrift_sid: "s1-erfunden" });
    expect(nach.unterschrieben_am).toBeInstanceOf(Date);
    expect(await unterschreiben(M2, r2, "s1-autre")).toMatchObject({ fehler: "23505", text: expect.stringMatching(/schon unterschrieben/) });
    expect(await eins("select unterschrieben_am, unterschrieben_von::text v, unterschrift_sid from public.psa_ausgaben where id = $1", [r2])).toEqual(nach);   // la première reste
    expect((await eins("select count(unterschrieben_am)::int s from public.psa_ausgaben where mitarbeiter_id = 'm-1'")).s).toBe(0);
  });

  it("⑤ relance : J+6 → rien ; J+7 → UNE cloche ; rejeu → une seule ; signée → rien", async () => {
    const r1 = (await eins("select id from public.psa_ausgaben where mitarbeiter_id = 'm-1'")).id;
    const r2 = (await eins("select id from public.psa_ausgaben where mitarbeiter_id = 'm-2'")).id;
    // remise le 20.11 à 10:00 Berlin ; J+6 = 26.11 (23:30 Berlin = 22:30Z) ; J+7 = 27.11 dès 00:00 Berlin (23:00Z le 26)
    expect(await ticken("2026-11-26T22:30:00Z")).toMatchObject({ lauf: "gelaufen", faellig: 0, gesetzt: 0 });
    expect(await glocken()).toHaveLength(0);
    expect(await ticken("2026-11-26T23:30:00Z")).toMatchObject({ lauf: "gelaufen", faellig: 1, gesetzt: 1, ohne_empfaenger: 0, zurueckgezogen: 0 });
    expect(await glocken()).toEqual([{ empfaenger_id: M1, quelle_id: `psa-ausgabe:${r1}:7`, typ: "psa_ausgabe", p: "wichtig",
      titel: "PSA erhalten — bitte unterschreiben",
      text: "2 × Warnweste Klasse 2 (erfunden) am 20.11.2026 erhalten. Bitte im Profil unter „Meine Unterschriften“ unterschreiben.",
      ziel: { tab: "profil" }, gelesen_am: null, zurueckgezogen_am: null }]);
    expect(await glocken(`psa-ausgabe:${r2}:7`)).toHaveLength(0);                 // signée avant J+7 : rien
    // rejeu : une seule, même lue
    expect(await ticken("2026-11-27T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0 });
    await q("update public.notifications set gelesen_am = now() where quelle_id = $1", [`psa-ausgabe:${r1}:7`]);
    const gelesen = await glocken();
    expect(await ticken("2026-11-28T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0 });
    expect(await ticken("2026-12-15T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0 });
    expect(await glocken()).toEqual(gelesen);
    expect((await eins("select count(*)::int n from public.notifications where quelle_id like 'psa-ausgabe:%'")).n).toBe(1);
  });

  it("⑤ sous AUS → rien (une remise due n'est ni sonnée ni retirée) ; EIN à nouveau → sa cloche", async () => {
    const r3 = (await anlegen(VW, { ma: "m-2", artikel: "Gehörschutz (erfunden)", menge: 1, am: "2026-11-01T09:00:00Z" })).ok.id;
    await schalter(false);
    const vor = await glocken();
    expect(await ticken("2026-11-30T06:23:00Z")).toEqual({ lauf: "aus" });
    expect(await glocken()).toEqual(vor);
    await schalter(true);
    expect(await ticken("2026-11-30T06:23:00Z")).toMatchObject({ faellig: 2, gesetzt: 1 });
    expect((await glocken(`psa-ausgabe:${r3}:7`)).map((g) => g.empfaenger_id)).toEqual([M2]);
    // waechter_uhr aus : rien
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect(await ticken("2026-11-30T06:23:00Z")).toEqual({ lauf: "uhr_aus" });
    await q("update public.waechter_uhr set aktiv = true where id = 1");
  });

  it("⑤ signée après la cloche : la cloche se retire (jamais un DELETE), rien ne revient", async () => {
    const r1 = (await eins("select id from public.psa_ausgaben where mitarbeiter_id = 'm-1'")).id;
    expect((await unterschreiben(M1, r1)).ok).toMatchObject({ id: r1 });
    expect(await ticken("2026-11-30T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0, zurueckgezogen: 1 });
    const g = await glocken(`psa-ausgabe:${r1}:7`);
    expect(g).toHaveLength(1);
    expect(g[0].zurueckgezogen_am).toBeInstanceOf(Date);
    expect(await ticken("2026-12-01T06:23:00Z")).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    expect(await glocken(`psa-ausgabe:${r1}:7`)).toEqual(g);
  });

  it("⑥ le jour de Berlin : été (01:30 = 23:30Z), le 25.10 (bascule), une remise d'un compte sans profil", async () => {
    // été : remise le 01.07 à 00:30 Berlin (30.06 22:30Z) ; J+7 = 08.07 dès 00:00 Berlin (07.07 22:00Z)
    const s = (await anlegen(VW, { ma: "m-2", artikel: "Sommer (erfunden)", menge: 1, am: "2026-06-30T22:30:00Z" })).ok.id;
    expect(await ticken("2026-07-07T21:30:00Z")).toMatchObject({ gesetzt: 0 });                // 23:30 Berlin le 07.07
    expect(await ticken("2026-07-07T23:30:00Z")).toMatchObject({ gesetzt: 1 });                // 01:30 Berlin le 08.07
    expect((await glocken(`psa-ausgabe:${s}:7`)).map((g) => g.text)).toEqual(["1 × Sommer (erfunden) am 01.07.2026 erhalten. Bitte im Profil unter „Meine Unterschriften“ unterschreiben."]);
    // bascule : remise le 19.10 à 00:30 Berlin (CEST, 18.10 22:30Z) ; J+7 = 26.10 dès 00:00 Berlin (CET, 25.10 23:00Z)
    const b = (await anlegen(VW, { ma: "m-2", artikel: "Bascule (erfunden)", menge: 1, am: "2026-10-18T22:30:00Z" })).ok.id;
    expect(await ticken("2026-10-25T22:59:00Z")).toMatchObject({ gesetzt: 0 });
    expect(await glocken(`psa-ausgabe:${b}:7`)).toHaveLength(0);
    expect(await ticken("2026-10-25T23:00:00Z")).toMatchObject({ gesetzt: 1 });
    expect(await glocken(`psa-ausgabe:${b}:7`)).toHaveLength(1);
    // un Mitarbeiter sans compte : rien posé, compté
    await anlegen(VW, { ma: "m-ohne-konto", artikel: "Ohne (erfunden)", menge: 1, am: "2026-11-01T09:00:00Z" });
    expect(await ticken("2026-11-30T06:23:00Z")).toMatchObject({ ohne_empfaenger: 1, gesetzt: 0 });
  });

  it("⑦ droits : SECURITY DEFINER, search_path posé ; anon rien ; le tick au seul service_role ; les portes voisines inchangées", async () => {
    const recht = (sig) => eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', '${sig}', 'execute') a,
      has_function_privilege('anon', '${sig}', 'execute') n, has_function_privilege('service_role', '${sig}', 'execute') s
      from pg_proc p where p.oid = '${sig}'::regprocedure`);
    for (const [sig, a] of [["public.psa_ausgabe_anlegen(text, text, numeric, text, timestamptz, text)", true],
      ["public.psa_ausgabe_unterschreiben(uuid, text)", true], ["public.psa_ausgabe_erinnern_ticken(timestamptz)", false]]) {
      const r = await recht(sig);
      expect(r, sig).toMatchObject({ d: true, a, n: false });
      expect(String(r.c), sig).toContain("search_path=\"\"");
      if (!a) expect(r.s, sig).toBe(true);
    }
    const t = await eins(`select has_table_privilege('anon', 'public.psa_ausgaben', 'select') ns, c.relrowsecurity rls
      from pg_class c where c.oid = 'public.psa_ausgaben'::regclass`);
    expect(t).toEqual({ ns: false, rls: true });
    expect((await q("select policyname, cmd from pg_policies where tablename = 'psa_ausgaben'"))).toEqual([{ policyname: "psa_ausgaben_select", cmd: "SELECT" }]);
    expect(await q("select klasse from public.tabellen_klassen where tabelle = 'psa_ausgaben'")).toEqual([{ klasse: "betrieb" }]);   // sa classe : la sortie d'usine la vide
    expect(await prosrc(UPSERT)).toBe(upsertVor);
    expect(await prosrc(EMPF)).toBe(empfaengerVor);
    const text = fs.readFileSync(path.join(MIG_DIR, MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(text).not.toMatch(/function\s+public\.notification_upsert/);
    expect(text).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|function)\b/i);
    expect(text).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|app:stammdaten/i);
  });

  it("⑧ le job : sans pg_cron, la migration se joue (deux fois) et ne pose rien ; la commande passe par le tick", async () => {
    const s = fs.readFileSync(path.join(MIG_DIR, MIG_CRON), "utf8");
    expect(s).toMatch(/cron\.unschedule\('psa-ausgabe-erinnern'\)/);
    expect(s).toMatch(/cron\.schedule\('psa-ausgabe-erinnern', '23 6 \* \* \*'/);
    expect(s).toMatch(/extname = 'pg_cron'/);
    const job = () => q("select jobname, schedule, btrim(command) command from cron.job where jobname = 'psa-ausgabe-erinnern'");
    expect(await job()).toEqual([]);                                   // pg_cron absent (PGlite) : rien posé
    // pg_cron présent (la doublure du décor, plus un unschedule de banc) : deux passes → UN job ; l'inverse le retire
    await db.exec(`create or replace function cron.unschedule(job_name text) returns boolean language sql as $$
      delete from cron.job where jobname = job_name returning true $$`);
    const mitCron = (t) => t.replaceAll("exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')", "true");
    await db.exec(mitCron(s)); await db.exec(mitCron(s));
    expect(await job()).toEqual([{ jobname: "psa-ausgabe-erinnern", schedule: "23 6 * * *", command: "select public.psa_ausgabe_erinnern_ticken(now())" }]);
    const inv = fs.readFileSync(INV_CRON, "utf8");
    expect(mitCron(inv)).not.toBe(inv);
    await db.exec(mitCron(inv)); await db.exec(mitCron(inv));
    expect(await job()).toEqual([]);
  });

  it("⑨ les inverses rendent le catalogue d'avant, à l'objet près (et se rejouent)", async () => {
    expect(await katalog()).not.toEqual(katalogVor);
    // M9 (30.11) : avec des remises posées, l'inverse refuse et ne touche à rien (hier : DROP TABLE emportait les remises)
    expect(await q("select count(*)::int > 0 n from public.psa_ausgaben")).toEqual([{ n: true }]);
    const vorRefus = await katalog();
    await expect(db.exec(__anwenden(() => fs.readFileSync(INV, "utf8")))).rejects.toThrow(/inverse refusé/);
    expect(await katalog()).toEqual(vorRefus);
    await db.exec("delete from public.psa_ausgaben");   // décor du banc : la coordination a tranché, table vide
    for (const f of [INV_CRON, INV, INV_CRON, INV]) await db.exec(__anwenden(() => fs.readFileSync(f, "utf8")));
    expect(await katalog()).toEqual(katalogVor);
    const inv = fs.readFileSync(INV, "utf8").replace(/--[^\n]*/g, "");
    expect([...inv.matchAll(/drop\s+(\w+)\s+if\s+exists\s+([\w.]+)/gi)].map((m) => `${m[1].toLowerCase()} ${m[2]}`)).toEqual([
      "function public.psa_ausgabe_erinnern_ticken", "function public.psa_ausgabe_unterschreiben",
      "function public.psa_ausgabe_anlegen", "table public.psa_ausgaben"]);
  });
});

describe("C41 · le client", () => {
  const Z = (extra) => ({ id: "a1", mitarbeiter_id: "m-1", artikel_name: "Warnweste (erfunden)", menge: 2, ausgegeben_am: "2026-11-19T23:30:00Z", unterschrieben_am: null, ...extra });

  it("la clé est celle que lit le serveur", () => {
    expect(PSA_AUSGABE_SCHALTER).toBe(SCHALTER);
    expect(fs.readFileSync(path.join(MIG_DIR, MIG), "utf8")).toContain(`value ->> '${SCHALTER}' = 'an'`);
  });

  it("le formulaire du bureau : fautes dites avant l'appel ; le jour choisi → l'instant", () => {
    expect(ausgabeFehler({}, "2026-11-30").map((f) => f.feld)).toEqual(["mitarbeiterId", "artikelName", "menge"]);
    expect(ausgabeFehler({ mitarbeiterId: "ma:m-1", artikelName: "Helm", menge: "1,5", datum: "2026-11-30" }, "2026-11-30")).toEqual([]);
    expect(ausgabeFehler({ mitarbeiterId: "m-1", artikelName: "Helm", menge: "1", datum: "2026-12-01" }, "2026-11-30").map((f) => f.feld)).toEqual(["datum"]);
    expect(ausgabeFehler({ mitarbeiterId: "m-1", artikelName: "Helm", menge: "1", datum: "kaputt" }, "2026-11-30").map((f) => f.text)).toEqual(["Ausgabedatum ungültig"]);
    expect(ausgabeInstant("2026-11-30", "2026-11-30")).toBeNull();
    expect(ausgabeInstant("", "2026-11-30")).toBeNull();
    expect(ausgabeInstant("2026-11-20", "2026-11-30")).toBe("2026-11-20T10:00:00.000Z");
  });

  it("la ligne : le jour de Berlin (hiver 00:30 = 23:30Z la veille, été 01:30 = 23:30Z, un jour seul inchangé, un illisible)", () => {
    expect(ausgabeZeile(Z()).ausgegebenText).toBe("20.11.2026");
    expect(ausgabeZeile(Z()).ausgegebenTag).toBe("2026-11-20");
    expect(ausgabeZeile(Z({ ausgegeben_am: "2026-07-07T23:30:00Z" })).ausgegebenTag).toBe("2026-07-08");
    expect(ausgabeZeile(Z({ ausgegeben_am: "2026-10-25T23:00:00Z" })).ausgegebenTag).toBe("2026-10-26");
    expect(ausgabeZeile(Z({ ausgegeben_am: "2026-10-25T22:59:00Z" })).ausgegebenTag).toBe("2026-10-25");
    expect(ausgabeZeile(Z({ ausgegeben_am: "2026-11-20" })).ausgegebenTag).toBe("2026-11-20");
    expect(ausgabeZeile(Z({ ausgegeben_am: "2026-11-19T23:30:00" })).ausgegebenTag).toBe("2026-11-20");   // sans fuseau : lu en UTC
    expect(ausgabeZeile(Z({ ausgegeben_am: "kaputt" }))).toMatchObject({ ausgegebenTag: "", ausgegebenText: "—" });
    expect(ausgabeZeile(Z()).titel).toBe("2 × Warnweste (erfunden)");
  });

  it("le Mitarbeiter ne voit que SES remises non signées ; les refus se disent", () => {
    const zeilen = [Z(), Z({ id: "a2", mitarbeiter_id: "m-2" }), Z({ id: "a3", unterschrieben_am: "2026-11-21T08:00:00Z" })];
    expect(meineOffenenAusgaben(zeilen, "ma:m-1").map((z) => z.id)).toEqual(["a1"]);
    expect(meineOffenenAusgaben(zeilen, "")).toEqual([]);
    expect(meineOffenenAusgaben(null, "m-1")).toEqual([]);
    expect(ausgabeFehlerText(new Error("PSA-Ausgabe: schon unterschrieben"))).toBe("Schon unterschrieben.");
    expect(ausgabeFehlerText(new Error("PSA-Ausgabe ist ausgeschaltet"))).toBe("PSA-Ausgabe ist ausgeschaltet.");
  });

  it("AUS : rien rendu, rien lu ; EIN : « PSA erhalten — bitte unterschreiben » et le bouton", () => {
    let gelesen = 0;
    const lesen = async () => { gelesen++; return []; };
    expect(renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, lesen }))).toBe("");   // la carte des interrupteurs n'est pas chargée : AUS
    expect(renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: [{ id: "m-1", name: "Testa Muster" }], lesen }))).toBe("");
    expect(gelesen).toBe(0);
    const html = renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: [Z(), Z({ id: "a2", mitarbeiter_id: "m-2" })] }));
    expect(html).toContain("PSA erhalten — bitte unterschreiben");
    expect(html).toContain("2 × Warnweste (erfunden)");
    expect(html).toContain("20.11.2026");
    expect(html).toContain('data-anker="ma-profil.psa-ausgabe.unterschreiben"');
    expect(html.match(/ma-profil\.psa-ausgabe\.zeile/g)).toHaveLength(1);
    expect(renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: [Z({ unterschrieben_am: "2026-11-21T08:00:00Z" })] }))).toBe("");
    const buero = renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: [{ id: "m-1", name: "Testa Muster" }], an: true, darfSchreiben: true,
      start: [Z(), Z({ id: "a3", unterschrieben_am: "2026-11-21T08:00:00Z" })] }));   // M9 (30.11) : darfSchreiben (hier : sans)
    expect(buero).toContain('data-anker="verwaltung-psa-ausgabe-anlegen"');
    // M9 (30.11) : un lecteur (psa.select sans psa.write) voit la liste, pas le bouton « Ausgabe »
    const leser = renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: [{ id: "m-1", name: "Testa Muster" }], an: true, darfSchreiben: false,
      start: [Z()] }));
    expect(leser).toContain("PSA-AUSGABE AN MITARBEITER");
    expect(leser).toContain("Testa Muster");
    expect(leser).not.toContain("verwaltung-psa-ausgabe-anlegen");
    expect(psaAusgabeSchreibrecht("verwaltung")).toBe(true);
    // 23.12 (A3) : les profils de l'écran, pas les noms du serveur
    for (const r of ["chefin", "master"]) expect(psaAusgabeSchreibrecht(r)).toBe(true);
    for (const r of ["qm", "statistiker", "teamleiter", "material", "materialwirtschaft", "geschaeftsfuehrung", "mitarbeiter"]) expect(psaAusgabeSchreibrecht(r)).toBe(false);
    expect(buero).toContain("PSA-AUSGABE AN MITARBEITER");
    expect(buero).toContain("Testa Muster");
    expect(buero.match(/data-offen="ja"/g)).toHaveLength(1);
    expect(buero.match(/data-offen="nein"/g)).toHaveLength(1);
  });
});
