// =============================================================================
// M10-A1 (04.12.2026) · intégration 4 — les 6 inverses du lot T4+T5 (20261204200100…200150) REFUSENT (55000) tant qu'une clé du
// lot est AN (brief §1 : « inverse … refuse 55000 tant que la clé est AN » ; relecture A15, constat 1). Clé éteinte : l'inverse
// passe comme hier (ordre imposé : 200150 avant 200130 / 200140).
//   · A1_INV_DIR (facultatif) : dossier des inverses à juger — la preuve « rouge avant » rejoue ce banc sur les inverses d'origine
//     (f21546d428) : ② doit alors ÉCHOUER (l'inverse passe sous clé AN).
// Aucune ligne effacée : on compte les notifications avant / après.
// M40-P8 (05.12), décision D77 (a) étendue par M3 (10:24Z) : la prod 20261205100000 (train19) redéfinit material_bestand_ticken
// après l'int5 ; 200140⁻¹ porte la garde md5 D77 (b). Dans ③, l'inverse de 100000 se joue donc juste avant 200140⁻¹ (ordre de
// pose réel), avec la même vérification « passe » ; et 200140⁻¹ SANS lui rend 55000 (la garde mord). Ajout seul.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const DIR = process.env.A1_INV_DIR || path.join(process.cwd(), "supabase/rollback");
// dans l'ordre de jeu (200150 d'abord, il lit les deux clés material)
const INVERSE = [
  ["20261204200150_netz_d2_material", ["material:miete_ende_server_1204", "material:bestand_niedrig_server_1204"], "public.tagesbericht_netz_ereignisse_material()"],
  ["20261204200140_material_bestand_niedrig_server", ["material:bestand_niedrig_server_1204"], null],
  ["20261204200130_material_miete_ende_server", ["material:miete_ende_server_1204"], null],
  ["20261204200120_fuhrpark_adac_frist", ["fuhrpark:adac_frist_1204"], null],
  ["20261204200110_fuhrpark_fuehrerschein_60_server", ["fuhrpark:fuehrerschein_60_server_1204"], "public.fuhrpark_fs60_ticken(timestamptz, boolean)"],
  ["20261204200100_fuhrpark_tuev_60_server", ["fuhrpark:tuev_60_server_1204"], "public.fuhrpark_tuev60_ticken(timestamptz, boolean)"],
];
let db;
const q = async (s, p = []) => (await db.query(s, p)).rows;
const setze = (k, v) => db.exec(v == null
  ? `update public.app_config set value = value - '${k}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${k}": "${v}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${k}": "${v}"}'::jsonb`);
const procs = async () => (await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'"))[0].n;
const notif = async () => (await q("select count(*)::int n from public.notifications"))[0].n;
const sql = (f) => fs.readFileSync(path.join(DIR, `${f}_inverse.sql`), "utf8");
const spielenDatei = async (datei) => { await db.exec("begin"); try { await db.exec(fs.readFileSync(datei, "utf8")); await db.exec("commit"); return null; } catch (e) { await db.exec("rollback"); return e.code || String(e.message); } };
const spielen = async (f) => { await db.exec("begin"); try { await db.exec(sql(f)); await db.exec("commit"); return null; } catch (e) { await db.exec("rollback"); return e.code || String(e.message); } };

beforeAll(async () => { db = await basisAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("A1 · T4+T5 · les inverses refusent sous clé AN (55000), rien ne tombe", () => {
  it("① chaque inverse porte la garde (texte)", () => {
    for (const [f, keys] of INVERSE) for (const k of keys) expect(sql(f), `${f} lit ${k}`).toContain(`'${k}'`);
  });
  it("② pour chaque clé du lot posée à « an » : 55000, aucune fonction tombée, aucune ligne effacée", async () => {
    for (const [f, keys, fn] of INVERSE) {
      for (const k of keys) {
        const p0 = await procs(); const n0 = await notif();
        await setze(k, "an");
        expect(await spielen(f), `${f} sous ${k} = an`).toBe("55000");
        expect(await procs(), `${f} : rien ne tombe`).toBe(p0);
        if (fn) expect((await q(`select to_regprocedure('${fn}') is not null ok`))[0].ok).toBe(true);
        expect(await notif()).toBe(n0);
        await setze(k, null);
      }
    }
  });
  it("③ clés absentes ou « aus » : les inverses passent comme hier, dans l'ordre, aucune ligne effacée", async () => {
    const n0 = await notif();
    for (const [f, keys, fn] of INVERSE) {
      for (const k of keys) await setze(k, "aus");
      if (f === "20261204200140_material_bestand_niedrig_server") {   // D77 : la garde mord, puis l'ordre de pose réel
        expect(await spielen(f), `${f} sans l'inverse de 20261205100000 (garde D77)`).toBe("55000");
        expect(await spielenDatei(path.join(process.cwd(), "supabase/rollback/20261205100000_material_bestand_1064_inhalt_inverse.sql")), "20261205100000⁻¹").toBe(null);
      }
      expect(await spielen(f), f).toBe(null);
      if (fn) expect((await q(`select to_regprocedure('${fn}') is null weg`))[0].weg).toBe(true);
    }
    expect(await notif()).toBe(n0);
  });
});
