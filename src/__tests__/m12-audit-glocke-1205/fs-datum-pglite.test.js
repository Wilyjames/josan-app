// ============================================================
//  M12 · audit Glocke (05.12), D3 décidé par M3 — 20261205100200 + fuehrerscheinWaechter.js : la date du permis dans
//  les cloches « Führerschein … » se lit JJ.MM.AAAA, au serveur (paliers 60, 30, 7, abgelaufen) ET au navigateur,
//  ENSEMBLE : même id, même texte des deux côtés. PGlite, toutes les migrations. DONNÉES INVENTÉES (ids « ma-t* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { fuehrerscheinMeldungen } from "../../modules/fuhrpark/fuehrerscheinWaechter.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const J = "2026-12-05T05:27:00.000Z";
const TAG = (n) => new Date(Date.parse("2026-12-05T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const DE = (iso) => iso.split("-").reverse().join(".");
const L2 = "fuhrpark:glocke_lot2_1205";   // la clé neuve du lot 2 (AUS à la pose)
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const FALL = { "ma-t60": TAG(45), "ma-t30": TAG(20), "ma-t7": TAG(3), "ma-tab": TAG(-2) };
const fp = { fuehrerscheine: Object.fromEntries(Object.entries(FALL).map(([k, v]) => [k, { gueltigBis: v }])), zuordnungen: [], fahrzeugAnfragen: [], protokolle: [] };

beforeAll(async () => { db = await basisAufbauen(); }, 600000);
afterAll(async () => { schalterLeserSetzen(null); await db?.close(); });

const server = async () => [
  ...(await q("select o_quelle id, o_text text from public._fz_fs_soll($1::jsonb, '{}'::jsonb, $2::timestamptz)", [JSON.stringify(fp), J])),
  ...(await q("select o_quelle id, o_text text from public._fz_fs60_soll($1::jsonb, '{}'::jsonb, $2::timestamptz)", [JSON.stringify(fp), J])),
];

describe("D3 · clé fuhrpark:glocke_lot2_1205 AUS : hier", () => {
  it("serveur ET navigateur : la date brute AAAA-MM-JJ, mêmes textes ; puis la clé passe AN", async () => {
    const s = Object.fromEntries((await server()).map((x) => [x.id, x.text]));
    for (const [ma, bis] of Object.entries(FALL)) for (const [id, t] of Object.entries(s)) if (id.startsWith(`fz-fs:${ma}:`)) expect(t).toContain(`(${bis})`);
    const b = Object.fromEntries(fuehrerscheinMeldungen(fp.fuehrerscheine, {}, new Date(J)).map((x) => [x.id, x.text]));
    expect(b).toEqual(s);
    await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${L2}": "an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"${L2}": "an"}'::jsonb`);
    schalterLeserSetzen(() => ({ [L2]: "an" }));
  });
});

describe("D3 · la date du permis en JJ.MM.AAAA", () => {
  it("serveur : chaque palier (60, 30, 7, abgelaufen) dit JJ.MM.AAAA, jamais AAAA-MM-JJ", async () => {
    const s = await server();
    expect(s.length).toBe(8);   // 4 permis × (dispo:fuhrpark, ma:)
    for (const [ma, bis] of Object.entries(FALL)) {
      const z = s.filter((x) => x.id.startsWith(`fz-fs:${ma}:`));
      expect(z).toHaveLength(2);
      for (const x of z) { expect(x.text).toContain(`(${DE(bis)})`); expect(x.text).not.toContain(bis); }
    }
  });
  it("navigateur et serveur : mêmes ids, MÊMES textes", async () => {
    const s = Object.fromEntries((await server()).map((x) => [x.id, x.text]));
    const b = Object.fromEntries(fuehrerscheinMeldungen(fp.fuehrerscheine, {}, new Date(J)).map((x) => [x.id, x.text]));
    expect(Object.keys(b).sort()).toEqual(Object.keys(s).sort());
    for (const x of Object.values(b)) expect(x, "navigateur : JJ.MM.AAAA").toMatch(/\(\d{2}\.\d{2}\.\d{4}\)/);
    expect(b).toEqual(s);
  });
});
