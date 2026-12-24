// 24.12.2026 (Chef, Bild von 14:41) : « 7 Aufgaben-Träger können ihren Schritt nicht öffnen » war falsch. Es zählen ALLE Profile des Kontos. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const N = "20261224004500_traeger_recht_alle_profile_1224", lies = (p) => fs.readFileSync(p, "utf8");
const M = `supabase/migrations/${N}.sql`, I = `supabase/rollback/${N}_inverse.sql`;
let db, nr = 0;
const q = async (s, p) => (await db.query(s, p)).rows, sub = (k) => KONTEN[k].sub;
const uuid = () => `00000000-0000-4000-9000-${String((nr += 1)).padStart(12, "0")}`;
async function liste(profile) {
  await db.exec("begin");
  try {
    await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where archiviert_am is null");
    await q("update public.tagesbericht_zuordnungen set archiviert_am = now() where archiviert_am is null");
    await q("insert into public.tagesbericht_funktionen (id, name) values ('tank_ln', 'Tank') on conflict (id) do update set archiviert_am = null");
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('probe_1224', 'Probe', $1::jsonb)", [JSON.stringify([{ nr: 1, funktion_id: "tank_ln", titel: "Tank", frist_tage: 1 }])]);
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'tank_ln', 'haupt', current_date - 9)", [uuid(), sub("verwaltung")]);
    await q("update public.profiles set droles = $1 where id = $2", [profile, sub("verwaltung")]);
    await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "n3:q2_reste_1213": "an" })]);
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: sub("master"), role: "authenticated" })]);
    return (await q("select public.n3_traeger_ohne_recht() r"))[0].r.zeilen.map((x) => `${x.art}:${x.funktion_id}`);
  } finally { await db.exec("rollback"); }
}
beforeAll(async () => { db = await basisAufbauen(); }, 600_000);
afterAll(async () => { await db?.close(); });

describe("20261224004500", () => {
  it("das Recht kommt über das zweite Profil : gestern Alarm, jetzt still ; ganz ohne Recht : Alarm bleibt", async () => {
    await db.exec(lies(I)); expect(await liste(["verwaltung", "kraftstoff"])).toEqual(["haupt:tank_ln"]);
    await db.exec(lies(M)); await db.exec(lies(M)); expect(await liste(["verwaltung", "kraftstoff"])).toEqual([]);
    expect(await liste(["verwaltung"])).toEqual(["haupt:tank_ln"]); expect(await liste([])).toEqual(["haupt:tank_ln"]);
  });
  it("zurück : der Körper von 20261223307000, Wort für Wort ; nur lesen", async () => {
    const koerper = () => q("select prosrc from pg_proc where proname = 'n3_traeger_ohne_recht'").then((x) => x[0].prosrc);
    await db.exec(lies(I)); expect(lies("supabase/migrations/20261223307000_josan_vertretung_gedeckt_1223.sql")).toContain(await koerper());
    expect(lies(M).replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete)\b/i);
  });
});
