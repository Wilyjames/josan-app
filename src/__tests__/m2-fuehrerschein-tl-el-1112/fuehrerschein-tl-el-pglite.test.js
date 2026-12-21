// =============================================================================
// v4 (M2.s-wagons37a, 13.11.2026) : banc repris de la v3 20261112431500 ; la migration testée est la v4
//   (MIGRATION_V4 ci-dessous) : droits AMORCÉS par 13 lignes, plus aucune règle par nom de rôle (⑧).
// M2.chef-serveur-2 · 12.11.2026 — banc de 20261112431500 (FUITE DES PERMIS :
// TL et EL voient classe et validité, sans numéro ni coûts — décision du
// propriétaire). Monde : toutes les migrations + droits rollenrechte-produktion
// (src/__tests__/audit-droits/_welt.js). Données FICTIVES ; « zora-z » est un
// tiers, « anna-a » le MA du monde.
// ROUGE sans la migration ; VERT avec. AUS (Standard) = aujourd'hui, prouvé.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../audit-droits/_welt.js";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
// v4 : la migration 20261113432600 (numéro d'A.mig) ; son amorçage ① est rejoué après _welt.
const MIGRATION_V4 = fs.readdirSync(path.resolve("supabase/migrations")).filter((f) => /_m2_fuhrpark_fuehrerschein_tl_el_v4\.sql$/.test(f));
const AMORCE = (() => {
  const s = fs.readFileSync(path.resolve("supabase/migrations", MIGRATION_V4[0]), "utf8");
  const a = s.indexOf("insert into public.role_permissions (rolle, permission) values"), b = s.indexOf("-- fin de l'amorçage ①");
  return a >= 0 && b > a ? s.slice(a, b) : null;
})();

const NR = "FIKTIV-NR-ZORA-9";
const EIGEN = "FIKTIV-NR-ANNA-1";
const ZORA = "11111111-1111-4111-8111-111111111111";
const WERT = {
  fahrzeuge: [{ id: "f1", kennzeichen: "X-FIKTIV-1" }],
  zuordnungen: [],
  fuehrerscheine: {
    "zora-z": { nummer: NR, klasse: "C", gueltigBis: "2027-03-01", geprueftAm: "2026-10-01" },
    "anna-a": { nummer: EIGEN, klasse: "B", gueltigBis: "2028-01-01" },
  },
  kfzKosten: [{ id: "k1", fahrzeugId: "f1", betrag: 123.45 }],
  versicherungen: [{ id: "v1", fahrzeugId: "f1", versicherungsnummer: "VS-FIKTIV-1", beitrag: 812.5, beitragBisJanuar: 120 }],
  ereignisse: [{ id: "e1", fahrzeugId: "f1", typ: "schaden", kosten: 450 }],
  fahrzeugAnfragen: [{ id: "a1" }],
};
const TL_EL = ["teamleiter", "einsatzleiter"];
const VOLL = ["master", "chefin", "fahrgemeinschaft", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "qm"];
const NUR_DISPO = ["unterkunft", "statistiker", "projektmanager", "material", "lnb"];
const TEILE = ["kfzKosten", "versicherungen", "ereignisse", "fahrzeugAnfragen", "fahrzeuge", "zuordnungen"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null
    ? `update public.app_config set value = value - 'fuhrpark:fuehrerschein_tl_el' where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_tl_el', $1::text) where key = 'read_from'`,
    wert == null ? [] : [wert]);
  return (await q(`select public.fuhrpark_fs_anwenden() r`))[0].r;
};
// A.mig (c) : l'empreinte de TOUT ce que la bascule peut toucher, tabellen_klassen comprise
const abdruck = async () => (await q(`select md5(
    coalesce((select row_to_json(lm)::text from public.app_state_lesematrix lm where lm.grundschluessel = 'state:fuhrpark'), '-')
 || coalesce((select row_to_json(es)::text from public.app_state_eigen_spec es where es.grundschluessel = 'state:fuhrpark'), '-')
 || coalesce((select string_agg(row_to_json(k)::text, '|' order by k.tabelle) from public.tabellen_klassen k), '-')) m`))[0].m;
const stand = async () => ({
  perm: (await q(`select permission from public.app_state_lesematrix where grundschluessel = 'state:fuhrpark'`))[0].permission,
  dispo: (await q(`select spec -> 'dispo' d from public.app_state_eigen_spec where grundschluessel = 'state:fuhrpark'`))[0].d,
});
const wertSetzen = () => q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT)]);
const gespeichert = async () => JSON.parse((await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`))[0].v);
const direkt = (wer) => als(db, wer, async () => {
  const r = await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`);
  return r.length ? JSON.parse(r[0].v) : null;
});
const eigen = (wer) => als(db, wer, async () => {
  const r = (await q(`select public.app_state_eigen_lesen('state:fuhrpark') r`))[0].r;
  return r && r.value ? JSON.parse(r.value) : null;
});
// ce que voit l'écran : la ligne si elle est lisible, sinon la part
const sicht = async (wer) => (await direkt(wer)) ?? (await eigen(wer));
const tabelle = (wer, sql) => als(db, wer, async () => (await q(sql)).length);
const eigenSchreiben = (wer, wert) => als(db, wer, async () => {
  const ver = (await q(`select version from public.app_state where key = 'state:fuhrpark'`))[0]?.version ?? null;
  try { await q(`select public.app_state_eigen_schreiben('state:fuhrpark', $1, $2)`, [JSON.stringify(wert), ver]); return "ok"; }
  catch (e) { return "refus:" + (e.code || "?"); }
});
const schreibbar = (wer) => als(db, wer, async () => (await q(`select coalesce(public.app_state_schreibbar('state:fuhrpark'), false) s`))[0].s);

async function zeileEinfuegen(tabelle, werte) {
  const cols = await q(`select column_name c, data_type t, is_nullable n, column_default d from information_schema.columns
                         where table_schema = 'public' and table_name = $1 order by ordinal_position`, [tabelle]);
  const namen = [], ausdr = [];
  for (const k of cols) {
    if (k.c in werte) { namen.push(k.c); ausdr.push(werte[k.c]); continue; }
    if (k.n === "YES" || k.d != null) continue;
    namen.push(k.c);
    ausdr.push(k.t === "uuid" ? "gen_random_uuid()" : /int|numeric|double|real/.test(k.t) ? "1"
      : k.t === "date" ? "'2026-11-01'" : k.t === "boolean" ? "false" : /timestamp/.test(k.t) ? "now()"
      : /json/.test(k.t) ? "'{}'" : "'fiktiv'");
  }
  await db.exec(`insert into public.${tabelle} (${namen.join(",")}) values (${ausdr.join(",")})`);
}

describe("20261113432600 (v4 de 431500) · permis : TL et EL voient classe et validité, sans numéro ni coûts", () => {
  let vorher, ausSicht, abdruckVorher;
  beforeAll(async () => {
    db = await weltAufbauen();
    // _welt remplace role_permissions APRÈS les migrations : l'amorçage ① de la v4 (donnée) est rejoué tel quel
    if (AMORCE) await db.exec(AMORCE);
    await wertSetzen();
    await db.exec("set session_replication_role = replica");
    await db.exec(`insert into public.fuehrerscheine (mitarbeiter_id, nummer, klasse, gueltig_bis) values
      ('${ZORA}', '${NR}', 'C', '2027-03-01')`);
    await zeileEinfuegen("fahrzeug_kosten", {});
    await db.exec("set session_replication_role = origin");
    vorher = await stand();
    abdruckVorher = await abdruck().catch(() => null);
    ausSicht = {};
    for (const wer of [...TL_EL, ...VOLL, ...NUR_DISPO]) ausSicht[wer] = await sicht(wer);
  }, 600000);

  it("① AUS (Standard) : lesematrix et part dispo d'aujourd'hui ; TL et EL lisent encore numéro et coûts (la fuite, mesurée)", async () => {
    expect(await schalter(null)).toBe("aus");
    expect(await stand()).toEqual(vorher);
    expect(vorher.perm).toBe("fuhrpark.daten_lesen|schreiben.abschluss");
    for (const wer of TL_EL) {
      const v = await direkt(wer);
      expect(v.fuehrerscheine["zora-z"].nummer, wer).toBe(NR);
      expect(v.kfzKosten, wer).toEqual(WERT.kfzKosten);
      expect(await tabelle(wer, `select 1 from public.fuehrerscheine`), wer).toBe(1);
      expect(await tabelle(wer, `select 1 from public.fahrzeug_kosten`), wer).toBe(1);
    }
  });

  it("② droits neufs : voll_lesen et kosten_lesen ne vont jamais à teamleiter ni einsatzleiter", async () => {
    const r = await q(`select rolle::text r, permission p from public.role_permissions where permission in ('fuhrpark.voll_lesen', 'fuhrpark.kosten_lesen')`);
    expect(r.some((x) => ["teamleiter", "einsatzleiter"].includes(x.r))).toBe(false);
    const voll = r.filter((x) => x.p === "fuhrpark.voll_lesen").map((x) => x.r).sort();
    expect(voll).toEqual(["administrator", "fahrgemeinschaft", "fuhrpark", "geschaeftsfuehrung", "kraftstoff", "lohn", "qualitaetsmanagement", "verwaltung"]);
  });

  it("③ AN : TL et EL ne lisent plus la ligne ; leur part porte classe et validité, numéro « ••• », sans kfzKosten ; tout le reste demeure", async () => {
    expect(await schalter("an")).toBe("an");
    for (const wer of TL_EL) {
      expect(await direkt(wer), wer).toBeNull();
      const v = await eigen(wer);
      const z = v.fuehrerscheine["zora-z"];
      expect(z.nummer, wer).toBe("•••");
      expect(z.klasse, wer).toBe("C");
      expect(z.gueltigBis, wer).toBe("2027-03-01");
      expect(JSON.stringify(v), wer).not.toContain(NR);
      expect(v.kfzKosten, wer).toBeUndefined();
      for (const t of ["fahrzeugAnfragen", "fahrzeuge", "zuordnungen"]) {
        expect(v[t], `${wer} ${t}`).toEqual(WERT[t]);
      }
      // la prime est un coût (M2 16:20Z) : l'assurance reste, sans beitrag ni beitragBisJanuar
      expect(v.versicherungen, `${wer} versicherungen`).toEqual([{ id: "v1", fahrzeugId: "f1", versicherungsnummer: "VS-FIKTIV-1" }]);
      // le coût d'un événement aussi (M2 16:31Z) : l'événement reste, sans kosten
      expect(v.ereignisse, `${wer} ereignisse`).toEqual([{ id: "e1", fahrzeugId: "f1", typ: "schaden" }]);
    }
  });

  it("③ bis AN : les 8 lecteurs « voll » sont inchangés (ligne entière, numéro, coûts)", async () => {
    for (const wer of VOLL) {
      const v = await direkt(wer);
      expect(v, wer).toEqual(WERT);
    }
  });

  it("③ ter AN : les 5 profils « dispo » ne voient plus le numéro ; chaque autre partie est présente ou absente comme sous AUS", async () => {
    for (const wer of NUR_DISPO) {
      const v = await eigen(wer);
      expect(v.fuehrerscheine["zora-z"].nummer, wer).toBe("•••");
      expect(v.fuehrerscheine["zora-z"].klasse, wer).toBe("C");
      for (const t of TEILE) expect(t in v, `${wer} ${t}`).toBe(t in ausSicht[wer]);
      // qui voit les assurances sous AUS les voit encore ; la prime ne reste qu'à qui a les coûts (statistiker)
      for (const [teil, feld] of [["versicherungen", "beitrag"], ["ereignisse", "kosten"]]) if (v[teil]) {
        const hatKosten = (await q(`select 1 from public.role_permissions where rolle::text = $1 and permission = 'fuhrpark.kosten_lesen'`, [wer === "statistiker" ? "statistiker" : wer])).length > 0;
        expect(feld in v[teil][0], `${wer} ${teil}.${feld}`).toBe(hatKosten);
      }
    }
  });

  it("③ quater AN : le MA lit son permis en clair, jamais celui d'un tiers", async () => {
    const v = await eigen("ma");
    expect(JSON.stringify(v || {})).not.toContain(NR);
    expect(JSON.stringify(v || {})).toContain(EIGEN);
  });

  it("④ AN : tables — TL et EL ni permis d'autrui ni coûts ; fuehrerscheine_planung leur rend classe et validité ; voll et statistiker gardent", async () => {
    for (const wer of TL_EL) {
      expect(await tabelle(wer, `select 1 from public.fuehrerscheine`), wer).toBe(0);
      expect(await tabelle(wer, `select 1 from public.fahrzeug_kosten`), wer).toBe(0);
      const p = await als(db, wer, async () => q(`select * from public.fuehrerscheine_planung()`));
      expect(p, wer).toEqual([{ mitarbeiter_id: ZORA, klasse: "C", gueltig_bis: expect.anything() }]);
      expect(Object.keys(p[0]).sort(), wer).toEqual(["gueltig_bis", "klasse", "mitarbeiter_id"]);
    }
    for (const wer of ["fuhrpark", "chefin", "verwaltung"]) {
      expect(await tabelle(wer, `select 1 from public.fuehrerscheine`), wer).toBe(1);
      expect(await tabelle(wer, `select 1 from public.fahrzeug_kosten`), wer).toBe(1);
    }
    expect(await tabelle("statistiker", `select 1 from public.fahrzeug_kosten`)).toBe(1);
    expect(await tabelle("ma", `select 1 from public.fuehrerscheine`)).toBe(0);
  });

  it("⑤ AN : TL et EL écrivent par leur part (geste gardé) ; numéros et coûts restent ; les changer ou en ajouter est refusé", async () => {
    for (const wer of TL_EL) {
      await schalter(null);
      const ausDarf = await schreibbar(wer);
      await schalter("an"); await wertSetzen();
      const gelesen = await eigen(wer);
      const mehr = structuredClone(gelesen); mehr.fahrzeuge.push({ id: "f2", kennzeichen: "X-FIKTIV-2" });
      const r = await eigenSchreiben(wer, mehr);
      expect(r, `${wer} (schreibbar sous AUS : ${ausDarf})`).toBe(ausDarf ? "ok" : r);
      if (ausDarf) {
        const g = await gespeichert();
        expect(g.fahrzeuge.map((f) => f.id), wer).toEqual(["f1", "f2"]);
        expect(g.fuehrerscheine["zora-z"].nummer, wer).toBe(NR);
        expect(g.kfzKosten, wer).toEqual(WERT.kfzKosten);
        expect(g.versicherungen, wer).toEqual(WERT.versicherungen);
        expect(g.ereignisse, wer).toEqual(WERT.ereignisse);
      }
      await wertSetzen();
      const falsch = structuredClone(await eigen(wer)); falsch.fuehrerscheine["zora-z"].nummer = "FALSCH-0";
      expect(await eigenSchreiben(wer, falsch), `${wer} change le numéro`).toMatch(/^refus/);
      const neu = structuredClone(await eigen(wer)); neu.fuehrerscheine["neu-n"] = { nummer: "FIKTIV-NEU", klasse: "B" };
      expect(await eigenSchreiben(wer, neu), `${wer} ajoute un numéro`).toMatch(/^refus/);
      const kost = structuredClone(await eigen(wer)); kost.kfzKosten = [{ id: "k9", betrag: 1 }];
      expect(await eigenSchreiben(wer, kost), `${wer} écrit des coûts`).toMatch(/^refus/);
      const praemie = structuredClone(await eigen(wer)); praemie.versicherungen[0].beitrag = 1;
      expect(await eigenSchreiben(wer, praemie), `${wer} écrit une prime`).toMatch(/^refus/);
      const neuV = structuredClone(await eigen(wer)); neuV.versicherungen.push({ id: "v9", beitrag: 50 });
      expect(await eigenSchreiben(wer, neuV), `${wer} ajoute une prime`).toMatch(/^refus/);
      const ek = structuredClone(await eigen(wer)); ek.ereignisse[0].kosten = 1;
      expect(await eigenSchreiben(wer, ek), `${wer} écrit le coût d'un événement`).toMatch(/^refus/);
      const neuE = structuredClone(await eigen(wer)); neuE.ereignisse.push({ id: "e9", typ: "schaden", kosten: 99 });
      expect(await eigenSchreiben(wer, neuE), `${wer} ajoute un événement chiffré`).toMatch(/^refus/);
      const neuE0 = structuredClone(await eigen(wer)); neuE0.ereignisse.push({ id: "e8", fahrzeugId: "f1", typ: "wartung" });
      expect(await eigenSchreiben(wer, neuE0), `${wer} ajoute un événement sans coût`).toBe("ok");
      await wertSetzen();
      expect((await gespeichert()).versicherungen, wer).toEqual(WERT.versicherungen);
      expect((await gespeichert()).fuehrerscheine["zora-z"].nummer, wer).toBe(NR);
    }
  });

  it("⑥ retour AUS : lesematrix et part dispo EXACTEMENT celles d'avant ; TL relit la ligne ; AN deux fois = même état", async () => {
    await schalter("an"); const a1 = await stand(); await schalter("an");
    expect(await stand()).toEqual(a1);
    expect(await schalter("aus")).toBe("aus");
    expect(await stand()).toEqual(vorher);
    expect(await schalter(null)).toBe("aus");
    expect(await stand()).toEqual(vorher);
    // A.mig (c) : md5 avant / après un aller-retour AN → AUS, tabellen_klassen comprise
    expect(await abdruck()).toBe(abdruckVorher);
    const kl = await q(`select klasse from public.tabellen_klassen where tabelle = 'fuhrpark_fs_vorher'`);
    expect(kl).toEqual([{ klasse: "system" }]);
    await wertSetzen();
    expect((await direkt("teamleiter")).fuehrerscheine["zora-z"].nummer).toBe(NR);
  });

  it("⑦ bis A.mig (b) : anon n'exécute AUCUNE fonction neuve — appel réel → 42501", async () => {
    const aufrufe = ["fuhrpark_fs_an()", "fuhrpark_fs_kostenfelder()",
      "app_state_fuhrpark_dispo_sicht(null::jsonb)", "app_state_fuhrpark_garde(null::jsonb, null::jsonb)",
      "fuhrpark_fs_anwenden()", "fuhrpark_fs_voll()", "fuhrpark_fs_kosten()", "fuehrerscheine_planung()"];
    for (const a of aufrufe) {
      await db.exec("set role anon");
      let code = "ok";
      try { await db.query(`select public.${a}`); } catch (e) { code = e.code; } finally { await db.exec("reset role"); }
      expect(code, a).toBe("42501");
    }
    for (const r of ["anon", "authenticated"]) {
      expect((await q(`select has_function_privilege($1, 'public.fuhrpark_fs_an()', 'execute') ok`, [r]))[0].ok, `${r} fuhrpark_fs_an`).toBe(false);
    }
  });

  it("⑦ droits des fonctions : anwenden, garde, sicht hors de portée des sessions ; voll, kosten, planung pour authenticated", async () => {
    const zu = ["fuhrpark_fs_anwenden()", "fuhrpark_fs_kostenfelder()", "app_state_fuhrpark_garde(jsonb, jsonb)", "app_state_fuhrpark_dispo_sicht(jsonb)"];
    const auf = ["fuhrpark_fs_voll()", "fuhrpark_fs_kosten()", "fuehrerscheine_planung()"];
    for (const f of zu) for (const r of ["authenticated", "anon"]) {
      expect((await q(`select has_function_privilege($1, $2, 'execute') ok`, [r, "public." + f]))[0].ok, `${r} ${f}`).toBe(false);
    }
    for (const f of auf) {
      expect((await q(`select has_function_privilege('authenticated', $1, 'execute') ok`, ["public." + f]))[0].ok, f).toBe(true);
      expect((await q(`select has_function_privilege('anon', $1, 'execute') ok`, ["public." + f]))[0].ok, f).toBe(false);
    }
  });

  it("⑧ v4 : la migration est unique, son amorçage = les 13 lignes de la fiche, et fuhrpark_fs_rechte_ergaenzen (v3) n'existe pas", async () => {
    expect(MIGRATION_V4.length).toBe(1);
    expect(AMORCE).not.toBe(null);
    const r = await q(`select rolle::text r, permission p from public.role_permissions where permission in ('fuhrpark.voll_lesen', 'fuhrpark.kosten_lesen') order by 2, 1`);
    expect(r.length).toBe(13);
    expect(r.filter((x) => x.p === "fuhrpark.kosten_lesen").map((x) => x.r)).toEqual(["administrator", "geschaeftsfuehrung", "projektmanager", "qualitaetsmanagement", "statistiker"]);
    expect((await q(`select count(*)::int n from pg_proc where proname = 'fuhrpark_fs_rechte_ergaenzen'`))[0].n).toBe(0);
    const src = fs.readFileSync(path.resolve("supabase/migrations", MIGRATION_V4[0]), "utf8");
    expect(/'teamleiter'|'einsatzleiter'/.test(src)).toBe(false);
  });

  it("⑧ bis v4 : l'interrupteur ne touche JAMAIS role_permissions ; un droit donné par l'éditeur (daten_lesen au teamleiter) reste tel quel, sans règle par nom", async () => {
    const rp = async () => (await q(`select rolle::text || ':' || permission x from public.role_permissions order by 1`)).map((z) => z.x);
    const avant = await rp();
    await schalter("an"); expect(await rp()).toEqual(avant);
    await schalter("aus"); expect(await rp()).toEqual(avant);
    await q(`insert into public.role_permissions (rolle, permission) values ('teamleiter', 'fuhrpark.voll_lesen') on conflict do nothing`);
    const mit = await rp();
    await schalter("an"); expect(await rp()).toEqual(mit);
    await schalter(null); expect(await rp()).toEqual(mit);
    await q(`delete from public.role_permissions where rolle = 'teamleiter' and permission = 'fuhrpark.voll_lesen'`);
    expect(await rp()).toEqual(avant);
    expect(await stand()).toEqual(vorher);
  });
});
