// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (b4) FAUTE b-3 corrigée derrière l'interrupteur
//  read_from["lohn.monat_schluessel_zuerst"] = 'ein' (20261111429944).
//
//  lohnmonat_geschlossen = table de reprise monatsabschluesse OU clé
//  state:monatsabschluss. Miroir éteint (prod), un mois rouvert par l'app (la
//  clé) reste clos pour les gardes serveur si la table dit « geschlossen ».
//  EIN : la clé fait foi dès qu'elle porte une entrée pour le mois ; la table
//  ne sert que de repli. AUS : la prod, résultat pour résultat.
//  Joué ici : AUS = constat (b-3 rouge, comme b-abschluss) ; EIN = mois rouvert
//  par la clé → ouvert, garde Kraftstoff passe ; mois clos par la clé → clos ;
//  mois absent de la clé et clos en table → clos (repli) ; demo: inchangé ;
//  la requête de comptage de la fiche (lue depuis la fiche, lecture seule,
//  aucun nom) ; rejeu, motif, notice ; retour AUS = constat. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ZU, OFFEN, FUEL, ABSCHLUSS, lohnWeltAufbauen, weltZuruecksetzen, versuch, KV_UPDATE, geschlossen, kopie } from "./_lohn-srv-basis.js";

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const MIG = path.resolve(__dirname, "../../../supabase/migrations/20261111429944_lohnmonat_geschlossen_schluessel_zuerst.sql");
const MIG_D6 = path.resolve(__dirname, "../../../supabase/migrations/20261107152900_lohndroits_d6_lohnabzug_monat_sperre.sql");
const FICHE = path.resolve(__dirname, "../../../docs/schalter/lohn-monat-schluessel-zuerst.md");
const EIN = `update public.app_config set value = value || '{"lohn.monat_schluessel_zuerst": "ein"}'::jsonb where key = 'read_from'`;
const AUS = `update public.app_config set value = value - 'lohn.monat_schluessel_zuerst' where key = 'read_from'`;
const AUG = "2026-08";   // clos en table, absent de la clé
const REFUS = "42501";
const MARKE = "/* 20261111429944 */ not public.lohnmonat_schluessel_spricht(p_monat, p_vor) and ";

const offenSchluessel = () => { const s = kopie(ABSCHLUSS); s[ZU] = { status: "offen", wiedergeoeffnetVon: "Lena Lohn", wiedergeoeffnetGrund: "Korrektur Kraftstoff" }; return JSON.stringify(s); };
const kraftKorrektur = () => JSON.stringify({ ...FUEL, lohnabzuege: FUEL.lohnabzuege.map((a) => (a.id === "k1" ? { ...a, betrag: 45 } : a)) });
// rouvrir par la clé (comme l'app), puis corriger la retenue Kraftstoff de septembre — même session Lohn, transaction annulée
const oeffnenUndKorrigieren = () => versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", offenSchluessel()], async () => {
  const zu = (await q("select public.lohnmonat_geschlossen($1, '') g", [ZU]))[0].g;
  let kraft;
  await db.exec("savepoint k");
  try { kraft = `ok:${(await q(KV_UPDATE, ["state:fuelreq", kraftKorrektur()])).length}`; }
  catch (e) { await db.exec("rollback to savepoint k"); kraft = e.code; }
  return { zu, kraft };
});
const KONSTAT = { zu: true, kraft: REFUS };
const KORRIGIERT = { zu: false, kraft: "ok:1" };

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q("insert into public.monatsabschluesse (kanal, monat, status) values ('baustelle', $1, 'geschlossen') on conflict (kanal, monat) do update set status = 'geschlossen'", [AUG]);
  await q("insert into public.app_state (key, value, version) values ('demo:state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ABSCHLUSS)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(b4) lohnmonat_geschlossen — la clé d'abord (interrupteur lohn.monat_schluessel_zuerst)", () => {
  it("la greffe : une seule marque, le corps de 20261107152900 plus la condition, rien d'autre ; droits inchangés", async () => {
    const src = (await q("select prosrc from pg_proc where oid = 'public.lohnmonat_geschlossen(text, text)'::regprocedure"))[0].prosrc;
    expect(src.split("/* 20261111429944 */").length - 1).toBe(1);
    const d6 = fs.readFileSync(MIG_D6, "utf8");
    const roh = d6.slice(d6.indexOf("as $$", d6.indexOf("function public.lohnmonat_geschlossen")) + 5, d6.indexOf("$$;", d6.indexOf("function public.lohnmonat_geschlossen")));
    expect(src.replace(MARKE, "")).toBe(roh);
    const r = (await q(`select has_function_privilege('authenticated', 'public.lohnmonat_geschlossen(text, text)', 'execute') g_auth,
      has_function_privilege('anon', 'public.lohnmonat_geschlossen(text, text)', 'execute') g_anon,
      has_function_privilege('authenticated', 'public.lohnmonat_schluessel_spricht(text, text)', 'execute') s_auth,
      has_function_privilege('anon', 'public.lohnmonat_schluessel_spricht(text, text)', 'execute') s_anon,
      (select prosecdef from pg_proc where oid = 'public.lohnmonat_schluessel_spricht(text, text)'::regprocedure) s_def,
      (select proconfig from pg_proc where oid = 'public.lohnmonat_schluessel_spricht(text, text)'::regprocedure) s_cfg`))[0];
    expect(r).toEqual({ g_auth: true, g_anon: false, s_auth: false, s_anon: false, s_def: true, s_cfg: ["search_path=public, pg_temp"] });
  });

  it("AUS = la prod : résultat pour résultat le corps de 20261107152900, sur toute la grille clé × table × monde", async () => {
    await q(AUS);
    const alt = `select coalesce($1::text, '') ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and (
      (coalesce($2::text, '') = '' and exists (select 1 from public.monatsabschluesse ma where ma.kanal = 'baustelle' and ma.monat = $1 and ma.status = 'geschlossen'))
      or exists (select 1 from public.app_state a where a.key = coalesce($2::text, '') || 'state:monatsabschluss' and a.value ~ '^\\s*\\{' and a.value::jsonb -> $1 ->> 'status' = 'geschlossen')) g`;
    const schluessel = [ABSCHLUSS, JSON.parse(offenSchluessel()), {}, { [ZU]: {} }, { [ZU]: { status: 7 } }];
    let n = 0;
    for (const s of schluessel) {
      await q("update public.app_state set value = $1 where key in ('state:monatsabschluss', 'demo:state:monatsabschluss')", [JSON.stringify(s)]);
      for (const m of [ZU, OFFEN, AUG, "2026-13", "", null]) for (const v of ["", "demo:", null]) {
        const ist = (await q("select public.lohnmonat_geschlossen($1, $2) g", [m, v]))[0].g;
        expect([JSON.stringify(s), m, v, ist]).toEqual([JSON.stringify(s), m, v, (await q(alt, [m, v]))[0].g]);
        n++;
      }
    }
    expect(n).toBe(90);
    await weltZuruecksetzen(db);
    await q("update public.app_state set value = $1 where key = 'demo:state:monatsabschluss'", [JSON.stringify(ABSCHLUSS)]);
  }, 60000);

  it("AUS · constat b-3 : rouvert par la clé, septembre reste CLOS ; la garde Kraftstoff refuse la correction", async () => {
    await q(AUS);
    expect(await oeffnenUndKorrigieren()).toEqual(KONSTAT);
  }, 60000);

  describe("EIN", () => {
    beforeAll(async () => { await q(EIN); });
    afterAll(async () => { await q(AUS); });

    it("mois rouvert par la clé (table « geschlossen ») → OUVERT pour les gardes ; la correction Kraftstoff passe", async () => {
      expect(await oeffnenUndKorrigieren()).toEqual(KORRIGIERT);
      expect(await geschlossen(db, ZU)).toBe(true);   // annulé : le monde reste clos
    }, 60000);

    it("mois clos par la clé → CLOS ; la garde Kraftstoff refuse comme avant", async () => {
      expect(await geschlossen(db, ZU)).toBe(true);
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", kraftKorrektur()])).toBe(REFUS);
    }, 60000);

    it("mois clos par la clé, ouvert (ou absent) en table → CLOS", async () => {
      const s = kopie(ABSCHLUSS); s[OFFEN] = { status: "geschlossen" };
      const zu = await versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", JSON.stringify(s)], async () => (await q("select public.lohnmonat_geschlossen($1, '') g", [OFFEN]))[0].g);
      expect(zu).toBe(true);
    }, 60000);

    it("mois ABSENT de la clé, clos en table → CLOS (repli) ; une retenue Kraftstoff d'août est refusée", async () => {
      expect(await geschlossen(db, AUG)).toBe(true);
      const neu = JSON.stringify({ ...FUEL, lohnabzuege: [...FUEL.lohnabzuege, { id: "k2", maId: "anna-a", monat: AUG, betrag: 10 }] });
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", neu])).toBe(REFUS);
      // une entrée sans statut ne dit rien : repli sur la table
      const s = kopie(ABSCHLUSS); s[AUG] = { notiz: "x" };
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:monatsabschluss", JSON.stringify(s)], async () => (await q("select public.lohnmonat_geschlossen($1, '') g", [AUG]))[0].g)).toBe(true);
    }, 60000);

    it("témoin : le mois ouvert partout reste ouvert, la retenue d'octobre se corrige", async () => {
      expect(await geschlossen(db, OFFEN)).toBe(false);
      const neu = JSON.stringify({ ...FUEL, lohnabzuege: FUEL.lohnabzuege.map((a) => (a.id === "k0" ? { ...a, betrag: 25 } : a)) });
      expect(await versuch(db, "lohn", KV_UPDATE, ["state:fuelreq", neu])).toBe("ok:1");
    }, 60000);

    it("demo: : jugé par sa clé seule, comme sous AUS (la table ne compte pas)", async () => {
      const demo = async () => [(await q("select public.lohnmonat_geschlossen($1, 'demo:') g", [ZU]))[0].g, (await q("select public.lohnmonat_geschlossen($1, 'demo:') g", [AUG]))[0].g];
      const ein = await demo();
      await q(AUS); const aus = await demo(); await q(EIN);
      expect(ein).toEqual([true, false]);
      expect(ein).toEqual(aus);
      await q("update public.app_state set value = $1 where key = 'demo:state:monatsabschluss'", [offenSchluessel()]);
      expect(await demo()).toEqual([false, false]);
      await q("update public.app_state set value = $1 where key = 'demo:state:monatsabschluss'", [JSON.stringify(ABSCHLUSS)]);
    }, 60000);
  });

  it("la requête de comptage de la fiche : lecture seule, aucun nom, accord / table clos-clé ouvert / absent, miroir et interrupteur", async () => {
    const md = fs.readFileSync(FICHE, "utf8");
    const block = md.slice(md.indexOf("<!-- zaehlung:anfang -->"), md.indexOf("<!-- zaehlung:ende -->"));
    const sql = block.slice(block.indexOf("```sql") + 6, block.lastIndexOf("```"));
    expect(sql).toMatch(/^\s*begin transaction read only;/);
    expect(sql).toMatch(/rollback;\s*$/);
    expect(sql).not.toMatch(/geschlossen_von|wiedergeoeffnet_von|notiz|daten/);
    // état mesuré : septembre rouvert par la clé (table encore « geschlossen »), août en table seule
    await q("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [offenSchluessel()]);
    const res = (await db.exec(sql)).filter((r) => r.fields && r.fields.length);
    expect(res.length).toBe(3);
    expect(res[0].rows).toEqual([
      { kanal: "baustelle", monat: AUG, status: "geschlossen", n: 1 },
      { kanal: "baustelle", monat: ZU, status: "geschlossen", n: 1 },
    ]);
    expect(res[1].rows).toEqual([
      { monat: AUG, t_status: "geschlossen", k_status: null, vergleich: "mois absent de la clé" },
      { monat: ZU, t_status: "geschlossen", k_status: "offen", vergleich: "table clos-clé ouvert" },
      { monat: OFFEN, t_status: null, k_status: "offen", vergleich: "mois absent de la table" },
    ]);
    expect(res[2].rows).toEqual([{ miroir_monatsabschluss: "(absent)", miroir_an: false, schluessel_zuerst: "(absent)" }]);
    // la clé referme septembre : accord
    await weltZuruecksetzen(db);
    const r2 = (await db.exec(sql)).filter((r) => r.fields && r.fields.length);
    expect(r2[1].rows.find((r) => r.monat === ZU).vergleich).toBe("accord");
    // la transaction de la fiche est en lecture seule : une écriture y est refusée
    await expect(db.exec("begin transaction read only; update public.monatsabschluesse set notiz = 'x'; rollback;")).rejects.toThrow(/read-only/);
    await db.exec("rollback");
  }, 60000);

  it("rejeu : la migration rejouée ne regreffe pas ; motif absent → P0001, rien changé ; fonction absente → notice", async () => {
    const vor = (await q("select pg_get_functiondef('public.lohnmonat_geschlossen(text, text)'::regprocedure) d"))[0].d;
    await db.exec(fs.readFileSync(MIG, "utf8"));
    await db.exec(fs.readFileSync(MIG, "utf8"));
    expect((await q("select pg_get_functiondef('public.lohnmonat_geschlossen(text, text)'::regprocedure) d"))[0].d).toBe(vor);
    // motif absent (corps sans la marque ni la ligne de la table)
    await db.exec("begin");
    await db.exec("create or replace function public.lohnmonat_geschlossen(p_monat text, p_vor text default '') returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $$ select false $$");
    await db.exec("savepoint m");
    let code = null;
    try { await db.exec(fs.readFileSync(MIG, "utf8")); } catch (e) { code = e.code; await db.exec("rollback to savepoint m"); }
    expect(code).toBe("P0001");
    expect((await q("select prosrc from pg_proc where oid = 'public.lohnmonat_geschlossen(text, text)'::regprocedure"))[0].prosrc.trim()).toBe("select false");
    await db.exec("rollback");
    // fonction absente : notice, pas d'erreur
    await db.exec("begin");
    await db.exec("drop function public.lohnmonat_geschlossen(text, text)");
    await expect(db.exec(fs.readFileSync(MIG, "utf8"))).resolves.toBeTruthy();
    expect((await q("select to_regprocedure('public.lohnmonat_geschlossen(text, text)') r"))[0].r).toBe(null);
    await db.exec("rollback");
    expect((await q("select pg_get_functiondef('public.lohnmonat_geschlossen(text, text)'::regprocedure) d"))[0].d).toBe(vor);
  }, 60000);

  it("retour AUS (après EIN) = constat de la prod", async () => {
    await q(EIN);
    expect(await oeffnenUndKorrigieren()).toEqual(KORRIGIERT);
    await q(AUS);
    expect(await oeffnenUndKorrigieren()).toEqual(KONSTAT);
  }, 60000);
});
