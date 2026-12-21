// ============================================================
//  HF2 (16.11.2026, DIAG, décision M4 72y6) — state:wa_ohne dans
//  app_state_lese_rest. Banc de la migration 20261116140100.
//  DONNÉES INVENTÉES. Rien n'est posé ni en prod ni au staging.
//
//  Cause (HF2.b) : sous read_from["app_state.lesbar_ohne_else"] = "ein"
//  (la prod), state:wa_ohne n'a pas de ligne dans app_state_lese_rest, donc
//  app_state_lesbar → false et app_state_schreibbar → false pour TOUS les
//  profils Dispo : « Plan senden » sous mae:client finit en « Versand
//  unvollständig » (planSenden.js:885 puis :905).
//
//  Le banc : toutes les migrations MOINS celle-ci = la prod (rouge attendu
//  sous EIN) ; la migration posée = vert, EIN comme AUS ; session MA
//  inchangée ; RETOUR SANS DELETE (permission vidée) = de nouveau fermé ;
//  rejeu de la migration = rouvert.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261116140100_hf2_wa_ohne_lese_rest.sql";
const SENDER = ["master", "chefin", "einsatzleiter", "teamleiter"];
const RETOUR = "update public.app_state_lese_rest set permission = '', notiz = 'HF2 RETOUR : fermée (permission vide)' where muster = 'state:wa_ohne'";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const schalter = (an) => q(an
  ? "update public.app_config set value = value || jsonb_build_object('app_state.lesbar_ohne_else', 'ein') where key = 'read_from'"
  : "update public.app_config set value = value - 'app_state.lesbar_ohne_else' where key = 'read_from'");
const urteil = (rolle) => als(db, rolle, async () => Object.fromEntries((await q(
  "select k, public.app_state_lesbar(k) l, public.app_state_schreibbar(k) s from unnest(array['state:wa', 'state:wa_ohne']) k"))
  .map((r) => [r.k, `${r.l ? "L" : "-"}${r.s ? "S" : "-"}`])));
const schreiben = (rolle, wert) => als(db, rolle, () => code(db.query(
  "insert into public.app_state (key, value) values ('state:wa_ohne', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(wert)])));
const messen = async () => {
  const m = {};
  for (const an of [false, true]) {
    await schalter(an);
    const s = an ? "EIN" : "AUS";
    m[s] = {};
    for (const r of SENDER) m[s][r] = { ...(await urteil(r)), schreiben: await schreiben(r, { [`hf2_${r}_${s}`]: "x" }) };
    m[s].ma = (await als(db, "ma", () => q("select public.app_state_schreibbar('state:wa_ohne') s")))[0].s;
  }
  await schalter(false);
  return m;
};
const OFFEN = (schreiben) => ({ "state:wa": "LS", "state:wa_ohne": "LS", schreiben });

let PROD, NACH, ZURUECK, REJEU, LESE_REST;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  PROD = await messen();
  await spielen(db, MIG);
  LESE_REST = await q("select muster, permission from public.app_state_lese_rest where muster in ('state:wa', 'state:wa_ohne') order by 1");
  NACH = await messen();
  await q(RETOUR);
  ZURUECK = await messen();
  await spielen(db, MIG);
  REJEU = await messen();
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("HF2 · state:wa_ohne et AUS-06", () => {
  it("PROD (sans la migration) : sous EIN, state:wa_ohne est fermée à tous les profils qui envoient ; state:wa ne l'est pas", () => {
    for (const r of SENDER) {
      expect(PROD.AUS[r], r).toEqual(OFFEN("ok"));
      expect(PROD.EIN[r]["state:wa"], r).toBe("LS");
      expect(PROD.EIN[r]["state:wa_ohne"], r).toBe("--");
      expect(PROD.EIN[r].schreiben, r).not.toBe("ok");
    }
  });
  it("la migration : une ligne « * », comme state:wa", () => {
    expect(LESE_REST).toEqual([{ muster: "state:wa", permission: "*" }, { muster: "state:wa_ohne", permission: "*" }]);
  });
  it("posée : lire et écrire state:wa_ohne, EIN comme AUS, pour les profils qui envoient", () => {
    for (const s of ["AUS", "EIN"]) for (const r of SENDER) expect(NACH[s][r], `${s} ${r}`).toEqual(OFFEN("ok"));
  });
  it("session MA : inchangée par la migration (EIN et AUS)", () => {
    for (const s of ["AUS", "EIN"]) expect(NACH[s].ma, s).toBe(PROD[s].ma);
  });
  it("RETOUR sans DELETE (permission vidée) : sous EIN, de nouveau fermée comme en prod ; AUS inchangé", () => {
    for (const r of SENDER) {
      expect(ZURUECK.EIN[r], r).toEqual({ ...PROD.EIN[r], schreiben: ZURUECK.EIN[r].schreiben });
      expect(ZURUECK.EIN[r].schreiben, r).not.toBe("ok");
      expect(ZURUECK.AUS[r], r).toEqual(OFFEN("ok"));
    }
  });
  it("rejeu de la migration : rouvert (mêmes réponses qu'à la pose)", () => {
    expect(REJEU).toEqual(NACH);
  });
});
