// ============================================================
//  T38 · R9 — UNE valeur d'interrupteur allume les DEUX parties (M2.fautes-serveur, 12.11.2026, décision M2 08:18Z).
//  read_from["db:pflichten"] : le client (src/modules/ln/rechnungLnPflicht.js, R9-b facture rattachée et R9-c bouton RE)
//  et le serveur (migration 20261112431100, db_pflichten_an() + trg_05_db_pflichten_re_ln, R9-a) lisent la MÊME valeur.
//  « ein » → les deux EIN ; absent, « an », « EIN » → les deux AUS. Plus les deux comptages de
//  docs/schalter/db-pflichten.md, joués tels quels : read only, n'écrivent rien.
//  Monde : TOUTES les migrations de l'arbre. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { dbPflichtenAn, reOhneLnGrund, rechnungLnPflichtPruefen } from "../../modules/ln/rechnungLnPflicht.js";

const ADMIN = "00000000-0000-4000-8000-0000000f3901";
const MONDAY = "2026-11-23";
const T = "2026-W48a";
const tag = (d, re = "") => ["07:00-16:00", "Kunde W", `A-W${d}`, "", "", re, "", "", "", "", "", "", "", `sid-W-${d}`];
const woche = (re0 = "") => ({ monday: MONDAY, blocks: [{ t: Array(7).fill("Baustelle W"), a: "Teststraße W",
  d: Array.from({ length: 7 }, (_, d) => tag(d, d === 0 ? re0 : "")), p: [Array.from({ length: 7 }, () => ["Vorarbeiter", "Person W", ""])], m: [] }] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, user_role: "administrator", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function schreiben(w) {
  return alsAdmin(async () => {
    try {
      const l = (await q("select public.plan_woche_lesen($1) r", [T]))[0].r;
      const g = l && l.woche ? l.gelesen : null;
      const r = (await q("select public.plan_woche_schreiben($1, $2, $3) r", [T, JSON.stringify(w), g ? JSON.stringify(g) : null]))[0].r;
      return !!(r && r.ok);
    } catch { return false; }
  });
}
/** Pose la même carte read_from au serveur (app_config) et au client (cache de backendFlag). */
async function karte(wert) {
  const k = wert === undefined ? {} : { "db:pflichten": wert };
  await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
  if (wert !== undefined) await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(k)]);
  _readFromFuerBank(k);
}
const FICHE = fs.readFileSync(path.join(process.cwd(), "docs/schalter/db-pflichten.md"), "utf8");
const block = (n) => FICHE.split(`<!-- comptage:${n} -->`)[1].split("```sql")[1].split("```")[0];
const empreinte = async () => (await q(`select
  (select md5(coalesce(string_agg(key || ':' || value || ':' || version, '|' order by key), '')) from public.app_state) a,
  (select md5(coalesce(string_agg(source_key || coalesce(ln_nr, '') || coalesce(rechnung_nr, ''), '|' order by source_key), '')) from public.schichten) s,
  (select md5(coalesce(string_agg(key || value::text, '|' order by key), '')) from public.app_config) c`))[0];

beforeAll(async () => {
  db = await r32Base();
  await q("insert into auth.users (id, email) values ($1, 'admin.t38w@test') on conflict do nothing", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin.t38w@test', 'disposition', 'master') on conflict (id) do nothing", [ADMIN]);
  await karte(undefined);
  expect(await schreiben(woche())).toBe(true);
}, 300000);
afterAll(async () => { _readFromFuerBank(null); if (db) await db.close(); });

const kastenOhneLn = () => rechnungLnPflichtPruefen(["07.09-13.09.26|0"], async () => ({}));

describe("T38 · R9 · une seule valeur pour le client et le serveur", () => {
  it("« ein » : serveur EIN (RE sans LN refusé) ET client EIN (facture refusée, bouton grisé)", async () => {
    await karte("ein");
    expect((await q("select public.db_pflichten_an() an"))[0].an).toBe(true);
    expect(await schreiben(woche("X")), "serveur : RE sans LN").toBe(false);
    expect(dbPflichtenAn()).toBe(true);
    await expect(kastenOhneLn()).rejects.toThrow(/R9/);
    expect(reOhneLnGrund({ ln: "" })).toMatch(/Leistungsnachweis/);
  });

  for (const w of [undefined, "an", "EIN", "true"]) {
    it(`${w === undefined ? "absent" : `« ${w} »`} : les deux AUS (aujourd'hui)`, async () => {
      await karte(w);
      expect((await q("select public.db_pflichten_an() an"))[0].an).toBe(false);
      expect(dbPflichtenAn()).toBe(false);
      await expect(kastenOhneLn()).resolves.toBeUndefined();
      expect(reOhneLnGrund({ ln: "" })).toBeNull();
    });
  }

  it("AUS : le RE sans LN passe au serveur comme aujourd'hui", async () => {
    await karte(undefined);
    expect(await schreiben(woche("X"))).toBe(true);
    expect(await schreiben(woche(""))).toBe(true);
  });
});

describe("T38 · R9 · comptages de la fiche (lecture seule)", () => {
  it("les deux blocs s'ouvrent en read only et ne contiennent aucune écriture", () => {
    for (const n of ["r9", "r9b", "r10", "r16"]) {
      expect(block(n), n).toMatch(/begin transaction read only;/);
      expect(block(n), n).not.toMatch(/\b(insert|update|delete|drop|alter|truncate|grant|revoke)\b/i);
    }
  });

  it("R9-a compte les jours RE sans LN, sans rien écrire", async () => {
    await karte(undefined);
    expect(await schreiben(woche("X"))).toBe(true);
    const vor = await empreinte();
    const [z] = (await db.exec(block("r9"))).filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
    expect(Number(z.re_ohne_ln)).toBeGreaterThanOrEqual(1);
    expect(Number(z.re_gesamt)).toBeGreaterThanOrEqual(Number(z.re_ohne_ln));
    expect(await empreinte()).toEqual(vor);
  });

  it("R9-b compte les rattachements confirmés sans LN accepté, sans rien écrire", async () => {
    const set = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
    await set("state:rechnungzuordnung", { "07.09-13.09.26|0": { bestaetigt: true }, "07.09-13.09.26|1": { bestaetigt: true }, "07.09-13.09.26|2": { bestaetigt: false } });
    await set("state:ln", { "07.09-13.09.26|1|0": { st: "geprueft" }, "07.09-13.09.26|0|0": { st: "hochgeladen" } });
    const vor = await empreinte();
    const [z] = (await db.exec(block("r9b"))).filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
    expect(Number(z.zuordnung_ohne_ln)).toBe(1);
    expect(await empreinte()).toEqual(vor);
  });

  it("R10 compte la charge du journal, sans rien écrire", async () => {
    const vor = await empreinte();
    const [z] = (await db.exec(block("r10"))).filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
    expect(z).toHaveProperty("ereignisse_7_tage");
    expect(z).toHaveProperty("max_je_minute");
    expect(z.kette_da).toBe(true);
    expect(await empreinte()).toEqual(vor);
  });

  it("R16 compte les comptes config.write et les accès existants, sans rien écrire", async () => {
    const vor = await empreinte();
    const [z] = (await db.exec(block("r16"))).filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
    expect(Number(z.konten_mit_config_write)).toBeGreaterThanOrEqual(1);
    expect(Number(z.zugaenge_vorhanden)).toBe(0);
    expect(await empreinte()).toEqual(vor);
  });
});
