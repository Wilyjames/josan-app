// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (a2) FAUTE a-1 corrigée SOUS EIN.
//
//  Migration 20261111429940_vorschuss_abzug_monat_garde.sql : interrupteur
//  read_from["lohn.abzug_vorschuss_monat"] = 'ein'. Le banc a- garde le
//  constat AUS (la prod) ; celui-ci pose EIN et affirme les attentes
//  corrigées de a-1 (refus 42501 sur mois clos dans les 4 cas, Lohn / GF /
//  Admin, update avec version et upsert), plus les témoins : mois ouvert,
//  Kraftstoff inchangé, décision Vorschuss hors retenue inchangée, coupe
//  d'octobre après une coupe de septembre ; rejeu de la migration ; retour AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ZU, OFFEN, SONST, FUEL, MELDUNG, lohnWeltAufbauen, versuch, KV_UPDATE, KV_UPSERT, kopie } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const mit = (f, basis = SONST) => { const s = kopie(basis); f(s); return JSON.stringify(s); };
const REFUS = "42501";
const MIG = path.resolve(__dirname, "../../../supabase/migrations/20261111429940_vorschuss_abzug_monat_garde.sql");
const EIN = `update public.app_config set value = value || '{"lohn.abzug_vorschuss_monat": "ein"}'::jsonb where key = 'read_from'`;
const AUS = `update public.app_config set value = value - 'lohn.abzug_vorschuss_monat' where key = 'read_from'`;

const GESTE = {
  neuZu: mit((s) => { Object.assign(s.antraege[0], { status: "abgezogen", abzuege: [{ monat: ZU, betrag: 300 }], abzugMonat: ZU, abzugBetrag: 300 }); }),
  betragZu: mit((s) => { Object.assign(s.antraege[1], { abzuege: [{ monat: ZU, betrag: 40 }], abzugBetrag: 40 }); }),
  verschobenZu: mit((s) => { Object.assign(s.antraege[1], { abzuege: [{ monat: OFFEN, betrag: 100 }], abzugMonat: OFFEN }); }),
  entferntZu: mit((s) => { const v = s.antraege[1]; v.status = "genehmigt"; v.abzuege = []; delete v.abzugMonat; delete v.abzugBetrag; }),
  neuOffen: mit((s) => { Object.assign(s.antraege[0], { status: "abgezogen", abzuege: [{ monat: OFFEN, betrag: 300 }], abzugMonat: OFFEN, abzugBetrag: 300 }); }),
};
// d'autres formes du retrait / de l'ajout sur mois clos
const RETRAIT = {
  antragSorti: mit((s) => { s.antraege = s.antraege.filter((a) => a.id !== "v2"); }),
  listeOtee: mit((s) => { delete s.antraege; }),
  corbeille: mit((s) => { s.antraege[1].geloescht = true; }),
  typChange: mit((s) => { s.antraege[1].typ = "sonstiges"; }),
  // forme ancienne (sans abzuege) : abzugMonat seul, au statut abgezogen
  altFormZu: mit((s) => { Object.assign(s.antraege[0], { status: "abgezogen", abzugMonat: ZU, abzugBetrag: 300 }); }),
  // un Antrag NEUF qui arrive déjà retenu sur septembre
  neuesAntragZu: mit((s) => { s.antraege.push({ id: "v9", typ: "vorschuss", mitarbeiterId: "anna-a", name: "Anna Arndt", betrag: 50, status: "abgezogen", abzuege: [{ monat: ZU, betrag: 50 }] }); }),
};
// le geste légitime du client (repository.js:885) : une coupe d'octobre APRÈS celle de
// septembre — abzugMonat / abzugBetrag réécrits, la coupe de septembre intacte
const OKT_NACH_SEPT = mit((s) => { Object.assign(s.antraege[1], { status: "abgezogen", betrag: 150,
  abzuege: [{ monat: ZU, betrag: 100 }, { monat: OFFEN, betrag: 50 }], abzugMonat: OFFEN, abzugBetrag: 50 }); });
// décision hors retenue : un Vorschuss beantragt → genehmigt par Lohn (aucune coupe)
const MIT_BEANTRAGT = kopie(SONST);
MIT_BEANTRAGT.antraege.push({ id: "v3", typ: "vorschuss", mitarbeiterId: "anna-a", name: "Anna Arndt", betrag: 80, status: "beantragt", abzuege: [] });
const ENTSCHEIDEN = mit((s) => { s.antraege[2].status = "genehmigt"; }, MIT_BEANTRAGT);
// statut seul sur la retenue de septembre (montant inchangé, abzuege non vide)
const NOTIZ_ZU = mit((s) => { s.antraege[1].abzugGrund = "Notiz"; s.antraege[1].updatedAt = "2026-11-12T08:00:00.000Z"; });
const FUEL_BETRAG = (id) => JSON.stringify({ ...FUEL, lohnabzuege: FUEL.lohnabzuege.map((a) => (a.id === id ? { ...a, betrag: 1 } : a)) });

async function mitBasis(name, wert, fn) {
  await db.query("update public.app_state set value = $2 where key = $1", [name, JSON.stringify(wert)]);
  try { return await fn(); } finally {
    await db.query("update public.app_state set value = $2 where key = $1", [name, JSON.stringify(SONST)]);
  }
}

beforeAll(async () => { db = await lohnWeltAufbauen(); await q(EIN); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(a2) FAUTE a-1 sous EIN — retenue Vorschuss sur mois clos refusée par le serveur", () => {
  it("l'interrupteur est lu (EIN) et la greffe est posée une seule fois", async () => {
    expect((await q("select public.lohn_abzug_vorschuss_monat_an() an"))[0].an).toBe(true);
    const def = (await q("select pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure) d"))[0].d;
    expect(def.split("/* 20261111429940 */").length - 1).toBe(1);
    // la greffe vient AVANT le passe-droit de antraege.vorschuss_entscheiden
    expect(def.indexOf("/* 20261111429940 */")).toBeLessThan(def.indexOf("public.authorize('antraege.vorschuss_entscheiden')"));
  });

  for (const rolle of ["lohn", "chefin", "master"]) {
    for (const g of ["neuZu", "betragZu", "verschobenZu", "entferntZu"]) {
      it(`${rolle} : « ${g} » sur ${ZU} — refusé (42501, message de la garde Kraftstoff), update et upsert`, async () => {
        expect(await versuch(db, rolle, KV_UPDATE, ["state:sonstige_antraege", GESTE[g]])).toBe(REFUS);
        expect(MELDUNG.text).toMatch(/Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen/);
        expect(await versuch(db, rolle, KV_UPSERT, ["state:sonstige_antraege", GESTE[g]])).toBe(REFUS);
        expect(MELDUNG.text).toMatch(/Monat 2026-09 ist abgeschlossen/);
      }, 60000);
    }
  }

  for (const [g, wert] of Object.entries(RETRAIT)) {
    it(`lohn : « ${g} » touche la retenue de ${ZU} — refusé`, async () => {
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", wert])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(/Monat 2026-09 ist abgeschlossen/);
    }, 60000);
  }

  it("le monde demo: juge par sa propre clé (septembre ouvert en demo → la coupe passe)", async () => {
    await q("insert into public.app_state (key, value, version) values ('demo:state:sonstige_antraege', $1, 1), ('demo:state:monatsabschluss', '{}', 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(SONST)]);
    try {
      const r = await versuch(db, "lohn", KV_UPDATE, ["demo:state:sonstige_antraege", GESTE.neuZu]);
      // la ligne demo n'est peut-être pas lisible pour ce profil : ce qui compte, aucun refus de mois
      expect(r === REFUS && /abgeschlossen/.test(MELDUNG.text)).toBe(false);
      await q("update public.app_state set value = $1 where key = 'demo:state:monatsabschluss'", [JSON.stringify({ [ZU]: { status: "geschlossen" } })]);
      const r2 = await versuch(db, "lohn", KV_UPDATE, ["demo:state:sonstige_antraege", GESTE.neuZu]);
      if (r2 !== "0") expect(r2).toBe(REFUS);
    } finally {
      await q("delete from public.app_state where key in ('demo:state:sonstige_antraege', 'demo:state:monatsabschluss')");
    }
  }, 60000);

  describe("témoins (EIN)", () => {
    it("une coupe datée du mois OUVERT passe (Lohn, GF, Admin ; update et upsert)", async () => {
      for (const r of ["lohn", "chefin", "master"]) {
        expect([r, await versuch(db, r, KV_UPDATE, ["state:sonstige_antraege", GESTE.neuOffen])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, KV_UPSERT, ["state:sonstige_antraege", GESTE.neuOffen])]).toEqual([r, "ok:1"]);
      }
    }, 60000);

    it("la coupe d'octobre après celle de septembre (abzugMonat / abzugBetrag réécrits) passe", async () => {
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", OKT_NACH_SEPT])).toBe("ok:1");
    }, 60000);

    it("une note sur la retenue de septembre (sommes inchangées) passe", async () => {
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", NOTIZ_ZU])).toBe("ok:1");
    }, 60000);

    it("réécrire la liste à l'identique passe (rien ne change de somme)", async () => {
      expect(await versuch(db, "lohn", KV_UPSERT, ["state:sonstige_antraege", JSON.stringify(SONST)])).toBe("ok:1");
    }, 60000);

    it("décision Vorschuss hors retenue inchangée : Lohn décide, l'Einsatzleiter / Teamleiter ne le peuvent toujours pas", async () => {
      await mitBasis("state:sonstige_antraege", MIT_BEANTRAGT, async () => {
        expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", ENTSCHEIDEN])).toBe("ok:1");
        for (const r of ["teamleiter", "einsatzleiter", "verwaltung", "ma"])
          expect([r, await versuch(db, r, KV_UPDATE, ["state:sonstige_antraege", ENTSCHEIDEN])]).toEqual([r, "0"]);
      });
    }, 60000);

    it("Kraftstoff inchangé : mois clos refusé, mois ouvert passe", async () => {
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", FUEL_BETRAG("k1")])).toBe(REFUS);
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", FUEL_BETRAG("k0")])).toBe("ok:1");
    }, 60000);

    it("service_role et les sessions sans claims (migrations, postgres) ne sont pas jugés", async () => {
      await db.exec("begin");
      try {
        await db.query("update public.app_state set value = $2 where key = $1", ["state:sonstige_antraege", GESTE.neuZu]);
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await db.query("update public.app_state set value = $2 where key = $1", ["state:sonstige_antraege", GESTE.betragZu]);
      } finally { await db.exec("rollback"); }
    }, 60000);
  });

  it("rejeu de la migration : sans effet, la greffe reste unique", async () => {
    await db.exec(fs.readFileSync(MIG, "utf8"));
    await db.exec(fs.readFileSync(MIG, "utf8"));
    const def = (await q("select pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure) d"))[0].d;
    expect(def.split("/* 20261111429940 */").length - 1).toBe(1);
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", GESTE.neuZu])).toBe(REFUS);
  }, 60000);

  it("la requête de comptage de la fiche (lecture seule) tourne et voit la retenue de septembre", async () => {
    const md = fs.readFileSync(path.resolve(__dirname, "../../../docs/schalter/lohn-abzug-vorschuss-monat.md"), "utf8");
    const sql = md.split("LECTURE SEULE")[1].split("```sql")[1].split("```")[0];
    const r = await q(sql);
    expect(r.map((x) => [x.key, x.monat, x.clos, Number(x.summe)])).toEqual([["state:sonstige_antraege", ZU, true, 100]]);
  });

  it("les fonctions neuves ne s'appellent pas en REST (authenticated, anon)", async () => {
    const r = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an, p.prosecdef d, p.proconfig c
                         from pg_proc p where p.pronamespace = 'public'::regnamespace
                          and p.proname in ('lohn_abzug_vorschuss_monat_an', 'vorschuss_abzug_summen', 'vorschuss_abzug_monat_pruefen') order by 1`);
    expect(r.length).toBe(3);
    for (const x of r) {
      expect([x.proname, x.au, x.an, x.d]).toEqual([x.proname, false, false, true]);
      expect(String(x.c)).toMatch(/search_path=public, pg_temp/);
    }
  });

  it("retour AUS : la prod revient (les 4 gestes passent pour Lohn), puis EIN de nouveau", async () => {
    await q(AUS);
    try {
      expect((await q("select public.lohn_abzug_vorschuss_monat_an() an"))[0].an).toBe(false);
      for (const g of ["neuZu", "betragZu", "verschobenZu", "entferntZu"])
        expect([g, await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", GESTE[g]])]).toEqual([g, "ok:1"]);
      // une autre valeur que 'ein' = AUS
      await q(`update public.app_config set value = value || '{"lohn.abzug_vorschuss_monat": "an"}'::jsonb where key = 'read_from'`);
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", GESTE.neuZu])).toBe("ok:1");
    } finally { await q(EIN); }
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", GESTE.neuZu])).toBe(REFUS);
  }, 60000);
});
