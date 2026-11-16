// ============================================================
//  29.10.2026 · K4-NOTIF-KV-AUS — das Mess-Skript scripts/k4/notif-kv-messung.mjs
//  auf PGlite (alle Migrationen), NUR LESEND. Das Skript selbst wird nicht
//  gestartet (kein Netz) ; gespielt werden seine reinen Teile.
//   ① nurLesen : nur ein einzelnes SELECT ; `;`, Kommentar, Dollar-Zitat,
//     Schreib- und Transaktionswörter (commit/end/begin …) werden abgelehnt ;
//   ② zugangPruefen : Exit 2 bei fremder oder fehlender Ref, Exit 1 ohne
//     Jeton — beides VOR jedem Netzaufruf ;
//   ③ zwei Lesungen in `begin transaction read only` : die Differenz zählt
//     die KV-Schreibungen auf state:notifv2/state:notifstatus, die neuen
//     Glocken der Tabelle und den Schalter ;
//   ④ die Abfragen schreiben nichts : jede ist in der read-only-Transaktion
//     gültig (eine Schreibung dort wäre ein Fehler).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { nurLesen, abfragen, lesungNehmen, vergleich, zeilen, zugangPruefen, fensterMinuten, STAGING, PRODUKTION } from "../../../scripts/k4/notif-kv-messung.mjs";

let db;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-NOTIF-KV-AUS · Mess-Skript notif-kv-messung (nur lesend, nicht gestartet)", () => {
  it("① nurLesen lehnt alles außer einem einzelnen SELECT ab", () => {
    for (const q of Object.values(abfragen())) expect(() => nurLesen(q)).not.toThrow();
    for (const q of ["update public.app_state set value = '1'", "select 1; commit", "select 1 -- x", "select 1 /* x */", "select $$x$$",
      "select 1 where true and (select 1) is not null end", "begin", "select pg_advisory_lock(1)", "select set_config('a','b',false)", "select * into t from x"])
      expect(() => nurLesen(q), q).toThrow();
  });

  it("② Zugang : Exit 2 ohne erlaubte Ref, Exit 1 ohne Jeton — vor jedem Netzaufruf", () => {
    expect(zugangPruefen([], {}).exit).toBe(2);
    expect(zugangPruefen(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], {}).exit).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "t" }).ref).toBe(PRODUKTION);
    expect(fensterMinuten(["--fenster", "999"])).toBe(240);
    expect(fensterMinuten([])).toBe(30);
  });

  it("③ zwei Lesungen : die Differenz zählt KV-Schreibungen, neue Glocken und den Schalter", async () => {
    await db.query(`insert into public.app_state (key, value, version) values ('state:notifv2', '[]', 5), ('state:notifstatus', '{}', 2)
      on conflict (key) do update set value = excluded.value, version = excluded.version`);
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"notifications":"tables","notifications:kv":"aus"}'::jsonb)
      on conflict (key) do update set value = excluded.value`);
    const vorher = await lesungNehmen(lesen);
    await db.query(`update public.app_state set version = version + 3 where key = 'state:notifv2'`);
    await db.query(`insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000e4a0aaaa', 'messung@k4n.test') on conflict do nothing`);
    await db.query(`insert into public.profiles (id, email, role, drole) values ('00000000-0000-4000-8000-0000e4a0aaaa', 'messung@k4n.test', 'disposition', 'master') on conflict do nothing`);
    await db.query(`insert into public.notifications (empfaenger_id, an, typ, titel, text, quelle_id)
      values ('00000000-0000-4000-8000-0000e4a0aaaa', 'dispo:master', 'info', 'Probe', 'Probe', 'k4n-messung-1')`);
    const nachher = await lesungNehmen(lesen);
    const erg = vergleich(vorher, nachher);
    globalThis.process.stdout.write(zeilen(erg).join("\n") + "\n");
    expect(erg.summe.kv_schreibungen_notifv2).toBe(3);
    expect(erg.summe.kv_schreibungen_notifstatus).toBe(0);
    expect(erg.summe.tabelle_neu).toBe(1);
    expect(erg.summe.schalter_notifications).toBe("tables");
    expect(erg.summe.schalter_kv).toBe("aus");
    expect(zeilen(erg).join("\n"), "keine Inhalte in der Ausgabe").not.toMatch(/Probe/);
  });

  it("④ jede Abfrage ist in einer read-only-Transaktion gültig (sie schreibt nichts)", async () => {
    for (const [name, q] of Object.entries(abfragen())) {
      const rows = await lesen(q);
      expect(Array.isArray(rows), name).toBe(true);
    }
  });
});
