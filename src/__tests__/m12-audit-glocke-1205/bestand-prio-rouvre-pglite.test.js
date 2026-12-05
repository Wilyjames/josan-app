// ============================================================
//  M12 · audit Glocke (05.12), D5 décidé par M3 — 20261205100400 : la cloche « Mindestbestand » qui sonne déjà se ROUVRE
//  (non lue, en tête, repoussée) quand sa priorité MONTE (wichtig → kritisch, Bestand 0) ; un simple changement de
//  chiffre à priorité égale la laisse lue. PGlite, toutes les migrations. DONNÉES INVENTÉES (ids « a-* », « Test … »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-05T09:47:00.000Z";
const L2 = "fuhrpark:glocke_lot2_1205";   // la clé neuve du lot 2 (AUS à la pose)
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (bestand) => q("insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ inventar: [{ id: "a-kegel", name: "Test Kegel", bestand, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
const ticken = async () => (await q("select public.material_bestand_ticken($1::timestamptz) r", [J]))[0].r;
const kegel = () => q("select prioritaet::text p, text, gelesen_am, push_gesendet_am, created_at from public.notifications where quelle_id = 'material-bestand:a-kegel' and zurueckgezogen_am is null");

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"material:bestand_niedrig_server_1204": "an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || '{"material:bestand_niedrig_server_1204": "an"}'::jsonb`);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D5 · clé fuhrpark:glocke_lot2_1205 AUS : hier", () => {
  it("la priorité monte : la cloche reste LUE ; puis la clé passe AN", async () => {
    const aus = (b) => q("insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ inventar: [{ id: "a-aus", name: "Test Aus", bestand: b, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
    await aus(5); await ticken();
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'material-bestand:a-aus'");
    await aus(0); await ticken();
    const z = await q("select prioritaet::text p, gelesen_am from public.notifications where quelle_id = 'material-bestand:a-aus' and zurueckgezogen_am is null");
    expect(z.length).toBeGreaterThan(0);
    expect(z.every((x) => x.p === "kritisch" && x.gelesen_am !== null)).toBe(true);
    await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${L2}": "an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"${L2}": "an"}'::jsonb`);
  });
});

describe("D5 · Mindestbestand : la priorité monte, la cloche se rouvre", () => {
  it("lue à « wichtig » ; autre chiffre, même priorité : reste lue ; Bestand 0 (« kritisch ») : non lue, en tête, à repousser", async () => {
    await setzen(5); await ticken();
    await q("update public.notifications set gelesen_am = now() - interval '1 hour', created_at = now() - interval '2 hours', push_gesendet_am = now() - interval '2 hours' where quelle_id = 'material-bestand:a-kegel'");
    await setzen(4); await ticken();
    let z = await kegel();
    expect(z.length).toBeGreaterThan(0);
    expect(z.every((x) => x.p === "wichtig" && x.text.includes("Bestand 4") && x.gelesen_am !== null), "même priorité : le chiffre suit, la cloche reste lue").toBe(true);
    await setzen(0); await ticken();
    z = await kegel();
    expect(z.every((x) => x.p === "kritisch"), "kritisch").toBe(true);
    expect(z.every((x) => x.gelesen_am === null), "la priorité monte : non lue").toBe(true);
    expect(z.every((x) => x.push_gesendet_am === null), "la priorité monte : repoussée").toBe(true);
    expect(z.every((x) => Date.now() - new Date(x.created_at).getTime() < 60000), "en tête").toBe(true);
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'material-bestand:a-kegel'");
    await setzen(2); await ticken();   // redescend à « wichtig » : rien ne se rouvre
    expect((await kegel()).every((x) => x.p === "wichtig" && x.gelesen_am !== null)).toBe(true);
  });
});
