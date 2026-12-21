// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (a3) FAUTE a-2 corrigée SOUS EIN — la table
//  public.sonstige_antraege.
//
//  Migration 20261111429941_sonstige_antraege_tabelle_garde.sql : déclencheur
//  trg_17_sonstige_antraege_garde, interrupteur
//  read_from["antraege.sonstige_tabelle_garde"] = 'ein'. Le banc a- garde le
//  constat AUS (la prod) ; celui-ci pose EIN et affirme les attentes corrigées
//  de a-2 (Einsatzleiter / Verwaltung / Lohn ne changent plus la retenue d'un
//  mois clos ; Einsatzleiter / Verwaltung ne créent plus de Vorschuss décidé),
//  les autres formes (retenue créée, effacée, corbeille, typ, personne,
//  DELETE par un chemin DEFINER), puis les témoins : mois ouvert, Antrag non
//  décidé par EL / Verwaltung, décision par Lohn / GF / Admin sur mois ouvert,
//  Tausch inchangé, Mitarbeiter, service_role, cascade ; rejeu ; retour AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ZU, OFFEN, MA1, MA2, MELDUNG, KONTEN_LSB, lohnWeltAufbauen, versuch } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const REFUS = "42501";
const MIG = path.resolve(__dirname, "../../../supabase/migrations/20261111429941_sonstige_antraege_tabelle_garde.sql");
const FICHE = path.resolve(__dirname, "../../../docs/schalter/antraege-sonstige-tabelle-garde.md");
const EIN = `update public.app_config set value = value || '{"antraege.sonstige_tabelle_garde": "ein"}'::jsonb where key = 'read_from'`;
const AUS = `update public.app_config set value = value - 'antraege.sonstige_tabelle_garde' where key = 'read_from'`;
const MONAT_ZU = /Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen/;
const ENTSCHEIDEN = /einen Vorschuss entscheiden nur Geschäftsführung und Lohn/;

// les lignes du décor (posées sans claims : non jugées)
const ID_ZU = "f0000000-0000-4000-8000-0000000a3001";    // Vorschuss abgezogen, retenu sur septembre (clos)
const ID_OFFEN = "f0000000-0000-4000-8000-0000000a3002"; // Vorschuss abgezogen, retenu sur octobre (ouvert)
const ID_BEANTR = "f0000000-0000-4000-8000-0000000a3003"; // Vorschuss beantragt, sans retenue
const ID_TAUSCH = "f0000000-0000-4000-8000-0000000a3004"; // Tausch beantragt
const ID_TAUSCH_G = "f0000000-0000-4000-8000-0000000a3006"; // Tausch genehmigt
const MA3 = "e0000000-0000-4000-8000-000000aa0003";        // fiche supprimable (cascade)
const ID_MA3 = "f0000000-0000-4000-8000-0000000a3005";     // sa ligne, retenue sur septembre

// les gestes (SQL tel que PostgREST l'enverrait)
const AENDERN = "update public.sonstige_antraege set abzug_betrag = 1, abzug_monat = $2 where id = $1 returning id";   // = banc a-
const ANLEGEN = "insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, 'vorschuss', 5, 'genehmigt', $2, 5) returning id";   // = banc a-
const SETZE = (spalten) => `update public.sonstige_antraege set ${spalten} where id = $1 returning id`;

/** Un chemin DEFINER (fonction SECURITY DEFINER, rôle propriétaire) qui garde les claims de `name` :
 *  contourne la RLS, pas la garde. Transaction annulée. */
async function definer(name, sql, params = []) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB[name].sub, role: "authenticated" })]);
    await db.exec("savepoint d");
    try { const r = (await db.query(sql, params)).rows; return r.length ? `ok:${r.length}` : "0"; }
    catch (e) { await db.exec("rollback to savepoint d"); MELDUNG.text = String(e.message || e); return e.code || MELDUNG.text; }
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q(`insert into public.sonstige_antraege (id, mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values
            ($1, $4, 'vorschuss', 100, 'abgezogen', $5, 100), ($2, $4, 'vorschuss', 60, 'abgezogen', $6, 60),
            ($3, $7, 'vorschuss', 80, 'beantragt', null, null)`, [ID_ZU, ID_OFFEN, ID_BEANTR, MA2, ZU, OFFEN, MA1]);
  await q("insert into public.sonstige_antraege (id, mitarbeiter_id, typ, status, grund) values ($1, $2, 'tausch', 'beantragt', 'Tausch Probe'), ($3, $2, 'tausch', 'genehmigt', 'Tausch Probe')", [ID_TAUSCH, MA1, ID_TAUSCH_G]);
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Carla Clausen', 'carla-c')", [MA3]);
  await q("insert into public.sonstige_antraege (id, mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, $2, 'vorschuss', 30, 'abgezogen', $3, 30)", [ID_MA3, MA3, ZU]);
  await q(EIN);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(a3) FAUTE a-2 sous EIN — table sonstige_antraege : décision Vorschuss et mois clos", () => {
  it("l'interrupteur est lu (EIN) ; un seul déclencheur neuf, BEFORE INSERT/UPDATE/DELETE, ligne, sur la table", async () => {
    expect((await q("select public.sonstige_antraege_tabelle_garde_an() an"))[0].an).toBe(true);
    const t = await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.sonstige_antraege'::regclass and not tgisinternal order by 1`);
    expect(t.map((x) => x.tgname)).toEqual(["trg_17_sonstige_antraege_garde", "trg_90_updated_at", "trg_99_audit"]);
    expect(t[0].d).toMatch(/BEFORE INSERT OR DELETE OR UPDATE ON public\.sonstige_antraege FOR EACH ROW EXECUTE FUNCTION (public\.)?sonstige_antraege_tabelle_garde\(\)/);
  });

  describe("attentes corrigées de a-2", () => {
    for (const rolle of ["einsatzleiter", "verwaltung"]) {
      it(`${rolle} : change la retenue d'un mois clos — refusé (42501)`, async () => {
        expect(await versuch(db, rolle, AENDERN, [ID_ZU, OFFEN])).toBe(REFUS);
        expect(MELDUNG.text).toMatch(MONAT_ZU);
      }, 60000);
      it(`${rolle} : crée un Vorschuss « genehmigt » retenu sur le mois clos — refusé (décision)`, async () => {
        expect(await versuch(db, rolle, ANLEGEN, [MA1, ZU])).toBe(REFUS);
        expect(MELDUNG.text).toMatch(ENTSCHEIDEN);
      }, 60000);
    }
    it("lohn : change la retenue d'un mois clos — refusé (42501, message de la garde Kraftstoff)", async () => {
      expect(await versuch(db, "lohn", AENDERN, [ID_ZU, OFFEN])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(MONAT_ZU);
    }, 60000);
  });

  describe("les autres formes, pour Lohn et Admin (porteurs du droit de décider)", () => {
    const FORMEN = {
      "retenue neuve (insert abgezogen sur septembre)": ["insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, 'vorschuss', 7, 'abgezogen', '2026-09', 7) returning id", [MA1]],
      "montant seul changé": [SETZE("abzug_betrag = 40"), [ID_ZU]],
      "retenue effacée (monat et betrag à null)": [SETZE("abzug_monat = null, abzug_betrag = null, status = 'genehmigt'"), [ID_ZU]],
      "déplacée VERS septembre depuis octobre": [SETZE("abzug_monat = '2026-09'"), [ID_OFFEN]],
      "forme longue du mois (2026-09-30)": [SETZE("abzug_monat = '2026-09-30'"), [ID_OFFEN]],
      "mise en corbeille (deleted_at)": [SETZE("deleted_at = now(), geloescht_grund = 'Probe'"), [ID_ZU]],
      "typ changé": [SETZE("typ = 'tausch'"), [ID_ZU]],
      "personne changée": [SETZE(`mitarbeiter_id = '${MA1}'`), [ID_ZU]],
    };
    for (const rolle of ["lohn", "master"]) {
      for (const [name, [sql, p]] of Object.entries(FORMEN)) {
        it(`${rolle} : ${name} — refusé (42501)`, async () => {
          expect(await versuch(db, rolle, sql, p)).toBe(REFUS);
          expect(MELDUNG.text).toMatch(MONAT_ZU);
        }, 60000);
      }
    }
    it("Einsatzleiter / Verwaltung : décider un Vorschuss beantragt (genehmigt, abgelehnt, abgezogen) — refusé", async () => {
      for (const r of ["einsatzleiter", "verwaltung"])
        for (const s of ["genehmigt", "abgelehnt", "abgezogen"]) {
          expect([r, s, await versuch(db, r, SETZE(`status = '${s}'`), [ID_BEANTR])]).toEqual([r, s, REFUS]);
          expect(MELDUNG.text).toMatch(ENTSCHEIDEN);
        }
    }, 60000);
    it("Einsatzleiter : changer en Vorschuss un Tausch déjà décidé — refusé (décision)", async () => {
      expect(await versuch(db, "einsatzleiter", SETZE("typ = 'vorschuss', betrag = 9"), [ID_TAUSCH_G])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(ENTSCHEIDEN);
    }, 60000);
    it("(3) DELETE d'une ligne retenue sur septembre par un chemin DEFINER aux claims de Lohn — refusé ; en REST, aucune politique DELETE", async () => {
      expect(await definer("lohn", "delete from public.sonstige_antraege where id = $1 returning id", [ID_ZU])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(MONAT_ZU);
      const rest = await versuch(db, "lohn", "delete from public.sonstige_antraege where id = $1 returning id", [ID_ZU]);
      expect(["0", REFUS]).toContain(rest);
    }, 60000);
    it("un chemin DEFINER ne contourne pas la garde : EL crée un Vorschuss genehmigt, GF retient sur septembre — refusés", async () => {
      expect(await definer("einsatzleiter", ANLEGEN, [MA1, OFFEN])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(ENTSCHEIDEN);
      expect(await definer("chefin", AENDERN, [ID_ZU, OFFEN])).toBe(REFUS);
      expect(MELDUNG.text).toMatch(MONAT_ZU);
    }, 60000);
  });

  describe("témoins (EIN)", () => {
    it("mois OUVERT : Lohn / Admin changent et créent une retenue d'octobre ; déplacent octobre → novembre", async () => {
      for (const r of ["lohn", "master"]) {
        expect([r, await versuch(db, r, SETZE("abzug_betrag = 55"), [ID_OFFEN])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, SETZE("abzug_monat = '2026-11'"), [ID_OFFEN])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, "insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status, abzug_monat, abzug_betrag) values ($1, 'vorschuss', 7, 'abgezogen', $2, 7) returning id", [MA1, OFFEN])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, SETZE("deleted_at = now()"), [ID_OFFEN])]).toEqual([r, "ok:1"]);
      }
    }, 60000);
    it("une colonne non jugée sur la ligne de septembre (notiz, grund) passe, même pour l'Einsatzleiter / la Verwaltung", async () => {
      for (const r of ["lohn", "einsatzleiter", "verwaltung"])
        expect([r, await versuch(db, r, SETZE("bearbeitung_notiz = 'Probe', grund = 'Probe'"), [ID_ZU])]).toEqual([r, "ok:1"]);
    }, 60000);
    it("Antrag non décidé par Einsatzleiter / Verwaltung : créer un Vorschuss beantragt, le passer en pruefung / rueckfrage", async () => {
      for (const r of ["einsatzleiter", "verwaltung"]) {
        expect([r, await versuch(db, r, "insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status) values ($1, 'vorschuss', 20, 'beantragt') returning id", [MA1])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, SETZE("status = 'pruefung'"), [ID_BEANTR])]).toEqual([r, "ok:1"]);
        expect([r, await versuch(db, r, SETZE("status = 'rueckfrage'"), [ID_BEANTR])]).toEqual([r, "ok:1"]);
      }
    }, 60000);
    it("décision par Lohn / Admin en REST, GF par un chemin DEFINER (la RLS lui refuse l'écriture), sur mois ouvert", async () => {
      for (const r of ["lohn", "master"])
        for (const s of ["genehmigt", "abgelehnt"])
          expect([r, s, await versuch(db, r, SETZE(`status = '${s}'`), [ID_BEANTR])]).toEqual([r, s, "ok:1"]);
      expect(await versuch(db, "lohn", SETZE(`status = 'abgezogen', abzug_monat = '${OFFEN}', abzug_betrag = 80`), [ID_BEANTR])).toBe("ok:1");
      expect(await versuch(db, "chefin", SETZE("status = 'genehmigt'"), [ID_BEANTR])).toBe("0");
      expect(await definer("chefin", SETZE("status = 'genehmigt'"), [ID_BEANTR])).toBe("ok:1");
      expect(await versuch(db, "lohn", ANLEGEN, [MA1, OFFEN])).toBe("ok:1");
    }, 60000);
    it("autres types d'Antrag inchangés : l'Einsatzleiter / la Verwaltung décident un Tausch", async () => {
      for (const r of ["einsatzleiter", "verwaltung"])
        for (const s of ["genehmigt", "abgelehnt", "umgesetzt"])
          expect([r, s, await versuch(db, r, SETZE(`status = '${s}'`), [ID_TAUSCH])]).toEqual([r, s, "ok:1"]);
    }, 60000);
    it("le Mitarbeiter dépose son Vorschuss beantragt ; ne crée toujours pas un Vorschuss genehmigt (RLS)", async () => {
      expect(await versuch(db, "ma", "insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status) values ($1, 'vorschuss', 50, 'beantragt') returning id", [MA1])).toBe("ok:1");
      expect(await versuch(db, "ma", ANLEGEN, [MA1, OFFEN])).not.toBe("ok:1");
    }, 60000);
    it("Teamleiter, GF (REST) et le Mitarbeiter ne changent pas la ligne d'autrui (RLS, inchangé)", async () => {
      for (const r of ["teamleiter", "chefin", "ma"]) expect([r, await versuch(db, r, AENDERN, [ID_ZU, OFFEN])]).toEqual([r, "0"]);
    }, 60000);
    it("service_role et les sessions sans claims (reprise uebernahme_sonstige_antraege, migrations) ne sont pas jugés", async () => {
      await db.exec("begin");
      try {
        await db.query(AENDERN, [ID_ZU, OFFEN]);
        await db.query(ANLEGEN, [MA1, ZU]);
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await db.query(SETZE("abzug_monat = '2026-09', abzug_betrag = 3"), [ID_ZU]);
        await db.query("delete from public.sonstige_antraege where id = $1", [ID_ZU]);
      } finally { await db.exec("rollback"); }
    }, 60000);
    it("la reprise KV → table (uebernahme_sonstige_antraege, service_role) passe sous EIN avec une retenue de septembre", async () => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        const r = (await db.query("select public.uebernahme_sonstige_antraege() r")).rows[0].r;
        expect(r).toBeTruthy();
        const n = (await db.query("select count(*)::int n from public.sonstige_antraege where source_key = 'sa:v2' and abzug_monat = $1", [ZU])).rows[0].n;
        expect(n).toBe(1);
      } finally { await db.exec("rollback"); }
    }, 60000);
    it("la cascade (fiche mitarbeiter supprimée aux claims de l'Admin) n'est pas jugée", async () => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB.master.sub, role: "authenticated" })]);
        await db.query("delete from public.mitarbeiter where id = $1", [MA3]);
        expect((await db.query("select count(*)::int n from public.sonstige_antraege where id = $1", [ID_MA3])).rows[0].n).toBe(0);
      } finally { await db.exec("rollback"); }
    }, 60000);
  });

  it("rejeu de la migration : sans effet, un seul déclencheur, la garde parle toujours", async () => {
    await db.exec(fs.readFileSync(MIG, "utf8"));
    await db.exec(fs.readFileSync(MIG, "utf8"));
    const n = (await q("select count(*)::int n from pg_trigger where tgrelid = 'public.sonstige_antraege'::regclass and tgname = 'trg_17_sonstige_antraege_garde'"))[0].n;
    expect(n).toBe(1);
    expect(await versuch(db, "lohn", AENDERN, [ID_ZU, OFFEN])).toBe(REFUS);
  }, 60000);

  it("les fonctions neuves ne s'appellent pas en REST (authenticated, anon) ; DEFINER, search_path figé", async () => {
    const r = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an, p.prosecdef d, p.proconfig c
                         from pg_proc p where p.pronamespace = 'public'::regnamespace
                          and p.proname in ('sonstige_antraege_tabelle_garde_an', 'sonstige_antraege_tabelle_garde') order by 1`);
    expect(r.length).toBe(2);
    for (const x of r) {
      expect([x.proname, x.au, x.an, x.d]).toEqual([x.proname, false, false, true]);
      expect(String(x.c)).toMatch(/search_path=public, pg_temp/);
    }
  });

  it("la requête de lecture seule de la fiche tourne et voit la retenue de septembre et la décision d'un rôle sans droit", async () => {
    const md = fs.readFileSync(FICHE, "utf8");
    const sql = md.split("LECTURE SEULE")[1].split("```sql")[1].split("```")[0];
    await db.exec("begin");
    try {
      // un Vorschuss décidé dont le dernier auteur est l'Einsatzleiter (posé sans claims, comme une donnée héritée)
      await db.query("update public.sonstige_antraege set bearbeitet_von = $2 where id = $1", [ID_OFFEN, KONTEN_LSB.einsatzleiter.sub]);
      const r = await db.query(sql);
      const befunde = r.rows.map((x) => [x.befund, x.id]);
      expect(befunde).toContainEqual(["abzug_monat_geschlossen", ID_ZU]);
      expect(befunde).toContainEqual(["vorschuss_entschieden_ohne_recht", ID_OFFEN]);
      expect(befunde.filter((b) => b[0] === "abzug_monat_geschlossen").map((b) => b[1]).sort()).toEqual([ID_ZU, ID_MA3].sort());
    } finally { await db.exec("rollback"); }
  }, 60000);

  it("retour AUS : la prod revient (le constat a-2 : EL change la retenue de septembre, crée un Vorschuss genehmigt), puis EIN de nouveau", async () => {
    await q(AUS);
    try {
      expect((await q("select public.sonstige_antraege_tabelle_garde_an() an"))[0].an).toBe(false);
      for (const r of ["einsatzleiter", "verwaltung", "lohn"])
        expect([r, await versuch(db, r, AENDERN, [ID_ZU, OFFEN])]).toEqual([r, "ok:1"]);
      for (const r of ["einsatzleiter", "verwaltung"])
        expect([r, await versuch(db, r, ANLEGEN, [MA1, ZU])]).toEqual([r, "ok:1"]);
      expect(await definer("lohn", "delete from public.sonstige_antraege where id = $1 returning id", [ID_ZU])).toBe("ok:1");
      // une autre valeur que 'ein' = AUS
      await q(`update public.app_config set value = value || '{"antraege.sonstige_tabelle_garde": "an"}'::jsonb where key = 'read_from'`);
      expect(await versuch(db, "einsatzleiter", AENDERN, [ID_ZU, OFFEN])).toBe("ok:1");
    } finally { await q(EIN); }
    expect(await versuch(db, "einsatzleiter", AENDERN, [ID_ZU, OFFEN])).toBe(REFUS);
  }, 60000);
});
