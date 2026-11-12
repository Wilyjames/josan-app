// ============================================================
//  M2 · ZÉRO ABSCHLUSS ÖFFNEN · (b2) la garde de transition de
//  state:monatsabschluss — interrupteur read_from["lohn.monatsabschluss_garde"].
//
//  Migration : supabase/migrations/20261111429942_monatsabschluss_oeffnen_garde.sql
//  (greffe de app_state_journal_nur_anhaengen, déclencheur trg_05 déjà posé ;
//  aucun déclencheur neuf). Fiche : docs/schalter/lohn-monatsabschluss-garde.md.
//
//  Sous EIN : toutes les attentes corrigées de la FAUTE b-1 du banc (b)
//  (b-abschluss-schliessen-oeffnen-pglite.test.js, qui garde son constat AUS) ;
//  témoins : clore, rouvrir comme l'app (motif + verlauf allongé, une ligne
//  event_log), mois ouvert libre ; les ÉCRITURES RÉELLES du client
//  (abschlussRepository.oeffnen / schliessen sur le magasin mémoire) passent ;
//  rejeu de la migration ; retour AUS = constat ; rollback.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { ZU, OFFEN, ABSCHLUSS, lohnWeltAufbauen, versuch, KV_UPDATE, KV_UPSERT, kopie, MELDUNG, KONTEN_LSB } from "./_lohn-srv-basis.js";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";

const MIG = path.resolve(__dirname, "../../../supabase/migrations/20261111429942_monatsabschluss_oeffnen_garde.sql");
const REFUS = "42501";
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const alsPostgres = async (fn) => { await db.exec("reset role"); try { return await fn(); } finally { await db.exec("set role authenticated"); } };
const neueSpuren = (seit) => alsPostgres(async () => (await q("select typ, tabelle, payload from public.event_log where id > $1 order by id", [seit])));
const letzteSpur = async () => (await q("select coalesce(max(id), 0)::bigint m from public.event_log"))[0].m;
const schalter = (w) => q(`update public.app_config set value = case when $1::text is null then value - 'lohn.monatsabschluss_garde' else jsonb_set(value, '{lohn.monatsabschluss_garde}', to_jsonb($1::text)) end where key = 'read_from'`, [w]);

const H1 = { id: "h1", aktion: "geschlossen", akteur: "Lena Lohn", ts: "2026-10-03T09:00:00.000Z" };
const basis = () => { const s = kopie(ABSCHLUSS); s[ZU].verlauf = [H1]; return s; };
const mit = (f) => { const s = basis(); f(s); return JSON.stringify(s); };
const GESTE = {
  // les gestes de la FAUTE b-1 (mêmes formes que le banc b)
  oeffnenOhneGrund: mit((s) => { s[ZU] = { status: "offen" }; }),
  schliesserFaelschen: mit((s) => { s[ZU].geschlossenVon = "Paul Platzhalter"; s[ZU].verlauf = []; }),
  // variantes
  schliesserNurName: mit((s) => { s[ZU].geschlossenVon = "Paul Platzhalter"; }),
  schliesserNurDatum: mit((s) => { s[ZU].geschlossenAm = "2026-10-01T09:00:00.000Z"; s[ZU].verlauf = [H1, { id: "hx", aktion: "notiz" }]; }),
  verlaufLeeren: mit((s) => { s[ZU].verlauf = []; }),
  verlaufUmschreiben: mit((s) => { s[ZU].verlauf = [{ ...H1, akteur: "Paul Platzhalter" }, { id: "h2", aktion: "x" }]; }),
  oeffnenGrundLeer: mit((s) => { s[ZU] = { ...s[ZU], status: "offen", wiedergeoeffnetGrund: "   ", verlauf: [H1, { id: "h2", aktion: "geoeffnet", grund: "   " }] }; }),
  oeffnenOhneVerlauf: mit((s) => { s[ZU] = { ...s[ZU], status: "offen", wiedergeoeffnetGrund: "Korrektur", verlauf: [H1] }; }),
  zuEintragWeg: mit((s) => { delete s[ZU]; }),
  allesLeer: "{}",
  unlesbar: "kein json",
  // témoins
  oeffnenRichtig: mit((s) => { s[ZU] = { ...s[ZU], status: "offen", geschlossenVon: null, geschlossenAm: null, wiedergeoeffnetVon: "Lena Lohn", wiedergeoeffnetAm: "2026-11-12T08:00:00.000Z", wiedergeoeffnetGrund: "Korrektur Nachtzuschlag", verlauf: [H1, { id: "h2", aktion: "geoeffnet", akteur: "Lena Lohn", ts: "2026-11-12T08:00:00.000Z", grund: "Korrektur Nachtzuschlag" }] }; }),
  schliessen: mit((s) => { s[OFFEN] = { status: "geschlossen", geschlossenVon: "Lena Lohn", geschlossenAm: "2026-11-12T08:00:00.000Z", verlauf: [{ id: "h3", aktion: "geschlossen", akteur: "Lena Lohn" }] }; }),
  zuNotiz: mit((s) => { s[ZU].notiz = "Nachtrag zur Notiz"; s[ZU].verlauf = [H1, { id: "h4", aktion: "notiz" }]; }),
  offenFrei: mit((s) => { s[OFFEN] = { status: "offen", notiz: "frei", geschlossenVon: "egal" }; }),
  offenWeg: mit((s) => { delete s[OFFEN]; }),
  neuerMonat: mit((s) => { s["2026-11"] = { status: "offen" }; }),
};
const sql = (k = "state:monatsabschluss") => [k];

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [mit(() => {})]);
  await q("insert into public.app_state (key, value, version) values ('demo:state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value", [mit(() => {})]);
  await schalter("ein");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(b2) garde de transition state:monatsabschluss — interrupteur EIN", () => {
  for (const r of ["lohn", "chefin", "master"]) {
    it(`b-1 corrigée · ${r} : rouvrir sans motif en effaçant le verlauf — refusé`, async () => {
      expect(await versuch(db, r, KV_UPDATE, [...sql(), GESTE.oeffnenOhneGrund])).toBe(REFUS);
    }, 60000);
    it(`b-1 corrigée · ${r} : réécrire le fermeur et vider le verlauf d'un mois clos — refusé`, async () => {
      expect(await versuch(db, r, KV_UPDATE, [...sql(), GESTE.schliesserFaelschen])).toBe(REFUS);
    }, 60000);
  }

  it("b-1 corrigée · la réouverture laisse UNE trace serveur (event_log), sans montant ; le refus n'en laisse aucune", async () => {
    let seit = await letzteSpur();
    const spuren = await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.oeffnenRichtig], async () => neueSpuren(seit));
    expect(spuren.map((s) => [s.typ, s.tabelle])).toEqual([["monatsabschluss.geoeffnet", "app_state"]]);
    expect(spuren[0].payload).toEqual({ key: "state:monatsabschluss", monat: ZU, vorher: "geschlossen", nachher: "offen", von: "Lena Lohn", grund: "Korrektur Nachtzuschlag" });
    expect(JSON.stringify(spuren[0].payload)).not.toMatch(/betrag|brutto|netto|euro|auszahlung/i);
    seit = await letzteSpur();
    expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.oeffnenOhneGrund])).toBe(REFUS);
    expect(await (q("select count(*)::int n from public.event_log where id > $1", [seit]))).toEqual([{ n: 0 }]);
  }, 60000);

  it("toutes les variantes de la faute sont refusées (42501), aussi par l'upsert sans version", async () => {
    for (const g of ["schliesserNurName", "schliesserNurDatum", "verlaufLeeren", "verlaufUmschreiben", "oeffnenGrundLeer", "oeffnenOhneVerlauf", "zuEintragWeg", "allesLeer", "unlesbar"]) {
      expect([g, await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE[g]])]).toEqual([g, REFUS]);
      expect([g, await versuch(db, "chefin", KV_UPSERT, [...sql(), GESTE[g]])]).toEqual([g, REFUS]);
    }
    expect(MELDUNG.text).toMatch(/Monat 2026-09/);
  }, 120000);

  it("la clé entière ne s'efface pas (DELETE) et ne change pas de nom ; la ligne reste", async () => {
    for (const r of ["master", "chefin", "lohn"]) {
      const d = await versuch(db, r, "delete from public.app_state where key = 'state:monatsabschluss' returning key");
      // la RLS de app_state peut cacher la ligne au DELETE (« 0 ») ; si elle la livre, la garde refuse
      expect([r, ["0", REFUS].includes(d) ? "tient" : d]).toEqual([r, "tient"]);
      const n = await versuch(db, r, "update public.app_state set key = 'state:monatsabschluss_alt' where key = 'state:monatsabschluss' returning key");
      expect([r, ["0", REFUS].includes(n) ? "tient" : n]).toEqual([r, "tient"]);
    }
    expect((await q("select count(*)::int n from public.app_state where key = 'state:monatsabschluss'"))[0].n).toBe(1);
  }, 60000);

  it("DELETE livré au déclencheur (hors RLS, claims de session) : refusé par la garde", async () => {
    // le juge est appelé par trg_05 pour tout DELETE livré par la RLS ; on le prouve hors RLS, sous claims de session
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB.lohn.sub, role: "authenticated" })]);
      await db.exec("savepoint s");
      let code = "ok";
      try { await db.query("delete from public.app_state where key = 'state:monatsabschluss'"); } catch (e) { code = e.code; await db.exec("rollback to savepoint s"); }
      expect(code).toBe(REFUS);
    } finally { await db.exec("rollback"); }
  }, 60000);

  it("jumelle demo:state:monatsabschluss : même règle", async () => {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB.lohn.sub, role: "authenticated" })]);
      for (const g of ["oeffnenOhneGrund", "schliesserFaelschen"]) {
        await db.exec("savepoint s");
        let code = "ok";
        try { await db.query(KV_UPDATE, ["demo:state:monatsabschluss", GESTE[g]]); } catch (e) { code = e.code; }
        await db.exec("rollback to savepoint s");
        expect([g, code]).toEqual([g, REFUS]);
      }
      await db.exec("savepoint s");
      await db.query(KV_UPDATE, ["demo:state:monatsabschluss", GESTE.oeffnenRichtig]);
      await db.exec("rollback to savepoint s");
    } finally { await db.exec("rollback"); }
  }, 60000);

  it("témoins : Admin, GF, Lohn clôturent et rouvrent comme l'app ; mois ouvert librement modifiable ; mois neuf libre", async () => {
    for (const r of ["master", "chefin", "lohn"]) {
      for (const g of ["schliessen", "oeffnenRichtig", "zuNotiz", "offenFrei", "offenWeg", "neuerMonat"])
        expect([r, g, await versuch(db, r, KV_UPDATE, [...sql(), GESTE[g]])]).toEqual([r, g, "ok:1"]);
    }
    for (const r of ["teamleiter", "einsatzleiter", "verwaltung", "qm", "statistiker", "ma"])
      expect([r, await versuch(db, r, KV_UPDATE, [...sql(), GESTE.oeffnenRichtig])]).toEqual([r, "0"]);
  }, 120000);

  it("témoin : clore laisse une ligne event_log monatsabschluss.geschlossen ; une écriture sans passage n'en laisse aucune", async () => {
    let seit = await letzteSpur();
    const s = await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.schliessen], async () => neueSpuren(seit));
    expect(s.map((x) => [x.typ, x.payload.monat, x.payload.vorher, x.payload.nachher, x.payload.von])).toEqual([["monatsabschluss.geschlossen", OFFEN, "offen", "geschlossen", "Lena Lohn"]]);
    seit = await letzteSpur();
    expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.zuNotiz], async () => neueSpuren(seit))).toEqual([]);
  }, 60000);

  it("maintenance sans claims (migrations, postgres) : non jugée", async () => {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', '', true)");
      await db.query(KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenOhneGrund]);
    } finally { await db.exec("rollback"); }
  }, 60000);

  describe("compatibilité : les écritures RÉELLES du client (abschluss/repository.js) passent sous EIN", () => {
    const clientNimmt = async (stand, geste) => {
      for (const k of Object.keys(MEM)) delete MEM[k];
      setDemo(true);
      await sSet(ABSCHLUSS_KEY, stand);
      await geste();
      return sGet(ABSCHLUSS_KEY, {});
    };
    it("oeffnen (motif) puis schliessen (refermer le même mois) puis schliessen (le mois ouvert) — chaque payload passe et se trace", async () => {
      const stand = basis();
      const p1 = await clientNimmt(stand, () => abschlussRepository.oeffnen({ monat: ZU, grund: "Korrektur Nachtzuschlag", akteur: "Lena Lohn", rolle: "master" }));
      expect(p1[ZU].status).toBe("offen");
      expect(p1[ZU].verlauf.length).toBe(2);
      let seit = await letzteSpur();
      const s1 = await versuch(db, "lohn", KV_UPDATE, [...sql(), JSON.stringify(p1)], async () => neueSpuren(seit));
      expect(s1.map((x) => x.typ)).toEqual(["monatsabschluss.geoeffnet"]);

      // le serveur au stand p1 (postgres, sans claims), puis le client referme ZU
      await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(p1)]);
      try {
        const p2 = await clientNimmt(kopie(p1), () => abschlussRepository.schliessen({ monat: ZU, akteur: "Lena Lohn", rolle: "master", notiz: "korrigiert" }));
        expect(p2[ZU].status).toBe("geschlossen");
        seit = await letzteSpur();
        const s2 = await versuch(db, "chefin", KV_UPDATE, [...sql(), JSON.stringify(p2)], async () => neueSpuren(seit));
        expect(s2.map((x) => x.typ)).toEqual(["monatsabschluss.geschlossen"]);
        const p3 = await clientNimmt(kopie(p1), () => abschlussRepository.schliessen({ monat: OFFEN, akteur: "Lena Lohn", rolle: "master" }));
        expect(p3[OFFEN].status).toBe("geschlossen");
        expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), JSON.stringify(p3)])).toBe("ok:1");
      } finally {
        await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [mit(() => {})]);
      }
    }, 120000);

    it("entrée close SANS verlauf (donnée d'avant le verlauf, comme le décor) : la réouverture du client passe", async () => {
      const stand = kopie(ABSCHLUSS);
      await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(stand)]);
      try {
        const p = await clientNimmt(kopie(stand), () => abschlussRepository.oeffnen({ monat: ZU, grund: "Nachberechnung", akteur: "Lena Lohn", rolle: "master" }));
        expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), JSON.stringify(p)])).toBe("ok:1");
      } finally {
        await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [mit(() => {})]);
      }
    }, 120000);
  });

  it("rejeu de la migration : sans erreur, greffe présente UNE fois", async () => {
    await db.exec(fs.readFileSync(MIG, "utf8"));
    const def = (await q("select pg_get_functiondef('public.app_state_journal_nur_anhaengen()'::regprocedure) d"))[0].d;
    expect(def.split("/* 20261111429942 */").length - 1).toBe(1);
    expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.oeffnenOhneGrund])).toBe(REFUS);
  }, 60000);

  it("ROLLBACK (greffe inverse + drop, dans une transaction annulée) : retour au constat", async () => {
    await db.exec("begin");
    try {
      await db.exec(`do $do$ declare v text := pg_get_functiondef('public.app_state_journal_nur_anhaengen()'::regprocedure);
        begin execute regexp_replace(v, '  /\\* 20261111429942 \\*/[^\\n]*\\n', ''); end $do$;`);
      await db.exec("drop function public.monatsabschluss_oeffnen_pruefen(text, text, text, text, text); drop function public.lohn_monatsabschluss_garde_an();");
      await db.exec("savepoint s");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB.lohn.sub, role: "authenticated" })]);
      const r = await db.query(KV_UPDATE, ["state:monatsabschluss", GESTE.oeffnenOhneGrund]);
      expect(r.rows.length).toBe(1);
    } finally { await db.exec("rollback"); }
    const def = (await q("select pg_get_functiondef('public.app_state_journal_nur_anhaengen()'::regprocedure) d"))[0].d;
    expect(def).toContain("/* 20261111429942 */");
  }, 60000);

  it("retour AUS : le constat de la prod revient (rouvrir sans motif passe, event_log 0 ligne)", async () => {
    await schalter(null);
    try {
      for (const r of ["lohn", "chefin"]) {
        expect(await versuch(db, r, KV_UPDATE, [...sql(), GESTE.oeffnenOhneGrund])).toBe("ok:1");
        expect(await versuch(db, r, KV_UPDATE, [...sql(), GESTE.schliesserFaelschen])).toBe("ok:1");
      }
      const seit = await letzteSpur();
      expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.oeffnenRichtig], async () => neueSpuren(seit))).toEqual([]);
      await schalter("aus");
      expect(await versuch(db, "lohn", KV_UPDATE, [...sql(), GESTE.oeffnenOhneGrund])).toBe("ok:1");
    } finally { await schalter("ein"); }
  }, 60000);
});

