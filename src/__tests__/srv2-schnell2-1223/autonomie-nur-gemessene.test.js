// SRV2-SCHNELL (24.12.2026) — 20261223669000 : zwilling_autonomie_lesen ne compte les 28 jours que pour les opérations mesurées. MÊME RÉPONSE AU CARACTÈRE. DONNÉES INVENTÉES.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261223669000_autonomie_verlauf_nur_gemessene_1224", F = "public.zwilling_autonomie_lesen_1222()";
const lies = (p) => fs.readFileSync(p, "utf8"), hin = () => W.exec(lies(`supabase/migrations/${N}.sql`)), her = () => W.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let W;
const def = async () => (await W.query(`select pg_get_functiondef('${F}'::regprocedure) d, (select proacl::text from pg_proc where oid = '${F}'::regprocedure) a`)).rows[0];
const antwort = async (k) => { try { return (await als(W, k, () => W.query("select public.zwilling_autonomie_lesen()::text r"))).rows[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
beforeAll(async () => {
  W = await weltAufbauen(); await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = app_config.value || excluded.value", [JSON.stringify({ "zwilling:regler_1213": "an", "perf:zwilling_autonomie_lesen_1222": "an" })]);
  // mesures : récentes, juste avant et juste après 28 jours, vieilles ; les seuils 10 et 30 atteints et manqués
  await W.exec(`insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am)
    select k.id, case when k.nr % 3 = 2 or (k.nr % 3 = 1 and i > 1) then 'ausgefuehrt' when k.nr % 3 = 1 then 'korrigiert' else (array['ausgefuehrt','ausgefuehrt','korrigiert','fehler'])[1 + abs(hashtext(k.id || i::text)) % 4] end,
           now() - (case k.nr % 4 when 0 then interval '1 hour' when 1 then interval '27 days 23 hours' when 2 then interval '28 days 1 hour' else interval '90 days' end)
      from (select id, row_number() over (order by md5(id)) nr from public.zwilling_katalog) k cross join generate_series(1, 40) i where k.nr <= 60 and i <= (array[3, 12, 40])[1 + k.nr % 3]`);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

it("chaque profil : même réponse ou même refus ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  await her(); const d0 = await def(); expect(d0.d).not.toContain("gemessen"); const alt = {}; for (const k of Object.keys(KONTEN)) alt[k] = await antwort(k);
  await hin(); const d1 = await def(); expect(d1.d).toContain("gemessen.id"); expect(d1.a).toBe(d0.a); for (const k of Object.keys(KONTEN)) expect(await antwort(k), k).toBe(alt[k]);
  const z = JSON.parse(alt.chefin).zeilen; expect(z.length).toBeGreaterThan(1000); expect(new Set(z.map((x) => x.verlauf.erlaubt))).toEqual(new Set([2, 3, 4])); expect(z.filter((x) => x.verlauf.ausgefuehrt + x.verlauf.korrigiert + x.verlauf.fehler > 0).length).toBe(30);
  await hin(); expect(await def()).toEqual(d1); await her(); expect(await def()).toEqual(d0); await her(); expect(await def()).toEqual(d0); await hin();
}, 600000);
