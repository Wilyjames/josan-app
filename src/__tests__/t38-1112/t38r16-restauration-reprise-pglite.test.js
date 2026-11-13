// ============================================================================
//  T38/R16 × T25 · option (a) (décision M1 13.11.2026 05:05Z) — M1.ba-19. DONNÉES INVENTÉES.
//  Fiche : docs/t38-1112/T38-R16-restauration.md. audit_kette (431110) et pruefer_zugang (431120) sont
//  « nur anhängen » : un « delete from » lève 42501. En classe betrieb, la restauration T25 échoue en entier.
//  Monde : toutes les migrations ; db:pflichten EIN ; une chaîne non vide ; un accès de contrôleur accordé.
//  ① la restauration passe, malgré les deux tables « nur anhängen » non vides ;
//  ② pruefer_zugang n'est ni sauvegardé ni restauré : l'accès accordé après la photo SURVIT ;
//  ③ la chaîne est cohérente après la reprise : un maillon « reprise » nomme la sauvegarde remise,
//     audit_kette_pruefen ne trouve aucun bruch ; les événements suivants s'enchaînent ;
//  ④ un événement REMIS puis retouché est trouvé (grund « reprise ») ; un événement d'APRÈS, retouché,
//     est trouvé (grund « inhalt ») ;
//  ⑤ db:pflichten AUS et chaîne vide : aucune reprise écrite (comme aujourd'hui) ;
//  ⑥ droits : audit_kette_reprise_inhalt fermé à anon et authenticated (42501).
//  ROUGE SANS LE CORRECTIF : T38R16_OHNE=1 joue toutes les migrations sauf la nôtre (① lève 42501).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = /_t38r16_klassen_system_und_reprise\.sql$/;
const OHNE = process.env.T38R16_OHNE === "1";
const ADMIN = "00000000-0000-4000-8000-0000000b1901";
const PRUEFER = "00000000-0000-4000-8000-0000000b1902";
let db, foto1;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const schalter = async (an) => {
  if (an) await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('db:pflichten', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  else await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
};
const ereignis = async (typ, payload) => (await q(
  "insert into public.event_log (typ, tabelle, payload) values ($1, 't38r16', $2::jsonb) returning id", [typ, JSON.stringify(payload)]))[0].id;
const foto = async (g) => {
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', $1, '{}'::jsonb) returning id", [g]);
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  return s[0].id;
};
const herstellen = (id) => alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [id])).then((r) => r[0].r);
const pruefen = async () => (await q("select * from public.audit_kette_pruefen()"))[0];
const zugaenge = async () => (await q("select count(*)::int n from public.pruefer_zugang"))[0].n;
const erteilen = (grund) => q(
  "insert into public.pruefer_zugang (art, profil_id, umfang, gueltig_bis, grund) values ('erteilt', $1, array['verlauf'], now() + interval '7 days', $2)",
  [PRUEFER, grund]);
const fehlerCode = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && FIX.test(f))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t38r16.test'), ($2, 'pruefer@t38r16.test')", [ADMIN, PRUEFER]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t38r16.test', 'dispo', 'master'), ($2, 'pruefer@t38r16.test', 'dispo', 'qm')", [ADMIN, PRUEFER]);
  await schalter(true);
  await ereignis("t38r16.a", { n: 1 });
  await ereignis("t38r16.b", { n: 2 });
  await erteilen("Prüfung A (vor der Sicherung)");
  foto1 = await foto("t38r16 : photo 1");
  // après la photo : un événement de plus et un deuxième accès accordé
  await ereignis("t38r16.c", { n: 3 });
  await erteilen("Prüfung B (nach der Sicherung)");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T38/R16 (a) · une restauration avec les deux tables « nur anhängen »", () => {
  it("⓪ classes : audit_kette et pruefer_zugang en `system`, aucune dans la photo", async () => {
    const k = await q("select tabelle, klasse from public.tabellen_klassen where tabelle in ('audit_kette', 'pruefer_zugang') order by tabelle");
    expect(k).toEqual([{ tabelle: "audit_kette", klasse: "system" }, { tabelle: "pruefer_zugang", klasse: "system" }]);
    const inFoto = await q("select tabelle from public.sicherung_tabellen where sicherung_id = $1 and tabelle in ('audit_kette', 'pruefer_zugang')", [foto1]);
    expect(inFoto).toEqual([]);
    expect(await q("select 1 from public.sicherung_tabellen where sicherung_id = $1 and tabelle = 'event_log'", [foto1])).toHaveLength(1);
  });

  it("① la restauration passe, malgré deux tables « nur anhängen » non vides", async () => {
    expect(Number((await q("select count(*) n from public.audit_kette"))[0].n)).toBeGreaterThan(0);
    expect(await zugaenge()).toBe(2);
    const r = await herstellen(foto1);
    expect(r.tabellen).toBeGreaterThan(0);
    expect(r.reprise_seq, JSON.stringify(r)).not.toBeNull();
    // event_log est revenu à la photo : c n'y est plus
    expect((await q("select typ from public.event_log where tabelle = 't38r16' order by id")).map((x) => x.typ)).toEqual(["t38r16.a", "t38r16.b"]);
  });

  it("② pruefer_zugang n'est pas restauré : l'accès accordé APRÈS la photo survit", async () => {
    expect(await zugaenge()).toBe(2);
    expect((await q("select grund from public.pruefer_zugang order by erteilt_am")).map((x) => x.grund))
      .toEqual(["Prüfung A (vor der Sicherung)", "Prüfung B (nach der Sicherung)"]);
  });

  it("③ la chaîne est cohérente après la reprise, et la reprise nomme la sauvegarde remise", async () => {
    const letzte = (await q("select art, sicherung_id, event_id from public.audit_kette order by seq desc limit 1"))[0];
    expect(letzte.art).toBe("reprise");
    expect(letzte.sicherung_id).toBe(foto1);
    expect(String(letzte.event_id)).toBe(String((await q("select max(id) m from public.event_log"))[0].m));
    // pendant la restauration, aucun maillon par événement réinséré : un seul maillon neuf, la reprise
    expect(Number((await q("select count(*) n from public.audit_kette where art = 'reprise'"))[0].n)).toBe(1);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
    // les événements suivants s'enchaînent sur la reprise
    await ereignis("t38r16.d", { n: 4 });
    const zwei = await q("select art, vorher_hash, hash from public.audit_kette order by seq desc limit 2");
    expect(zwei[0].art).toBe("ereignis");
    expect(zwei[0].vorher_hash).toBe(zwei[1].hash);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
  });

  it("④ retouche trouvée : un événement REMIS (grund reprise), un événement d'APRÈS (grund inhalt)", async () => {
    const a = (await q("select id, payload from public.event_log where typ = 't38r16.a'"))[0];
    await q("update public.event_log set payload = '{\"n\": 99}'::jsonb where id = $1", [a.id]);
    expect((await pruefen()).grund).toBe("reprise");
    await q("update public.event_log set payload = $2::jsonb where id = $1", [a.id, JSON.stringify(a.payload)]);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
    const d = (await q("select id, payload from public.event_log where typ = 't38r16.d'"))[0];
    await q("update public.event_log set payload = '{\"n\": 98}'::jsonb where id = $1", [d.id]);
    const p = await pruefen();
    expect(p.grund).toBe("inhalt");
    expect(String(p.bruch_event_id)).toBe(String(d.id));
    await q("update public.event_log set payload = $2::jsonb where id = $1", [d.id, JSON.stringify(d.payload)]);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
  });

  it("⑤ une deuxième restauration : deuxième reprise, chaîne toujours cohérente", async () => {
    const r = await herstellen(foto1);
    expect(r.reprise_seq).not.toBeNull();
    expect(Number((await q("select count(*) n from public.audit_kette where art = 'reprise'"))[0].n)).toBe(2);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
  });

  it("⑥ droits : audit_kette_reprise_inhalt fermé à anon et à authenticated (42501)", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      await db.exec("begin");
      await db.exec(`set local role ${rolle}`);
      const c = await fehlerCode(db.query("select public.audit_kette_reprise_inhalt($1, 0)", [foto1]));
      await db.exec("rollback");
      expect(c, rolle).toBe("42501");
    }
  });

  it("⑦ AUS et chaîne vide : aucune reprise (comme aujourd'hui)", async () => {
    // monde propre : une base neuve sans maillon
    const db2 = new PGlite({ extensions: { pgcrypto } });
    const alt = db; db = db2;
    try {
      await db.exec(DECOR);
      for (const f of migrationsListe()) if (!(OHNE && FIX.test(f))) await spielen(db, f);
      await db.exec(fs.readFileSync(SEED, "utf8"));
      await supabaseTischrechte(db);
      await q("insert into auth.users (id, email) values ($1, 'admin@t38r16.test')", [ADMIN]);
      await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t38r16.test', 'dispo', 'master')", [ADMIN]);
      await ereignis("t38r16.aus", { n: 1 });
      const f = await foto("t38r16 : AUS");
      const r = await herstellen(f);
      expect(r.reprise_seq ?? null).toBeNull();
      expect(Number((await q("select count(*) n from public.audit_kette"))[0].n)).toBe(0);
    } finally { db = alt; await db2.close(); }
  }, 900_000);
});
