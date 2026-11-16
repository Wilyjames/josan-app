// ============================================================
//  HF2.b (16.11.2026, DIAG) — « Versand unvollständig … Sendezeit nicht
//  gespeichert » à « Plan senden » sous mae:client (planSenden.js:905).
//  DONNÉES INVENTÉES. Lecture seule : ce banc ne pose rien en prod.
//
//  CAUSE RACINE (mesurée ici, sur toutes les migrations du code 8b2c35a640) :
//  - sous mae:client, l'envoi écrit d'abord state:wa_ohne (planSenden.js:885),
//    puis state:wa. Un refus de state:wa_ohne → waOk = false → le toast ;
//  - l'écriture d'une clé app_state passe par app_state_schreibbar :
//    juge Dispo = Ergänzung (432940 : state:wa_ohne, mêmes droits que
//    state:wa) ET app_state_lesbar(clé) ; à défaut, app_state_lesbar seul ;
//  - en prod, read_from["app_state.lesbar_ohne_else"] = "ein" (AUS-06,
//    20261111429500) : une clé SANS ligne dans app_state_lese_rest est FERMÉE
//    à la Dispo (lecture ET écriture) ;
//  - la liste app_state_lese_rest date du 11.11 ; state:wa_ohne est née le
//    13.11 (432940), qui l'a ajoutée à la Ergänzung d'écriture mais PAS à
//    app_state_lese_rest. state:wa, lui, y est (« * »).
//  => sous EIN, aucun profil Dispo ne lit ni n'écrit state:wa_ohne.
//
//  CORRECTIF PROPOSÉ (non appliqué au dépôt) : une ligne
//    insert into public.app_state_lese_rest (muster, permission, notiz)
//    values ('state:wa_ohne', '*', '…') on conflict (muster) do nothing;
//  même audience que state:wa. La session MA n'est pas concernée (le juge
//  lese_rest est muet hors Dispo ; 433650 B7 garde le masque MA).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

let db;
beforeAll(async () => { db = await basisAufbauen(); }, 240000);
afterAll(async () => { if (db) await db.close(); });

const schalter = async (k, an) => db.query(an
  ? "update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [k]);
// Les profils qui envoient le plan (droit d'écrire state:wa).
const SENDER = ["master", "chefin", "einsatzleiter"];
const KEYS = ["state:wa", "state:wa_ohne"];

async function urteil(rolle) {
  return als(db, rolle, async () => Object.fromEntries((await db.query(
    "select k, public.app_state_lesbar(k) l, public.app_state_schreibbar(k) s from unnest($1::text[]) k", [KEYS])).rows
    .map((r) => [r.k, { lesen: r.l, schreiben: r.s }])));
}
const schreiben = (rolle, key, wert) => als(db, rolle, () => code(db.query(
  "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)])));
const zeile = async (key) => (await db.query("select value from public.app_state where key = $1", [key])).rows[0] || null;

describe("HF2.b — state:wa_ohne sous app_state.lesbar_ohne_else", () => {
  it("AUS : les profils qui envoient écrivent state:wa ET state:wa_ohne", async () => {
    await schalter("app_state.lesbar_ohne_else", false);
    for (const r of SENDER) {
      expect(await urteil(r), r).toEqual({ "state:wa": { lesen: true, schreiben: true }, "state:wa_ohne": { lesen: true, schreiben: true } });
      expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}`]: "x" }), r).toBe("ok");
    }
  }, 120000);

  it("EIN (la prod) : state:wa s'écrit, state:wa_ohne est REFUSÉE — la cause du toast", async () => {
    await schalter("app_state.lesbar_ohne_else", true);
    for (const r of SENDER) {
      const u = await urteil(r);
      expect(u["state:wa"], r).toEqual({ lesen: true, schreiben: true });
      expect(u["state:wa_ohne"], r).toEqual({ lesen: false, schreiben: false });
      expect(await schreiben(r, "state:wa", { [`hf2b_${r}`]: "2026-11-16T13:40:00Z" }), r).toBe("ok");
      expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}_ein`]: "x" }), r).not.toBe("ok");
    }
    await schalter("app_state.lesbar_ohne_else", false);
  }, 120000);

  it("CORRECTIF PROPOSÉ (dans ce banc seulement) : une ligne de app_state_lese_rest rend l'écriture, EIN comme AUS", async () => {
    await db.query("insert into public.app_state_lese_rest (muster, permission, notiz) values ('state:wa_ohne', '*', 'HF2.b banc') on conflict (muster) do nothing");
    try {
      for (const an of [true, false]) {
        await schalter("app_state.lesbar_ohne_else", an);
        for (const r of SENDER) {
          expect(await urteil(r), `${r} ${an}`).toEqual({ "state:wa": { lesen: true, schreiben: true }, "state:wa_ohne": { lesen: true, schreiben: true } });
          expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}_fix_${an}`]: "x" }), r).toBe("ok");
        }
      }
      // La session MA reste fermée à state:wa_ohne (le juge lese_rest est muet hors Dispo).
      await schalter("app_state.lesbar_ohne_else", true);
      const ma = await als(db, "ma", async () => (await db.query("select public.app_state_schreibbar('state:wa_ohne') s")).rows[0].s);
      expect(ma).not.toBe(true);
      expect(await zeile("state:wa_ohne")).not.toBeNull();
    } finally {
      await db.query("delete from public.app_state_lese_rest where muster = 'state:wa_ohne'");
      await schalter("app_state.lesbar_ohne_else", false);
    }
  }, 120000);
});
