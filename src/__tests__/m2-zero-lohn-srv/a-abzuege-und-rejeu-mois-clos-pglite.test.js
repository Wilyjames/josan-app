// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (a) Abzüge et (d) rejeu hors ligne sur mois clos.
//
//  (a) Les retenues de paie d'un Vorschuss vivent dans state:sonstige_antraege
//      (antraege/repository.js:870-905 : abzuege[{monat, betrag}], abzugMonat,
//      abzugBetrag). Le client refuse un mois clos (repository.js:847, :1187,
//      :1686 « Monat … ist abgeschlossen »). Le serveur : app_state_vorschuss_garde
//      (trg_17) juge QUI décide un Vorschuss, jamais le MOIS — et rend la main
//      d'emblée à qui porte antraege.vorschuss_entscheiden (Admin, GF, Lohn).
//      Les retenues Kraftstoff (state:fuelreq) ont, elles, leur garde de mois
//      clos (lohndroits_lohnabzug_monat_garde, trg_17) : témoin.
//      La table public.sonstige_antraege (reprise du 12.09, non lue par l'app
//      tant que read_from.antraege = 'kv') porte abzug_monat / abzug_betrag :
//      RLS antraege.sonstige.write (Admin, Einsatzleiter, Lohn, Verwaltung),
//      aucune garde de mois ni de décision — faute latente, mesurée.
//  (d) La file hors ligne (lib/storage.js) rejoue par les MÊMES portes que le
//      geste en ligne : update avec version (supabase.js:399) ou upsert
//      (supabase.js:423) ; kv_eintraege_setzen n'admet aucune de ces clés
//      (kv_eintrag_spec = null, mesuré). Un rejeu sur mois clos passe donc
//      exactement où le geste en ligne passe.
//  Déjà couverts ailleurs (non refaits) : azkkorrektur, azkeinstellungen,
//  buero, lohnsonderfall, nachweis — origin/m2/zero-mois-clos-1111
//  (20261111429810 / 429820, AUS).
//  Convention : voir _lohn-srv-basis.js (LOHN_SRV_SOLL=1 → rouge mesuré).
//  Correctif a-1 : 20261111429940 (interrupteur lohn.abzug_vorschuss_monat,
//  AUS par défaut) — LOHN_SRV_SOLL=1 LOHN_SRV_EIN=1 : a-1 vert, a-2 reste rouge.
//  Correctif a-2 : 20261111429941 (interrupteur antraege.sonstige_tabelle_garde,
//  AUS par défaut), tenu sous EIN par a3-sonstige-antraege-tabelle-ein ; ce banc
//  reste le constat AUS (sous EIN, l'update de EL / Verwaltung rend 42501, pas "0").
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { SOLL, ZU, OFFEN, MA1, MA2, SONST, FUEL, MELDUNG, lohnWeltAufbauen, versuch, KV_UPDATE, KV_UPSERT, geschlossen, kopie } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const mit = (f) => { const s = kopie(SONST); f(s); return JSON.stringify(s); };
const REFUS = "42501";

// les gestes sur les retenues d'un Vorschuss
const GESTE = {
  // une coupe NEUVE datée du mois clos (v1 genehmigt → abgezogen)
  neuZu: mit((s) => { Object.assign(s.antraege[0], { status: "abgezogen", abzuege: [{ monat: ZU, betrag: 300 }], abzugMonat: ZU, abzugBetrag: 300 }); }),
  // le montant d'une coupe du mois clos changé (v2)
  betragZu: mit((s) => { Object.assign(s.antraege[1], { abzuege: [{ monat: ZU, betrag: 40 }], abzugBetrag: 40 }); }),
  // une coupe du mois clos déplacée vers le mois ouvert
  verschobenZu: mit((s) => { Object.assign(s.antraege[1], { abzuege: [{ monat: OFFEN, betrag: 100 }], abzugMonat: OFFEN }); }),
  // une coupe du mois clos retirée (v2 abgezogen → genehmigt, liste vide)
  entferntZu: mit((s) => { const v = s.antraege[1]; v.status = "genehmigt"; v.abzuege = []; delete v.abzugMonat; delete v.abzugBetrag; }),
  // témoin : une coupe neuve datée du mois OUVERT
  neuOffen: mit((s) => { Object.assign(s.antraege[0], { status: "abgezogen", abzuege: [{ monat: OFFEN, betrag: 300 }], abzugMonat: OFFEN, abzugBetrag: 300 }); }),
};
// Lohn ne crée pas de retenue Kraftstoff (trg_16 teilrecht) : il en change le montant
const FUEL_BETRAG = (id) => JSON.stringify({ ...FUEL, lohnabzuege: FUEL.lohnabzuege.map((a) => (a.id === id ? { ...a, betrag: 1 } : a)) });

// LOHN_SRV_EIN=1 (avec LOHN_SRV_SOLL=1) : pose l'interrupteur de 20261111429940
// (read_from["lohn.abzug_vorschuss_monat"] = 'ein') — les FAUTE a-1 passent au vert ;
// le banc a2-vorschuss-monat-ein le tient en continu. Par défaut : rien (constat AUS).
beforeAll(async () => {
  db = await lohnWeltAufbauen();
  if (process.env.LOHN_SRV_EIN === "1")
    await db.query(`update public.app_config set value = value || '{"lohn.abzug_vorschuss_monat": "ein"}'::jsonb where key = 'read_from'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(a)(d) Abzüge sur mois clos — serveur", () => {
  it("le décor : septembre clos, octobre ouvert (lohnmonat_geschlossen)", async () => {
    expect(await geschlossen(db, ZU)).toBe(true);
    expect(await geschlossen(db, OFFEN)).toBe(false);
  });

  it("témoins : les retenues Kraftstoff (state:fuelreq) — mois clos refusé, mois ouvert passe, pour Lohn", async () => {
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", FUEL_BETRAG("k1")])).toBe(REFUS);
    expect(MELDUNG.text).toMatch(/Monat 2026-09 ist abgeschlossen/);
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", FUEL_BETRAG("k0")])).toBe("ok:1");
    // le rejeu par upsert (supabase.js:423) ne passe pas non plus
    expect(await versuch(db, "lohn", KV_UPSERT, ["state:fuelreq", FUEL_BETRAG("k1")])).toBe(REFUS);
    expect(MELDUNG.text).toMatch(/Monat 2026-09 ist abgeschlossen/);
  }, 60000);

  it("témoin : une coupe Vorschuss datée du mois OUVERT passe pour Lohn", async () => {
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", GESTE.neuOffen])).toBe("ok:1");
  }, 60000);

  for (const rolle of ["lohn", "chefin", "master"]) {
    for (const g of ["neuZu", "betragZu", "verschobenZu", "entferntZu"]) {
      it(`FAUTE a-1 · ${rolle} : coupe Vorschuss « ${g} » sur le mois clos ${ZU} — doit être refusée (42501)`, async () => {
        const ist = await versuch(db, rolle, KV_UPDATE, ["state:sonstige_antraege", GESTE[g]]);
        // constat de la prod : la coupe d'un mois clos s'écrit (aucune garde de mois)
        expect(ist).toBe(SOLL ? REFUS : "ok:1");
      }, 60000);
    }
  }

  it("FAUTE a-1 · (d) le rejeu hors ligne par upsert (supabase.js:423) passe aussi sur le mois clos", async () => {
    const ist = await versuch(db, "lohn", KV_UPSERT, ["state:sonstige_antraege", GESTE.neuZu]);
    expect(ist).toBe(SOLL ? REFUS : "ok:1");
  }, 60000);

  it("(d) le rejeu d'une version périmée ne passe pas par kv_eintraege_setzen : ces clés n'y sont pas admises", async () => {
    const spec = await q("select k, public.kv_eintrag_spec(k) s from unnest(array['state:sonstige_antraege','state:fuelreq','state:monatsabschluss','state:lohnfreigabe','state:lohn']) k");
    expect(spec.every((r) => r.s === null)).toBe(true);
    expect(await versuch(db, "lohn", "select public.kv_eintraege_setzen('state:sonstige_antraege', '[{\"teil\":\"antraege\",\"id\":\"v1\",\"neu\":null}]'::jsonb, 1) r")).toBe("22023");
  }, 60000);

  it("témoins : qui ne lit pas la clé ne la change pas (Teamleiter, Einsatzleiter, Verwaltung : 0 ligne) ; le Mitarbeiter non plus", async () => {
    for (const r of ["teamleiter", "einsatzleiter", "verwaltung", "ma"])
      expect([r, await versuch(db, r, KV_UPDATE, ["state:sonstige_antraege", GESTE.neuZu])]).toEqual([r, "0"]);
  }, 60000);

  describe("table public.sonstige_antraege (reprise, latente)", () => {
    const ID = "f0000000-0000-4000-8000-0000000a0001";
    beforeAll(async () => {
      await q("insert into public.sonstige_antraege (id, mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, $2, 'vorschuss', 100, 'abgezogen', $3, 100)", [ID, MA2, ZU]);
    });
    const AENDERN = "update public.sonstige_antraege set abzug_betrag = 1, abzug_monat = $2 where id = $1 returning id";
    const ANLEGEN = "insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, 'vorschuss', 5, 'genehmigt', $2, 5) returning id";

    for (const rolle of ["einsatzleiter", "verwaltung"]) {
      it(`FAUTE a-2 · ${rolle} : change la retenue d'un mois clos dans la table (sans droit de décider un Vorschuss)`, async () => {
        expect(await versuch(db, rolle, AENDERN, [ID, OFFEN])).toBe(SOLL ? "0" : "ok:1");
      }, 60000);
      it(`FAUTE a-2 · ${rolle} : crée un Vorschuss « genehmigt » avec retenue sur mois clos dans la table`, async () => {
        const ist = await versuch(db, rolle, ANLEGEN, [MA1, ZU]);
        expect(ist === "ok:1" ? "ok:1" : "refus").toBe(SOLL ? "refus" : "ok:1");
      }, 60000);
    }
    it("FAUTE a-2 · lohn : change la retenue d'un mois clos dans la table (aucune garde de mois)", async () => {
      expect(await versuch(db, "lohn", AENDERN, [ID, OFFEN])).toBe(SOLL ? REFUS : "ok:1");
    }, 60000);
    it("témoins : Teamleiter, GF (lit sans écrire) et le Mitarbeiter ne changent pas la ligne d'autrui", async () => {
      for (const r of ["teamleiter", "chefin", "ma"]) expect([r, await versuch(db, r, AENDERN, [ID, OFFEN])]).toEqual([r, "0"]);
    }, 60000);
  });
});
