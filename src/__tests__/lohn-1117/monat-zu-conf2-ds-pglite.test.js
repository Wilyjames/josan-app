// ============================================================
//  LOHN 18.11.2026 — ticket M6 (défaut de paie confirmé CTRL) : le mois clos fermé au SERVEUR pour la
//  Bestätigung (state:conf2) et la Durchführung (state:durchfuehrung). Migration 20261118140000,
//  interrupteur read_from["lohn:monat_zu_conf2_durchfuehrung_1118"] = "an" (AUS). Deux mondes : SANS (la migration
//  retirée = la prod d'aujourd'hui) et AVEC. Octobre 2026 clos, novembre ouvert. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261118140000_lohn_monat_zu_conf2_durchfuehrung.sql";
const NEU = "20261118140500_lohn_monat_zuweisung_garde_induit.sql";   // R-a zuweisungen (migration NEUVE) : absente du monde SANS
const C2 = "state:conf2", DS = "state:durchfuehrung", SCHALTER = "lohn:monat_zu_conf2_durchfuehrung_1118";
const ROLLEN = [...DROLES, "ma"];
const OKT = "12.10-18.10.26", NOV = "09.11-15.11.26", WECHSEL = "26.10-01.11.26";   // WECHSEL : t0..t5 octobre, t6 = 1er novembre
const NAME = "Bert Beispiel";
const bst = (status, o = {}) => ({ status, ts: "2026-11-02T08:00:00.000Z", ...o });
const dsE = (status) => ({ status, akteur: "Erfunden", ts: "2026-11-02T08:00:00.000Z" });
const wk = (tag, schichten) => ({ [`${tag}_${NAME}`]: { ts: "2026-11-02T08:00:00.000Z", schichten } });

const FAELLE = {
  "conf2 Okt : bestätigt neu": [C2, {}, wk(OKT, { "b0:t1:p0": bst("bestaetigt") })],
  "conf2 Okt : abgelehnt → bestätigt (eine abgelehnte Schicht bleibt abgelehnt)": [C2, wk(OKT, { "b0:t1:p0": bst("abgelehnt", { grund: "krank" }) }), wk(OKT, { "b0:t1:p0": bst("bestaetigt") })],
  "conf2 Okt : entfernt": [C2, wk(OKT, { "b0:t1:p0": bst("bestaetigt") }), wk(OKT, {})],
  "conf2 Nov : bestätigt neu": [C2, {}, wk(NOV, { "b0:t1:p0": bst("bestaetigt") })],
  "conf2 Nov : neu, Okt unverändert": [C2, wk(OKT, { "b0:t1:p0": bst("bestaetigt") }), { ...wk(OKT, { "b0:t1:p0": bst("bestaetigt") }), ...wk(NOV, { "b0:t2:p0": bst("bestaetigt") }) }],
  "conf2 Wechselwoche : Sonntag 1. Nov (offen)": [C2, {}, wk(WECHSEL, { "b0:t6:p0": bst("bestaetigt") })],
  "conf2 Wechselwoche : Samstag 31. Okt (zu)": [C2, {}, wk(WECHSEL, { "b0:t5:p0": bst("bestaetigt") })],
  "Durchführung Okt : durchgeführt neu": [DS, {}, wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") })],
  "Durchführung Okt : durchgeführt → nicht durchgeführt": [DS, wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") }), wk(OKT, { "b0:t1:p0": dsE("nicht_durchgefuehrt") })],
  "Durchführung Nov : durchgeführt neu": [DS, {}, wk(NOV, { "b0:t3:p0": dsE("durchgefuehrt") })],
  "conf2 Okt : bestehend, relu et réécrit à l'identique": [C2, wk(OKT, { "b0:t1:p0": bst("bestaetigt") }), wk(OKT, { "b0:t1:p0": bst("bestaetigt") })],
  "Durchführung Okt : bestehend, relu et réécrit à l'identique": [DS, wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") }), wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") })],
  "Durchführung Okt unverändert, nur ts der Woche neu": [DS, wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") }), { [`${OKT}_${NAME}`]: { ts: "2026-11-05T08:00:00.000Z", schichten: { "b0:t1:p0": dsE("durchgefuehrt") } } }],
};
const ZU = new Set(["conf2 Okt : bestätigt neu", "conf2 Okt : abgelehnt → bestätigt (eine abgelehnte Schicht bleibt abgelehnt)", "conf2 Okt : entfernt",
  "conf2 Wechselwoche : Samstag 31. Okt (zu)", "Durchführung Okt : durchgeführt neu", "Durchführung Okt : durchgeführt → nicht durchgeführt"]);

let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } })]);
}
async function schreibe(db, wer, key, start, wert) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(start)]);
    const r = await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), key]); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message); }
    });
    if (r !== "ok") return r;
    const v = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return v && JSON.stringify(JSON.parse(v.value)) === JSON.stringify(wert) ? "ok" : "ok·still";
  } finally { await db.exec("rollback"); }
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
async function matrix(db, wer) { const o = {}; for (const [k, [key, a, b]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, key, a, b); return o; }

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG, NEU] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("mois clos · Bestätigung et Durchführung fermées au serveur (lohn:monat_zu_conf2_durchfuehrung_1118)", () => {
  it("AVANT (monde SANS) : constat — la session Lohn change la Bestätigung et la Durchführung d'octobre (clos)", async () => {
    const m = await matrix(alt, "lohn");
    for (const k of ["conf2 Okt : bestätigt neu", "conf2 Okt : abgelehnt → bestätigt (eine abgelehnte Schicht bleibt abgelehnt)", "Durchführung Okt : durchgeführt neu"]) expect(m[k], k).toBe("ok");
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 profils × 13 cas", async () => {
    for (const w of ROLLEN) expect(await matrix(neu, w), w).toEqual(await matrix(alt, w));
  });
  it("AN : sous claims lohn (et chaque écrivain d'aujourd'hui), mois clos → 42501 ; mois ouvert, Wechselwoche côté novembre, ts seul → passe", async () => {
    const schreibend = [];
    for (const w of ROLLEN) { const m = await matrix(alt, w); if (Object.values(m).includes("ok")) schreibend.push(w); }
    expect(schreibend).toContain("lohn");
    await schalter(neu, true);
    try {
      for (const w of schreibend) {
        const an = await matrix(neu, w), aus = await matrix(alt, w);
        for (const k of Object.keys(FAELLE)) {
          if (aus[k] !== "ok") { expect(an[k], `${w} · ${k}`).toBe(aus[k]); continue; }   // ce qu'une autre garde refuse déjà reste refusé
          expect(an[k], `${w} · ${k}`).toBe(ZU.has(k) ? "42501" : "ok");
        }
      }
    } finally { await schalter(neu, false); }
  });
  it("AN : le mois rouvert (Abschluss « wieder öffnen ») laisse passer ; service_role et SQL ne sont pas jugés", async () => {
    await schalter(neu, true);
    try {
      await neu.exec("begin");
      try {
        await neu.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify({ "2026-10": { status: "offen" } })]);
        const r = await als(neu, "lohn", async () => { await neu.exec("savepoint s"); try { await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [C2, JSON.stringify(wk(OKT, { "b0:t1:p0": bst("bestaetigt") }))]); return "ok"; } catch (e) { await neu.exec("rollback to savepoint s"); return e.code; } });
        expect(r).toBe("ok");
      } finally { await neu.exec("rollback"); }
      await neu.exec("begin");
      try {
        await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [DS, JSON.stringify(wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") }))]);
        expect((await neu.query("select count(*)::int n from public.app_state where key = $1", [DS])).rows[0].n).toBe(1);
      } finally { await neu.exec("rollback"); }
    } finally { await schalter(neu, false); }
  });
  //  R-b (M3) : de VRAIES plan:week autour du passage à l'heure d'hiver (dimanche 25.10.2026). Le monday est porté en
  //  UTC comme le fait l'application : semaine 26.10 → « 2026-10-25T23:00:00.000Z » (CET), semaine 19.10 →
  //  « 2026-10-18T22:00:00.000Z » (CEST). « KW44-26 » : un tag illisible, seul le monday dit le jour (lu en Europe/Berlin ;
  //  lu en UTC, t6 tomberait le 31.10 et serait refusé à tort).
  it("R-b · AN : Wechselwoche réelle — le jour vient du monday de plan:week, le refus NOMME le mois clos", async () => {
    const WOCHEN = { "26.10-01.11.26": "2026-10-25T23:00:00.000Z", "19.10-25.10.26": "2026-10-18T22:00:00.000Z", "KW44-26": "2026-10-25T23:00:00.000Z" };
    const versuch = async (key, wert) => {
      const r = await als(neu, "lohn", async () => {
        await neu.exec("savepoint s");
        try { await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]); return "ok"; }
        catch (e) { await neu.exec("rollback to savepoint s"); return `${e.code} ${e.message}`; }
      });
      return r;
    };
    await schalter(neu, true);
    await neu.exec("begin");
    try {
      for (const [tag, monday] of Object.entries(WOCHEN)) await neu.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", ["plan:week:" + tag, JSON.stringify({ tag, monday, blocks: [] })]);
      const o = {};
      for (const [tag, d, key] of [["26.10-01.11.26", 5, C2], ["26.10-01.11.26", 6, C2], ["19.10-25.10.26", 6, DS], ["KW44-26", 0, C2], ["KW44-26", 5, DS], ["KW44-26", 6, C2]]) {
        const wert = { [`${tag}_${NAME}`]: { ts: "2026-11-02T08:00:00.000Z", schichten: { [`b0:t${d}:p0`]: key === C2 ? bst("bestaetigt") : dsE("durchgefuehrt") } } };
        o[`${tag} t${d}`] = await versuch(key, wert);
      }
      const ZU = "42501 Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen";
      expect(o).toEqual({
        "26.10-01.11.26 t5": ZU,          // samedi 31.10
        "26.10-01.11.26 t6": "ok",        // dimanche 1.11
        "19.10-25.10.26 t6": ZU,          // dimanche 25.10, le jour du passage
        "KW44-26 t0": ZU,                 // lundi 26.10
        "KW44-26 t5": ZU,                 // samedi 31.10
        "KW44-26 t6": "ok",               // dimanche 1.11 — le monday lu en heure de Berlin
      });
      const tage = (await neu.query(`select public.lohn_schicht_tag($1, $2)::text a, public.lohn_schicht_tag($3, $4)::text b, public.lohn_schicht_tag($5, $6)::text c`,
        [`KW44-26_${NAME}`, "b0:t0:p0", `KW44-26_${NAME}`, "b0:t6:p0", `19.10-25.10.26_${NAME}`, "b0:t6:p0"])).rows[0];
      expect(tage).toEqual({ a: "2026-10-26", b: "2026-11-01", c: "2026-10-25" });
    } finally { await neu.exec("rollback"); await schalter(neu, false); }
  });
  it("R-a · AN : une écriture INDUITE (déclencheur d'une autre table, sous claims de compte) sur state:conf2 ou state:durchfuehrung est jugée pareil", async () => {
    await schalter(neu, true);
    await neu.exec("begin");
    try {
      await neu.exec(`create table public._induit_test (key text, value text);
        create function public._induit_test_f() returns trigger language plpgsql security definer set search_path = public as $f$
        begin insert into public.app_state (key, value, version) values (new.key, new.value, 1) on conflict (key) do update set value = excluded.value; return new; end $f$;
        create trigger _induit_test_t after insert on public._induit_test for each row execute function public._induit_test_f();`);
      const o = {};
      for (const [k, key, wert] of [["conf2 Okt", C2, wk(OKT, { "b0:t1:p0": bst("bestaetigt") })], ["DS Okt", DS, wk(OKT, { "b0:t1:p0": dsE("durchgefuehrt") })], ["conf2 Nov", C2, wk(NOV, { "b0:t1:p0": bst("bestaetigt") })]]) {
        await neu.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.lohn.sub, role: "authenticated" })]);   // le compte Lohn du décor
        await neu.exec("savepoint s");
        try { await neu.query("insert into public._induit_test values ($1, $2)", [key, JSON.stringify(wert)]); o[k] = "ok"; }
        catch (e) { await neu.exec("rollback to savepoint s"); o[k] = e.code; }
        await neu.query("select set_config('request.jwt.claims', '', true)");
      }
      expect(o).toEqual({ "conf2 Okt": "42501", "DS Okt": "42501", "conf2 Nov": "ok" });
    } finally { await neu.exec("rollback"); await schalter(neu, false); }
  });
  it("la migration est additive et rejouable : jouée deux fois, même résultat ; aucun DELETE", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    await neu.exec(sql); await neu.exec(sql);
    await schalter(neu, true);
    try { expect((await matrix(neu, "lohn"))["conf2 Okt : bestätigt neu"]).toBe("42501"); } finally { await schalter(neu, false); }
  });
});
