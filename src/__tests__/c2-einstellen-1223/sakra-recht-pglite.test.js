// ============================================================
//  C2-EINSTELLEN C1 (23.12.2026) — 20261223150600 : kein Mitarbeiter kommt an ein unterschriebenes Dokument, auch dann nicht, wenn die
//  Rolle eine Zeile trägt. Der Chef hat das Recht des Sakra am 23.12. ABGELEHNT : 20261223150700 ist aus dem Baum genommen ; die Zeile
//  schreibt hier nur der Bank selbst, als Probe. Alle Migrationen, Produktionsrechte, keine echte Basis. DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const M600 = "20261223150600_signiert_ma_sitzung_1223.sql";
const mig = (f) => fs.readFileSync("supabase/migrations/" + f, "utf8");
const inverse = (f) => fs.readFileSync("supabase/rollback/" + f.replace(".sql", "_inverse.sql"), "utf8");
const KEY = "state:dokumente";
const ALT = "not exists (select 1 from public.role_permissions rp where rp.rolle::text = any (public.aktuelle_rollen()))";
const WOCHE = { tag: "KW41", monday: "2026-10-05T00:00:00.000Z", blocks: [
  { a: "Musterstadt", rn: "R1", t: ["Musterstadt", "", "", "", "", "", ""], d: [["07:00-15:30", "Kunde"], null, null, null, null, null, null],
    p: [[["150 SA", KONTEN.ma.name, "", "", KONTEN.ma.maId, ""]], [["100 SI", KONTEN.ma2.name, "", "", KONTEN.ma2.maId, ""]]], m: [] }] };
const LN = (id, x = {}) => ({ id, vorlage: "LNW-INFRAGO", baustelle: "KW41|0", akte: null, anr: "A-C1-1", sids: [], zeitraum: { von: "2026-10-05", bis: "2026-10-05" },
  version: 1, zustand: "gesendet", unterschriften: [], umlauf: [], entscheidungen: [], verlauf: [], tabellen: { blatt1: [{ bis: "15:30" }] }, ...x });
const V2 = (vor, id) => ({ ...vor, id, vorgaenger: vor.id, wurzel: vor.id, version: 2, zustand: "Entwurf",
  unterschriften: [], umlauf: [], entscheidungen: [], verlauf: [{ herkunft: "sakra", grund: "Zeit geändert" }], tabellen: { blatt1: [{ bis: "17:00" }] } });
const SIGNIERT = LN("lnw-s", { zustand: "unterschrieben", unterschriften: [{ zone: "auftraggeber", modus: "kundenmodus", name: "KUNDE" }] });

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const lauf = (sql) => db.exec(sql);
const roh = async (sql, p) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const stand = (docs) => roh("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(docs)]);
const liste = async () => JSON.parse((await eins("select value from public.app_state where key = $1", [KEY])).value);
const schluessel = (o) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(o)]);
const AN = { "ma:schutz_kontoart": "an", "ln:sakra_aendern": "an", "schreib_zeile.dokumente": "ein" };
const zeilen = async () => Number((await eins("select count(*) n from public.role_permissions where rolle = 'mitarbeiter'")).n);
const koerper = async () => (await eins("select md5(pg_get_functiondef('public.dokumente_zeilen_setzen(text,jsonb)'::regprocedure)) m")).m;
async function als(claims, sql, p) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec("set role " + claims.role); await db.exec("begin");
  try { const r = (await db.query(sql, p)).rows[0].r; await db.exec("commit"); return r; }
  catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const konto = (w) => ({ sub: KONTEN[w].sub, role: "authenticated" });
const tuer = (wer, alt, neu) => als(konto(wer), "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: alt ? alt.id : neu.id, alt, neu: neu && JSON.stringify(neu) }])]);
const setzen = (wer, dok) => als(konto(wer), "select public.dokument_setzen($1, $2, 7) r", [KEY, JSON.stringify(dok)]);
const ganz = (wer, docs) => als(konto(wer), "with u as (update public.app_state set value = $2, version = 8 where key = $1 returning 1) select count(*)::int r from u", [KEY, JSON.stringify(docs)]);

let vorher;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [M600] });
  await roh("insert into public.app_state (key, value, version) values ('plan:week:KW41', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WOCHE)]);
  await schluessel(AN); vorher = await koerper();
}, 600000);

describe("C1 · Recht des Sakra, Schutz der unterschriebenen Dokumente", () => {
  it("der Mangel: ohne 150600 nimmt eine einzige Zeile allen Mitarbeitern die Sperre „unterschrieben“", async () => {
    await stand([SIGNIERT]);
    const neu = { ...SIGNIERT, zustand: "Entwurf", unterschriften: [] };
    expect(await tuer("ma2", SIGNIERT, neu)).toMatchObject({ ok: false, regel: "unterschrieben" });
    await roh("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ln.sakra_aendern')");
    expect((await tuer("ma2", SIGNIERT, neu))?.regel).not.toBe("unterschrieben");
    await roh("delete from public.role_permissions where rolle = 'mitarbeiter'");
  });
  it("das abgelehnte Recht liegt in keiner Migration", () => { expect(fs.readdirSync("supabase/migrations").filter((f) => /sakra_recht_1223/.test(f))).toEqual([]); });
  it("150600: dieselbe Antwort wie der alte Test, für jedes Konto, Schutz an und aus", async () => {
    await lauf(mig(M600)); await lauf(mig(M600));
    expect(await koerper()).not.toBe(vorher);
    let n = 0;
    for (const k of [AN, {}]) {
      await schluessel(k);
      for (const w of Object.keys(KONTEN)) { expect(await als(konto(w), `select (${ALT}) = public.dokumente_ma_sitzung() r`), w).toBe(true); n++; }
    }
    expect(n).toBe(2 * Object.keys(KONTEN).length);
    expect(await als(konto("ma"), "select public.dokumente_ma_sitzung() r")).toBe(true);
    expect(await als(konto("lnb"), "select public.dokumente_ma_sitzung() r")).toBe(false);
    expect(await als({ role: "service_role" }, "select public.dokumente_ma_sitzung() r")).toBe(false);
    expect(await als({ role: "anon" }, "select public.dokumente_ma_sitzung() r")).toBe("42501");
    expect(await als(konto("ma"), "select public.app_state_ma_sitzung() r"), "direkt bleibt sie zu: deshalb die Hülle").toBe("42501");
  });
  it("ohne das Recht wird die Fassung des Sakra abgelehnt, mit der Zeile (Probe) geschrieben", async () => {
    await schluessel(AN); await stand([LN("lnw-a")]);
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toBe("42501");
    await roh("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ln.sakra_aendern')");
    expect(await zeilen()).toBe(1);
    expect(await setzen("ma", V2(LN("lnw-a"), "lnw-a-2"))).toMatchObject({ ok: true });
    const l = await liste();
    expect(l.map((d) => [d.id, d.tabellen.blatt1[0].bis])).toEqual([["lnw-a", "15:30"], ["lnw-a-2", "17:00"]]);
  });
  it("auch über die Zeilentür; wer dort nicht Sakra ist, nicht", async () => {
    await stand([LN("lnw-b")]);
    expect(await tuer("ma2", null, V2(LN("lnw-b"), "lnw-b-2"))).toBe("42501");
    expect(await tuer("ma", null, V2(LN("lnw-b"), "lnw-b-2"))).toMatchObject({ ok: true });
  });
  it("unterschrieben: kein Mitarbeiter ersetzt, entfernt oder überholt es, auch der Sakra nicht", async () => {
    await stand([SIGNIERT]);
    for (const w of ["ma", "ma2"]) {
      expect(await tuer(w, SIGNIERT, { ...SIGNIERT, zustand: "Entwurf", unterschriften: [] }), w).toMatchObject({ ok: false, regel: "unterschrieben" });
      expect(await tuer(w, SIGNIERT, { ...SIGNIERT, unterschriften: [{ ...SIGNIERT.unterschriften[0], name: "ANDERER" }] }), w).toMatchObject({ ok: false, regel: "unterschrieben" });
      expect(await tuer(w, SIGNIERT, null), w).toMatchObject({ ok: false });
      expect(await setzen(w, V2(SIGNIERT, "lnw-s-2")), w).toBe("42501");
      await ganz(w, []);
      expect(await liste(), w + ": der Bestand ist unverändert").toEqual([SIGNIERT]);
      await setzen(w, { ...SIGNIERT, zustand: "Entwurf", unterschriften: [] });
      expect((await liste())[0], w).toMatchObject({ zustand: "unterschrieben", unterschriften: SIGNIERT.unterschriften });
      await stand([SIGNIERT]);
    }
  });
  it("Rückweg: 150600 weigert sich, solange die Zeile steht; danach ist der Körper wieder der alte, Zeichen für Zeichen", async () => {
    await expect(lauf(inverse(M600))).rejects.toThrow(/150700/);
    await roh("delete from public.role_permissions where rolle = 'mitarbeiter'"); expect(await zeilen()).toBe(0);
    await lauf(inverse(M600)); expect(await koerper()).toBe(vorher);
  });
});
