// ============================================================
//  A.mig · 14.11.2026 · train 42 (en préparation) · P3 P94 — 20261113433490 : le Sakra change le LN de sa
//  Baustelle en NOUVELLE Fassung (enveloppe app_state_ma_dokumente / trg_15), sous read_from["ln:sakra_aendern"].
//  Monde de la matrice RLS (droits de PRODUCTION), SANS 433490 au départ ; le fichier est lu au moment du test.
//   ⓪ sans 433490 : même avec la clé, le droit et ma:schutz_kontoart, la Fassung du Sakra → 42501 (le trou) ;
//   ① avec 433490, clé AUS : rien ne change (42501, la basis seule) ;
//   ② AN : le Sakra écrit v2 (vorgaenger v1, version 2) ; v1 reste ; un second v2 sur le même v1 → 42501 ;
//   ③ AN : un MA qui n'est pas Sakra de ce Kasten → 42501 ;
//   ④ AN : LN signé par le client, ou angenommen par le LN-Manager → 42501 ;
//   ⑤ AN sans le droit → 42501 ;
//   ⑥ la pose ne sème AUCUNE ligne de role_permissions ; le catalogue porte le droit (standard mitarbeiter) ;
//   ⑦ fonctions fermées (anon, authenticated) ; anon → 42501 ;
//   ⑧ rejeu : la basis n'est renommée qu'une fois ; 0 « delete from / drop / truncate » dans le fichier.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261113433490_p94_sakra_ln_aendern.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const KEY = "state:dokumente";
const WOCHE = { tag: "KW41", monday: "2026-10-05T00:00:00.000Z", blocks: [
  { a: "Musterstadt", rn: "R1", t: ["Musterstadt", "", "", "", "", "", ""], d: [["07:00-15:30", "Kunde"], null, null, null, null, null, null],
    p: [[["150 SA", KONTEN.ma.name, "", "", KONTEN.ma.maId, ""]], [["100 SI", KONTEN.ma2.name, "", "", KONTEN.ma2.maId, ""]]], m: [] }] };
const LN = (id, x = {}) => ({ id, vorlage: "LNW-INFRAGO", baustelle: "KW41|0", akte: null, anr: "A-P94-1", sids: [], zeitraum: { von: "2026-10-05", bis: "2026-10-05" },
  version: 1, zustand: "gesendet", unterschriften: [], umlauf: [], entscheidungen: [], verlauf: [], tabellen: { blatt1: [{ bis: "15:30" }] }, ...x });
const V2 = (vor, id, x = {}) => ({ ...vor, id, vorgaenger: vor.id, wurzel: vor.wurzel || vor.id, version: vor.version + 1, zustand: "Entwurf",
  unterschriften: [], umlauf: [], entscheidungen: [], verlauf: [{ herkunft: "sakra", grund: "Zeit geändert" }], tabellen: { blatt1: [{ bis: "17:00" }] }, ...x });

let db;
const roh = async (sql, p) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const liste = async () => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
const stand = async (docs) => roh("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(docs)]);
const readFrom = async (k, an) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (an) await db.query("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [k]);
  else await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [k]);
};
const recht = async (an) => an
  ? roh("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ln.sakra_aendern') on conflict do nothing")
  : roh("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ln.sakra_aendern'");
/** une Fassung écrite au serveur, par dokument_setzen, comme ce compte */
async function setzen(wer, dok) {
  const k = KONTEN[wer];
  const v = Number((await db.query("select version from public.app_state where key = $1", [KEY])).rows[0].version);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  await db.exec("begin");
  try {
    const r = (await db.query("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), v])).rows[0].r;
    await db.exec("commit");
    const o = typeof r === "string" ? JSON.parse(r) : r;
    return o && o.ok === false ? `nicht ok ${JSON.stringify(o)}` : "ok";
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const allumer = async () => { await readFrom("ma:schutz_kontoart", true); await recht(true); await readFrom("ln:sakra_aendern", true); };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI] });   // monde SANS 433490
  await roh("insert into public.app_state (key, value, version) values ('plan:week:KW41', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WOCHE)]);
}, 600000);

describe("P94 · 433490 · le Sakra change le LN de sa Baustelle en nouvelle Fassung", () => {
  it("⓪ sans 433490 : clé, droit et ma:schutz_kontoart allumés, la Fassung du Sakra → 42501 (le trou)", async () => {
    await stand([LN("lnw-a")]); await allumer();
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toBe("42501");
    expect((await liste()).map((d) => d.id)).toEqual(["lnw-a"]);
    await readFrom("ln:sakra_aendern", false); await recht(false);
  });
  it("① avec 433490, clé AUS (droit et schutz allumés) : rien ne change, 42501", async () => {
    await db.exec(MIG());
    await stand([LN("lnw-a")]); await readFrom("ma:schutz_kontoart", true); await recht(true); await readFrom("ln:sakra_aendern", false);
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toBe("42501");
    await recht(false);
  });
  it("② AN : le Sakra écrit v2 ; v1 reste ; une seconde Fassung du même v1 → 42501", async () => {
    await stand([LN("lnw-a")]); await allumer();
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toBe("ok");
    const l = await liste();
    expect(l.map((d) => d.id)).toEqual(["lnw-a", "lnw-a-2"]);
    expect(l[1]).toMatchObject({ vorgaenger: "lnw-a", version: 2 });
    expect(l[1].tabellen.blatt1[0].bis).toBe("17:00");
    expect(l[0].tabellen.blatt1[0].bis, "v1 reste").toBe("15:30");
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2b"))).toBe("42501");
  });
  it("③ AN : un MA qui n'est pas Sakra de ce Kasten → 42501", async () => {
    await stand([LN("lnw-b")]); await allumer();
    expect(await setzen("ma2", V2(LN("lnw-b"), "lnw-b-2"))).toBe("42501");
  });
  it("④ AN : signé par le client, ou angenommen par le LN-Manager → 42501", async () => {
    const sig = LN("lnw-k", { unterschriften: [{ zone: "auftraggeber", modus: "kundenmodus", name: "KUNDE" }] });
    const ang = LN("lnw-n", { entscheidungen: [{ art: "angenommen", am: "2026-10-06T08:00:00.000Z", von: "LN" }] });
    await stand([sig, ang]); await allumer();
    expect(await setzen("ma", V2(sig, "lnw-k-2"))).toBe("42501");
    expect(await setzen("ma", V2(ang, "lnw-n-2"))).toBe("42501");
  });
  it("⑤ AN sans le droit → 42501", async () => {
    await stand([LN("lnw-a")]); await allumer(); await recht(false);
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toBe("42501");
  });
  it("⑥ la pose ne sème aucune ligne de role_permissions ; le catalogue porte le droit (standard mitarbeiter)", async () => {
    await recht(false);
    await db.exec(MIG());
    expect((await db.query("select count(*)::int n from public.role_permissions where permission = 'ln.sakra_aendern'")).rows[0].n).toBe(0);
    const k = (await db.query("select label, standard from public.rechte_katalog where recht = 'ln.sakra_aendern'")).rows[0];
    expect(k.label).toMatch(/^Sakra: Leistungsnachweis/);
    expect(k.standard).toEqual(["mitarbeiter"]);
  });
  it("⑦ fonctions fermées (anon, authenticated) ; anon → 42501", async () => {
    for (const f of ["public.ln_sakra_fassung_grund(jsonb,jsonb,text,text)", "public.app_state_ma_dokumente(jsonb,jsonb,text,text)", "public.app_state_ma_dokumente_basis(jsonb,jsonb,text,text)"]) {
      const x = (await db.query(`select bool_or(has_function_privilege(r, $1, 'EXECUTE')) e from unnest(array['anon','authenticated']) r`, [f])).rows[0].e;
      expect(x, f).toBe(false);
    }
    await db.exec("set role anon");
    let c = null;
    try { await db.query("select public.ln_sakra_fassung_grund('[]'::jsonb, '{}'::jsonb, 'x', 'y')"); } catch (e) { c = e.code; }
    finally { await db.exec("reset role"); }
    expect(c).toBe("42501");
  });
  it("⑧ rejeu : basis renommée une fois, l'enveloppe l'appelle ; 0 delete/drop/truncate dans le fichier", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    const n = (await db.query("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname in ('app_state_ma_dokumente', 'app_state_ma_dokumente_basis')")).rows[0].n;
    expect(n).toBe(2);
    const d = (await db.query("select pg_get_functiondef('public.app_state_ma_dokumente(jsonb,jsonb,text,text)'::regprocedure) d")).rows[0].d;
    expect(d).toMatch(/app_state_ma_dokumente_basis/);
    expect(d).toMatch(/ln:sakra_aendern/);
    expect(MIG().replace(/^--.*$/gm, "")).not.toMatch(/\b(delete\s+from|drop\s|truncate)\b/i);
  });
});
