// ============================================================
//  M12 · audit Glocke (05.12), D4 décidé par M3 — 20261205100300 : « Mindestbestand unterschritten » va à dispo:material
//  (tous les profils Material + master), même quand material_logistik a un porteur du jour. Avant : le porteur SEUL.
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « a-* », noms « Test … »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const J = "2026-12-05T09:47:00.000Z";
const L2 = "fuhrpark:glocke_lot2_1205";   // la clé neuve du lot 2 (AUS à la pose)
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (cle, wert) => db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter("material:bestand_niedrig_server_1204", "an");
  // un porteur du jour (lnb) pour material_logistik — celui que l'ancienne règle visait seul
  await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('material_logistik', 'Material & Logistik', 8) on conflict (id) do nothing;
    insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
      values ('00000000-0000-4000-8000-0000000c4599', '${KONTEN.lnb.sub}', 'material_logistik', 'haupt', '2026-01-01');`);
  await q("insert into public.app_state (key, value) values ('state:material', $1)", [JSON.stringify({ inventar: [{ id: "a-kegel", name: "Test Kegel", bestand: 2, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D4 · clé fuhrpark:glocke_lot2_1205 AUS : hier", () => {
  it("avec un porteur du jour : le porteur SEUL (konto:) ; puis la clé passe AN", async () => {
    await q("update public.app_state set value = $1 where key = 'state:material'", [JSON.stringify({ inventar: [{ id: "a-aus", name: "Test Aus", bestand: 2, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
    const r = (await q("select public.material_bestand_ticken($1::timestamptz) r", [J]))[0].r;
    expect(r.an).toBe("traeger");
    expect((await q("select an from public.notifications where quelle_id = 'material-bestand:a-aus'")).map((x) => x.an)).toEqual([`konto:${KONTEN.lnb.sub}`]);
    await q("update public.app_state set value = $1 where key = 'state:material'", [JSON.stringify({ inventar: [{ id: "a-kegel", name: "Test Kegel", bestand: 2, mindest: 8 }], bewegungen: [], verbrauch: [] })]);
    await schalter(L2, "an");
  });
});

describe("D4 · Mindestbestand : dispo:material, tous les profils Material", () => {
  it("avec un porteur du jour : la cloche va à dispo:material (material + master), pas au porteur seul", async () => {
    const r = (await q("select public.material_bestand_ticken($1::timestamptz) r", [J]))[0].r;
    expect(r.an).toBe("dispo:material");
    const z = await q("select an, empfaenger_id::text e from public.notifications where quelle_id = 'material-bestand:a-kegel' and zurueckgezogen_am is null order by e");
    expect([...new Set(z.map((x) => x.an))]).toEqual(["dispo:material"]);
    expect(z.map((x) => x.e).sort()).toEqual([KONTEN.master.sub, KONTEN.material.sub].sort());
    expect(z.some((x) => x.e === KONTEN.lnb.sub), "le porteur n'est pas Material : rien chez lui").toBe(false);
  });
});
