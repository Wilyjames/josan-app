// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (e) les tables miroirs de la paie (KV → table),
//  rejouées : le miroir ne contourne ni les droits ni le mois clos.
//
//  Mécanisme (kv_spiegel_trg, trg_95 sur app_state, SECURITY DEFINER) : APRÈS
//  les gardes (trg_15…trg_20), si app_config.kv_spiegel[<domaine>] = 'an'
//  (éteint en prod : la clé app_config n'existe pas), la fonction kvs_<domaine>
//  recopie la valeur dans sa table (lohn_kv_eintraege, monatsabschluss_kv_eintraege,
//  antraege_kv_eintraege, kraftstoff_kv_eintraege, et la table monatsabschluesse
//  pour state:monatsabschluss). Les tables miroirs n'ont qu'une policy SELECT
//  app_state_lesbar(quelle) ; aucune fonction kvs_* n'est exécutable par
//  authenticated/anon.
//  Rejoué ici, miroirs ALLUMÉS pour les domaines de paie : lecture = celle de la
//  clé ; aucune écriture directe ; un geste refusé par une garde ne laisse rien
//  dans le miroir ; un geste accepté y entre tel quel (le miroir hérite des
//  fautes de la clé — a-1 — sans en ajouter) ; et, miroir allumé, la table
//  monatsabschluesse suit la réouverture (la faute b-3 n'existe que miroir éteint).
//  Convention : voir _lohn-srv-basis.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { ZU, OFFEN, SONST, FUEL, ABSCHLUSS, KONTEN_LSB, lohnWeltAufbauen, weltZuruecksetzen, versuch, lesen, KV_UPDATE, geschlossen, kopie } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const DOMAENEN = ["lohn", "lohnfreigabe", "lohnabschluss", "monatsabschluss", "sonstige_antraege", "fuelreq", "lohnkonfig", "bueroabschluss"];
const TAFELN = { "state:lohn": "lohn_kv_eintraege", "state:monatsabschluss": "monatsabschluss_kv_eintraege", "state:sonstige_antraege": "antraege_kv_eintraege", "state:fuelreq": "kraftstoff_kv_eintraege" };
const zeilen = async (tafel, quelle) => Number((await q(`select count(*)::int n from public.${tafel} where quelle = $1`, [quelle]))[0].n);

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value",
    [JSON.stringify(Object.fromEntries(DOMAENEN.map((d) => [d, "an"])))]);
  // le miroir naît à la première écriture : on rejoue le monde (clés réécrites, miroir allumé)
  await q("delete from public.app_state where key in ('state:lohn', 'state:monatsabschluss', 'state:sonstige_antraege', 'state:fuelreq')");
  await weltZuruecksetzen(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(e) miroirs de paie — rejoués", () => {
  it("le décor : la prod n'allume aucun miroir (app_config.kv_spiegel absente du dépôt) ; ici tous les domaines de paie sont allumés", async () => {
    for (const d of DOMAENEN) expect([d, (await q("select public.kv_spiegel_an($1) a", [d]))[0].a]).toEqual([d, true]);
    for (const [quelle, tafel] of Object.entries(TAFELN)) expect([quelle, (await zeilen(tafel, quelle)) > 0]).toEqual([quelle, true]);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = any($1)", [DOMAENEN]))[0].n).toBe(0);
  });

  it("aucune fonction de recopie (kvs_*, kv4_spiegeln) n'est exécutable par authenticated ou anon", async () => {
    const offen = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and (p.proname like 'kvs\\_%' or p.proname = 'kv4_spiegeln' or p.proname = 'kv_spiegel_trg')
        and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute'))`);
    expect(offen).toEqual([]);
  });

  it("lire un miroir = lire la clé : le MA ne voit aucune ligne de state:lohn ni de state:sonstige_antraege ; Lohn les voit", async () => {
    for (const r of ["ma", "ma2", "teamleiter", "verwaltung", "unterkunft"]) {
      expect([r, (await lesen(db, r, "select 1 from public.lohn_kv_eintraege where quelle = 'state:lohn'")).length]).toEqual([r, 0]);
      expect([r, (await lesen(db, r, "select 1 from public.antraege_kv_eintraege where quelle = 'state:sonstige_antraege'")).length]).toEqual([r, 0]);
      expect([r, (await lesen(db, r, "select 1 from public.monatsabschluss_kv_eintraege")).length]).toEqual([r, 0]);
    }
    expect((await lesen(db, "lohn", "select 1 from public.lohn_kv_eintraege where quelle = 'state:lohn'")).length).toBe(2);
  });

  it("personne n'écrit un miroir en direct (insert / update / delete : refus ou 0 ligne), Lohn compris", async () => {
    for (const r of Object.keys(KONTEN_LSB)) for (const tafel of Object.values(TAFELN)) {
      const ins = await versuch(db, r, `insert into public.${tafel} (quelle, teil, eintrag_id, daten) values ('state:lohn', '', 'faux', '{}'::jsonb) returning eintrag_id`);
      const upd = await versuch(db, r, `update public.${tafel} set daten = '{"faux":1}'::jsonb returning eintrag_id`);
      const del = await versuch(db, r, `delete from public.${tafel} returning eintrag_id`);
      expect([r, tafel, ins.startsWith("ok"), upd.startsWith("ok"), del.startsWith("ok")]).toEqual([r, tafel, false, false, false]);
    }
  }, 120000);

  it("un geste refusé par la garde de mois clos (Kraftstoff, Lohn) ne laisse rien dans le miroir", async () => {
    const vorher = await q("select eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = 'state:fuelreq' order by 1, 2::text");
    const neu = JSON.stringify({ ...FUEL, lohnabzuege: FUEL.lohnabzuege.map((a) => (a.id === "k1" ? { ...a, betrag: 1 } : a)) });
    expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", neu])).toBe("42501");
    expect(await q("select eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = 'state:fuelreq' order by 1, 2::text")).toEqual(vorher);
  }, 60000);

  it("un geste refusé faute de droit (le MA sur state:lohn) ne laisse rien dans le miroir", async () => {
    const vorher = await zeilen("lohn_kv_eintraege", "state:lohn");
    expect(await versuch(db, "ma", KV_UPDATE, ["state:lohn", "[]"])).toBe("0");
    expect(await zeilen("lohn_kv_eintraege", "state:lohn")).toBe(vorher);
  }, 60000);

  it("un geste accepté (coupe Vorschuss d'un mois clos, faute a-1) entre tel quel dans le miroir — il n'en ajoute aucune", async () => {
    const s = kopie(SONST); Object.assign(s.antraege[0], { status: "abgezogen", abzuege: [{ monat: ZU, betrag: 300 }], abzugMonat: ZU, abzugBetrag: 300 });
    const imSpiegel = await versuch(db, "lohn", KV_UPDATE, ["state:sonstige_antraege", JSON.stringify(s)], async () => {
      await db.exec("reset role");
      try { return (await q("select daten ->> 'abzugMonat' m from public.antraege_kv_eintraege where quelle = 'state:sonstige_antraege' and eintrag_id = 'v1'"))[0].m; }
      finally { await db.exec("set role authenticated"); }
    });
    expect(imSpiegel).toBe(ZU);
  }, 60000);

  it("miroir allumé : réouvrir par la clé rouvre aussi la table monatsabschluesse — le mois redevient ouvert pour les gardes", async () => {
    const s = kopie(ABSCHLUSS); s[ZU] = { status: "offen", wiedergeoeffnetVon: "Lena Lohn", wiedergeoeffnetGrund: "Korrektur" };
    const r = await versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", JSON.stringify(s)], async () => {
      await db.exec("reset role");
      try { return { tabelle: (await q("select status::text s from public.monatsabschluesse where kanal = 'baustelle' and monat = $1", [ZU]))[0].s, zu: await geschlossen(db, ZU) }; }
      finally { await db.exec("set role authenticated"); }
    });
    expect(r).toEqual({ tabelle: "offen", zu: false });
    expect(await geschlossen(db, ZU)).toBe(true);   // annulé : le monde reste clos
    expect(await geschlossen(db, OFFEN)).toBe(false);
  }, 60000);
});
