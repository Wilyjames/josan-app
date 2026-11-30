// ============================================================
//  L7 v2 · 30.11.2026 (C43, réserve de relecture M3) — L'ESCALADE SERVEUR NE RESSUSCITE JAMAIS.
//  Une Aufgabe escaladée répond (in_arbeit) : l'escalade est retirée. Elle retombe « offen » : la ligne
//  retirée RESTE retirée (pas de « lu » effacé, pas de cloche d'hier rallumée), même id que le navigateur.
//  L7_ROT=1 : le monde sans 20261130133000 — le banc doit être rouge.  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130133000_l7_eskalation_keine_auferstehung.sql";
const JETZT = "2026-12-10T09:00:00.000Z";
let db, ver = 71200;
const todo = (status) => ({ id: "e1", quelle: "zugewiesen", status, zugewiesenVon: "teamleiter", besitzerRolle: "lohn",
  titel: "Abrechnung prüfen", createdAt: "2026-12-09T07:00:00.000Z" });
async function kv(wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:koordination', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert), ver]);
}
const lauf = async () => (await eins(db, "select public.aufgabe_eskalation_fuehren($1::timestamptz) r", [JETZT])).r;
const zeile = () => eins(db, "select zurueckgezogen_am is null lebt, gelesen_am from public.notifications where quelle_id = 'aufgabe-eskal:e1:teamleiter:lohn' and empfaenger_id = $1", [KONTEN.tom.sub]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: process.env.L7_ROT === "1" ? [MIG] : [] });
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
    update public.app_config set value = value || '{"koordination:eskalation_server_1130":"an"}'::jsonb where key = 'read_from'`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("L7 v2 · C43 · une escalade retirée reste retirée", () => {
  it("posée, lue, retirée à la réponse, puis la tâche retombe « offen » : la ligne ne revit pas", async () => {
    await kv({ todos: [todo("offen")] });
    expect(await lauf()).toMatchObject({ lauf: "gelaufen", geschrieben: 1 });
    await db.exec(`select set_config('josan.intern', 'on', false);
      update public.notifications set gelesen_am = '2026-12-10T09:30:00Z' where quelle_id = 'aufgabe-eskal:e1:teamleiter:lohn';
      select set_config('josan.intern', '', false);`);
    await kv({ todos: [todo("in_arbeit")] });
    expect(await lauf()).toMatchObject({ zurueckgezogen: 1 });
    expect((await zeile()).lebt).toBe(false);
    await kv({ todos: [todo("offen")] });
    const r = await lauf();
    expect(r).toMatchObject({ geschrieben: 0, bleibt_zurueckgezogen: 1 });
    const z = await zeile();
    expect(z.lebt).toBe(false);
    expect(z.gelesen_am).not.toBeNull();
    expect(await lauf()).toMatchObject({ geschrieben: 0, zurueckgezogen: 0 });   // stable : ni rallumée, ni recomptée
  });
});
