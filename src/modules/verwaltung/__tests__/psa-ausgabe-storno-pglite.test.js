// ============================================================
//  M9 · 30.11.2026 (clé du 01.12) · C41 suite — banc de 20261130235200_psa_ausgabe_storno.sql.
//  Storno d'une remise de PSA saisie par erreur, sous read_from["psa:ausgabe_storno_bestand_1201"] = "an".
//  Vrai Postgres (PGlite), TOUTES les migrations (le C41 et son job, puis la suite storno, jouée deux fois), puis les
//  droits de table par défaut de Supabase rendus APRÈS (pire cas).
//   ① AUS (défaut) : la porte refuse (55000), personne ne storniert ; le tick fait ce qu'il faisait ;
//   ② droits : le bureau (Verwaltung, Geschäftsführung) oui ; le lecteur (Statistiker, QM), l'Einsatzleitung,
//     le Mitarbeiter et anon non ;
//   ③ motif Pflicht (3 à 200) ; ④ signée → refusée (« Rückgabe, kein Storno ») ; ⑤ idempotent, la ligne reste ;
//   ⑥ une remise stornée ne se signe plus ;
//   ⑦ le tick saute les remises stornées et retire leur cloche (zurueckgezogen_am, jamais un DELETE) ;
//   ⑧ le corps du tick : celui du C41 à DEUX lignes près (diff des corps), mêmes droits, même signature ;
//   ⑨ droits et texte de la migration ; ⑩ l'inverse refuse tant qu'un storno existe, puis rend le catalogue du C41.
//  ROUGE sans la migration (colonnes et porte absentes), VERT avec. Comptes, noms, articles INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG as MIG_DIR, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG_C41 = "20261130170200_psa_ausgabe_signatur.sql";
const MIG_CRON = "20261130170210_psa_ausgabe_cron.sql";
const MIG = "20261130235200_psa_ausgabe_storno.sql";
const INV = path.join(process.cwd(), "supabase", "rollback", "20261130235200_psa_ausgabe_storno_inverse.sql");
const SCHALTER = "psa:ausgabe_storno_bestand_1201";
const C41 = "psa:ausgabe_signatur_1130";
const VW = "00000000-0000-4000-8000-0000001201c1";   // Verwaltung (bureau)
const GF = "00000000-0000-4000-8000-0000001201c2";   // Geschäftsführung
const ST = "00000000-0000-4000-8000-0000001201c3";   // Statistiker (lit la PSA, n'écrit pas)
const QM = "00000000-0000-4000-8000-0000001201c4";   // QM
const EL = "00000000-0000-4000-8000-0000001201c5";   // Einsatzleitung (sans droit PSA)
const M1 = "00000000-0000-4000-8000-0000001201c6";   // Mitarbeiter « s-1 »
const TICK = "public.psa_ausgabe_erinnern_ticken(timestamptz)";

let db;
const da = { mig: false };
let katalogC41, tickC41;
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
async function schalter(key, an) {
  if (an) await q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [key]);
  else await q("update public.app_config set value = value - $1::text where key = 'read_from'", [key]);
}
const anlegen = async (a = {}) => (await als(VW, () => q("select public.psa_ausgabe_anlegen($1, $2, $3, $4, $5::timestamptz, $6) r",
  [a.ma || "s-1", a.artikel || "Warnweste (erfunden)", a.menge || 1, a.ref || null, a.am || "2026-11-20T09:00:00Z", a.ruf || null])))[0].r.id;
const stornieren = (sub, id, grund = "falscher Mitarbeiter erfasst") => versuch(sub, async () => (await q("select public.psa_ausgabe_stornieren($1::uuid, $2) r", [id, grund]))[0].r);
const unterschreiben = (sub, id) => versuch(sub, async () => (await q("select public.psa_ausgabe_unterschreiben($1::uuid, null) r", [id]))[0].r);
const ticken = async (jetzt) => (await eins("select public.psa_ausgabe_erinnern_ticken($1::timestamptz) r", [jetzt])).r;
const glocken = (quelle) => q("select empfaenger_id, quelle_id, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1 order by empfaenger_id", [quelle]);
const zeile = (id) => eins("select storniert_am, storniert_von::text von, storno_grund, unterschrieben_am from public.psa_ausgaben where id = $1", [id]);
const katalog = async () => (await eins(`select jsonb_build_object(
  'rel', (select coalesce(jsonb_agg(x order by x), '[]') from (select c.relkind::text || ':' || c.relname x from pg_class c where c.relnamespace = 'public'::regnamespace) s),
  'fn',  (select coalesce(jsonb_agg(x order by x), '[]') from (select p.oid::regprocedure::text || ':' || md5(p.prosrc) || ':' || coalesce(array_to_string(p.proacl, ','), '') || ':' || coalesce(array_to_string(p.proconfig, ','), '') || ':' || p.prosecdef::text || ':' || md5(coalesce(obj_description(p.oid, 'pg_proc'), '')) x from pg_proc p where p.pronamespace = 'public'::regnamespace) s),
  'pol', (select coalesce(jsonb_agg(x order by x), '[]') from (select tablename || '.' || policyname || ':' || md5(coalesce(qual, '') || '|' || coalesce(with_check, '')) x from pg_policies where schemaname = 'public') s),
  'trg', (select coalesce(jsonb_agg(x order by x), '[]') from (select t.tgrelid::regclass::text || '.' || t.tgname x from pg_trigger t where not t.tgisinternal) s),
  'col', (select coalesce(jsonb_agg(x order by x), '[]') from (select a.attname || ':' || format_type(a.atttypid, a.atttypmod) x from pg_attribute a where a.attrelid = to_regclass('public.psa_ausgaben') and a.attnum > 0 and not a.attisdropped) s),
  'con', (select coalesce(jsonb_agg(x order by x), '[]') from (select c.conname || ':' || md5(pg_get_constraintdef(c.oid)) x from pg_constraint c where c.conrelid = to_regclass('public.psa_ausgaben')) s),
  'kl',  (select coalesce(jsonb_agg(x order by x), '[]') from (select k.tabelle || ':' || k.klasse x from public.tabellen_klassen k) s)) k`)).k;
const prosrc = async (sig) => (await eins("select prosrc s from pg_proc where oid = to_regprocedure($1)", [sig]))?.s;
const acl = async (sig) => (await eins("select array_to_string(proacl, ',') a, prosecdef d, array_to_string(proconfig, ',') c from pg_proc where oid = to_regprocedure($1)", [sig]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  da.mig = alle.includes(MIG);
  for (const f of alle) if (f !== MIG && f !== "20261201000100_psa_storno_glocke_sofort.sql") await spielen(db, f);   // le C41 et son job compris, dans l'ordre ; M9 (01.12) : sans la suite 2, qui redéfinit le storno (son banc : psa-storno-glocke-sofort-pglite) (hier : toutes sauf MIG)
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, mail, role, drole, ma, name] of [[VW, "vw@s12.test", "disposition", "verwaltung", null, "Vera Waltung"],
    [GF, "gf@s12.test", "disposition", "chefin", null, "Gerda Fuehrung"], [ST, "st@s12.test", "disposition", "statistiker", null, "Stella Tistik"],
    [QM, "qm@s12.test", "disposition", "qm", null, "Quinn Manag"], [EL, "el@s12.test", "disposition", "einsatzleiter", null, "Eli Leitung"],
    [M1, "m1@s12.test", "mitarbeiter", null, "s-1", "Testa Muster"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)", [id, mail, role, drole, ma, name]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  katalogC41 = await katalog();
  tickC41 = { src: await prosrc(TICK), acl: await acl(TICK) };
  if (da.mig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  await supabaseTischrechte(db);
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("C41 suite · storno d'une remise PSA — serveur", () => {
  it("la migration existe et se joue (deux fois)", () => {
    expect(da.mig, MIG).toBe(true);
  });

  it("① AUS (défaut) : la porte refuse (55000) pour tous, rien n'est storniert ; le tick fait ce qu'il faisait", async () => {
    await schalter(C41, true);
    expect((await eins("select value ->> $1 v from public.app_config where key = 'read_from'", [SCHALTER])).v).toBeNull();
    const id = await anlegen({ ruf: "aus-1" });
    for (const wer of [VW, GF]) expect(await stornieren(wer, id)).toMatchObject({ fehler: "55000", text: expect.stringMatching(/ausgeschaltet/) });
    expect(await zeile(id)).toMatchObject({ storniert_am: null, storno_grund: null });
    expect(await ticken("2026-11-27T06:23:00Z")).toMatchObject({ lauf: "gelaufen", faellig: 1, gesetzt: 1, zurueckgezogen: 0 });
    expect(await glocken(`psa-ausgabe:${id}:7`)).toHaveLength(1);
    expect((await eins("select count(storniert_am)::int n from public.psa_ausgaben")).n).toBe(0);
    await unterschreiben(M1, id);   // décor : signée, sa cloche se retire comme au C41
    expect(await ticken("2026-11-28T06:23:00Z")).toMatchObject({ faellig: 0, zurueckgezogen: 1 });
  });

  it("② droits : le bureau oui ; le lecteur (Statistiker, QM), l'Einsatzleitung, le Mitarbeiter et anon non", async () => {
    await schalter(SCHALTER, true);
    expect((await als(ST, () => q("select public.authorize('psa.select') s, public.authorize('psa.write') w")))[0]).toEqual({ s: true, w: false });
    const id = await anlegen({ ruf: "recht-1" });
    for (const wer of [ST, QM, EL, M1]) {
      const r = await stornieren(wer, id);
      expect(r, wer).toMatchObject({ fehler: "42501" });
    }
    const anon = await (async () => { await db.exec("set role anon"); try { return await q("select public.psa_ausgabe_stornieren($1::uuid, 'x-x-x')", [id]); } catch (e) { return e.code; } finally { await db.exec("reset role"); } })();
    expect(anon).toBe("42501");
    expect(await zeile(id)).toMatchObject({ storniert_am: null });
    const ok = await stornieren(VW, id, "  Doppelt erfasst  ");
    expect(ok.ok).toMatchObject({ id, neu: true, artikel_ref: null, menge: 1 });
    expect(await zeile(id)).toMatchObject({ von: VW, storno_grund: "Doppelt erfasst", unterschrieben_am: null });
    const id2 = await anlegen({ ruf: "recht-2" });
    expect((await stornieren(GF, id2)).ok).toMatchObject({ id: id2, neu: true });
    // personne n'écrit en direct (la RLS du C41 n'a aucune policy d'écriture)
    const upd = await versuch(VW, () => q("update public.psa_ausgaben set storniert_am = null, storno_grund = null returning id"));
    expect(upd.ok || []).toHaveLength(0);
    expect((await eins("select count(storniert_am)::int n from public.psa_ausgaben where id in ($1, $2)", [id, id2])).n).toBe(2);
  });

  it("③ motif Pflicht : vide, 2 caractères, 201 caractères → 22023 ; rien n'est écrit", async () => {
    const id = await anlegen({ ruf: "grund-1" });
    for (const g of [null, "", "   ", "ab", " ab ", "x".repeat(201)]) {
      expect(await stornieren(VW, id, g), String(g)).toMatchObject({ fehler: "22023", text: expect.stringMatching(/Grund/) });
    }
    expect(await zeile(id)).toMatchObject({ storniert_am: null, storno_grund: null });
    expect((await stornieren(VW, id, "abc")).ok).toMatchObject({ neu: true });
    expect((await stornieren(VW, await anlegen({ ruf: "grund-2" }), "y".repeat(200))).ok).toMatchObject({ neu: true });
    // la contrainte tient même hors de la porte
    await expect(q("update public.psa_ausgaben set storno_grund = null where id = $1", [id])).rejects.toThrow(/psa_ausgabe_storno/);
  });

  it("④ signée → refusée en allemand : « Rückgabe, kein Storno » ; la ligne ne bouge pas", async () => {
    const id = await anlegen({ ruf: "sig-1" });
    expect((await unterschreiben(M1, id)).ok).toMatchObject({ id });
    const vor = await zeile(id);
    const r = await stornieren(VW, id);
    expect(r).toMatchObject({ fehler: "23514" });
    expect(r.text).toMatch(/schon unterschrieben/);
    expect(r.text).toMatch(/Rückgabe, kein Storno/);
    expect(await zeile(id)).toEqual(vor);
  });

  it("⑤ idempotent : un second storno rend la même ligne (neu = false), le premier motif et la première heure restent ; la ligne reste", async () => {
    const id = await anlegen({ ruf: "idem-1", ref: "art-helm", menge: 2 });
    const a = await stornieren(VW, id, "erster Grund");
    expect(a.ok).toMatchObject({ id, neu: true, artikel_ref: "art-helm", menge: 2 });
    const vor = await zeile(id);
    const b = await stornieren(GF, id, "zweiter Grund");
    expect(b.ok).toMatchObject({ id, neu: false, artikel_ref: "art-helm", menge: 2 });
    expect(await zeile(id)).toEqual(vor);
    expect(vor.storno_grund).toBe("erster Grund");
    expect((await eins("select count(*)::int n from public.psa_ausgaben where id = $1", [id])).n).toBe(1);
    expect(await stornieren(VW, "00000000-0000-4000-8000-000000000000")).toMatchObject({ fehler: "P0002" });
  });

  it("⑥ une remise stornée ne se signe plus (verrou), même par une fenêtre restée ouverte", async () => {
    const id = await anlegen({ ruf: "sperre-1" });
    await stornieren(VW, id);
    const r = await unterschreiben(M1, id);
    expect(r).toMatchObject({ fehler: "55000", text: expect.stringMatching(/storniert/) });
    expect(await zeile(id)).toMatchObject({ unterschrieben_am: null });
  });

  it("⑦ le tick saute les remises stornées ; la cloche ouverte d'une remise stornée se retire (jamais un DELETE)", async () => {
    await q("update public.psa_ausgaben set unterschrieben_am = now(), unterschrieben_von = $1 where storniert_am is null and unterschrieben_am is null", [M1]);   // décor : on repart à zéro
    const a = await anlegen({ ruf: "tick-a", am: "2026-11-02T09:00:00Z" });
    const b = await anlegen({ ruf: "tick-b", am: "2026-11-02T09:00:00Z" });
    // J+7 : deux cloches
    expect(await ticken("2026-11-09T06:23:00Z")).toMatchObject({ faellig: 2, gesetzt: 2, zurueckgezogen: 0 });
    // b stornée avant J+7 d'une troisième remise c : c ne sonne jamais
    const c = await anlegen({ ruf: "tick-c", am: "2026-11-05T09:00:00Z" });
    await stornieren(VW, c, "falscher Artikel");
    // a stornée APRÈS sa cloche : la cloche se retire au tick suivant ; b non stornée reste
    await stornieren(VW, a, "falscher Mitarbeiter");
    const n0 = (await eins("select count(*)::int n from public.notifications where quelle_id like 'psa-ausgabe:%'")).n;
    expect(await ticken("2026-11-14T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0, zurueckgezogen: 1 });
    const ga = await glocken(`psa-ausgabe:${a}:7`);
    expect(ga).toHaveLength(1);
    expect(ga[0].zurueckgezogen_am).toBeInstanceOf(Date);
    expect((await glocken(`psa-ausgabe:${b}:7`))[0].zurueckgezogen_am).toBeNull();
    expect(await glocken(`psa-ausgabe:${c}:7`)).toHaveLength(0);
    expect((await eins("select count(*)::int n from public.notifications where quelle_id like 'psa-ausgabe:%'")).n).toBe(n0);   // rien d'effacé
    // rejeu : rien ne revient, rien ne bouge
    expect(await ticken("2026-11-21T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0, zurueckgezogen: 0 });
    expect(await glocken(`psa-ausgabe:${a}:7`)).toEqual(ga);
    // sous AUS du storno : le tick ne bouge pas davantage (le storno posé reste un storno)
    await schalter(SCHALTER, false);
    expect(await ticken("2026-11-22T06:23:00Z")).toMatchObject({ faellig: 1, gesetzt: 0, zurueckgezogen: 0 });
    await schalter(SCHALTER, true);
  });

  it("⑧ le corps du tick : celui du C41 à DEUX lignes près (diff), même signature, mêmes droits", async () => {
    const neu = await prosrc(TICK);
    expect(neu).not.toBe(tickC41.src);
    const alt = tickC41.src.split("\n"), jetzt = neu.split("\n");
    const weg = alt.filter((l) => !jetzt.includes(l));
    const dazu = jetzt.filter((l) => !alt.includes(l));
    expect(weg.map((l) => l.trim())).toEqual([
      "where n.quelle_id = 'psa-ausgabe:' || a.id::text || ':7' and a.unterschrieben_am is not null);"]);
    expect(dazu.map((l) => l.trim())).toEqual([
      "and a.storniert_am is null   -- 20261130235200 : une remise stornée ne sonne plus",
      "where n.quelle_id = 'psa-ausgabe:' || a.id::text || ':7' and (a.unterschrieben_am is not null or a.storniert_am is not null));   -- 20261130235200 : stornée aussi"]);
    expect(jetzt.length).toBe(alt.length + 1);
    // à ces deux lignes près, le corps est le même, ligne pour ligne et dans l'ordre
    const ohne = (zs) => zs.filter((l) => !weg.includes(l) && !dazu.includes(l));
    expect(ohne(jetzt)).toEqual(ohne(alt));
    expect(await acl(TICK)).toEqual(tickC41.acl);
    expect((await q("select oid::regprocedure::text s from pg_proc where proname = 'psa_ausgabe_erinnern_ticken'")).map((r) => r.s)).toEqual(["psa_ausgabe_erinnern_ticken(timestamp with time zone)"]);
  });

  it("⑨ droits : SECURITY DEFINER, search_path posé, anon rien ; aucun droit ni corps voisin changé ; texte sans DELETE/DROP/TRUNCATE", async () => {
    const sig = "public.psa_ausgabe_stornieren(uuid, text)";
    const r = await eins(`select p.prosecdef d, array_to_string(p.proconfig, ',') c, has_function_privilege('authenticated', '${sig}', 'execute') a,
      has_function_privilege('anon', '${sig}', 'execute') n from pg_proc p where p.oid = '${sig}'::regprocedure`);
    expect(r).toMatchObject({ d: true, a: true, n: false });
    expect(r.c).toContain('search_path=""');
    const sperre = await eins(`select p.prosecdef d, has_function_privilege('authenticated', p.oid, 'execute') a from pg_proc p where p.oid = 'public.psa_ausgaben_storniert_sperre()'::regprocedure`);
    expect(sperre).toEqual({ d: false, a: false });
    // les autres objets du C41 : corps et droits inchangés
    const nachher = await katalog();
    const fnOhne = (k) => k.fn.filter((x) => !/^psa_ausgabe_(erinnern_ticken|stornieren)\(|^psa_ausgaben_storniert_sperre\(/.test(x));
    expect(fnOhne(nachher)).toEqual(fnOhne(katalogC41));
    expect(nachher.pol).toEqual(katalogC41.pol);
    expect(nachher.rel).toEqual(katalogC41.rel);
    expect(nachher.kl).toEqual(katalogC41.kl);
    expect(nachher.trg.filter((t) => !t.endsWith(".trg_10_storniert_sperre"))).toEqual(katalogC41.trg);
    expect(nachher.col.filter((c) => !/^(storniert_am|storniert_von|storno_grund):/.test(c))).toEqual(katalogC41.col);
    const text = fs.readFileSync(path.join(MIG_DIR, MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(text).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|function|column)\b|\btruncate\b/i);
    expect([...text.matchAll(/\bgrant\s+[\s\S]*?;/gi)].map((m) => m[0].replace(/\s+/g, " "))).toEqual([
      "grant execute on function public.psa_ausgabe_stornieren(uuid, text) to authenticated;"]);
    expect([...text.matchAll(/\brevoke\s+[\s\S]*?;/gi)].map((m) => /on function public\.(\w+)/.exec(m[0])[1])).toEqual([
      "psa_ausgabe_stornieren", "psa_ausgaben_storniert_sperre"]);
    expect(text).not.toMatch(/state:verwaltung|kosten_position|lohn|istzeit/i);
    expect(text).toContain(`value ->> '${SCHALTER}' = 'an'`);
  });

  it("⑩ l'inverse refuse (55000) tant qu'un storno existe et ne touche à rien ; puis rend le catalogue du C41 (et se rejoue)", async () => {
    const inv = fs.readFileSync(INV, "utf8");
    expect(inv).toMatch(/JAMAIS JOUÉ D'OFFICE/);
    const vor = await katalog();
    await expect(db.exec(inv)).rejects.toThrow(/inverse refusé/);
    expect(await katalog()).toEqual(vor);
    expect((await eins("select count(storniert_am)::int n from public.psa_ausgaben")).n).toBeGreaterThan(0);
    await q("update public.psa_ausgaben set storniert_am = null, storniert_von = null, storno_grund = null");   // décor : la coordination a tranché
    await db.exec(inv); await db.exec(inv);
    expect(await katalog()).toEqual(katalogC41);
    expect(await prosrc(TICK)).toBe(tickC41.src);
    // l'ordre des inverses : le sien d'abord, puis ceux du C41 — rejoué après eux, il ne ressuscite pas le tick
    // (décor : table vide, comme l'exige l'inverse du C41)
    await db.exec("delete from public.psa_ausgaben");
    for (const f of ["20261130170210_psa_ausgabe_cron_inverse.sql", "20261130170200_psa_ausgabe_signatur_inverse.sql"]) await db.exec(fs.readFileSync(path.join(path.dirname(INV), f), "utf8"));
    await db.exec(inv);
    expect(await prosrc(TICK)).toBeUndefined();
    expect(await eins("select to_regclass('public.psa_ausgaben') r")).toEqual({ r: null });
    // et la chaîne se repose
    await spielen(db, MIG_C41); await spielen(db, MIG_CRON); await spielen(db, MIG);
    expect(await eins("select count(*)::int n from information_schema.columns where table_name = 'psa_ausgaben' and column_name like 'storn%'")).toEqual({ n: 3 });
  });
});
