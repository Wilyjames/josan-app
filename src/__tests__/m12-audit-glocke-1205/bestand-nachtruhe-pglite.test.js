// ============================================================
//  M12 · audit Glocke (05.12), D6 décidé par M3 — 20261205100500 : entre 20:00 et 06:00 (Berlin) la cloche « Mindestbestand »
//  qui naît ou se rouvre porte sichtbar_ab = 06:00 Berlin suivant : ni cloche ni push la nuit, rien de perdu ; le jour :
//  immédiate. Hiver ET été (UTC+1 / UTC+2). PGlite, toutes les migrations. DONNÉES INVENTÉES (ids « a-* », « Test … »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { nochGeplant } from "../../modules/notifications/logic.js";

const L2 = "fuhrpark:glocke_lot2_1205";   // la clé neuve du lot 2 (AUS à la pose)
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (id, bestand) => q("insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ inventar: [{ id, name: "Test " + id, bestand, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
const ticken = async (j) => (await q("select public.material_bestand_ticken($1::timestamptz) r", [j]))[0].r;
const ab = async (id) => [...new Set((await q("select sichtbar_ab from public.notifications where quelle_id = $1 and zurueckgezogen_am is null", ["material-bestand:" + id]))
  .map((x) => (x.sichtbar_ab ? new Date(x.sichtbar_ab).toISOString() : null)))];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"material:bestand_niedrig_server_1204": "an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || '{"material:bestand_niedrig_server_1204": "an"}'::jsonb`);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D6 · clé fuhrpark:glocke_lot2_1205 AUS : hier", () => {
  it("23:30 Berlin : sichtbar_ab nul (la cloche sonne la nuit, comme hier) ; puis la clé passe AN", async () => {
    await setzen("a-aus", 2); await ticken("2026-12-05T22:30:00.000Z");
    expect(await ab("a-aus")).toEqual([null]);
    await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${L2}": "an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"${L2}": "an"}'::jsonb`);
  });
});

describe("D6 · Mindestbestand : la nuit se tait, rien ne se perd", () => {
  it("23:30 Berlin (hiver) : sichtbar_ab = 06:00 Berlin du lendemain ; la cloche la masque ; aucun push maintenant", async () => {
    await setzen("a-nacht", 2); await ticken("2026-12-05T22:30:00.000Z");
    expect(await ab("a-nacht")).toEqual(["2026-12-06T05:00:00.000Z"]);
    const z = (await q("select * from public.notifications where quelle_id = 'material-bestand:a-nacht'"))[0];
    expect(nochGeplant({ ...z, sichtbar_ab: z.sichtbar_ab.toISOString() }, Date.parse("2026-12-06T03:00:00Z")), "03:00 : masquée").toBe(true);
    expect(nochGeplant({ ...z, sichtbar_ab: z.sichtbar_ab.toISOString() }, Date.parse("2026-12-06T05:01:00Z")), "06:01 : visible").toBe(false);
    expect((await q("select count(*)::int n from public.push_faellige_beanspruchen(500) p where p.id = $1", [z.id]))[0].n, "aucun push avant 06:00").toBe(0);
  });
  it("05:30 Berlin (été) : sichtbar_ab = 06:00 Berlin du jour (04:00Z) ; 09:47 : immédiate", async () => {
    await setzen("a-frueh", 2); await ticken("2026-07-10T03:30:00.000Z");
    expect(await ab("a-frueh")).toEqual(["2026-07-10T04:00:00.000Z"]);
    await setzen("a-tag", 2); await ticken("2026-12-05T08:47:00.000Z");
    expect(await ab("a-tag")).toEqual([null]);
  });
  it("la nuit, la priorité monte (D5) : la cloche rouverte attend 06:00 aussi", async () => {
    await setzen("a-tag", 0); await ticken("2026-12-05T21:00:00.000Z");   // 22:00 Berlin, Bestand 0 : kritisch
    expect(await ab("a-tag")).toEqual(["2026-12-06T05:00:00.000Z"]);
  });
});
