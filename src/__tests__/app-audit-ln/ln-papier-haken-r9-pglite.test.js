// ============================================================
//  AUDIT APP · LOT LN (28.11.2026) — LE LN PAPIER DU LN-MANAGER ET LA FACTURE (R9).
//  Monde : toutes les migrations, droits de PRODUCTION (m2-s-droits/_welt.js), interrupteurs
//  serveur posés comme en prod pour ce circuit : db:pflichten = ein, planung:nur_schreiben_plan = an.
//  DONNÉES INVENTÉES.
//
//  Ce que le banc établit, au serveur :
//   ① un jour sans croix LN au plan ne reçoit pas de RE (R9, 23514) — même quand state:ln porte un
//     LN ACCEPTÉ (« whatsapp », le dépôt papier du Baustellen-Postfach) : le serveur ne lit que la croix ;
//   ② le profil LN-Management (lnb) PEUT poser la croix LN au plan (colonne ln_nr) — c'est ce que fait
//     déjà l'écran 07 (useLnManagement.akzeptieren / lnSelbstHochladen) ;
//   ③ croix posée, la RE du même jour passe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const T = "23.11-29.11.26";
const MONDAY = "2026-11-23";
const tag = (d, ln = "", re = "") => ["07:00-16:00", "Kunde P", `A-P${d}`, ln, "", re, "", "", "", "", "", "", "", `sid-P-${d}`];
const woche = (ln0 = "", re0 = "") => ({ tag: T, monday: MONDAY, blocks: [{ t: Array(7).fill("Baustelle P"), a: "Teststraße P",
  d: Array.from({ length: 7 }, (_, d) => (d < 2 ? tag(d, ln0, d === 0 ? re0 : "") : null)),
  p: [Array.from({ length: 7 }, (_, d) => (d < 2 ? ["Vorarbeiter", "Person P", ""] : ["", "", ""]))], m: [] }] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function schreiben(konto, w) {
  return als(db, konto, async () => {
    try {
      const l = (await q("select public.plan_woche_lesen($1) r", [T]))[0].r;
      const g = l && l.woche ? l.gelesen : null;
      const r = (await q("select public.plan_woche_schreiben($1, $2, $3) r", [T, JSON.stringify(w), g ? JSON.stringify(g) : null]))[0].r;
      return r && r.ok ? "ok" : "nein:" + JSON.stringify(r).slice(0, 200);
    } catch (e) { return "fehler:" + String(e.message || e).slice(0, 200); }
  });
}

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ "db:pflichten": "ein", "planung:nur_schreiben_plan": "an" })]);
  expect(await schreiben("master", woche())).toBe("ok");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("LN papier (whatsapp, sans croix) → Rechnung : R9 au serveur", () => {
  it("① lnb : RE sur un jour sans croix LN → refusé (R9)", async () => {
    expect(await schreiben("lnb", woche("", "X"))).toMatch(/R9|RE ohne LN|23514/);
  });
  it("② lnb : la croix LN des jours de la box passe (colonne du LN-Management)", async () => {
    expect(await schreiben("lnb", woche("X", ""))).toBe("ok");
  });
  it("③ lnb : croix posée, la RE du jour passe", async () => {
    expect(await schreiben("lnb", woche("X", "X"))).toBe("ok");
  });
});
