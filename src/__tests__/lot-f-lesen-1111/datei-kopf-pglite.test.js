// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » ② — app_state_datei_meta_kopf
//  (20261111106100 / 106200) : der Kopf einer Pièce ohne ihre Octets.
//  ① PARITÄT : dieselben Zeilen wie app_state_datei_meta, für drei Sitzungen
//    (Dispo, MA lesen_scharf, Konto ohne Profil), Schalter AUS und EIN.
//  ② der Kopf FOLGT jeder Schreibung (App-Schreibung, SQL ohne Versionssprung,
//    Wert, der kein Objekt ist) ; eine unlesbare Pièce lässt sich schreiben, und
//    die Lesung meldet für sie denselben Fehler wie die alte Tür.
//  ③ RECHTE : app_state_datei_kopf_holen gibt einer Sitzung, die die Zeile
//    nicht liest, nichts ; die Tabelle ist keinem Client lesbar ; anon : kein Recht.
//  ④ GEWINN : TOAST-Seiten von app_state je Lesung (EIN : keine) und Zeit.
//  ⑤ Nachziehen : idempotent, zählt.
//  Rot ohne die Migrationen : LOTF_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { welt, median, MA, BUERO } from "./_welt.js";

const NEU = ["20261111106100_lot_f_datei_kopf.sql", "20261111106200_lot_f_datei_kopf_nachziehen.sql"];
const OHNE = process.env.LOTF_OHNE === "1";
const FREMD = "00000000-0000-4000-8000-0000000f1109";   // Konto ohne Profil

// base64, das nicht komprimiert (wie ein echtes Bild) : der Wert liegt ganz im TOAST
function b64(n, seed) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let s = seed >>> 0, aus = "";
  for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; aus += A[(s >>> 16) & 63]; }
  return aus;
}
const daten = (n, seed) => "data:application/pdf;base64," + b64(n, seed);
const GROSS = Array.from({ length: 24 }, (_, i) => "file:gross" + String(i).padStart(2, "0"));
const KEYS = ["file:vorn", "file:hinten", "file:ohne", "file:tief", "file:liste", "file:eigen", "anders:x", "state:lohn_probe",
  "file:fehlt", "file:vorn", null, "file:gross03"];

let W;
const schalter = (an) => W.q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - 'datei_kopf') || excluded.value`, [JSON.stringify(an ? { datei_kopf: "ein" } : {})]);
const zeilen = (wer, fn, keys = KEYS) => W.als(wer, () => W.q(`select * from public.${fn}($1) order by key`, [keys]));

beforeAll(async () => {
  W = await welt({ ohne: OHNE ? NEU : [] });
  await W.q("insert into auth.users (id, email) values ($1, 'fremd@f1111.test')", [FREMD]);
  await W.q("update public.app_state_ma_schalter set scharf = true, lesen_scharf = true");
  const d = daten(3000, 7);
  await W.setzen("file:vorn", { data: d, name: "vorn.pdf", type: "application/pdf", sha256: "aa" });
  await W.setzen("file:hinten", { name: "hinten.jpg", type: "image/jpeg", sha256: "bb", data: d });
  await W.setzen("file:ohne", { name: "ohne.txt", type: "text/plain" });
  await W.setzen("file:tief", { meta: { data: "x" }, name: "tief.pdf", data: d });
  await W.setzen("file:liste", [1, 2]);
  await W.setzen("file:eigen", { name: "eigen.pdf", type: "application/pdf", data: d });
  await W.q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:eigen', $1)", [MA]);
  await W.setzen("anders:x", { name: "nicht", data: d });
  await W.setzen("state:lohn_probe", { name: "geheim" });
  for (const [i, k] of GROSS.entries()) await W.setzen(k, { name: `g${i}.pdf`, type: "application/pdf", data: daten(600_000, 100 + i), sha256: "s" + i });
  await W.q("analyze public.app_state");
}, 900_000);
afterAll(async () => { if (W) await W.db.close(); });

describe("lot-f ② app_state_datei_meta_kopf", () => {
  it("① dieselben Zeilen wie app_state_datei_meta — drei Sitzungen, Schalter AUS und EIN", async () => {
    const gesehen = {};
    for (const an of [false, true]) {
      await schalter(an);
      for (const [n, wer] of [["dispo", BUERO], ["ma", MA], ["fremd", FREMD]]) {
        const alt = await zeilen(wer, "app_state_datei_meta");
        const neu = await zeilen(wer, "app_state_datei_meta_kopf");
        expect(neu.fehler, JSON.stringify(neu).slice(0, 300)).toBeUndefined();
        expect(neu, `${n} ${an ? "EIN" : "AUS"}`).toEqual(alt);
        gesehen[n] = neu.map((z) => z.key);
      }
    }
    expect(gesehen.dispo).toEqual(["file:eigen", "file:gross03", "file:hinten", "file:ohne", "file:tief", "file:vorn"]);
    expect(Math.min(gesehen.ma.length, gesehen.fremd.length)).toBeLessThan(gesehen.dispo.length);   // die Sitzung zählt
    process.stdout.write(`[lot-f ②] Rechte : dispo ${gesehen.dispo.length}, ma ${gesehen.ma.length}, ohne Profil ${gesehen.fremd.length}\n`);
    // 200 Schlüssel : der 201. wird nicht gelesen ; NULL → nichts
    const viele = [...Array.from({ length: 200 }, (_, i) => `anders:${i}`), "file:vorn"];
    expect(await zeilen(BUERO, "app_state_datei_meta_kopf", viele)).toEqual([]);
    expect(await zeilen(BUERO, "app_state_datei_meta_kopf", null)).toEqual([]);
  });

  it("② der Kopf folgt jeder Schreibung ; eine unlesbare Pièce lässt sich schreiben und meldet denselben Fehler", async () => {
    await schalter(true);
    const gleich = async (was) => {
      const alt = await zeilen(BUERO, "app_state_datei_meta", ["file:wandel"]);
      const neu = await zeilen(BUERO, "app_state_datei_meta_kopf", ["file:wandel"]);
      expect(neu, was).toEqual(alt);
      return neu;
    };
    await W.setzen("file:wandel", { name: "eins.pdf", type: "application/pdf", data: daten(5000, 1), sha256: "e1" });
    expect((await gleich("neu"))[0]).toMatchObject({ name: "eins.pdf", groesse: 5028, sha256: "e1" });
    await W.setzen("file:wandel", { name: "zwei.pdf", type: "application/pdf", data: daten(7000, 2), sha256: "e2" });
    expect((await gleich("App-Schreibung"))[0]).toMatchObject({ name: "zwei.pdf", groesse: 7028, sha256: "e2" });
    // SQL von Hand, ohne Versionssprung : der Auslöser zieht nach
    await W.q("update public.app_state set value = $1 where key = 'file:wandel'", [JSON.stringify({ name: "drei.pdf", type: "application/pdf", data: daten(7000, 3), sha256: "e3" })]);
    expect((await gleich("SQL ohne Versionssprung"))[0]).toMatchObject({ name: "drei.pdf", sha256: "e3" });
    // der Kopf ist veraltet (Auslöser für diese Schreibung stumm) : das Tripel passt nicht → gerechnet wie heute
    await W.db.exec("alter table public.app_state disable trigger trg_98_datei_kopf");
    await W.setzen("file:wandel", { name: "vier.pdf", type: "application/pdf", data: daten(900, 4), sha256: "e4" });
    await W.db.exec("alter table public.app_state enable trigger trg_98_datei_kopf");
    expect((await gleich("veralteter Kopf"))[0]).toMatchObject({ name: "vier.pdf", groesse: 928, sha256: "e4" });
    await W.setzen("file:wandel", [1, 2, 3]);
    expect(await gleich("kein Objekt")).toEqual([]);
    // unlesbar : die Schreibung geht durch, beide Türen melden den Fehler
    await W.setzen("file:kaputt", "{kein json");
    expect((await W.q("select count(*)::int n from public.app_state where key = 'file:kaputt'"))[0].n).toBe(1);
    const a = await zeilen(BUERO, "app_state_datei_meta", ["file:kaputt"]);
    const n = await zeilen(BUERO, "app_state_datei_meta_kopf", ["file:kaputt"]);
    expect(a.code).toBeTruthy();
    expect(n.code).toBe(a.code);
    await W.q("update public.app_state set value = $1 where key = 'file:kaputt'", [JSON.stringify({ name: "heil.txt" })]);
  });

  it("③ RECHTE : der Kopf einer Zeile, die die Sitzung nicht liest, bleibt zu ; die Tabelle ist keinem Client lesbar ; anon hat kein Recht", async () => {
    await schalter(true);
    const [z] = await W.q("select version, updated_at am, octet_length(value) l from public.app_state where key = 'file:gross03'");
    const holen = (wer) => W.als(wer, () => W.q("select * from public.app_state_datei_kopf_holen('file:gross03', $1, $2, $3)", [z.version, z.am, z.l]));
    expect((await holen(BUERO)).length).toBe(1);
    const maSieht = (await zeilen(MA, "app_state_datei_meta", ["file:gross03"])).length;
    expect((await holen(MA)).length).toBe(maSieht);
    const fremdSieht = (await zeilen(FREMD, "app_state_datei_meta", ["file:gross03"])).length;
    expect((await holen(FREMD)).length).toBe(fremdSieht);
    expect(Math.min(maSieht, fremdSieht)).toBe(0);   // eine der beiden Sitzungen liest die Pièce nicht — und bekommt den Kopf nicht
    // falsches Tripel : nichts, auch für die Dispo
    expect((await W.als(BUERO, () => W.q("select * from public.app_state_datei_kopf_holen('file:gross03', $1, $2, $3)", [z.version, z.am, Number(z.l) + 1]))).length).toBe(0);
    // RLS an, keine Policy : keine Zeile (auf Supabase zusätzlich 42501 — die Migration nimmt das Tabellenrecht)
    for (const wer of [BUERO, MA]) { const r = await W.als(wer, () => W.q("select * from public.app_state_datei_kopf")); expect(r.code === "42501" || (Array.isArray(r) && r.length === 0), JSON.stringify(r).slice(0, 200)).toBe(true); }
    expect((await W.q("select relrowsecurity r, (select count(*)::int from pg_policy where polrelid = c.oid) p from pg_class c where oid = 'public.app_state_datei_kopf'::regclass"))[0]).toEqual({ r: true, p: 0 });
    for (const f of ["app_state_datei_meta_kopf(array['file:vorn'])", "app_state_datei_kopf_holen('file:vorn', 1, now(), 1)", "app_state_datei_kopf_an()"])
      expect((await W.als(null, () => W.q(`select * from public.${f}`))).code, f).toBe("42501");
    for (const f of ["app_state_datei_kopf_setzen('file:vorn', '{}', 1, now())", "app_state_datei_kopf_nachziehen(1)"])
      expect((await W.als(MA, () => W.q(`select public.${f}`))).code, f).toBe("42501");
  });

  it("④ GEWINN : 24 Pièces von 600 kB — EIN liest keine TOAST-Seite von app_state", async () => {
    const stand = async () => {
      for (let i = 0; i < 2; i++) { await W.q("select pg_stat_force_next_flush()"); await W.q("select 1"); }
      await W.q("select pg_stat_clear_snapshot()");
      const [s] = await W.q("select coalesce(toast_blks_read, 0) + coalesce(toast_blks_hit, 0) as n from pg_statio_user_tables where relname = 'app_state'");
      return Number(s.n);
    };
    const toast = async (fn) => {
      const vor = await stand();
      const r = await zeilen(BUERO, fn, GROSS);
      expect(r.length).toBe(GROSS.length);
      return (await stand()) - vor;
    };
    await schalter(false);
    const altSeiten = await toast("app_state_datei_meta");
    const ausSeiten = await toast("app_state_datei_meta_kopf");
    const tAlt = await median(() => zeilen(BUERO, "app_state_datei_meta", GROSS), 5);
    await schalter(true);
    const einSeiten = await toast("app_state_datei_meta_kopf");
    const tEin = await median(() => zeilen(BUERO, "app_state_datei_meta_kopf", GROSS), 5);
    process.stdout.write(`[lot-f ②] 24 Pièces × 600 kB : TOAST-Seiten alt ${altSeiten}, neu AUS ${ausSeiten}, neu EIN ${einSeiten} ; Zeit alt ${tAlt.toFixed(1)} ms, EIN ${tEin.toFixed(1)} ms\n`);
    expect(altSeiten).toBeGreaterThan(1000);
    expect(ausSeiten).toBeGreaterThan(1000);
    expect(einSeiten).toBe(0);
    expect(tEin).toBeLessThan(tAlt);   // PGlite hält alles im Speicher : der harte Beweis sind die Seiten (auf Platte : E/A)
  });

  it("⑤ Nachziehen : füllt, was fehlt, zählt, und ist idempotent", async () => {
    await W.setzen("file:kaputt2", "{kein json");
    await W.db.exec("truncate public.app_state_datei_kopf");   // der Banc spielt « vor dem Auslöser » ; die Migration löscht nie
    const n = (await W.q("select count(*)::int n from public.app_state where key like 'file:%' and value is not null"))[0].n;
    const [a] = await W.q("select public.app_state_datei_kopf_nachziehen(5) r");
    expect(a.r).toEqual({ gesetzt: 5, unlesbar: 0, offen: n - 5 });
    const [b] = await W.q("select public.app_state_datei_kopf_nachziehen(null) r");
    expect(b.r).toEqual({ gesetzt: n - 6, unlesbar: 1, offen: 1 });
    const [c] = await W.q("select public.app_state_datei_kopf_nachziehen(null) r");
    expect(c.r).toEqual({ gesetzt: 0, unlesbar: 1, offen: 1 });
    await schalter(true);
    expect(await zeilen(BUERO, "app_state_datei_meta_kopf")).toEqual(await zeilen(BUERO, "app_state_datei_meta"));
    await W.q("update public.app_state set value = '{}' where key = 'file:kaputt2'");
    await schalter(false);
  });
});
