// Bank für scripts/schalter/f2-pruefen.mjs — nur lesend, Prod nur mit --nur-lesen-prod.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { F2_GRUPPEN, PRODUKTION, STAGING, zielAus, gruppenAus, planZeilen, sqlLesen, hinein, urteil, main } from "../../../scripts/schalter/f2-pruefen.mjs";

describe("schalter F2 – Prüf-Skript", () => {
  it("Prod-Ref ohne --nur-lesen-prod → Exit 2, mit → Prod; ohne Ziel/unbekannt → 2", async () => {
    expect(zielAus(["--ref", PRODUKTION]).exit).toBe(2);
    expect(zielAus(["--ref", PRODUKTION, "--nur-lesen-prod"]).ref).toBe(PRODUKTION);
    expect(zielAus(["--staging"]).ref).toBe(STAGING);
    expect(zielAus([]).exit).toBe(2);
    expect(zielAus(["--ref", "fremd"]).exit).toBe(2);
    let gerufen = 0;
    const code = await main(["--ref", PRODUKTION], { abfrage: async () => { gerufen++; return []; }, log: () => {} });
    expect(code).toBe(2);
    expect(gerufen).toBe(0);
  });

  it("Reihenfolge: acht Gruppen, Lohn/Büro zuletzt, keine Domäne doppelt", () => {
    expect(F2_GRUPPEN.map((g) => g.gruppe)).toEqual(["unterkunft", "fahrgemeinschaft", "statistik_qm", "planung", "kanaele", "dateien", "legacy", "lohn_buero"]);
    const alle = F2_GRUPPEN.flatMap((g) => g.domaenen);
    expect(new Set(alle).size).toBe(alle.length);
    expect(gruppenAus(["--gruppe", "nix"])).toBeNull();
  });

  it("SQL ist nur lesend und in read only + rollback", () => {
    for (const d of F2_GRUPPEN.flatMap((g) => g.domaenen)) {
      const q = hinein(sqlLesen(d));
      expect(q.startsWith("begin transaction read only;")).toBe(true);
      expect(q.trimEnd().endsWith("rollback;")).toBe(true);
      expect(q).not.toMatch(/\b(insert|update|delete|drop|alter|truncate)\b/i);
      expect(q).not.toMatch(/kv_lese_paritaet\([^)]*true/);
    }
    expect(() => sqlLesen("x'; drop table y; --")).toThrow();
  });

  it("Urteil: Parität 0 + Spiegel an = bereit; jede Abweichung = nicht bereit; fehlende Quelle = nicht bereit", () => {
    const ok = { spiegel_an: true, modus: "kv", abweichungen_24h: 0, paritaet: { schluessel: 1, gleich: 1 } };
    expect(urteil(ok).bereit).toBe(true);
    expect(urteil({ ...ok, spiegel_an: false }).bereit).toBe(false);
    expect(urteil({ ...ok, paritaet: { schluessel: 1, gleich: 0, abweichend: 1 } }).bereit).toBe(false);
    expect(urteil({ ...ok, abweichungen_24h: 2 }).bereit).toBe(false);
    expect(urteil(undefined).bereit).toBe(false);
    expect(urteil(ok, { paritaetNurPostgres: true })).toMatchObject({ bereit: false, grund: "Parität nur als postgres messbar" }); // „bereit“ heißt gemessen (6500319819)
  });

  it("Staging-Lauf: Exit 0 wenn alle bereit, 3 sonst; Ausgabe ohne Werte", async () => {
    const zeilen = [];
    const ok = async (_r, q) => /has_function_privilege/.test(q) ? [{ darf: true }] : [{ domaene: q.match(/domaene = '([a-z_0-9]+)'/)[1], spiegel_an: true, modus: "kv", abweichungen_24h: 0, paritaet: { schluessel: 1, gleich: 1 } }];
    expect(await main(["--staging"], { abfrage: ok, log: (...a) => zeilen.push(a.join(" ")) })).toBe(0);
    expect(await main(["--staging", "--gruppe", "lohn_buero"], { abfrage: async () => [], log: () => {} })).toBe(3);
    expect(zeilen.join("\n")).not.toMatch(/SUPABASE|Bearer/);
  });

  it("plan offline: unterkunft/fahrgemeinschaft-Kopf steht im Register", () => {
    const z = planZeilen();
    expect(z.find((x) => x.domaene === "unterkunft").quelle).toBe(true);
    expect(z.find((x) => x.domaene === "fahrgemeinschaft").quelle).toBe(true);
  });
});

// 29.10.2026 (K4-SKRIPT-FIX, Koordinator #43 6499422185) : F2 brach auf Staging mit 42501 ab — der
// Read-only-Pfad (supabase_read_only_user) hat kein EXECUTE auf kv_spiegel_an / kv_lese_paritaet.
// Hier nachgestellt : PGlite mit allen Migrationen, Rolle wie supabase_read_only_user (SELECT, BYPASSRLS), ohne EXECUTE.
describe("schalter F2 – read-only ohne EXECUTE (PGlite)", () => {
  let db;
  const q = async (sql) => (await db.query(sql)).rows;
  const ohneRecht = async (_ref, sql) => {
    await db.exec("begin transaction read only; set local role f2_nur_lesen");
    try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
  };
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(db);
    await db.exec(`create role f2_nur_lesen nologin bypassrls; grant usage on schema public to f2_nur_lesen;
      grant select on all tables in schema public to f2_nur_lesen;
      insert into public.app_config (key, value) values ('kv_spiegel', '{"fahrgemeinschaft":"an"}'::jsonb)
        on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("kein Absturz mit 42501 : Spiegel per select gelesen, Parität „nur als postgres messbar“ = nicht bereit, Exit 3", async () => {
    const zeilen = [];
    const code = await main(["--staging", "--gruppe", "fahrgemeinschaft"], { abfrage: ohneRecht, log: (...a) => zeilen.push(a.join(" ")) });
    const text = zeilen.join("\n");
    expect(text).toMatch(/nur als postgres messbar/);
    // Spiegel kommt ohne Funktion : fahrgemeinschaft an (gesetzt), eine andere Domäne aus
    expect(text).toMatch(/\tfahrgemeinschaft\t\S+\tNICHT bereit: Parität nur als postgres messbar/);
    expect(text).toMatch(/\tfahrgemeinschaft_regeln\t.*Spiegel aus/);
    expect(code).toBe(3);
    // mit Recht (postgres) wird die Parität wie bisher gemessen
    const [z] = await q(sqlLesen("fahrgemeinschaft"));
    expect(z.spiegel_an).toBe(true);
    expect(z.paritaet).toBeTruthy();
    // Recht gemeldet, Aufruf trotzdem 42501 → ebenso „nur als postgres messbar“ ; anderer Fehler bleibt einer
    const fake = (fehler) => async (_r, sql) => {
      if (/has_function_privilege/.test(sql)) return [{ darf: true }];
      if (/kv_lese_paritaet/.test(sql)) throw new Error(fehler);
      return [{ domaene: "unterkunft", spiegel_an: true, modus: "kv", abweichungen_24h: 0, paritaet: null }];
    };
    const z2 = [];
    expect(await main(["--staging", "--gruppe", "unterkunft"], { abfrage: fake("HTTP 400 ERROR: 42501: permission denied for function kv_lese_paritaet"), log: (...a) => z2.push(a.join(" ")) })).toBe(3);
    expect(z2.join("\n")).toMatch(/nur als postgres messbar/);
    await expect(main(["--staging", "--gruppe", "unterkunft"], { abfrage: fake("HTTP 500 Zeitüberschreitung"), log: () => {} })).rejects.toThrow(/Zeitüberschreitung/);
  }, 120000);
});
