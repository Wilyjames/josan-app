// ============================================================
//  V5.f (16.11.2026, DIAG, R9) — CÔTÉ SERVEUR, carte ENTIÈRE (V4 → V5).
//  Monde : toutes les migrations du gel, seed, droits de PRODUCTION, 15 Dispo +
//  2 MA (m2-zero-lohn-srv/_lohn-srv-basis.js). DONNÉES INVENTÉES.
//  ① 30 des 165 clés sont lues par le serveur (fonctions SQL, edge notify) :
//     chaque porte passe de FAUX à VRAI, et chaque lecteur compare à la valeur
//     posée (« an » ou « ein ») — aucune clé posée avec la mauvaise valeur.
//  ② LA POSE ÉCRIT : les triggers d'app_config (notation) modifient
//     app_state_eigen_spec (state:notation : la part « dispo » perd 10 chemins)
//     et ajoutent 10 lignes à e7_432970_zusatz ; plus la trace d'audit. Rien
//     d'autre. Le retour (carte V4) rend la spec d'avant.
//  ③ Verdicts lesbar/schreibbar, 17 profils : SEUL changement, les 15 Dispo ne
//     lisent plus la ligne ENTIÈRE de state:fileindex (écriture gardée) ;
//     R9 : ils lisent leur PART par app_state_eigen_lesen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { DA, KARTEN, karteSetzen, V5_KLEFS } from "./_karte.js";
import { lohnWeltAufbauen, KONTEN_LSB } from "../m2-zero-lohn-srv/_lohn-srv-basis.js";

const WARUM = "V5F_KARTEN absent (dossier des cartes cibles V4/V5) : banc sauté, aucun vert inventé";
//  Les portes sans argument (lues en postgres).
const PORTEN = {
  "app_state.datei_waise_eng": "app_state_datei_waise_an()", "app_state.fileindex_dispo_eng": "app_state_fileindex_dispo_an()",
  "backfill:nur_leere": "backfill_nur_leere_an()", "d8:buero_zeilen": "d8_buero_zeilen()", "d8:ohne_zuweisungen": "d8_ohne_zuweisungen()",
  "d8:zuweisungen_zu": "d8_zuweisungen_zu()", "datei:eigene_mit_rolle": "app_state_a20_an()", "db:pflichten": "db_pflichten_an()",
  "konto.eine_fiche_ein_konto": "g38_eine_fiche_ein_konto_ein()", "plan:sicht_pro_zelle": "plan_sicht_pro_zelle_an()",
  "planung:nur_schreiben_plan": "plan_nur_schreiben_plan_an()", "kraftstoff:rueckzahlung_nur_genehmigt": "app_state_schalter_an('kraftstoff:rueckzahlung_nur_genehmigt')",
};
//  Les 30 clés V5 que le serveur nomme (fonctions vivantes du gel ou edge).
export const SERVER_KLEFS = ["app_state.datei_waise_eng", "app_state.fileindex_dispo_eng", "backfill:nur_leere", "chat:alle_entfernen_leitung",
  "d8:buero_zeilen", "d8:ohne_zuweisungen", "d8:zuweisungen_zu", "datei:eigene_mit_rolle", "db:pflichten", "fuhrpark:schaden_jedes_fahrzeug",
  "fuhrpark:team_sicht", "konto.eine_fiche_ein_konto", "kraftstoff:anfrage_korrektur", "kraftstoff:rueckzahlung_nur_genehmigt", "ma:meine_dokumente",
  "ma:schichten_nur_versendet", "ma:wa_ohne_verbergen", "material.ma_verlust_melden", "notation:dispo_ohne_stellungnahme", "notation:dispo_zusammenfassung",
  "plan:sicht_pro_zelle", "planung:nur_schreiben_plan", "smart.ki_knopf", "statistik:lohnkosten_server", "verlauf:archiv_tabelle",
  "waechter:glocke_nur_mit_recht", "waechter:glocken_recht"];
//  Nommées seulement en commentaire ou dans un fichier non SQL (pas de lecteur serveur vivant) :
const NUR_KOMMENTAR = ["verlauf.ein_lesen", "unterkunft:meldung_status"];
//  Lues par la forme « schalter » des règles (comparaison « ein ») : material.ma_verlust_melden, kraftstoff:anfrage_korrektur.

async function verdikte(db) {
  const keys = [...new Set([...(await db.query("select key from public.app_state")).rows.map((r) => r.key), "state:fileindex", "state:wa_ohne", "state:buero", "state:notation", "state:fuelreq", "plan:index", "state:wa"])].sort();
  const out = {};
  for (const [name, k] of Object.entries(KONTEN_LSB)) {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      for (const key of keys) {
        await db.exec("savepoint v");
        try { const r = (await db.query("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [key])).rows[0]; out[`${name}|${key}`] = `${r.l ? "L" : "-"}${r.s ? "S" : "-"}`; }
        catch (e) { out[`${name}|${key}`] = `ERR ${e.code || ""}`; await db.exec("rollback to savepoint v"); }
      }
    } finally { await db.exec("rollback"); }
  }
  return out;
}
const photo = async (db) => {
  const t = (await db.query("select 'public.'||table_name t from information_schema.tables where table_type='BASE TABLE' and table_schema='public' order by 1")).rows.map((r) => r.t);
  const o = {}; for (const x of t) o[x] = (await db.query(`select md5(coalesce(string_agg(r::text, '|' order by r::text), '')) h from ${x} r`)).rows[0].h;
  return o;
};

describe.skipIf(!DA)(`V5.f · serveur, carte ENTIÈRE (${DA ? "" : WARUM})`, () => {
  let db;
  beforeAll(async () => { db = await lohnWeltAufbauen(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("la carte : 165 clés posées (139 « an », 26 « ein »), aucune retirée ni changée", () => {
    expect(V5_KLEFS).toHaveLength(165);
    expect(V5_KLEFS.every((k) => KARTEN.AVANT[k] === undefined)).toBe(true);
    const n = (v) => V5_KLEFS.filter((k) => KARTEN.APRES[k] === v).length;
    expect([n("an"), n("ein")]).toEqual([139, 26]);
    expect(Object.keys(KARTEN.AVANT).filter((k) => KARTEN.APRES[k] !== KARTEN.AVANT[k])).toEqual([]);
  });

  it("① les 12 portes sans argument : FAUX sous AVANT, VRAI sous APRÈS", async () => {
    const lies = async () => { const o = {}; for (const [k, f] of Object.entries(PORTEN)) o[k] = (await db.query(`select public.${f} r`)).rows[0].r; return o; };
    await karteSetzen(db, KARTEN.AVANT); const a = await lies();
    await karteSetzen(db, KARTEN.APRES); const b = await lies();
    expect(Object.values(a).every((x) => x === false), JSON.stringify(a)).toBe(true);
    expect(Object.values(b).every((x) => x === true), JSON.stringify(b)).toBe(true);
  });

  it("① chaque fonction vivante qui nomme une clé V5 la compare à la valeur POSÉE (pas de « an »/« ein » croisé)", async () => {
    const falsch = [], gefunden = new Set();
    for (const k of V5_KLEFS) {
      const r = (await db.query(`select p.oid::regprocedure::text f, p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname not in ('pg_catalog','information_schema') and p.prosrc like '%' || $1 || '%'`, [k])).rows;
      for (const x of r) {
        gefunden.add(k);
        for (const m of x.s.matchAll(new RegExp(`'${k.replace(/[.]/g, "\\.")}'[^;]{0,160}?(=|<>|is distinct from)\\s*'(an|ein)'`, "g")))
          if (m[2] !== KARTEN.APRES[k]) falsch.push(`${k} (posé ${KARTEN.APRES[k]}) ← ${x.f} compare à « ${m[2]} »`);
      }
    }
    expect(falsch).toEqual([]);
    //  Les clés que le serveur nomme : exactement la liste (hors forme « schalter » des règles, lue en « ein »).
    expect([...gefunden].sort()).toEqual(SERVER_KLEFS.filter((k) => !["material.ma_verlust_melden", "kraftstoff:anfrage_korrektur"].includes(k) || gefunden.has(k)).sort());
    for (const k of NUR_KOMMENTAR) expect(gefunden.has(k), k).toBe(false);
  });

  it("① la forme « schalter » des règles lit « ein » : material.ma_verlust_melden et kraftstoff:anfrage_korrektur sont posées « ein »", () => {
    expect(KARTEN.APRES["material.ma_verlust_melden"]).toBe("ein");
    expect(KARTEN.APRES["kraftstoff:anfrage_korrektur"]).toBe("ein");
    const notify = fs.readFileSync("supabase/functions/notify/index.ts", "utf8");
    expect(notify).toContain('?.["notify:id_stabil"] === "ein"');
    expect(KARTEN.APRES["notify:id_stabil"]).toBe("ein");
  });

  it("② la POSE écrit : spec de state:notation (part dispo +10 chemins), 10 lignes e7_432970_zusatz, audit — rien d'autre ; le retour rend la spec", async () => {
    await karteSetzen(db, KARTEN.AVANT);
    const p0 = await photo(db);
    const spec0 = (await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].s;
    const z0 = (await db.query("select count(*)::int n from public.e7_432970_zusatz")).rows[0].n;
    await karteSetzen(db, KARTEN.APRES);
    const p1 = await photo(db);
    const geaendert = Object.keys(p1).filter((t) => p0[t] !== p1[t]).sort();
    expect(geaendert.filter((t) => !/^public\.event_log(_\d{4}_\d{2})?$/.test(t))).toEqual(["public.app_config", "public.app_state_eigen_spec", "public.audit_kette", "public.e7_432970_zusatz"]);
    const spec1 = JSON.parse((await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].s);
    const ohne = (s) => (s.dispo && s.dispo.ohne && s.dispo.ohne[0] && s.dispo.ohne[0].pfade) || [];
    expect(ohne(spec1).length - ohne(JSON.parse(spec0)).length).toBe(10);
    expect((await db.query("select count(*)::int n from public.e7_432970_zusatz")).rows[0].n - z0).toBe(10);
    await karteSetzen(db, KARTEN.AVANT);
    expect((await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].s).toBe(spec0);
  });

  it("③ verdicts lesbar/schreibbar, 17 profils : SEUL changement = les 15 Dispo ne lisent plus la ligne entière de state:fileindex (écriture gardée)", async () => {
    await karteSetzen(db, KARTEN.AVANT); const a = await verdikte(db);
    await karteSetzen(db, KARTEN.APRES); const b = await verdikte(db);
    const diff = Object.keys(b).filter((k) => a[k] !== b[k]).map((k) => `${k} ${a[k]}→${b[k]}`).sort();
    const DISPO = Object.entries(KONTEN_LSB).filter(([, k]) => k.role === "disposition").map(([n]) => n);
    expect(DISPO).toHaveLength(15);
    expect(diff).toEqual(DISPO.map((n) => `${n}|state:fileindex LS→-S`).sort());
    expect(Object.values(b).some((v) => v.startsWith("ERR"))).toBe(false);
  }, 300000);

  it("③ R9 · sous APRÈS, un Dispo lit sa PART de state:fileindex par app_state_eigen_lesen (pas une erreur, pas la ligne entière)", async () => {
    await karteSetzen(db, KARTEN.APRES);
    await db.query("insert into public.app_state (key, value, version) values ('state:fileindex', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(["v5f-a", "v5f-b"])]);
    const r = {};
    for (const name of ["einsatzleiter", "lohn", "material"]) {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN_LSB[name].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        const kv = (await db.query("select count(*)::int n from public.app_state where key = 'state:fileindex'")).rows[0].n;
        let teil = null, code = "ok";
        await db.exec("savepoint e");
        try { teil = (await db.query("select public.app_state_eigen_lesen('state:fileindex') r")).rows[0].r; } catch (e) { code = e.code || e.message; await db.exec("rollback to savepoint e"); }
        r[name] = { kv, code, teil };
      } finally { await db.exec("rollback"); }
    }
    for (const [n, x] of Object.entries(r)) {
      expect(x.kv, n).toBe(0);                // la ligne entière est cachée
      expect(x.code, n).toBe("ok");           // le chemin de la part répond
      const w = typeof x.teil === "string" ? JSON.parse(x.teil) : x.teil;
      const liste = Array.isArray(w) ? w : Array.isArray(w && w.value) ? w.value : (w && typeof w.value === "string" ? JSON.parse(w.value) : null);
      expect(Array.isArray(liste), `${n} : ${JSON.stringify(x.teil)}`).toBe(true);
      expect(liste.every((id) => ["v5f-a", "v5f-b"].includes(typeof id === "string" ? id : id && id.id)), n).toBe(true);
    }
  });
});
