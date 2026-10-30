// ============================================================
//  K4-PLANFOLGER-TIEFE · 30.10.2026 — DAS LESE-SKRIPT
//  scripts/k4/planfolger-veraltet-liste.mjs AUF PGlite (alle Migrationen).
//  PRÜFER-25 Auflage (c) : welche Ketten sind JETZT veraltet (der Plan ihrer
//  Grappe hat sich nach ihrer letzten Fassung geändert) — nur Zahl und
//  md5-Präfix der Wurzel, nur lesend.
//
//  ① Plan (KV) vor allen Fassungen gestempelt : VERALTET n=0, Ketten geprüft.
//  ② eine Kette mit älterer letzter Fassung : genau ihr md5-Präfix ; eine
//     Kette, deren v2 nach dem Plan liegt, bleibt frisch (letzte Version zählt).
//  ③ die Tabellen gehen vor der KV-Kopie : eine in den Tabellen später
//     gestempelte Woche macht ihre Ketten veraltet.
//  ④ nichts geschrieben (md5 der Tabellen vorher = nachher), und die Leseform
//     lässt kein Schreiben durch (nurLesen, bevor irgendetwas gelesen wird).
//  ⑤ Ausgabe : nur Zähler und 8 Hex-Zeichen — keine Namen, Inhalte, Ids.
//  ⑥ CLI : Exit 2 (keine/andere Ref) und Exit 1 (kein Zugang), ohne Netz.
//
//  DATEN : demoData (erfunden).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../../lib/woche.js";
import { demoData } from "../../lib/demoData.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { planAbleiten } from "../../lib/dokument/planFolger.js";
import { datenLesen, auswerten, zeilen, nurLesen, abfragen } from "../../../scripts/k4/planfolger-veraltet-liste.mjs";
import { ERLAUBT } from "../../../scripts/k4/duplikat-suche.mjs";

const FRUEH = "2026-10-29T08:00:00.000Z", MITTE = "2026-10-29T12:00:00.000Z", SPAET = "2026-10-29T16:00:00.000Z", ALT = "2026-10-20T08:00:00.000Z";
const DISPO = "00000000-0000-4000-8000-0000000000d1";
const md5 = (s) => createHash("md5").update(String(s)).digest("hex").slice(0, 8);
let db, data, auftraege;

const gestempelt = (week, am) => {
  const w = JSON.parse(JSON.stringify(week));
  for (const b of (w.blocks || [])) for (const d of (b.days || [])) if (d) d.stand = { am, von: "Erfundene Dispo" };
  return w;
};
async function setzen(key, value) {
  await db.query(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, typeof value === "string" ? value : JSON.stringify(value)]);
}
const lesen = async (q) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
};
const laufen = async () => auswerten(await datenLesen(lesen), { jetzt: Date.parse("2026-10-30T06:00:00.000Z") });
const kopf = (a, i, { version = 1, wurzel = null, am = MITTE } = {}) => ({
  id: `dok-bank-${i}-v${version}`, wurzel: wurzel || `dok-bank-${i}-v1`, version, vorgaenger: version > 1 ? `dok-bank-${i}-v${version - 1}` : null,
  vorlage: a.vorlage, akte: a.akte || null, anr: a.anr || null, baustelle: a.baustelle || (a.baustellen || [])[0] || null, zeitraum: a.zeitraum || null,
  erstelltAm: am, erstelltVon: "Erfundene Person", zustand: "entwurf",
  felder: { geheim: { wert: "geheim-inhalt" } }, tabellen: { personal: [{ name: "Geheim Name" }] },
});
async function fingerabdruck() {
  const out = {};
  for (const t of ["app_state", "plan_wochen", "plan_bloecke", "schichten", "schicht_zeilen"]) {
    const r = (await db.query(`select count(*)::int as n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '-') as h from public.${t} x`)).rows[0];
    out[t] = `${r.n}:${r.h}`;
  }
  return out;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("reset role");
  await db.query(`insert into auth.users (id, email) values ($1, 'dispo@k4-tiefe.test')`, [DISPO]);
  await db.query(`insert into public.profiles (id, email, role, drole) values ($1, 'dispo@k4-tiefe.test', 'disposition', 'master')`, [DISPO]);
  data = demoData();
  for (const w of data.weeks) await setzen("plan:week:" + w.tag, packWeek(gestempelt(w, FRUEH)));
  await setzen("app:stammdaten", data.stammdaten || {});
  auftraege = [];
  for (const g of checklisteGrappen({ weeks: data.weeks })) {
    const ab = planAbleiten(data, g);
    for (const v of ab.ln) auftraege.push({ ...v.entwurf, baustellen: ab.baustellen });
    for (const e of ab.checklisten || []) auftraege.push({ vorlage: e.vorlage, akte: e.akte || null, anr: e.anr || null, baustelle: e.baustelle || null, zeitraum: e.zeitraum || null, baustellen: ab.baustellen });
  }
  await setzen("state:dokumente", auftraege.map((a, i) => kopf(a, i)));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-PLANFOLGER-TIEFE (c) · scripts/k4/planfolger-veraltet-liste.mjs", () => {
  it("① Plan vor allen Fassungen gestempelt : VERALTET n=0", async () => {
    expect(auftraege.length).toBeGreaterThan(2);
    const r = await laufen();
    globalThis.process.stdout.write("[K4 veraltet ①] " + zeilen(r).join(" / ") + "\n");
    expect(r.summe).toMatchObject({ wochen_tabellen: 0, wochen_kv: data.weeks.length, veraltet: 0 });
    expect(r.summe.ketten_geprueft).toBeGreaterThan(0);
    expect(r.veraltet).toEqual([]);
  });

  it("② ältere letzte Fassung : genau diese Wurzel ; v2 nach dem Plan : frisch", async () => {
    const liste = auftraege.map((a, i) => kopf(a, i));
    liste[0] = kopf(auftraege[0], 0, { am: ALT });                                    // X : nur v1, vor dem Plan
    liste[1] = kopf(auftraege[1], 1, { am: ALT });                                    // Y : v1 vor dem Plan …
    liste.push(kopf(auftraege[1], 1, { version: 2, wurzel: "dok-bank-1-v1", am: MITTE }));   // … v2 danach
    await setzen("state:dokumente", liste);
    const r = await laufen();
    globalThis.process.stdout.write("[K4 veraltet ②] " + zeilen(r).join(" / ") + "\n");
    expect(r.veraltet).toEqual([md5("dok-bank-0-v1")]);
    expect(r.summe.veraltet).toBe(1);
  });

  it("③ die Tabellen gehen vor der KV-Kopie", async () => {
    const w = data.weeks[1];
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: DISPO, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let antwort;
    try { antwort = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [w.tag, JSON.stringify(packWeek(gestempelt(w, SPAET)))])).rows[0].r; }
    finally { await db.exec("reset role"); }
    expect(antwort && antwort.ok, JSON.stringify(antwort && antwort.code)).toBe(true);
    const r = await laufen();
    globalThis.process.stdout.write("[K4 veraltet ③] " + zeilen(r).join(" / ") + "\n");
    expect(r.summe.wochen_tabellen).toBe(1);
    expect(r.summe.wochen_kv).toBe(data.weeks.length - 1);
    expect(r.summe.veraltet).toBeGreaterThan(1);
    expect(r.veraltet).toContain(md5("dok-bank-0-v1"));
  });

  it("④ nichts geschrieben ; eine schreibende Abfrage wird abgelehnt, bevor gelesen wird", async () => {
    const vorher = await fingerabdruck();
    await laufen();
    expect(await fingerabdruck()).toEqual(vorher);
    for (const s of Object.values(abfragen(12))) expect(() => nurLesen(s)).not.toThrow();
    let gelesen = 0;
    const zaehlend = async (q) => { gelesen += 1; return lesen(q); };
    for (const boese of ["select 1; delete from public.app_state", "select 1 from public.app_state where key = 'x' or true commit", "update public.app_state set value = '[]'"]) {
      await expect(datenLesen(zaehlend, { sql: { a: "select 1", b: boese } })).rejects.toThrow();
    }
    expect(gelesen).toBe(0);
  });

  it("⑤ Ausgabe : nur Zähler und md5-Präfixe", async () => {
    const z = zeilen(await laufen());
    for (const l of z) expect(l).toMatch(/^(QUELLE( [a-z_]+=\d+)+|VERALTET n=\d+|WURZEL [0-9a-f]{8})$/);
    const alles = z.join("\n");
    for (const verboten of ["geheim", "Geheim", "Erfundene", "dok-bank", ...data.weeks.map((w) => w.tag)]) expect(alles).not.toContain(verboten);
  });

  it("⑥ CLI : Exit 2 ohne/andere Ref, Exit 1 ohne Zugang — ohne Netz", () => {
    const skript = "scripts/k4/planfolger-veraltet-liste.mjs";
    const falle = "globalThis.fetch=()=>{throw new Error('NETZ')};";
    const lauf = (env, args = []) => spawnSync(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(falle), skript, ...args],
      { env: { PATH: process.env.PATH, ...env }, encoding: "utf8", timeout: 60000 });
    const ohne = lauf({});
    expect(ohne.status).toBe(2);
    expect(lauf({ SUPABASE_ACCESS_TOKEN: "x" }, ["--ref", "nichtdabei"]).status).toBe(2);
    expect(lauf({ SUPABASE_PROJECT_REF: ERLAUBT[0] }).status).toBe(1);   // die erlaubten Refs stehen nur in duplikat-suche.mjs
    expect(`${ohne.stdout}${ohne.stderr}`).not.toMatch(/[a-z]{20}/);
  });
});
