// ============================================================
//  M9 · 01.12.2026 · C41 suite 2 — banc de 20261201000100_psa_storno_glocke_sofort.sql.
//  La cloche « PSA erhalten — bitte unterschreiben » d'une remise stornée se retire AU STORNO, pas au tick suivant,
//  sous read_from["psa:storno_glocke_sofort_1201"] = "an".
//  Vrai Postgres (PGlite), TOUTES les migrations sauf celle-ci, puis celle-ci jouée deux fois, puis les droits de
//  table par défaut de Supabase rendus APRÈS (pire cas).
//   ① AUS (défaut) : le storno fait ce qu'il faisait, la cloche reste ouverte jusqu'au tick ; le jsonb rendu est le même ;
//   ② AN : le storno retire tout de suite la cloche de SA remise (zurueckgezogen_am, jamais un DELETE), pas les autres ;
//   ③ AN, branche idempotente : un storno posé sous AUS rattrape sa cloche au clic suivant ; le rejeu ne bouge rien ;
//   ④ la fonction neuve : 0 pour une remise non stornée, une autre cloche, sous AUS ; aucun rôle client ne l'exécute ;
//   ⑤ le corps du storno : celui de 20261130235200 à DEUX lignes près (diff), mêmes droits ; texte sans DELETE/DROP ;
//   ⑥ l'inverse refuse (55000) tant que la clé est à an, puis rend le catalogue d'avant (et se rejoue).
//  ROUGE sans la migration, VERT avec. Comptes, noms, articles INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG as MIG_DIR, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261201000100_psa_storno_glocke_sofort.sql";
const INV = path.join(process.cwd(), "supabase", "rollback", "20261201000100_psa_storno_glocke_sofort_inverse.sql");
const SCHALTER = "psa:storno_glocke_sofort_1201";
const STORNO = "psa:ausgabe_storno_bestand_1201";
const C41 = "psa:ausgabe_signatur_1130";
const VW = "00000000-0000-4000-8000-0000001301c1";   // Verwaltung (bureau)
const EL = "00000000-0000-4000-8000-0000001301c5";   // Einsatzleitung (sans droit PSA)
const M1 = "00000000-0000-4000-8000-0000001301c6";   // Mitarbeiter « s-1 »
const SIG = "public.psa_ausgabe_stornieren(uuid, text)";
const HELFER = "public.psa_storno_glocke_zurueckziehen(uuid)";

let db;
const da = { mig: false };
let katalogVor, stornoVor;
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
  [a.ma || "s-1", a.artikel || "Warnweste (erfunden)", a.menge || 1, a.ref || null, a.am || "2026-11-02T09:00:00Z", a.ruf || null])))[0].r.id;
const stornieren = (sub, id, grund = "falscher Mitarbeiter erfasst") => versuch(sub, async () => (await q("select public.psa_ausgabe_stornieren($1::uuid, $2) r", [id, grund]))[0].r);
const ticken = async (jetzt) => (await eins("select public.psa_ausgabe_erinnern_ticken($1::timestamptz) r", [jetzt])).r;
const glocken = (id) => q("select empfaenger_id, quelle_id, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1 order by empfaenger_id", [`psa-ausgabe:${id}:7`]);
const offen = async (id) => (await glocken(id)).filter((g) => g.zurueckgezogen_am === null).length;
const alle = async () => (await eins("select count(*)::int n from public.notifications")).n;
const katalog = async () => (await eins(`select jsonb_build_object(
  'rel', (select coalesce(jsonb_agg(x order by x), '[]') from (select c.relkind::text || ':' || c.relname x from pg_class c where c.relnamespace = 'public'::regnamespace) s),
  'fn',  (select coalesce(jsonb_agg(x order by x), '[]') from (select p.oid::regprocedure::text || ':' || md5(p.prosrc) || ':' || coalesce(array_to_string(p.proacl, ','), '') || ':' || coalesce(array_to_string(p.proconfig, ','), '') || ':' || p.prosecdef::text || ':' || md5(coalesce(obj_description(p.oid, 'pg_proc'), '')) x from pg_proc p where p.pronamespace = 'public'::regnamespace) s),
  'pol', (select coalesce(jsonb_agg(x order by x), '[]') from (select tablename || '.' || policyname || ':' || md5(coalesce(qual, '') || '|' || coalesce(with_check, '')) x from pg_policies where schemaname = 'public') s),
  'trg', (select coalesce(jsonb_agg(x order by x), '[]') from (select t.tgrelid::regclass::text || '.' || t.tgname x from pg_trigger t where not t.tgisinternal) s)) k`)).k;
const prosrc = async (sig) => (await eins("select prosrc s from pg_proc where oid = to_regprocedure($1)", [sig]))?.s;
const acl = async (sig) => (await eins("select array_to_string(proacl, ',') a, prosecdef d, array_to_string(proconfig, ',') c from pg_proc where oid = to_regprocedure($1)", [sig]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  da.mig = liste.includes(MIG);
  for (const f of liste) if (f !== MIG) await spielen(db, f);   // le C41, son job et la suite storno compris, dans l'ordre
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, mail, role, drole, ma, name] of [[VW, "vw@s13.test", "disposition", "verwaltung", null, "Vera Waltung"],
    [EL, "el@s13.test", "disposition", "einsatzleiter", null, "Eli Leitung"], [M1, "m1@s13.test", "mitarbeiter", null, "s-1", "Testa Muster"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)", [id, mail, role, drole, ma, name]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter(C41, true); await schalter(STORNO, true);
  katalogVor = await katalog();
  stornoVor = { src: await prosrc(SIG), acl: await acl(SIG) };
  if (da.mig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  await supabaseTischrechte(db);
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("C41 suite 2 · la cloche d'une remise stornée se retire au storno — serveur", () => {
  it("la migration existe et se joue (deux fois)", () => {
    expect(da.mig, MIG).toBe(true);
  });

  it("① AUS (défaut) : le storno fait ce qu'il faisait ; la cloche reste ouverte jusqu'au tick suivant ; même jsonb", async () => {
    expect((await eins("select value ->> $1 v from public.app_config where key = 'read_from'", [SCHALTER])).v).toBeNull();
    const id = await anlegen({ ruf: "aus-1", menge: 2, ref: "art-weste" });
    expect(await ticken("2026-11-09T06:23:00Z")).toMatchObject({ lauf: "gelaufen", gesetzt: 1 });
    expect(await offen(id)).toBe(1);
    const r = await stornieren(VW, id);
    expect(Object.keys(r.ok).sort()).toEqual(["artikel_ref", "id", "menge", "neu", "storniert_am"]);
    expect(r.ok).toMatchObject({ id, neu: true, artikel_ref: "art-weste", menge: 2 });
    expect(await offen(id)).toBe(1);   // comme hier : rien au storno
    expect(await ticken("2026-11-10T06:23:00Z")).toMatchObject({ zurueckgezogen: 1 });   // le tick la retire, comme hier
    expect(await offen(id)).toBe(0);
  });

  it("② AN : le storno retire TOUT DE SUITE la cloche de sa remise, pas celle des autres ; rien n'est effacé ; même jsonb", async () => {
    await schalter(SCHALTER, true);
    const a = await anlegen({ ruf: "an-a" });
    const b = await anlegen({ ruf: "an-b" });
    expect(await ticken("2026-11-11T06:23:00Z")).toMatchObject({ gesetzt: 2 });
    const n0 = await alle();
    const r = await stornieren(VW, a, "falscher Artikel");
    expect(Object.keys(r.ok).sort()).toEqual(["artikel_ref", "id", "menge", "neu", "storniert_am"]);
    expect(r.ok).toMatchObject({ id: a, neu: true });
    const ga = await glocken(a);
    expect(ga).toHaveLength(1);
    expect(ga[0].zurueckgezogen_am).toBeInstanceOf(Date);
    expect(await offen(b)).toBe(1);
    expect(await alle()).toBe(n0);
    // le tick suivant n'a plus rien à retirer pour a
    expect(await ticken("2026-11-12T06:23:00Z")).toMatchObject({ zurueckgezogen: 0 });
    expect(await glocken(a)).toEqual(ga);
    // un refus (Einsatzleitung, sans psa.write) ne retire rien
    expect(await stornieren(EL, b)).toMatchObject({ fehler: "42501" });
    expect(await offen(b)).toBe(1);
  });

  it("③ AN, branche idempotente : un storno posé sous AUS rattrape sa cloche au clic suivant ; le rejeu ne bouge rien", async () => {
    await schalter(SCHALTER, false);
    const c = await anlegen({ ruf: "idem-c" });
    expect(await ticken("2026-11-13T06:23:00Z")).toMatchObject({ gesetzt: 1 });
    expect((await stornieren(VW, c, "erster Grund")).ok).toMatchObject({ neu: true });
    expect(await offen(c)).toBe(1);
    await schalter(SCHALTER, true);
    const r = await stornieren(VW, c, "zweiter Grund");
    expect(r.ok).toMatchObject({ id: c, neu: false });
    expect(await offen(c)).toBe(0);
    expect((await eins("select storno_grund g from public.psa_ausgaben where id = $1", [c])).g).toBe("erster Grund");
    const vor = await glocken(c);
    expect((await stornieren(VW, c)).ok).toMatchObject({ neu: false });
    expect(await glocken(c)).toEqual(vor);
  });

  it("④ la fonction neuve : 0 hors remise stornée, autre cloche intacte, 0 sous AUS ; aucun rôle client ne l'exécute", async () => {
    const d = await anlegen({ ruf: "helfer-d" });
    expect(await ticken("2026-11-14T06:23:00Z")).toMatchObject({ gesetzt: 1 });
    // une cloche d'un autre type portant la même quelle_id n'est pas touchée
    await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id)
             values ($1, 'anderes', 'info', 't', 't', $2)`, [VW, `psa-ausgabe:${d}:7`]);
    expect((await eins(`select ${HELFER.replace("(uuid)", "")}($1::uuid) n`, [d])).n).toBe(0);   // pas stornée
    expect(await offen(d)).toBe(2);
    await schalter(SCHALTER, false);
    await q("update public.psa_ausgaben set storniert_am = now(), storno_grund = 'Dekor' where id = $1", [d]);
    expect((await eins(`select ${HELFER.replace("(uuid)", "")}($1::uuid) n`, [d])).n).toBe(0);   // AUS
    expect(await offen(d)).toBe(2);
    await schalter(SCHALTER, true);
    expect((await eins(`select ${HELFER.replace("(uuid)", "")}($1::uuid) n`, [d])).n).toBe(1);
    expect((await glocken(d)).filter((g) => g.zurueckgezogen_am === null)).toHaveLength(1);   // l'« anderes » reste
    expect((await eins("select typ from public.notifications where quelle_id = $1 and zurueckgezogen_am is null", [`psa-ausgabe:${d}:7`])).typ).toBe("anderes");
    expect((await eins(`select ${HELFER.replace("(uuid)", "")}($1::uuid) n`, [d])).n).toBe(0);   // rejeu
    for (const wer of [VW, M1]) {
      const r = await versuch(wer, () => q(`select ${HELFER.replace("(uuid)", "")}($1::uuid)`, [d]));
      expect(r, wer).toMatchObject({ fehler: "42501" });
    }
    const r = await eins(`select p.prosecdef d, array_to_string(p.proconfig, ',') c,
      has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p where p.oid = '${HELFER}'::regprocedure`);
    expect(r).toMatchObject({ d: true, a: false, n: false });
    expect(r.c).toContain('search_path=""');
  });

  it("⑤ le corps du storno : celui de 20261130235200 à DEUX lignes près (ajoutées), même signature, mêmes droits ; aucun voisin changé", async () => {
    const neu = await prosrc(SIG);
    const alt = stornoVor.src.split("\n"), jetzt = neu.split("\n");
    expect(alt.filter((l) => !jetzt.includes(l))).toEqual([]);
    expect(jetzt.filter((l) => !alt.includes(l)).map((l) => l.trim())).toEqual([
      "perform public.psa_storno_glocke_zurueckziehen(r.id);   -- 20261201000100 : sa cloche ouverte se retire (inerte sous AUS)",
      "perform public.psa_storno_glocke_zurueckziehen(r.id);   -- 20261201000100 : sa cloche ouverte se retire tout de suite (inerte sous AUS)"]);
    expect(jetzt.length).toBe(alt.length + 2);
    expect(jetzt.filter((l) => alt.includes(l))).toEqual(alt);
    expect(await acl(SIG)).toEqual(stornoVor.acl);
    const nachher = await katalog();
    const ohne = (k) => k.fn.filter((x) => !/^psa_ausgabe_stornieren\(|^psa_storno_glocke_zurueckziehen\(/.test(x));
    expect(ohne(nachher)).toEqual(ohne(katalogVor));
    expect(nachher.rel).toEqual(katalogVor.rel);
    expect(nachher.pol).toEqual(katalogVor.pol);
    expect(nachher.trg).toEqual(katalogVor.trg);
    const text = fs.readFileSync(path.join(MIG_DIR, MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(text).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|function|column)\b|\btruncate\b|\balter\s+table\b/i);
    expect(text).not.toMatch(/\bgrant\s/i);
    expect([...text.matchAll(/\brevoke\s+[\s\S]*?;/gi)].map((m) => m[0].replace(/\s+/g, " "))).toEqual([
      "revoke execute on function public.psa_storno_glocke_zurueckziehen(uuid) from public, anon, authenticated;"]);
    expect(text).not.toMatch(/state:verwaltung|kosten_position|lohn|istzeit/i);
    expect(text).toContain(`value ->> '${SCHALTER}' = 'an'`);
  });

  it("⑥ l'inverse refuse (55000) tant que la clé est à an et ne touche à rien ; puis rend le catalogue d'avant (et se rejoue)", async () => {
    const inv = fs.readFileSync(INV, "utf8");
    expect(inv).toMatch(/JAMAIS JOUÉ D'OFFICE/);
    await schalter(SCHALTER, true);
    const vor = await katalog();
    await expect(db.exec(inv)).rejects.toThrow(/inverse refusé/);
    expect(await katalog()).toEqual(vor);
    await schalter(SCHALTER, false);
    await db.exec(inv); await db.exec(inv);
    expect(await katalog()).toEqual(katalogVor);
    expect(await prosrc(SIG)).toBe(stornoVor.src);
    expect(await prosrc(HELFER)).toBeUndefined();
    // et se repose
    await spielen(db, MIG);
    expect(await prosrc(HELFER)).toBeTruthy();
  });
});
