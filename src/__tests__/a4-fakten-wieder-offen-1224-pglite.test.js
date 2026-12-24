// 20261223684000 (A4, 24.12.2026) — PGlite, ganzer Baum der Migrationen. ERFUNDENE DATEN.
// Zwei Konten melden über die echte Tür. ① Ein Durchgang, der die Regeln der Woche leer meldet, schließt sie ; die Migration öffnet genau diese.
// ② Der nächste Durchgang bestätigt, was stimmt, und schließt den Rest. ③ Ein einzeln erledigter Fall, die Nacht, ein späterer Durchgang : bleiben zu.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../scripts/r33/boot-bank/welt.mjs";

const N = "20261223684000_zwilling_fakten_wieder_offen_1224", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const konto = KONTEN.find((k) => k.drole === "teamleiter").id, WOCHE = ["ln_fehlt", "abwesenheit_offen", "schicht_problem"], ANDERE = ["bestand_niedrig"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const fakt = (id, regel, x = {}) => ({ id, herkunft: regel, regel, titel: "Bank " + id, schwere: "rot", inhaber: ["teamleiter"], daten: {}, ...x });
const melden = async (herkunft, fakten) => { await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto, role: "authenticated" })]); const r = await q("select public.zwilling_fakten_melden('kompass', $1, $2::jsonb) r", [herkunft, JSON.stringify(fakten)]); await db.exec("commit"); return r[0].r; };
const offen = async () => (await q("select id from public.zwilling_fakten where quelle = 'kompass' and offen order by id")).map((x) => x.id.replace("kompass:", ""));
const LN = fakt("ln:1", "ln_fehlt"), LN2 = fakt("ln:2", "ln_fehlt"), PROBLEM = fakt("sp:1", "schicht_problem"), BESTAND = fakt("bn:1", "bestand_niedrig"), ALT = fakt("sp:alt", "schicht_problem", { frist: "2020-01-01" });

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db;
  await q("update public.app_config set value = value || '{\"zwilling:ein_zustand_1213\":\"an\",\"concept:v2_ueberwachung_1218\":\"an\"}' where key = 'read_from'");
  await db.exec("set session_replication_role = replica"); await q("delete from public.zwilling_fakten"); await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Fakten, die ein Browser zu Unrecht geschlossen hat", () => {
  it("①② andere Woche offen : alles zu ; die Migration öffnet es ohne Glocke, einmal wie zweimal ; der nächste Durchgang ordnet", async () => {
    await melden([...WOCHE, ...ANDERE], [LN, LN2, PROBLEM, ALT, BESTAND]);
    expect(await offen()).toEqual(["bn:1", "ln:1", "ln:2", "sp:1", "sp:alt"]);
    await melden([...WOCHE, ...ANDERE], [BESTAND]); expect(await offen()).toEqual(["bn:1"]);
    const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n, g = await glocken(), vor = await q("select id, titel, daten, frist, inhaber, erste_am from public.zwilling_fakten order by id");
    await db.exec(MIG); expect(await offen()).toEqual(["bn:1", "ln:1", "ln:2", "sp:1"]);   // Frist vorbei : bleibt zu
    await db.exec(MIG); await db.exec(INV); expect(await offen()).toEqual(["bn:1", "ln:1", "ln:2", "sp:1"]); expect(await glocken()).toBe(g);
    expect(await q("select id, titel, daten, frist, inhaber, erste_am from public.zwilling_fakten order by id")).toEqual(vor);
    await melden([...WOCHE, ...ANDERE], [BESTAND, LN, PROBLEM]); expect(await offen()).toEqual(["bn:1", "ln:1", "sp:1"]);   // ln:2 war wirklich erledigt
  });
  it("③ einzeln erledigt, von der Nacht geschlossen oder seither neu gemessen : bleibt zu", async () => {
    await melden([...WOCHE, ...ANDERE], [BESTAND, PROBLEM]); await db.exec(MIG); expect(await offen()).toEqual(["bn:1", "sp:1"]);   // nur eine Regel leer
    await melden([...WOCHE, ...ANDERE], [BESTAND, LN, PROBLEM]); await melden(WOCHE, []); await melden(WOCHE, []); await db.exec(MIG); expect(await offen()).toEqual(["bn:1"]);
    await melden([...WOCHE, ...ANDERE], [BESTAND, LN, PROBLEM]); await melden(WOCHE, []);
    await q("update public.zwilling_fakten set daten = daten || '{\"abschluss\":\"Der Tag ist vorbei\"}' where not offen"); await db.exec(MIG); expect(await offen()).toEqual(["bn:1"]);
  });
});
