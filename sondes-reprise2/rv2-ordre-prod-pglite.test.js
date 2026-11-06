// Relecture reprise 2 — pose dans l'ordre RÉEL : la prod a déjà 140200 et 150000 (train 22),
// puis 140000 → 140100 → 150050 → 150100 → 150400, chacune ×2. DONNÉES INVENTÉES.
import { it, expect } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
const LOT = ["20261106140000_dispoteam_erinnerung_sichtbar_ab.sql", "20261106140100_dispoteam_konten_aktiv.sql",
  "20261106150050_dispoteam_status_setzen.sql", "20261106150100_dispoteam_gruppe.sql", "20261106150400_dispoteam_dispomsgs_garde.sql"];
const out = (s) => fs.appendFileSync("/tmp/claude-0/-home-user-josan-app/1c752f25-faf0-5af6-a145-973807c90d32/scratchpad/logs/rv2-ordre.txt", s + "\n");
it("ordre réel de pose, rejeu ×2, puis 140200/150000 rejouées par-dessus", async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(`create schema if not exists realtime;
    create table if not exists realtime.messages (id bigserial primary key, topic text not null, extension text not null, payload jsonb, event text, private boolean default true, inserted_at timestamptz default now());
    alter table realtime.messages enable row level security;
    create or replace function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '') $$;`);
  const alle = migrationsListe();
  expect(alle.includes("20261106140200_anrufen_glocke_melder_vom_server.sql")).toBe(true);
  for (const f of alle) if (!LOT.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const res = [];
  for (const f of LOT) for (const n of [1, 2]) { try { await spielen(db, f); res.push(`${f.slice(8, 14)} #${n} = 0`); } catch (e) { res.push(`${f.slice(8, 14)} #${n} = FEHLER ${String(e.message).slice(0, 160)}`); } }
  for (const f of ["20261106140200_anrufen_glocke_melder_vom_server.sql", "20261106150000_datencenter_zurueckstellungen.sql"]) {
    try { await spielen(db, f); res.push(`${f.slice(8, 14)} rejouée après le lot = 0`); } catch (e) { res.push(`${f.slice(8, 14)} rejouée = FEHLER ${String(e.message).slice(0, 160)}`); }
  }
  const n = (await db.query("select (length(prosrc) - length(replace(prosrc, '_dispo_dispomsgs_testkonto_zu', ''))) / length('_dispo_dispomsgs_testkonto_zu') as n from pg_proc where proname = 'app_state_lese_urteil'")).rows[0].n;
  res.push(`testkonto_zu_einmal = ${n}`);
  out(res.join("\n"));
  await db.close();
  expect(res.filter((x) => x.includes("FEHLER"))).toEqual([]);
  expect(n).toBe(1);
}, 1200000);
