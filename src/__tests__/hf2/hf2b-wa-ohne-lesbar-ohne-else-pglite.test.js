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
//
//  18.11.2026 · ACTE DE REGISTRE (M6.DIAG, demande de M6 pour hf/1129c) — le banc passe dans le sens
//  « APRÈS HF2 ». La migration HF2 20261116140100_hf2_wa_ohne_lese_rest.sql (en prod depuis hf/1125e) pose
//  exactement la ligne proposée ci-dessus. Sous EIN, state:wa_ohne s'écrit donc pour les trois profils qui envoient.
//  Le refus d'avant n'est PAS retiré : il devient le TÉMOIN ③. On ôte la ligne de HF2 dans ce banc seulement :
//  le refus revient, à l'identique. La cause reste mesurée, et la réparation l'est aussi. Plus strict
//  qu'avant : ① et ② exigent aussi que la ligne de HF2 soit là, avec son audience « * ».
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

describe("HF2.b — state:wa_ohne sous app_state.lesbar_ohne_else, après HF2 (20261116140100)", () => {
  it("⓪ AUS : les profils qui envoient écrivent state:wa ET state:wa_ohne", async () => {
    await schalter("app_state.lesbar_ohne_else", false);
    for (const r of SENDER) {
      expect(await urteil(r), r).toEqual({ "state:wa": { lesen: true, schreiben: true }, "state:wa_ohne": { lesen: true, schreiben: true } });
      expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}`]: "x" }), r).toBe("ok");
    }
  }, 120000);

  it("① HF2 est posée : app_state_lese_rest porte state:wa_ohne, audience « * », comme state:wa", async () => {
    const r = (await db.query("select muster, permission from public.app_state_lese_rest where muster in ('state:wa_ohne', 'state:wa') order by muster")).rows;
    expect(r.find((x) => x.muster === "state:wa_ohne"), "la ligne de 20261116140100").toEqual({ muster: "state:wa_ohne", permission: "*" });
  }, 120000);

  it("② EIN (la prod, après HF2) : state:wa ET state:wa_ohne s'écrivent pour les trois profils qui envoient ; la session MA reste fermée", async () => {
    await schalter("app_state.lesbar_ohne_else", true);
    try {
      for (const r of SENDER) {
        expect(await urteil(r), r).toEqual({ "state:wa": { lesen: true, schreiben: true }, "state:wa_ohne": { lesen: true, schreiben: true } });
        expect(await schreiben(r, "state:wa", { [`hf2b_${r}`]: "2026-11-16T13:40:00Z" }), r).toBe("ok");
        expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}_ein`]: "x" }), r).toBe("ok");
      }
      const ma = await als(db, "ma", async () => (await db.query("select public.app_state_schreibbar('state:wa_ohne') s")).rows[0].s);
      expect(ma).not.toBe(true);
    } finally { await schalter("app_state.lesbar_ohne_else", false); }
  }, 120000);

  it("③ TÉMOIN (la cause d'avant HF2) : sans la ligne de HF2, sous EIN, state:wa s'écrit et state:wa_ohne est REFUSÉE — le toast", async () => {
    const alt = (await db.query("select muster, permission, notiz from public.app_state_lese_rest where muster = 'state:wa_ohne'")).rows[0];
    await db.query("delete from public.app_state_lese_rest where muster = 'state:wa_ohne'");
    await schalter("app_state.lesbar_ohne_else", true);
    try {
      for (const r of SENDER) {
        const u = await urteil(r);
        expect(u["state:wa"], r).toEqual({ lesen: true, schreiben: true });
        expect(u["state:wa_ohne"], r).toEqual({ lesen: false, schreiben: false });
        expect(await schreiben(r, "state:wa", { [`hf2b_${r}`]: "2026-11-16T13:40:00Z" }), r).toBe("ok");
        expect(await schreiben(r, "state:wa_ohne", { [`hf2b_${r}_ohne_hf2`]: "x" }), r).not.toBe("ok");
      }
    } finally {
      await schalter("app_state.lesbar_ohne_else", false);
      if (alt) await db.query("insert into public.app_state_lese_rest (muster, permission, notiz) values ($1, $2, $3) on conflict (muster) do nothing", [alt.muster, alt.permission, alt.notiz]);
    }
  }, 120000);

  it("④ LE CORRECTIF (= HF2) rend l'écriture EIN comme AUS ; ré-insérer la ligne ne change rien (on conflict)", async () => {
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
      expect((await db.query("select notiz from public.app_state_lese_rest where muster = 'state:wa_ohne'")).rows[0].notiz, "la ligne de HF2 n'est pas écrasée").toMatch(/^HF2 \(16\.11\.2026\)/);
    } finally {
      await schalter("app_state.lesbar_ohne_else", false);
    }
  }, 120000);
});
