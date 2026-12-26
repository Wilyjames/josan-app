// SMART-1 · 26.12.2026 — zwilling_frist_wirkung bekommt Stunden aus der Schicht (20261226013900), im ganzen Baum der Migrationen. Erfundene Fälle ; nichts verlässt den Banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";
let W;
const J = JSON.stringify, sql = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8"), NR = "20261226013900_frist_wirkung_stunden_1226";
const schalter = (k, v) => W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J({ [k]: v })]);
async function wirkung(element, wert, wer = "chefin") {
  await W.exec("begin");
  try { await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[wer].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); return (await W.query("select public.zwilling_frist_wirkung($1, $2, 28, null) r", [element, wert])).rows[0].r; } finally { await W.exec("rollback"); }
}
const rumpf = async () => (await W.query("select pg_get_functiondef('public.zwilling_frist_wirkung(text,numeric,integer,text)'::regprocedure) d")).rows[0].d;
let nr = 0;
const fall = (regel, daten, art = null, ref = null) => W.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, offen, erste_am, geschlossen_am) values ($1, 'kompass', 'banc', $2, $3, $4, 'Banc', $5::jsonb, false, now() - interval '10 days', now() - interval '6 days')`, [`kompass:q_${nr += 1}`, regel, art, ref, J(daten)]);
const schicht = async (sid, key, von, bis, namen) => { const { id } = (await W.query("insert into public.schichten (datum, von, bis, sid, source_key, baustelle_id) values (current_date - 10, $1, $2, $3, $4, $5) returning id", [von, bis, sid, key, ort])).rows[0]; for (const [i, n] of namen.entries()) await W.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name) values ($1, $2, $3)", [id, i, n]); return Number((await W.query("select public.netto_minuten($1::time, $2::time) m", [von, bis])).rows[0].m) / 60; };
let netto = 0, ort = null;
beforeAll(async () => {
  W = await weltAufbauen();
  if (!(await rumpf()).includes("20261226013900")) await W.exec(sql(`migrations/${NR}.sql`));
  for (const k of ["zwilling:regler_1213", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:q6_konzept_1213", "planspiel:plan_konzept_1222"]) await schalter(k, "an");
  ort = (await W.query("insert into public.baustellen (name) values ($1) returning id", ["Banc Erfunden"])).rows[0].id;
  netto = await schicht("s-drei", "plan:07.12-13.12.26:b0:t0", "07:00", "15:00", ["Erfunden Eins", "Erfunden Zwei", "Erfunden Drei", " "]);
  await schicht("s-leer", "plan:07.12-13.12.26:b1:t0", "07:00", "15:00", []);
  await schicht("s-ohne-zeit", "plan:07.12-13.12.26:b2:t0", null, null, ["Erfunden Eins"]);
  await fall("aufgabe_blockiert", { sid: "s-drei" });                                    // drei Personen
  await fall("aufgabe_blockiert", { sid: "07.12-13.12.26_0_0_1" });                      // eine Person im Wochenplan
  await fall("aufgabe_blockiert", {}, "schicht", "s-leer");                              // niemand eingetragen
  await fall("aufgabe_blockiert", { sid: "s-ohne-zeit" }); await fall("aufgabe_blockiert", { sid: "gibt-es-nicht" }); await fall("aufgabe_blockiert", {});
  await fall("aufgabe_blockiert", { sid: "s-fest", stunden: 2 });                        // der Fakt trägt seine Stunden selbst
}, 600000);
afterAll(async () => { await W?.close?.(); });

describe("Stunden einer Frist aus der Schicht", () => {
  it("Schlüssel AUS : die Antwort von gestern, nur was im Fakt steht", async () => { await schalter("zwilling:quer_wirkung_1226", "aus"); expect((await wirkung("blockiert_2t", 2)).heute).toMatchObject({ anzahl: 7, spaet: 7, stunden: 2, ohne_stunden: 6, geschaetzt: 0 }); });
  it("Schlüssel AN : Nettozeit × Personen, eine Person zählt eine ; ohne Schicht, Zeit oder Leute bleibt es ohne Stunden, und geplante Stunden heißen geschätzt", async () => {
    await schalter("zwilling:quer_wirkung_1226", "an"); expect(netto).toBeGreaterThan(6);
    const x = await wirkung("blockiert_2t", 5); expect(x.heute).toMatchObject({ anzahl: 7, spaet: 7, ohne_stunden: 4, geschaetzt: 2 }); expect(Number(x.heute.stunden)).toBeCloseTo(netto * 4 + 2, 1); expect(x.simuliert).toMatchObject({ spaet: 0 });
  });
  it("die Hilfsfunktion ist für kein Konto offen", async () => { expect((await W.query("select has_function_privilege('authenticated', 'public.zwilling_fall_stunden_1226(jsonb,text,text)', 'execute') a, has_function_privilege('anon', 'public.zwilling_fall_stunden_1226(jsonb,text,text)', 'execute') b")).rows[0]).toEqual({ a: false, b: false }); });
  it("zweimal gesetzt : gleich ; Umkehr : der Rumpf von vorher, wieder gesetzt : wieder da", async () => {
    const da = await rumpf(); await W.exec(sql(`migrations/${NR}.sql`)); expect(await rumpf()).toBe(da);
    await W.exec(sql(`rollback/${NR}_inverse.sql`)); const alt = await rumpf(); expect(alt).not.toContain("20261226013900"); expect((await wirkung("blockiert_2t", 2)).heute.stunden).toBe(2);
    await W.exec(sql(`migrations/${NR}.sql`)); expect(await rumpf()).toBe(da);
  });
});
