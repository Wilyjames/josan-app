// SRV2-SCHNELL (24.12.2026) · 20261223666000_zwilling_403_wieder_leer_1224, arbre entier sur PGlite, droits de production, 19 comptes. DONNÉES INVENTÉES.
//  Clé éteinte : chaque compte reçoit exactement ce qu'il recevait. Clé allumée : un compte refusé reçoit la forme vide (aucune donnée), les autres la même
//  réponse. Chemin rapide de 20261222125100 allumé et éteint. Pose, rejeu, inverse, droits d'exécution.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const N = "20261223666000_zwilling_403_wieder_leer_1224", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const LEER = { zwilling_auftraege_lesen: [], zwilling_eine_hand_lesen: { kette: {}, modell: {}, dauerauftrag: null, band: {} } }, RUF = { zwilling_auftraege_lesen: "null::text[]", zwilling_eine_hand_lesen: "" };
const WER = [...DROLES, "ma", "ma2", "inaktiv", "ohne"]; let db, BASIS;
const q = async (s, p) => (await db.query(s, p)).rows;
const ruf = async (f, wer) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); return { r: (await q(`select public.${f}(${RUF[f]}) r`))[0].r }; } catch (e) { return { code: e.code }; } finally { await db.exec("rollback"); } };
const messen = async (an) => { await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...an })]); const o = {}; for (const f of Object.keys(LEER)) for (const w of WER) o[`${f}/${w}`] = await ruf(f, w); return o; };
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const AN = { "vernetzung:ausfuehrer_1217": "an", "zwilling:alle_sinne_1213": "an" };

beforeAll(async () => {
  db = await weltAufbauen(); await db.exec(INV); BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0]?.value ?? {};
  await q("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing");
  const { schalterAn } = await import("../../../scripts/c2-403/scan.mjs"); await schalterAn(db, process.cwd()); BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223666000 : vide au lieu de 403", () => {
  it("clé éteinte comme avant ; allumée : refus → vide, les autres inchangés ; chemin rapide allumé et éteint", async () => {
    const lagen = []; for (const schnell of ["aus", "an"]) for (const k of ["aus", "an"]) lagen.push({ ...AN, "perf:zwilling_eine_hand_lesen_1222": schnell, "fix:403_rest_1218": k });
    const vor = []; for (const l of lagen) vor.push(await messen(l));
    const ff = await alle(); await db.exec(MIG);
    for (const [i, l] of lagen.entries()) {
      const nach = await messen(l); let refus = 0, da = 0;
      for (const [k, v] of Object.entries(vor[i])) {
        if (v.code === "42501") { refus++; expect(nach[k], `${i}/${k}`).toEqual(l["fix:403_rest_1218"] === "an" ? { r: LEER[k.split("/")[0]] } : v); }
        else { da++; expect(nach[k], `${i}/${k}`).toEqual(v); expect(v.r, `${i}/${k}`).toBeDefined(); }
      }
      expect(refus).toBeGreaterThan(2); expect(da).toBeGreaterThan(5);
    }
    const einmal = await alle(); expect(einmal).not.toBe(ff); await db.exec(MIG); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { await db.exec(INV); expect(await alle()).toBe(ff); }
  }, 300000);
});
