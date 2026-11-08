// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT entscheid-daten — Q11, décision du
//  propriétaire 04.11 ~06:10 : « retirer schreiben.nachtrag_entscheiden à
//  einsatzleiter (seuls Master et Chefin) ». Banc PGlite, schéma complet.
//  LE DÉCOR = STAGING : role_permissions porte (einsatzleiter,
//  schreiben.nachtrag_entscheiden) — l'écart signalé par le lot g4b — et
//  l'EL écrit la domaine projekte (schreiben.projekte), pour que sa décision
//  atteigne la garde trg_18_app_state_nachtrag_entscheiden (g4b, 070000).
//   ① après 20261104100200 : l'EL ne tient plus le droit ; master et chefin
//     le tiennent ; aucune autre ligne de role_permissions ne bouge ;
//   ② l'EL qui pose genehmigt / abgelehnt reçoit 42501 (trg_18), valeur intacte ;
//   ③ master et chefin décident.
//  ROUGE SANS LA MIGRATION : AUD_Q11_OHNE=1 (l'EL décide). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261104100200_audit_q11_nachtrag_entscheiden_ohne_el.sql";
const SQL = fs.readFileSync(path.resolve(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");
const OHNE = process.env.AUD_Q11_OHNE === "1";
const KEY = "state:nachtraege";
const RECHT = "schreiben.nachtrag_entscheiden";

let db;
let vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(drole, key, wert) {
  const v = await version(key);
  return als(drole, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const nt = (id, status, betrag = 950) => ({ id, nr: "N-" + id, projektId: "p-a", status, betrag, betreff: "AUDIT Q11 Mehrstunden" });
const recht = async (d, r) => (await als(d, () => q("select public.hat_recht($1) h", [r])))[0].h;
const alleZeilen = async () => (await q("select rolle::text || '|' || permission z from public.role_permissions order by 1")).map((r) => r.z);

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  // Staging : l'écart, et l'écriture de la domaine projekte par l'EL.
  await q(`insert into public.role_permissions (rolle, permission) values
    ('einsatzleiter', $1), ('einsatzleiter', 'schreiben.projekte') on conflict do nothing`, [RECHT]);
  vorher = await alleZeilen();
  if (!OHNE) { await db.exec(SQL); await db.exec(SQL); }   // rejouable
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q11 · seuls master et chefin décident d'un Nachtrag", () => {
  it("① l'EL perd le droit, master/chefin le gardent ; rien d'autre ne bouge", async () => {
    expect(await recht("einsatzleiter", RECHT), "einsatzleiter").toBe(false);
    expect(await recht("master", RECHT), "master").toBe(true);
    expect(await recht("chefin", RECHT), "chefin").toBe(true);
    expect(await recht("einsatzleiter", "schreiben.projekte"), "le reste de l'EL intact").toBe(true);
    const nachher = await alleZeilen();
    expect(vorher.filter((z) => !nachher.includes(z))).toEqual(["einsatzleiter|" + RECHT]);
  });

  for (const ziel of ["genehmigt", "abgelehnt"]) {
    it(`② einsatzleiter : eingereicht → ${ziel} → 42501 (trg_18), la valeur ne bouge pas`, async () => {
      const V = [nt("n1", "eingereicht")];
      await setzen(db, KEY, V);
      const r = await fehler(patchAls("einsatzleiter", KEY, [{ ...V[0], status: ziel }]));
      expect(r, "l'EL a décidé").not.toBeNull();
      expect(r.code, r.message).toBe("42501");
      expect(r.message).toMatch(/nachtrag_entscheiden_verweigert/);
      expect((await lesen(db, KEY)).value).toEqual(V);
    });
  }

  for (const wer of ["master", "chefin"]) {
    it(`③ ${wer} : eingereicht → genehmigt passe`, async () => {
      await setzen(db, KEY, [nt("n1", "eingereicht")]);
      expect(await fehler(patchAls(wer, KEY, [nt("n1", "genehmigt")]))).toBeNull();
      expect((await lesen(db, KEY)).value[0].status).toBe("genehmigt");
    });
  }
});
