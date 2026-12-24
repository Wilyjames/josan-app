// G1 (24.12.2026) · la sauvegarde revient en entier, et quelqu'un est prévenu si elle rate. Toutes les migrations, monde inventé.
//  ① la copie extérieure : un journal réparti sur plusieurs mois passe (morceau par morceau), sans ligne perdue ni double ; la remise en flux
//    rend chaque table et chaque compteur ; une ligne changée dans le SQL → tout est annulé ;
//  ② une table lourde est contrôlée par sa somme : même somme dans un autre ordre, autre somme pour un octet ;
//  ③ base vidée → scripts/sicherung/notfall-innen.sql : comptes, droits, réglages, tables, ancien magasin et ses copies par ligne ;
//  ④ l'abgleich : montre sans écrire, n'efface rien, refuse les tables de saisie avant wiederherstellung_tabellen ;
//  ⑤ le contrôle du matin : photo absente, trop grosse, en erreur, table sans classe, copie extérieure arrêtée ; une Glocke par jour, aux seuls
//    comptes qui portent « config.write » ; photo entière → rien ;
//  ⑥ konten-zurueck.sql : même id, jamais un compte existant ; ⑦ droits ; ⑧ le retour, puis de nouveau l'aller.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { nachtTabellen } from "../../../workers/sicherung/src/tabellen.js";
import { schluesselpaarErzeugen } from "../../../scripts/sicherung/hybrid.mjs";
import { wiederherstellungsStrom } from "../../../scripts/sicherung/wiederherstellen.mjs";

const DIR = "supabase/migrations", NAME = "20261224005900_sicherung_kommt_zurueck_1224";
const MIG = fs.readFileSync(`${DIR}/${NAME}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const ADMIN = "00000000-0000-4000-8000-0000000000a1", GF = "00000000-0000-4000-8000-0000000000a2", MA = "00000000-0000-4000-8000-0000000000a3";
let db;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => (await q(s, p))[0];
const alsRobot = async (s, p = []) => { await db.exec("set role sicherung_robot"); try { return await q(s, p); } finally { await db.exec("reset role"); } };
const transaktion = async (fn) => { await db.exec("begin isolation level repeatable read read only"); try { const r = await fn(alsRobot); await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); throw e; } };
const imKreis = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const abdruck = async () => {
  const a = {};
  for (const { t } of await q("select t from public.sicherung_export_tabellen() t")) a[t] = (await eins("select public.sicherung_tabelle_summe($1) s", [t])).s;
  for (const s of (await eins("select public.sicherung_export_plan() p")).p.sequenzen) a[s.name] = `${s.wert}/${s.gerufen}`;
  return a;
};
const leeren = async () => { await db.exec("set session_replication_role = replica"); for (const { t } of await q("select t from public.sicherung_export_tabellen() t")) await db.exec(`delete from public."${t}"`); await db.exec("set session_replication_role = origin"); };
function fach() {
  const o = new Map();
  return { o, head: async (k) => (o.has(k) ? { customMetadata: o.get(k).meta } : null), put: async (k, b, opt) => { o.set(k, { b: new Uint8Array(b), meta: opt?.customMetadata || {} }); },
    get: async (k) => { const x = o.get(k); return x ? { customMetadata: x.meta, body: new Blob([x.b]).stream(), arrayBuffer: async () => x.b.buffer.slice(x.b.byteOffset, x.b.byteOffset + x.b.length) } : null; },
    createMultipartUpload: async (k) => { const t = []; return { uploadPart: async (nr, w) => { t[nr - 1] = new Uint8Array(w); return { partNumber: nr, etag: `${nr}` }; }, complete: async () => { o.set(k, { b: new Uint8Array(await new Blob(t).arrayBuffer()), meta: {} }); }, abort: async () => {} }; } };
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(DIR)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  for (const [id, mail, role, drole, rolle] of [[ADMIN, "admin@bank.test", "disposition", "master", "administrator"], [GF, "gf@bank.test", "disposition", "chefin", "geschaeftsfuehrung"], [MA, "ma@bank.test", "mitarbeiter", null, "mitarbeiter"]]) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, rolle, aktiv) values ($1, $2, $3, $4, $5, true) on conflict (id) do update set email = excluded.email, role = excluded.role, drole = excluded.drole, rolle = excluded.rolle, aktiv = true", [id, mail, role, drole, rolle]);
  }
  await q("insert into public.app_state (key, value) values ('state:hinweise', $1), ('state:g1_bank', '{\"ä\":\"Zeile\\nzwei\"}')", [JSON.stringify([{ id: "h1", text: "Erfunden" }])]);
  await q("update public.ln_mail_einstellungen set geaendert_am = now() - interval '9 days'").catch(() => {});
  // un journal de quatre mois : mêmes ctid dans quatre morceaux
  const sp = (await q("select attname from pg_attribute where attrelid = 'public.event_log'::regclass and attnum > 0 and not attisdropped")).map((x) => x.attname);
  const zeit = sp.find((x) => ["created_at", "am", "ts", "zeit", "at"].includes(x));
  const v = await eins("select * from public.event_log order by id limit 1");
  expect(zeit && v, "event_log").toBeTruthy();
  const rest = sp.filter((x) => x !== "id" && x !== zeit).map((x) => `"${x}"`).join(", ");
  await db.exec("set session_replication_role = replica");
  await db.exec(`insert into public.event_log ("${zeit}", ${rest}) select d, ${rest} from (select * from public.event_log order by id limit 1) e cross join generate_series(timestamptz '2026-09-02', timestamptz '2026-12-20', interval '2 hours') d`);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("G1 · la copie extérieure", () => {
  it("① un journal de plusieurs mois passe et revient, compteurs compris ; un écart annule tout", async () => {
    expect(Number((await eins("select count(distinct tableoid) n from public.event_log")).n)).toBeGreaterThan(2);
    const paar = await schluesselpaarErzeugen(), f = fach();
    const r = await nachtTabellen({ abfrage: alsRobot, transaktion, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date(), scheibe: 20000 });
    expect(r.bestaetigt).toBe(1);
    const vor = await abdruck(), m = JSON.parse(new TextDecoder().decode(f.o.get(r.taeglich.manifest).b)), teile = [];
    const info = await wiederherstellungsStrom(m, { body: new Blob([f.o.get(r.taeglich.daten).b]).stream() }, paar.privat, (t) => { teile.push(t); });
    expect(info.tabellen).toBe(r.tabellen);
    expect(Math.max(...teile.map((t) => t.length))).toBeLessThan(2_000_000);          // jamais une table entière dans un ordre
    const sql = teile.join("");
    await leeren(); await db.exec("select setval('public.dokumente_kopf_zug', 1, false)");
    await expect(db.exec(sql.replace("Erfunden", "Verändert"))).rejects.toThrow(/Abdrücke weichen ab/); await db.exec("rollback");
    await db.exec(sql);
    expect(await abdruck()).toEqual(vor);
  }, 300000);
  it("② la somme ne dépend pas de l'ordre, un octet la change", async () => imKreis(async () => {
    const s = async () => (await eins("select public.sicherung_tabelle_summe('app_state') s")).s;
    const a = await s(); await db.exec("update public.app_state set value = value where key = 'state:hinweise'");
    expect((await s()).anzahl).toBe(a.anzahl);
    const b = await s(); await db.exec("set session_replication_role = replica; create temp table w as select * from public.app_state order by key desc; delete from public.app_state; insert into public.app_state select * from w");
    expect(await s()).toEqual(b);
    await db.exec("update public.app_state set value = value || ' ' where key = 'state:g1_bank'"); expect((await s()).summe).not.toBe(b.summe);
  }));
});

describe("G1 · la photo de nuit", () => {
  const notfall = (id, mail = "admin@bank.test") => fs.readFileSync("scripts/sicherung/notfall-innen.sql", "utf8").replace("00000000-0000-0000-0000-000000000000", id).replace("adresse@der.person", mail);
  it("③ ④ base vidée → un seul fichier remet tout ; l'abgleich montre, n'efface rien, garde la porte des tables", async () => {
    const id = (await eins("select public.sicherung_taeglich('2027-01-02') r")).r.sicherung_id;
    const saisie = (await q("select tabelle from public.sicherung_tabellen where sicherung_id = $1 and jsonb_array_length(zeilen) > 0", [id])).map((x) => x.tabelle);
    const reglages = Object.keys((await eins("select tabellen t from public.sicherung_kv where sicherung_id = $1", [id])).t);
    expect(reglages).toEqual(expect.arrayContaining(["profiles", "role_permissions", "kv_zeilen_domaenen", "push_uhr"]));
    expect(await q("select * from public.wiederherstellung_abgleich($1) where fehlt + anders + nur_heute > 0", [id])).toEqual([]);
    await expect(q("select * from public.wiederherstellung_abgleich($1, $2, false)", [id, [saisie[0]]])).rejects.toThrow(/Zuerst wiederherstellung_tabellen/);
    await expect(q("select * from public.wiederherstellung_abgleich($1, '{gibt_es_nicht}')", [id])).rejects.toThrow(/nicht in dieser Sicherung/);
    const vor = await abdruck(), zeilen = () => q("select schluessel, teil, eintrag_id, domaene, daten from public.kv_zeilen order by 1, 2, 3"), z0 = await zeilen();
    await leeren();
    await expect(db.exec(notfall(id, "niemand@bank.test"))).rejects.toThrow(/Kein aktives Konto/); await db.exec("rollback");
    expect((await eins("select count(*)::int n from public.profiles")).n).toBe(0);         // refus : rien n'est changé
    await db.exec(notfall(id));
    expect(await q("select * from public.wiederherstellung_abgleich($1) where fehlt + anders > 0", [id])).toEqual([]);
    expect((await q("select distinct stand from public.wiederherstellung_kv($1)", [id]))).toEqual([{ stand: "gleich" }]);
    const nach = await abdruck();
    for (const t of reglages.filter((x) => !/^(konto_geloescht)$/.test(x))) expect([t, nach[t]]).toEqual([t, vor[t]]);
    expect(await zeilen()).toEqual(expect.arrayContaining(z0));
    // une ligne d'aujourd'hui reste ; une ligne changée revient
    await db.exec("insert into public.app_config (key, value) values ('g1_neu', '1'::jsonb)");
    await q("update public.profiles set name = 'Geändert' where id = $1", [MA]);
    const [a] = await q("select * from public.wiederherstellung_abgleich($1, '{app_config}', false)", [id]), [b] = await q("select * from public.wiederherstellung_abgleich($1, '{profiles}', false)", [id]);
    expect([a.nur_heute, a.geschrieben, b.anders, b.geschrieben]).toEqual([1, 0, 1, 1]);
    expect((await eins("select count(*)::int n from public.app_config where key = 'g1_neu'")).n).toBe(1);
    expect((await eins("select current_setting('session_replication_role') r")).r).toBe("origin");
  }, 300000);

  it("⑤ le contrôle du matin", async () => {
    const wache = async () => (await eins("select public.sicherung_waechter() r")).r;
    const heute = async () => { await db.exec("update public.sicherungen set source_key = 'weg|' || id where source_key like 'taeglich|%'"); return (await eins("select public.sicherung_taeglich() r")).r; };
    await db.exec("update public.sicherungen set r2_geprueft_am = now()");
    await imKreis(async () => {
      await db.exec("update public.sicherungen set source_key = 'weg|' || id where source_key like 'taeglich|%'");
      expect((await wache()).gruende[0]).toMatch(/^Die Sicherung dieser Nacht fehlt/); await wache();
      const g = await q("select empfaenger_id, titel, prioritaet from public.notifications where typ = 'sicherung_nacht' order by 1");
      expect(g).toEqual([ADMIN, GF].map((e) => ({ empfaenger_id: e, titel: "Sicherung der Nacht fehlt", prioritaet: "wichtig" })));   // une par jour, jamais le Mitarbeiter
    });
    await imKreis(async () => { await heute(); expect((await wache()).ergebnis).toBe("gut"); expect((await eins("select count(*)::int n from public.notifications where typ = 'sicherung_nacht'")).n).toBe(0); });
    await imKreis(async () => { await db.exec("select set_config('josan.sicherung_schlank_budget', '1', true)"); await heute(); const r = await wache(); expect(r.gruende[0]).toMatch(/^Nicht gesichert/); expect(r.gruende[0]).not.toMatch(/event_log/); });
    for (const [f, sig, wort] of [["sicherung_kv_schreiben", "p_sicherung_id uuid, p_keys text[] default null", "der alte Speicher"], ["sicherung_einstellungen_schreiben", "p_sicherung_id uuid", "Konten, Rechte"]])
      await imKreis(async () => { await db.exec(`create or replace function public.${f}(${sig}) returns jsonb language plpgsql as $$ begin raise exception 'Bank'; end $$`); await heute(); expect((await wache()).gruende[0]).toContain(wort); });
    await imKreis(async () => { await heute(); await db.exec("create table public.bank_neu (id int); insert into public.bank_neu values (1)"); expect((await wache()).gruende).toEqual(["In keiner Sicherung: bank_neu."]); });
    await imKreis(async () => { await heute(); await db.exec("update public.sicherungen set r2_geprueft_am = now() - interval '5 days' where r2_geprueft_am is not null"); expect((await wache()).gruende[0]).toMatch(/^Die Kopie außerhalb/); });
  }, 120000);
});

describe("G1 · comptes, droits, retour", () => {
  it("⑥ konten-zurueck.sql : même id, sans mot de passe, un compte existant reste", async () => imKreis(async () => {
    await db.exec("alter table auth.users add column if not exists instance_id uuid, add column if not exists aud text, add column if not exists role text, add column if not exists encrypted_password text, add column if not exists email_confirmed_at timestamptz, add column if not exists raw_app_meta_data jsonb, add column if not exists raw_user_meta_data jsonb, add column if not exists updated_at timestamptz, add column if not exists confirmation_token text, add column if not exists recovery_token text, add column if not exists email_change_token_new text, add column if not exists email_change text; create table if not exists auth.identities (id uuid, provider_id text, user_id uuid, identity_data jsonb, provider text, created_at timestamptz, updated_at timestamptz)");
    await q("update auth.users set encrypted_password = 'bleibt' where id = $1", [GF]); await db.exec("set session_replication_role = replica"); await q("delete from auth.users where id = $1", [ADMIN]); await db.exec("set session_replication_role = origin");
    await db.exec(fs.readFileSync("scripts/sicherung/konten-zurueck.sql", "utf8").replace(/^(begin|commit);$/gm, ""));
    expect(await q("select id, encrypted_password p from auth.users where id = any ($1) order by id", [[ADMIN, GF]])).toEqual([{ id: ADMIN, p: "" }, { id: GF, p: "bleibt" }]);
  }));
  it("⑦ les fonctions nouvelles : ni anon, ni authenticated, ni le robot", async () => {
    for (const f of ["sicherung_export_stuecke()", "sicherung_tabelle_summe(text)", "wiederherstellung_abgleich(uuid,text[],boolean)", "sicherung_waechter(timestamptz)"]) for (const r of ["anon", "authenticated", "sicherung_robot"])
      expect([f, r, (await eins("select has_function_privilege($1, $2, 'execute') x", [r, "public." + f])).x]).toEqual([f, r, false]);
    for (const f of ["sicherung_export_plan()", "sicherung_export_scheibe(text,tid,int)", "sicherung_taeglich(date)"]) expect((await eins("select has_function_privilege('sicherung_robot', $1, 'execute') x", ["public." + f])).x).toBe(true);
    await expect(q("select * from public.sicherung_export_scheibe('event_log', '(0,0)', 1000)")).rejects.toThrow(/mehrere Stücke/);
    await expect(q("select * from public.sicherung_export_scheibe('sicherungen', '(0,0)', 1000)")).rejects.toThrow(/nicht im Export/);
  });
  it("⑧ le retour rend les textes d'hier, l'aller se rejoue", async () => {
    await db.exec(INV);
    expect((await eins("select public.sicherung_export_plan() p")).p.sequenzen).toBeUndefined();
    expect((await eins("select to_regprocedure('public.wiederherstellung_abgleich(uuid,text[],boolean)') f")).f).toBeNull();
    await db.exec(MIG); await db.exec(MIG);
    expect((await eins("select public.sicherung_export_plan() p")).p.sequenzen.length).toBeGreaterThan(1);
  });
});
