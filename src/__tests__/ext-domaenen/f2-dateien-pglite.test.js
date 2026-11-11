// ============================================================
//  K4-F2-DATEIEN (29.10.2026, #43 6492896406) — EXT Plan F2, Dateien-Register :
//  neun Schlüssel in Formgemeinschaft (20261031095000 … 095090).
//  Je Domäne, gegen PGlite mit ALLEN Migrationen, 16 echte Konten :
//   ① Server-Register = Client-Register (kv_spiegel_quellen, kv_lese_quellen,
//     KV_SPIEGEL, KV_LESE_QUELLEN), Tabelle, Klasse, keine Schreib-Policy ;
//   ② rejouierbar : alle 0950xx ein zweites Mal gespielt → gleiche Register,
//     gleiche Zeilen, kein Fehler ;
//   ③ Spiegel kv4_spiegeln : KV und Tabelle gleich (kvs_<d>_paritaet 0), auch
//     nach der Änderung (b) und nach dem Leeren ;
//   ④ Lesequelle kv4 : tables liefert denselben Wert und dieselbe Version wie
//     der KV ; retest-e.mjs trocken dual → tables → kv, 16/16 grün ;
//   ⑤ Schalter-Standard kv : read_from ohne Eintrag → Quelle kv (Server und
//     Client) ;
//   ⑥ additiv : kein role_permissions, kein drop, kein alter bestehender Tabellen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";
import { leseModusFuer } from "../../data/kvTabellenLesen.js";
import { retest, ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";

const F2 = ["dateien_archiv", "dateien_status", "datencenter", "dokumentkatalog", "dokumentation_regeln",
  "baustellenfotos", "baustellenfotos_papierkorb", "ln_postfach", "fileindex"];
// nicht in KOMPLETT_LEEREN (überleben den Werksreset) → die referenz-Tabelle
const BLEIBEND = ["dokumentation_regeln", "baustellenfotos_papierkorb"];
const TABELLE = (d) => (BLEIBEND.includes(d) ? "dateien_kv_bleibend" : "dateien_kv_eintraege");
const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
const MIG = path.join(process.cwd(), "supabase/migrations");
const EIGENE = fs.readdirSync(MIG).filter((f) => /^202610310950\d\d_/.test(f)).sort();

const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000009${String(i + 1).padStart(5, "0")}`]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
let v = 7000;
async function kv(key, wert) {
  v += 1;
  await q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]);
}
const lesenSql = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const weltFuer = async (rolle) => ({
  kvLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select key, value, version from public.app_state where key = any($1::text[])", [keys]))).map((z) => [z.key, z])),
  tuerLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select * from public.kv_tabellen_lesen($1::text[])", [keys]))).map((z) => [z.key, z])),
  eigenLesen: async (key) => (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r,
  schluesselMitPraefix: async (p) => (await als(rolle, () => q("select key from public.app_state where key like $1 || '%'", [p]))).map((z) => z.key),
});
const register = async () => ({
  spiegel: await q("select domaene, schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = any($1) order by 1", [F2]),
  lesen: await q("select domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = any($1) order by 1", [F2]),
  klassen: await q("select tabelle, klasse, quelle_key from public.tabellen_klassen where tabelle in ('dateien_kv_eintraege', 'dateien_kv_bleibend') order by 1"),
  zeilen: await q(`select 'd' t, quelle, teil, eintrag_id, daten::text, kv_version from public.dateien_kv_eintraege
                   union all select 'r', quelle, teil, eintrag_id, daten::text, kv_version from public.dateien_kv_bleibend order by 1, 2, 3, 4`),
  policies: await q(`select tablename, policyname, cmd, permissive from pg_policies where tablename in ('dateien_kv_eintraege', 'dateien_kv_bleibend') order by 1, 2`),
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f2-dat')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2dat.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f2-dat', 'Rolle Probe')", [SUB[r], r + "@f2dat.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2dat.test", r]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-F2-DATEIEN · ① Register, Tabelle, Rechte", () => {
  it("die zehn Migrationen 0950xx liegen vor (Tabellen + neun Domänen)", () => {
    expect(EIGENE).toHaveLength(10);
    expect(EIGENE[0]).toBe("20261031095000_f2_dateien_formtabellen.sql");
  });
  for (const d of F2) {
    it(`${d} : Server = Client, kv4, Tabelle ${TABELLE(d)}`, async () => {
      const c = KV_LESE_QUELLEN[d];
      expect(c, `${d} im Client-Register`).toBeTruthy();
      expect(KV_SPIEGEL[d], `${d} in KV_SPIEGEL`).toMatchObject({ quelle: "kv:" + c.schluessel, tabelle: TABELLE(d) });
      expect(c).toMatchObject({ schluessel: "state:" + d, zeilen: "kv4", tabelle: TABELLE(d), sperre: null });
      const s = await eins("select * from public.kv_spiegel_quellen where domaene = $1", [d]);
      expect(s, `${d} kv_spiegel_quellen`).toMatchObject({ schluessel: "state:" + d, praefix: false, funktion: `kvs_${d}`, paritaet: `kvs_${d}_paritaet` });
      const l = await eins("select * from public.kv_lese_quellen where domaene = $1", [d]);
      expect(l, `${d} kv_lese_quellen`).toMatchObject({ spiegel: d, schluessel: "state:" + d, praefix: false, zeilen: "kv4", tabelle: TABELLE(d) });
      expect(l.spec).toEqual(c.spec);
      expect(FAELLE[d], `${d} in lese-faelle.json`).toMatchObject({ key: "state:" + d });
    });
  }
  it("Klassen : dateien_kv_eintraege betrieb (KOMPLETT_LEEREN), dateien_kv_bleibend referenz (überlebt) ; nur Lese-Policy, anon ohne Recht", async () => {
    expect((await register()).klassen).toEqual([
      { tabelle: "dateien_kv_bleibend", klasse: "referenz", quelle_key: "state:dokumentation_regeln" },
      { tabelle: "dateien_kv_eintraege", klasse: "betrieb", quelle_key: "state:dateien_status" }]);
    const global = fs.readFileSync("src/modules/demo/global.js", "utf8");
    const leeren = global.slice(global.indexOf("export const KOMPLETT_LEEREN"), global.indexOf("];", global.indexOf("export const KOMPLETT_LEEREN")));
    for (const d of F2) expect(leeren.includes(`"state:${d}"`), d).toBe(!BLEIBEND.includes(d));
    // train 32 (A.mig) : la seule policy qui OUVRE reste la lecture ; une RESTRICTIVE ne peut que fermer —
    // et la seule admise est konto_gueltig_sperre (S-DROITS-01, 20261111424000), une par table au plus.
    const pol = (await register()).policies;
    expect(pol.filter((p) => p.permissive === "PERMISSIVE").map((p) => p.cmd)).toEqual(["SELECT", "SELECT"]);
    const zu = pol.filter((p) => p.permissive !== "PERMISSIVE");
    for (const p of zu) expect(`${p.tablename}.${p.policyname}`).toMatch(/^dateien_kv_(eintraege|bleibend)\.konto_gueltig_sperre$/);
    expect(new Set(zu.map((p) => p.tablename)).size).toBe(zu.length);
    // mit den Standardrechten von Supabase (supabaseTischrechte) : die RLS ohne Schreib-Policy hält jede Rolle ab
    const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
    for (const t of ["dateien_kv_eintraege", "dateien_kv_bleibend"]) {
      expect(await fehler(als("master", () => q(`insert into public.${t} (quelle, teil, eintrag_id, daten) values ('state:dateien_status', '', 'x', '{}')`))), t)
        .toMatch(/row-level security|permission/);
      await db.exec("set role anon");
      try {
        const r = await fehler(q(`select * from public.${t}`).then((z) => { if (z.length) throw new Error("anon liest Zeilen"); }));
        if (r) expect(r, `${t} anon`).toMatch(/permission/);
      } finally { await db.exec("reset role"); }
    }
  });
  // PRÜFER-8 (6495383314) : die Tür kv_tabellen_lesen ist security definer und prüft selbst ; die Policy ist
  // die EINZIGE Sperre beim direkten Select und bei Realtime. `using (true)` muss hier rot werden.
  it("Lese-Policy = app_state_lesbar(quelle) ; direkter Select : fremde Rolle 0 Zeilen, berechtigte Rolle alle", async () => {
    for (const t of ["dateien_kv_bleibend", "dateien_kv_eintraege"]) {
      // train 32 (A.mig) : S-CHANTIER-06 (20261111421100) écrit le même jugement (app_state_lesbar de chaque source) une fois
      // par requête : InitPlan kv_spiegel_lesbare_quellen. Ce texte-là, et lui seul (using (true) reste rouge).
      expect(await q("select cmd, qual from pg_policies where schemaname = 'public' and tablename = $1 and permissive = 'PERMISSIVE'", [t]), t)
        .toEqual([{ cmd: "SELECT", qual: `(quelle = ANY (( SELECT kv_spiegel_lesbare_quellen('${t}'::regclass) AS kv_spiegel_lesbare_quellen)::text[]))` }]);
    }
    // ein Schlüssel, den der Mitarbeiter laut app_state_lesbar nicht lesen darf, master aber schon
    const lesbar = async (rolle, key) => (await als(rolle, () => q("select public.app_state_lesbar($1) r", [key])))[0].r;
    let fremd = null;
    for (const key of ["state:lohnkosten", "state:personalakte", "state:lohnsaetze", "state:lohnkonfig"]) {
      if (!(await lesbar("mitarbeiter", key)) && (await lesbar("master", key))) { fremd = key; break; }
    }
    expect(fremd, "ein für den Mitarbeiter gesperrter Schlüssel").toBeTruthy();
    for (const t of ["dateien_kv_bleibend", "dateien_kv_eintraege"]) {
      await q(`insert into public.${t} (quelle, teil, eintrag_id, daten) values ($1, '', 'rls-probe', '{"x": 1}')`, [fremd]);
      try {
        expect(await als("mitarbeiter", () => q(`select eintrag_id from public.${t} where eintrag_id = 'rls-probe'`)), `${t} mitarbeiter`).toEqual([]);
        expect(await als("master", () => q(`select eintrag_id from public.${t} where eintrag_id = 'rls-probe'`)), `${t} master`).toEqual([{ eintrag_id: "rls-probe" }]);
      } finally {
        await q(`delete from public.${t} where eintrag_id = 'rls-probe'`);
      }
    }
  });
  it("die Spiegel- und Paritätsfunktionen sind den API-Rollen verschlossen", async () => {
    for (const d of F2) for (const rolle of ["authenticated", "anon"]) {
      expect((await eins(`select has_function_privilege($1, 'public.kvs_${d}(text, text, bigint, text)', 'EXECUTE') r`, [rolle])).r, `${d} ${rolle}`).toBe(false);
      expect((await eins(`select has_function_privilege($1, 'public.kvs_${d}_paritaet()', 'EXECUTE') r`, [rolle])).r, `${d} ${rolle} paritaet`).toBe(false);
    }
  });
});

describe("K4-F2-DATEIEN · ⑤ Schalter-Standard kv", () => {
  it("ohne read_from-Eintrag : Spiegel aus, Tür liefert Quelle kv, Client liest kv", async () => {
    await setze("read_from", {});
    for (const d of F2) {
      expect((await eins("select public.kv_spiegel_an($1) r", [d])).r, `${d} Spiegel aus`).toBe(false);
      await kv(FAELLE[d].key, FAELLE[d].a);
      const [t] = await als("master", () => q("select key, value, version, quelle from public.kv_tabellen_lesen($1::text[])", [[FAELLE[d].key]]));
      expect(t.quelle, d).toBe("kv");
      expect(Number(t.version), d).toBe(v);
      expect(leseModusFuer(FAELLE[d].key, () => undefined), d).toBe("kv");
      expect(leseModusFuer(FAELLE[d].key, (s) => (s === "kvs:" + d ? "tables" : undefined)), d).toBe("tables");
    }
    // Spiegel aus : keine Zeile geschrieben
    expect((await register()).zeilen).toEqual([]);
  });
});

describe("K4-F2-DATEIEN · ③ ④ Spiegel kv4_spiegeln und Lesequelle kv4, je Domäne", () => {
  beforeAll(async () => {
    await setze("kv_spiegel", Object.fromEntries(F2.map((d) => [d, "an"])));
    for (const d of F2) await q("select public.kv_spiegel_angleichen($1, true)", [d]);
  });
  for (const d of F2) {
    it(d, async () => {
      const { key, a, b } = FAELLE[d];
      await setze("read_from", { ["kvs:" + d]: "tables" });
      for (const [schritt, wert] of [["a", a], ["b", b], ["leer", Array.isArray(a) ? [] : {}]]) {
        await kv(key, wert);
        expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [d, "lese_" + d])).n, `${d}/${schritt} Spiegelfehler`).toBe(0);
        const sp = (await eins(`select public.kvs_${d}_paritaet() r`)).r;
        expect(sp, `${d}/${schritt} Spiegel-Parität`).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
        const lp = (await eins("select public.kv_lese_paritaet($1, false) r", [d])).r;
        expect(lp, `${d}/${schritt} Lese-Parität`).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
        const [t] = await als("master", () => q("select value, version, quelle from public.kv_tabellen_lesen($1::text[])", [[key]]));
        expect(t.quelle, `${d}/${schritt} Quelle`).toBe("tabellen");
        expect(JSON.parse(t.value), `${d}/${schritt} Wert`).toEqual(wert);
        expect(Number(t.version)).toBe(v);
      }
      // Zeilen nur in der Tabelle der Domäne, nur unter ihrem Schlüssel
      await kv(key, a);
      const n = (await eins(`select count(*)::int n from public.${TABELLE(d)} where quelle = $1`, [key])).n;
      expect(n, `${d} Zeilen`).toBeGreaterThan(0);
    });
  }

  it("retest-e.mjs trocken, neun Domänen : dual → tables → kv, 16/16 grün, Parität 0, nichts geschrieben", async () => {
    for (const d of F2) { await kv(FAELLE[d].key, FAELLE[d].b); await q("select public.kv_lese_paritaet($1, true)", [d]); }
    for (const m of ["dual", "tables", "kv"]) {
      await setze("read_from", m === "kv" ? {} : Object.fromEntries(F2.map((d) => ["kvs:" + d, m])));
      const vorher = await register();
      const aus = await retest({ weltFuer, modus: m, domaenen: F2, lesenSql });
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.zusammenfassung, m).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0, paritaetGruen: true });
      expect(await register(), `${m} : nichts geschrieben`).toEqual(vorher);
    }
  });
});

describe("K4-F2-DATEIEN · ② rejouierbar, ⑥ additiv", () => {
  it("alle 0950xx ein zweites Mal gespielt : kein Fehler, gleiche Register, gleiche Zeilen", async () => {
    const vorher = await register();
    for (const f of EIGENE) await spielen(db, f);
    expect(await register()).toEqual(vorher);
  });
  it("keine Migration 0950xx berührt role_permissions, löscht oder ändert Bestehendes", () => {
    for (const f of EIGENE) {
      const sql = fs.readFileSync(path.join(MIG, f), "utf8").split("\n").filter((z) => !z.trim().startsWith("--")).join("\n");
      expect(sql, f).not.toMatch(/role_permissions/);
      expect(sql, f).not.toMatch(/\bdrop\s+(table|function|trigger)\b/i);
      expect(sql, f).not.toMatch(/\balter\s+table\s+public\.(?!dateien_kv_eintraege|dateien_kv_bleibend)/i);
      expect(sql, f).not.toMatch(/\bstate:dokumente\b/);
    }
  });
});
