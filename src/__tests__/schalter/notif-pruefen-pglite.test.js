// ============================================================
//  29.10.2026 · K4-SCHALTER-NOTIF — Bank des Prüf-Skripts
//  scripts/schalter/notif-pruefen.mjs auf PGlite (alle Migrationen), NUR LESEND.
//   ① Exit 2 bei Prod ohne --nur-lesen-prod und bei fremder Ref, Exit 1 ohne
//     Jeton — VOR jedem Netzaufruf (fetch wird nie gerufen) ;
//   ② jede Abfrage ist ein einzelnes SELECT und läuft in read only ;
//   ③ Phasen gegen konstruierte Stände : vorher (kv) → tables → tables+aus →
//     Spur an ; Parität nur_kv zählt eine Glocke, die nur im KV steht ;
//   ④ Lese-Pfad ohne EXECUTE auf glocke_kv_paritaet : „nur als postgres messbar“, kein Exit 3.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { nurLesen } from "../../../scripts/k4/notif-kv-messung.mjs";
import { abfragen, standLesen, bewerten, zeilen, zugangPruefen, STAGING, PRODUKTION } from "../../../scripts/schalter/notif-pruefen.mjs";

let db;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const setze = (k, v) => db.query("insert into public.app_config (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create role notif_nur_lesen nologin bypassrls; grant usage on schema public to notif_nur_lesen;
    grant select on all tables in schema public to notif_nur_lesen`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-SCHALTER-NOTIF · Prüf-Skript notif-pruefen (nur lesend, nicht gestartet)", () => {
  it("① Zugang : Exit 2 Prod ohne --nur-lesen-prod / fremde Ref, Exit 1 ohne Jeton — ohne Netz", () => {
    const f = vi.spyOn(globalThis, "fetch");
    expect(zugangPruefen(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "t" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION], {}).exit).toBe(2);
    expect(zugangPruefen([], { SUPABASE_ACCESS_TOKEN: "t" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "t" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], {}).exit).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION, "--nur-lesen-prod"], {}).exit).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION, "--nur-lesen-prod"], { SUPABASE_ACCESS_TOKEN: "t" }).ref).toBe(PRODUKTION);
    expect(zugangPruefen(["--ref", STAGING], { SUPABASE_ACCESS_TOKEN: "t" }).ref).toBe(STAGING);
    expect(f).not.toHaveBeenCalled();
    f.mockRestore();
  });

  it("② jede Abfrage : einzelnes SELECT, gültig in read only", async () => {
    for (const q of Object.values(abfragen())) expect(() => nurLesen(q)).not.toThrow();
    const st = await standLesen(lesen);
    for (const k of Object.keys(abfragen())) expect(Array.isArray(st[k]), k).toBe(true);
  });

  it("③ Phasen vorher/nachher gegen konstruierte Stände", async () => {
    await setze("read_from", { notifications: "kv" });
    await db.query("delete from public.app_config where key = 'kollision_spur'");
    let r = bewerten(await standLesen(lesen));
    expect(r.phase).toBe(0); expect(r.bereit_fuer_aus).toBe(false);

    await setze("read_from", { notifications: "tables" });
    await db.query("insert into public.app_state (key, value) values ('state:notifv2', '[]'::jsonb) on conflict (key) do update set value = '[]'::jsonb");
    r = bewerten(await standLesen(lesen));
    expect(r.phase).toBe(1); expect(r.nur_kv).toBe(0); expect(r.bereit_fuer_aus).toBe(true);

    // eine Glocke nur im KV → nicht bereit
    await db.query(`update public.app_state set value = '[{"id":"nur-kv-1","an":"x","titel":"t"}]'::jsonb where key = 'state:notifv2'`);
    r = bewerten(await standLesen(lesen));
    if (r.paritaet_kv > 0) { expect(r.nur_kv).toBeGreaterThan(0); expect(r.bereit_fuer_aus).toBe(false); }
    await db.query("update public.app_state set value = '[]'::jsonb where key = 'state:notifv2'");

    await setze("read_from", { notifications: "tables", "notifications:kv": "aus" });
    r = bewerten(await standLesen(lesen));
    expect(r.phase).toBe(2); expect(r.notifications_kv).toBe("aus");

    await setze("kollision_spur", "an");
    r = bewerten(await standLesen(lesen));
    expect(r.phase).toBe(3); expect(r.kollision_spur).toBe("an");
    expect(zeilen(r)[1]).toMatch(/^PHASE 3 /);
  });

  // 29.10.2026 (K4-SKRIPT-FIX, Koordinator #43 6499422185) : wie d9a7bedce — der Read-only-Pfad
  // (supabase_read_only_user : SELECT, BYPASSRLS) hat auf glocke_kv_paritaet() kein EXECUTE.
  it("④ ohne EXECUTE im Lese-Pfad : „nur als postgres messbar“, kein Lesefehler ; anderer Fehler bleibt", async () => {
    const ohneRecht = async (sql) => {
      await db.exec("begin transaction read only; set local role notif_nur_lesen");
      try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
    };
    await setze("read_from", { notifications: "tables", "notifications:kv": "aus" });
    await db.query("delete from public.app_config where key = 'kollision_spur'");
    const st = await standLesen(ohneRecht);                    // vorher : permission denied for function glocke_kv_paritaet
    const r = bewerten(st);
    expect(r.paritaet).toBe("nur als postgres messbar");
    expect(r.bereit_fuer_aus).toBe("nur als postgres messbar");
    expect(r.phase).toBe(2);
    expect(zeilen(r).join("\n")).toMatch(/nur als postgres messbar/);
    // mit Recht (postgres) gemessen wie bisher
    expect(bewerten(await standLesen(lesen)).bereit_fuer_aus).toBe(true);
    // Recht gemeldet, Aufruf trotzdem 42501 → ebenso ; jeder andere Fehler bleibt einer
    const fake = (fehler) => async (sql) => {
      if (/has_function_privilege/.test(sql)) return [{ darf: true }];
      if (/glocke_kv_paritaet/.test(sql)) throw new Error(fehler);
      return lesen(sql);
    };
    expect(bewerten(await standLesen(fake("API 400 : ERROR: 42501: permission denied for function glocke_kv_paritaet"))).paritaet).toBe("nur als postgres messbar");
    await expect(standLesen(fake("API 500 : Zeitüberschreitung"))).rejects.toThrow(/Zeitüberschreitung/);
  }, 120000);
});
