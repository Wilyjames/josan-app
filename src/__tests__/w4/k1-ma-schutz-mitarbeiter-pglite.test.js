// ============================================================
//  K1-MA-SCHUTZ (30.10.2026) — DER SCHUTZ DES MITARBEITERS HÄNGT AM KONTOTYP.
//  Migration 20261031110600. Inhaber, QCM 30.10.2026 : S1 « protection selon
//  le type de compte, droits salarié réglables » ; S1.b « verrouiller la
//  colonne Salarié, sauf pour les droits prévus pour les salariés ».
//  Befund #43 6525688016 : EIN Haken « Mitarbeiter » in der Rechte-Tabelle
//  (rechte_setzen → eine Zeile rolle = 'mitarbeiter') machte
//  app_state_ma_sitzung() für JEDES MA-Konto false — trg_15 (27.10) war für
//  alle Mitarbeiter aus, MA-A schrieb die Zelle von MA-B.
//   ① Ausgangslage : MA-Sitzung, MA-A schreibt die Zelle von MA-B nicht (42501).
//   ② (A) rechte_setzen lehnt für « mitarbeiter » ein Recht ab, das der Katalog
//      nicht für Mitarbeiter vorsieht ; keine Zeile entsteht.
//   ③ (A) ein für Mitarbeiter vorgesehenes Recht (Katalog-Standard) bleibt
//      einstellbar (S1) — und (B) die Wache bleibt dabei an.
//   ④ (B) eine Zeile rolle = 'mitarbeiter', wie auch immer entstanden : jedes
//      MA-Konto bleibt MA-Sitzung, die Dispo nicht ; trg_15 hält.
//   ⑤ (B) unverändert für jedes andere Konto : dieselbe Antwort wie die
//      Fassung davor (20261030130300) ohne Mitarbeiter-Zeile.
//   ⑥ C1.b « retire » : ohne MA-Projektion (Rückweg von 20261029180600)
//      hält derselbe Schutz — er hängt nicht an der Projektion.
//   ⑦ die Migration ändert kein Recht und bindet kein Recht an eine Rolle ;
//      die Form der beiden Funktionen bleibt.
//   ⑧ mit K3-SAKRA-LN-AENDERN (120300) : die Folge-Migration 20261031136600
//      hält BEIDE Kontoart-Regeln (110600 und 120300) in einer Fassung.
//  Die Rolle mitarbeiter darf Zeilen tragen, die der Katalog für Mitarbeiter
//  vorsieht (Saat 120300 : ln.sakra_aendern) — jede andere ist verboten, und
//  keine vorhandene verschwindet (AUSGANG, streng verglichen).
//  K1_MA_SCHUTZ_OHNE_FIX=1 : die Basis ohne 110600 (② rot) ;
//  K1_MA_SCHUTZ_OHNE_FOLGE=1 : ohne 136600 (⑧ rot).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { baseAufbauen, aendern, U } from "./_ma-schreiben.js";

const MIGRATION = "20261031110600_k1_ma_schutz_kontotyp.sql";
const OHNE_FIX = process.env.K1_MA_SCHUTZ_OHNE_FIX === "1";
const FOLGE = "20261031136600_k1_ma_schutz_nach_sakra.sql";
const OHNE_FOLGE = process.env.K1_MA_SCHUTZ_OHNE_FOLGE === "1";
// die Zeilen der Rolle mitarbeiter, mit denen die Welt beginnt : genau die Saat von 120300
const AUSGANG_ERWARTET = ["ln.sakra_aendern"];
let AUSGANG = null;
const MIG_PFAD = path.join(process.cwd(), "supabase/migrations", MIGRATION);
// die Fassung davor, Wort für Wort (20261030130300)
const SITZUNG_ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261030130300_ext13_ma_sitzung_rollen_einmal.sql"), "utf8")
  .match(/create or replace function public\.app_state_ma_sitzung\(\)[\s\S]*?end \$function\$;/)[0];
const ADMIN = "00000000-0000-4000-8000-0000000a4a10";
const INAKTIV = "00000000-0000-4000-8000-0000000a4a11";
const OHNE_PROFIL = "00000000-0000-4000-8000-0000000a4a12";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];

async function als(sub, fn, { rolle = null } = {}) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, role: "authenticated", ...(rolle ? { user_role: rolle } : {}) })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const setzen = (liste) => als(ADMIN, () => q("select public.rechte_setzen($1::jsonb) r", [JSON.stringify(liste)]), { rolle: "administrator" });
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
async function sitzung(sub) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  try { return (await eins("select public.app_state_ma_sitzung() s")).s; }
  finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const maZeilen = async () => (await q("select permission from public.role_permissions where rolle = 'mitarbeiter' order by 1")).map((r) => r.permission);
// Zeilen der Rolle mitarbeiter, die der Katalog NICHT für Mitarbeiter vorsieht : immer leer
const fremdeMaZeilen = async () => (await q(`select rp.permission from public.role_permissions rp
    where rp.rolle = 'mitarbeiter' and not exists (select 1 from public.rechte_katalog k
      where k.recht = rp.permission and 'mitarbeiter' = any (k.standard)) order by 1`)).map((r) => r.permission);
const mitAusgang = (...dazu) => [...new Set([...AUSGANG, ...dazu])].sort();
// MA-A (Anna) schreibt die Zelle von MA-B (Bert) : KW43, Block 0, Dienstag, Person 1
const fremdeZelle = () => aendern(db, "anna", "state:ist", (m) => ({ ...m, KW43_0_1_1: { von: "07:00", bis: "23:00" } }), {});
const eigeneZelle = () => aendern(db, "anna", "state:ist", (m) => ({ ...m, KW43_0_1_0: { von: "07:00", bis: "15:00" } }), {});
const verweigert = (r) => { expect(r.ok, "hätte abgelehnt werden müssen").toBe(false); expect(r.code).toBe("42501"); };

const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: "2026-10-19T00:00:00.000Z",
  blocks: [{ a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()],
        [leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] }],
};

beforeAll(async () => {
  db = await baseAufbauen({ ohne: [...(OHNE_FIX ? [MIGRATION] : []), ...(OHNE_FOLGE ? [FOLGE] : [])] });
  for (const [id, mail] of [[ADMIN, "admin@test"], [INAKTIV, "inaktiv@test"], [OHNE_PROFIL, "geist@test"]])
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@test', 'disposition', 'master')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, 'inaktiv@test', 'mitarbeiter', null, 'inak-c', false)", [INAKTIV]);
  await q("insert into public.app_state (key, value, version) values ('plan:week:KW43', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WOCHE)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("K1-MA-SCHUTZ · ① Ausgangslage", () => {
  it("① nur vorgesehene Mitarbeiter-Zeilen (Saat 120300) ; trotzdem MA-Sitzung ; MA-A schreibt die eigene Zelle, die von MA-B nicht (42501)", async () => {
    AUSGANG = await maZeilen();
    expect(AUSGANG).toEqual(AUSGANG_ERWARTET);
    expect(await fremdeMaZeilen()).toEqual([]);
    expect(await sitzung(U.anna)).toBe(true);
    expect(await sitzung(U.dispo)).toBe(false);
    expect(await sitzung(ADMIN)).toBe(false);
    expect(await eigeneZelle()).toMatchObject({ ok: true });
    verweigert(await fremdeZelle());
  });
});

describe("K1-MA-SCHUTZ · ② ③ (A) die Spalte « Mitarbeiter » ist am Server gesperrt (S1.b)", () => {
  it("② ein Recht, das der Katalog nicht für Mitarbeiter vorsieht : abgelehnt (42501), keine Zeile, kein Journal", async () => {
    const journal = async () => (await eins("select count(*)::int n from public.event_log where typ = 'rechte.geaendert'")).n;
    const j0 = await journal();
    for (const recht of ["ansicht.plan", "schreiben.plan", "sonder.werksreset"]) {
      const f = await fehler(setzen([{ rolle: "mitarbeiter", recht, an: true }]));
      expect(f, recht).not.toBeNull();
      expect(f.code, recht).toBe("42501");
      expect(f.message, recht).toMatch(/Spalte „Mitarbeiter“ ist gesperrt/);
    }
    // ein Paket mit einer gesperrten Zeile fällt ganz (eine Transaktion)
    const f = await fehler(setzen([{ rolle: "teamleiter", recht: "sonder.werksreset", an: true }, { rolle: "mitarbeiter", recht: "ansicht.plan", an: true }]));
    expect(f && f.code).toBe("42501");
    expect((await q("select 1 from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.werksreset'")).length).toBe(0);
    expect(await maZeilen()).toEqual(AUSGANG);
    expect(await fremdeMaZeilen()).toEqual([]);
    expect(await journal()).toBe(j0);
    expect(await sitzung(U.anna)).toBe(true);
    verweigert(await fremdeZelle());
  });

  it("②b die anderen Rollen bleiben einstellbar, wie vorher", async () => {
    await setzen([{ rolle: "teamleiter", recht: "sonder.werksreset", an: true }]);
    expect((await q("select 1 from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.werksreset'")).length).toBe(1);
    await setzen([{ rolle: "teamleiter", recht: "sonder.werksreset", an: false }]);
    expect((await q("select 1 from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.werksreset'")).length).toBe(0);
  });

  it("③ ein für Mitarbeiter vorgesehenes Recht (Katalog-Standard ∋ mitarbeiter) bleibt einstellbar — und die Wache bleibt an", async () => {
    const vorgesehen = (await q("select recht from public.rechte_katalog where 'mitarbeiter' = any (standard) order by 1")).map((r) => r.recht);
    expect(vorgesehen).toContain("sonder.verdienst_eigen");
    expect(vorgesehen).toContain("ln.sakra_aendern");
    await setzen([{ rolle: "mitarbeiter", recht: "sonder.verdienst_eigen", an: true }]);
    expect(await maZeilen()).toEqual(mitAusgang("sonder.verdienst_eigen"));
    expect((await als(U.anna, () => q("select public.hat_recht('sonder.verdienst_eigen') v"), { rolle: "mitarbeiter" }))[0].v).toBe(true);
    // (B) : die Zeile schaltet die MA-Wache NICHT ab
    expect(await sitzung(U.anna)).toBe(true);
    expect(await sitzung(U.bert)).toBe(true);
    verweigert(await fremdeZelle());
    // Entziehen geht immer (es gibt nichts) — und nimmt NUR diese Zeile : die Saat bleibt
    await setzen([{ rolle: "mitarbeiter", recht: "sonder.verdienst_eigen", an: false }]);
    expect(await maZeilen()).toEqual(AUSGANG);
  });
});

describe("K1-MA-SCHUTZ · ④ ⑤ (B) die MA-Sitzung hängt am Kontotyp", () => {
  it("④ eine Zeile rolle = 'mitarbeiter' (z. B. aus der Zeit vor der Sperre) : jedes MA-Konto bleibt MA, trg_15 hält", async () => {
    // keine umschließende Transaktion : die erwartete 42501 bräche sie ab (25P02) ; aufgeräumt wird im finally
    await q("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ansicht.plan') on conflict do nothing");
    try {
      expect(await sitzung(U.anna)).toBe(true);
      expect(await sitzung(U.bert)).toBe(true);
      expect(await sitzung(INAKTIV)).toBe(true);
      expect(await sitzung(U.dispo)).toBe(false);
      expect(await sitzung(ADMIN)).toBe(false);
      verweigert(await fremdeZelle());
      expect(await eigeneZelle()).toMatchObject({ ok: true });
      // Entziehen bleibt möglich : die Spalte lässt sich aufräumen
      await setzen([{ rolle: "mitarbeiter", recht: "ansicht.plan", an: false }]);
      expect(await maZeilen()).toEqual(AUSGANG);
    } finally { await q("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ansicht.plan'"); }
    expect(await maZeilen()).toEqual(AUSGANG);
  });

  it("⑤ ohne Mitarbeiter-Zeile : dieselbe Antwort wie die Fassung davor, für jedes Konto", async () => {
    await db.exec("begin");
    try { await q("delete from public.role_permissions where rolle = 'mitarbeiter'"); await sitzungVergleich(); }
    finally { await db.exec("rollback"); }
  });
});

/** ⑤ : neue und alte Fassung, für jedes Konto. */
async function sitzungVergleich() {
  await db.exec(SITZUNG_ALT.replace("public.app_state_ma_sitzung()", "pg_temp.sitzung_alt()"));
  const faelle = [["ohne claims", ""], ["service_role", JSON.stringify({ role: "service_role" })],
    ...[["anna", U.anna], ["bert", U.bert], ["dispo", U.dispo], ["admin", ADMIN], ["inaktiv", INAKTIV], ["ohne Profil", OHNE_PROFIL]]
      .map(([n, sub]) => [n, JSON.stringify({ sub, role: "authenticated" })])];
  const antworten = {};
  for (const [name, c] of faelle) {
    await q("select set_config('request.jwt.claims', $1, false)", [c]);
    const r = await eins("select public.app_state_ma_sitzung() neu, pg_temp.sitzung_alt() alt");
    await q("select set_config('request.jwt.claims', '', false)");
    expect(r.neu, name).toBe(r.alt);
    antworten[name] = r.neu;
  }
  expect(antworten).toEqual({ "ohne claims": false, service_role: false, anna: true, bert: true, dispo: false, admin: false, inaktiv: true, "ohne Profil": true });
}

describe("K1-MA-SCHUTZ · ⑥ C1.b « retire » : der Schutz hängt nicht an der MA-Projektion", () => {
  it("⑥ MA-Projektion zurückgenommen (Rückweg 20261029180600) + Mitarbeiter-Zeile : trg_15 hält trotzdem", async () => {
    const spec = await q("select grundschluessel, spec::text spec, notiz from public.app_state_eigen_spec");
    expect(spec.some((z) => JSON.parse(z.spec).ma), "die Projektion ist vorher da").toBe(true);
    try {
      // der dokumentierte Rückweg der Projektion (20261029180600, ROLLBACK)
      await q("update public.app_state_eigen_spec set spec = spec - 'ma'");
      await q("delete from public.app_state_eigen_spec where spec = '{}'::jsonb");
      await q("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ansicht.plan') on conflict do nothing");
      expect(await sitzung(U.anna)).toBe(true);
      verweigert(await fremdeZelle());
    } finally {
      await q("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ansicht.plan'");
      await q("delete from public.app_state_eigen_spec");
      for (const z of spec) await q("insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values ($1, $2::jsonb, $3)", [z.grundschluessel, z.spec, z.notiz]);
    }
  });
});

describe("K1-MA-SCHUTZ · ⑦ kein Recht geändert, keines an eine Rolle gebunden, die Form bleibt", () => {
  it("⑦a die Migration schreibt keine Daten : nur create or replace function, revoke, grant, comment", () => {
    const text = fs.readFileSync(MIG_PFAD, "utf8");
    const ohneKommentar = text.replace(/--[^\n]*/g, "");
    const ohneKoerper = ohneKommentar.replace(/\$function\$[\s\S]*?\$function\$/g, "$function$$function$").replace(/'(?:[^']|'')*'/g, "''");
    const anweisungen = ohneKoerper.split(";").map((s) => s.trim()).filter(Boolean);
    expect(anweisungen.length).toBeGreaterThan(3);
    for (const a of anweisungen) expect(a, a.slice(0, 80)).toMatch(/^(create or replace function public\.(app_state_ma_sitzung|rechte_setzen)\(|revoke |grant |comment on function )/);
    expect(ohneKoerper).not.toMatch(/\b(insert|update|delete|truncate|alter|drop)\b/i);
  });

  it("⑦b keine Rechte-Liste im Code : die Sperre liest den Katalog, kein Recht steht neben der Rolle", () => {
    const koerper = fs.readFileSync(MIG_PFAD, "utf8").replace(/--[^\n]*/g, "").match(/function public\.rechte_setzen[\s\S]*?\$function\$;/)[0];
    const sperre = koerper.match(/if v_an and v_rolle = 'mitarbeiter'[\s\S]*?end if;/)[0];
    expect(sperre).toMatch(/rechte_katalog/);
    expect(sperre).not.toMatch(/'(ansicht|schreiben|lesen|sonder)\.[a-z_]+'/);
  });

  it("⑦c die Form : Signatur, Sprache, Volatilität, security definer, search_path, Rechte — wie vorher", async () => {
    const form = async (sig) => eins(`select pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype::text ret, p.provolatile v,
        p.prosecdef def, p.proconfig cfg, l.lanname lang,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = $1::regprocedure`, [sig]);
    expect(await form("public.app_state_ma_sitzung()")).toEqual({ args: "", ret: "boolean", v: "s", def: true,
      cfg: ["search_path=public, pg_temp"], lang: "plpgsql", anon: false, auth: false, svc: false });
    expect(await form("public.rechte_setzen(jsonb)")).toEqual({ args: "p_aenderungen jsonb", ret: "jsonb", v: "v", def: true,
      cfg: ["search_path=public, pg_temp"], lang: "plpgsql", anon: false, auth: true, svc: true });
  });
});

describe("K1-MA-SCHUTZ · ⑧ zusammen mit K3-SAKRA-LN-AENDERN (120300) : eine Fassung, beide Kontoart-Regeln", () => {
  it("⑧ die gültige app_state_ma_sitzung trägt profiles.role (110600) UND aktuelle_rollen = {mitarbeiter} (120300)", async () => {
    const def = (await eins("select pg_get_functiondef('public.app_state_ma_sitzung()'::regprocedure) d")).d;
    expect(def).toMatch(/p\.role = 'mitarbeiter'/);
    expect(def).toMatch(/v_rollen = ARRAY\['mitarbeiter'::text\]|v_rollen = array\['mitarbeiter'\]::text\[\]/i);
    expect(def).toMatch(/not exists \(select 1 from public\.role_permissions rp/);
    expect((def.match(/aktuelle_rollen\(\)/g) || []).length, "ein Aufruf (EXT-13 ①)").toBe(1);
    expect(await maZeilen()).toEqual(AUSGANG);
  });

  it("⑧b Konto ohne Profil mit Rolle mitarbeiter im Token, Mitarbeiter-Zeile vorhanden : MA-Sitzung (Regel 120300)", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: OHNE_PROFIL, role: "authenticated", user_role: "mitarbeiter" })]);
    try { expect((await eins("select public.app_state_ma_sitzung() s")).s).toBe(true); }
    finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
  });
});
