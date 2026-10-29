// Bank K3-SCHALTER-F1E (#20 6498479432) : Prüf-Skript F1 monatsabschluss + E lohnsaetze, nur lesend.
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import * as f1e from "../../../scripts/schalter/f1e-pruefen.mjs";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { PRODUKTION, STAGING, DOMAENEN, refWaehlen, abfragen, nurLesend, urteil } from "../../../scripts/schalter/f1e-pruefen.mjs";

const lauf = (...a) => spawnSync(process.execPath, ["scripts/schalter/f1e-pruefen.mjs", ...a], { encoding: "utf8", env: { ...process.env, SUPABASE_ACCESS_TOKEN: "" } });

describe("f1e-pruefen: Ziel", () => {
  it("Prod nur mit --nur-lesen-prod, sonst Exit 2", () => {
    expect(refWaehlen(["--ref", PRODUKTION])).toEqual({ fehler: expect.any(String) });
    expect(refWaehlen(["--ref", PRODUKTION, "--nur-lesen-prod"])).toEqual({ ref: PRODUKTION });
    expect(refWaehlen(["--staging"])).toEqual({ ref: STAGING });
    expect(refWaehlen(["--ref", "abcdefabcdefabcdefab"]).fehler).toBeTruthy();
    expect(refWaehlen([]).fehler).toBeTruthy();
    expect(lauf("--ref", PRODUKTION).status).toBe(2);
    expect(lauf().status).toBe(2);
    expect(lauf("--ref", "abcdefabcdefabcdefab", "--nur-lesen-prod").status).toBe(2);
  });
  it("ohne Token kein Netz: Exit 2", () => {
    expect(lauf("--staging").status).toBe(2);
  });
});

describe("f1e-pruefen: nur lesen", () => {
  it("genau F1 und E, Reihenfolge F1 → E (Lohn zuletzt)", () => {
    expect(DOMAENEN).toEqual(["monatsabschluss", "lohnsaetze"]);
  });
  it("jede Abfrage ist lesend, kein Schreib-Geste", () => {
    for (const d of DOMAENEN) {
      const q = abfragen(d);
      expect(Object.keys(q).sort()).toEqual(["paritaet", "spiegelparitaet", "status"]);
      for (const s of Object.values(q)) {
        expect(nurLesend(s)).toBe(true);
        expect(s).not.toMatch(/kv_lese_paritaet\('[a-z_]+',\s*true\)/);
      }
    }
  });
  it("nurLesend lehnt Schreibungen und Form-Füllen ab", () => {
    for (const s of ["update public.app_config set value = '{}'", "insert into x values (1)", "delete from x",
      "select public.kv_lese_paritaet('lohnsaetze', true) as r", "select public.kvs_lohnsaetze_form_fuellen()",
      "select 1; drop table x", "with u as (update x set a=1 returning a) select * from u"]) expect(nurLesend(s)).toBe(false);
  });
  it("fremde Domäne wird abgelehnt", () => {
    expect(() => abfragen("dokumente")).toThrow();
  });
});

describe("f1e-pruefen: Urteil", () => {
  const gut = { status: { spiegel_an: true, modus: "kv", abweichungen_24h: 0, formen: 3 },
    paritaet: { schluessel: 1, gleich: 1 }, spiegelparitaet: { paritaet: { fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 } } };
  it("Parität 0 → bereit", () => {
    expect(urteil("lohnsaetze", gut)).toEqual({ bereit: true, gruende: [] });
  });
  it("Spiegel aus, Abweichung, Lese-Parität → nicht bereit", () => {
    expect(urteil("lohnsaetze", { ...gut, status: { ...gut.status, spiegel_an: false } }).bereit).toBe(false);
    expect(urteil("lohnsaetze", { ...gut, spiegelparitaet: { paritaet: { fehlt: 2 } } }).gruende.join()).toMatch(/fehlt = 2/);
    expect(urteil("monatsabschluss", { ...gut, paritaet: { schluessel: 1, gleich: 0 } }).bereit).toBe(false);
    expect(urteil("monatsabschluss", { ...gut, status: { ...gut.status, abweichungen_24h: 4 } }).gruende.join()).toMatch(/24h/);
  });
});

// 29.10.2026 (K4-SKRIPT-FIX, Koordinator #43 6499422185) : derselbe Staging-Befund wie F2 — der
// Read-only-Pfad (supabase_read_only_user) hat kein EXECUTE auf kv_spiegel_an, kv_lese_paritaet,
// kv4_paritaet, kv_spiegel_angleichen. PGlite mit allen Migrationen, Rolle wie der Lese-Pfad
// (SELECT, BYPASSRLS), ohne EXECUTE.
describe("f1e-pruefen: read-only ohne EXECUTE (PGlite)", () => {
  let db;
  const ohneRecht = async (sql) => {
    expect(nurLesend(sql)).toBe(true);
    await db.exec("begin transaction read only; set local role f1e_nur_lesen");
    try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
  };
  const alsPostgres = async (sql) => {
    await db.exec("begin transaction read only");
    try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
  };
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(db);
    await db.exec(`create role f1e_nur_lesen nologin bypassrls; grant usage on schema public to f1e_nur_lesen;
      grant select on all tables in schema public to f1e_nur_lesen;
      insert into public.app_config (key, value) values ('kv_spiegel', '{"lohnsaetze":"an"}'::jsonb)
        on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("kein 42501 : Status per select, Paritäten „nur als postgres messbar“, Urteil ohne Absturz", async () => {
    for (const dom of DOMAENEN) {
      const [st] = await ohneRecht(abfragen(dom).status);      // vorher : permission denied for function kv_spiegel_an
      expect(st.spiegel_an).toBe(dom === "lohnsaetze");
      const m = await f1e.messen(ohneRecht, dom);
      expect(m.nurPostgres).toEqual(["paritaet", "spiegelparitaet"]);
      const u = urteil(dom, m);
      expect(u.gruende.join()).toMatch(/Lese-Parität nur als postgres messbar/);
      expect(u.bereit).toBe(false);                               // „bereit“ heißt gemessen (6500319819)
      if (dom !== "lohnsaetze") expect(u.gruende.join()).toMatch(/Spiegel aus/);
      // mit Recht (postgres) wird gemessen wie bisher
      const p = await f1e.messen(alsPostgres, dom);
      expect(p.nurPostgres).toEqual([]);
      expect(p.paritaet).toBeTruthy();
    }
    // Recht gemeldet, Aufruf trotzdem 42501 → ebenso übersprungen ; jeder andere Fehler bleibt einer
    const fake = (fehler) => async (sql) => {
      if (/has_function_privilege/.test(sql)) return [{ darf: true }];
      if (/kv_spiegel_an|spiegel_an/.test(sql) && !/kv_lese_paritaet|kv4_paritaet/.test(sql)) return [{ spiegel_an: true, modus: "kv", abweichungen_24h: 0 }];
      throw new Error(fehler);
    };
    expect((await f1e.messen(fake("API 400 ERROR: 42501: permission denied for function kv_lese_paritaet"), "lohnsaetze")).nurPostgres).toEqual(["paritaet", "spiegelparitaet"]);
    await expect(f1e.messen(fake("API 500 Zeitüberschreitung"), "lohnsaetze")).rejects.toThrow(/Zeitüberschreitung/);
  }, 120000);
});
