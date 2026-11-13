// ============================================================
//  M2 · ZÉRO PLANSPERRE — LES CHEMINS RESTÉS OUVERTS (12.11.2026).
//
//  20261111429900 juge l'AJOUT d'un homme gesperrt dans plan_woche_schreiben.
//  Ce banc MESURE les autres écrivains d'une affectation (REST direct sur
//  schicht_zeilen / zuweisungen, copie KV plan:week:*, rattrapages
//  service_role), par rôle, interrupteur plan.sperre_serveur AUS et EIN, sur
//  la base de bout en bout (toutes les migrations MOINS 20261111429950,
//  droits de PRODUCTION, read_from.planung = tables et
//  schreib_zeile.plan_week = ein comme en production). Puis la migration :
//  AUS = mot pour mot la mesure ; EIN = chaque chemin réel fermé ; témoins
//  (homme planbar, affectation inchangée, jour passé, écrivains légitimes) ;
//  rejeu ; retour AUS. PSR_PROD=1 : joue les attentes EIN sur la base sans
//  la migration (doit ROUGIR). DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261111429950_m2_plansperre_reste.sql";
const PROD = process.env.PSR_PROD === "1";
const KLEF = "plan.sperre_serveur";

const U = (n) => `e0000000-0000-4000-8000-00000098${String(n).padStart(4, "0")}`;
const TYP = U(1);
// [clé, fonctions, jours de validité restants du Prüfschein SI (négatif = périmé)]
const MA = [["gesperrt", ["100 SI"], -10], ["planbar", ["100 SI"], 300], ["selbst", ["100 SI"], -10]];
const MID = Object.fromEntries(MA.map(([k], i) => [k, U(20 + i)]));
const NAME = Object.fromEntries(MA.map(([k]) => [k, "Testperson Psr " + k]));
// le rôle du jeton (hook user_role de prod) par compte du banc
const USER_ROLE = { einsatzleiter: "einsatzleiter", kraftstoff: "kraftstoff", ma: "mitarbeiter" };

const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const HEUTE = berlinHeute();
const NAECHSTE = plusTage(montagVon(HEUTE), 7);
const LETZTE = plusTage(montagVon(HEUTE), -7);
const WEITER = plusTage(montagVon(HEUTE), 14);     // semaine ABSENTE des tables
const WEITER2 = plusTage(montagVon(HEUTE), 21);    // semaine KV orpheline reprise par le service_role
const TAG = (mon) => "PSR-" + mon;

const zelle = (k, funktion) => [funktion, NAME[k], "", "", MID[k], "", "", ""];
const woche = (mon, zeilen) => ({
  monday: mon,
  blocks: [{
    t: ["Baustelle Psr"], a: "Gleis 2",
    d: Array.from({ length: 7 }, (_, i) => ["07:00-15:00", "", "", "", "", "", "", "", "", "", "", "", "", `psr-${mon}-${i}`]),
    p: zeilen.map((zl) => Array.from({ length: 7 }, (_, i) => { const c = zl.find(([t]) => t === i); return c ? c[1] : null; })),
    m: [],
  }],
});

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setz = async (klef, wert) => (wert == null
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [klef])
  : q("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [klef, wert]));
// la session REST du compte, avec le claim user_role que le hook de prod pose
const als = async (name, fn) => {
  const k = KONTEN[name];
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated", user_role: USER_ROLE[name] })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await zurueck(); }
};
// après un refus la transaction est avortée : urteil revient au point de sauvegarde
const zurueck = async () => { try { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } catch { /* transaction avortée */ } };
const alsService = async (fn) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
  await db.exec("set role service_role");
  try { return await fn(); } finally { await zurueck(); }
};
// un geste dans une transaction annulée : la base reste la même pour le suivant
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
// "ok:<preuve>" ou le refus "<sqlstate>:<début du message>"
const urteil = async (fn) => {
  await db.exec("savepoint psr_urteil");
  try { return "ok" + (await fn() ?? ""); } catch (e) {
    await db.exec("rollback to savepoint psr_urteil"); await zurueck();
    return `${e.code || "?"}:${String(e.message || e).split(":")[0].slice(0, 40)}`;
  }
};
const hatGesperrt = async (sql, p) => ((await q(sql, p))[0].n > 0 ? ":gesperrt-geplant" : ":nicht-geplant");
const szGesperrt = (schicht) => hatGesperrt("select count(*)::int n from public.schicht_zeilen where schicht_id = $1 and $2 in (gemeldet_mitarbeiter_id, abgerechnet_mitarbeiter_id)", [schicht, MID.gesperrt]);
const zwGesperrt = (schicht, ma = MID.gesperrt) => hatGesperrt("select count(*)::int n from public.zuweisungen where schicht_id = $1 and mitarbeiter_id = $2", [schicht, ma]);

let S0, S1, P0, ZPLAN, ZSELBST, ZEILE_PLAN, ZEILE_GESP;
const schicht = async (mon, tag) => (await q(`select s.id from public.schichten s join public.plan_wochen w on w.id = s.woche_id
  where w.tag = $1 and s.wochentag = $2`, [TAG(mon), tag]))[0].id;

const FAELLE = {
  // (a) REST direct sur schicht_zeilen
  sz_ins_id_el: () => als("einsatzleiter", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 20, '100 SI', $2, $3)", [S0, NAME.gesperrt, MID.gesperrt])).then(() => szGesperrt(S0)),
  sz_ins_name_el: () => als("einsatzleiter", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name) values ($1, 21, '100 SI', $2)", [S0, NAME.gesperrt]))
    .then(async () => ((await q("select count(*)::int n from public.schicht_zeilen where schicht_id = $1 and gemeldet_name = $2", [S0, NAME.gesperrt]))[0].n ? ":gesperrt-geplant" : ":nicht-geplant")),
  sz_ins_abgerechnet_el: () => als("einsatzleiter", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id, abgerechnet_name, abgerechnet_mitarbeiter_id) values ($1, 22, '100 SI', $2, $3, $4, $5)", [S0, NAME.planbar, MID.planbar, NAME.gesperrt, MID.gesperrt])).then(() => szGesperrt(S0)),
  sz_upd_el: () => als("einsatzleiter", () => q("update public.schicht_zeilen set gemeldet_name = $2, gemeldet_mitarbeiter_id = $3, gemeldet_kv_id = null where id = $1", [ZEILE_PLAN, NAME.gesperrt, MID.gesperrt])).then(() => szGesperrt(S0)),
  sz_ins_kraftstoff: () => als("kraftstoff", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 23, '100 SI', $2, $3)", [S0, NAME.gesperrt, MID.gesperrt])).then(() => szGesperrt(S0)),
  sz_upd_kraftstoff: () => als("kraftstoff", () => q("update public.schicht_zeilen set gemeldet_name = $2, gemeldet_mitarbeiter_id = $3 where id = $1", [ZEILE_PLAN, NAME.gesperrt, MID.gesperrt])).then(() => szGesperrt(S0)),
  // (a) REST direct sur zuweisungen
  zw_ins_el: () => als("einsatzleiter", () => q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SI')", [S0, MID.gesperrt])).then(() => zwGesperrt(S0)),
  zw_upd_el: () => als("einsatzleiter", () => q("update public.zuweisungen set mitarbeiter_id = $2 where id = $1", [ZPLAN, MID.gesperrt])).then(() => zwGesperrt(S0)),
  zw_verschieben_el: () => als("einsatzleiter", () => q("update public.zuweisungen set schicht_id = $2 where id = $1", [ZSELBST, S1])).then(() => zwGesperrt(S1, MID.selbst)),
  zw_upd_kraftstoff: () => als("kraftstoff", () => q("update public.zuweisungen set mitarbeiter_id = $2 where id = $1", [ZPLAN, MID.gesperrt])).then(() => zwGesperrt(S0)),
  zw_verschieben_selbst: () => als("ma", () => q("update public.zuweisungen set schicht_id = $2 where id = $1", [ZSELBST, S1])).then(() => zwGesperrt(S1, MID.selbst)),
  // (b) copie KV plan:week:* écrite directement
  kv_neu_el: () => als("einsatzleiter", () => q("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG(WEITER), JSON.stringify(woche(WEITER, [[[0, zelle("gesperrt", "100 SI")]]]))]))
    .then(async () => ((await q("select value from public.app_state where key = $1", ["plan:week:" + TAG(WEITER)]))[0]?.value || "").includes(MID.gesperrt) ? ":kv-traegt-gesperrt" : ":kv-ohne"),
  kv_bestand_el: () => als("einsatzleiter", () => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", ["plan:week:" + TAG(NAECHSTE), JSON.stringify(woche(NAECHSTE, [[[0, zelle("planbar", "100 SI")], [1, zelle("planbar", "100 SI")]], [[0, zelle("gesperrt", "100 SI")]]]))]))
    .then(async () => (((await q("select value from public.app_state where key = $1", ["plan:week:" + TAG(NAECHSTE)]))[0]?.value || "").includes(MID.gesperrt) ? ":kv-traegt-gesperrt" : ":kv-ohne")
      + (await szGesperrt(S0))),
  // (c) rattrapages service_role
  svc_uebernahme: async () => {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG(WEITER2), JSON.stringify(woche(WEITER2, [[[0, zelle("gesperrt", "100 SI")]]]))]);
    await alsService(() => q("select public.uebernahme_plan_woche($1)", [TAG(WEITER2)]));
    return hatGesperrt(`select count(*)::int n from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id
      where w.tag = $1 and z.gemeldet_mitarbeiter_id = $2`, [TAG(WEITER2), MID.gesperrt]);
  },
  svc_backfill: () => alsService(() => q("select public.backfill_zuweisungen_ersetzen($1, $2::jsonb)", [S1, JSON.stringify([{ mitarbeiter_id: MID.gesperrt, funktion: "100 SI" }])])).then(() => zwGesperrt(S1)),
  svc_nachziehen: async () => {
    await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name) values ($1, 30, '100 SI', $2)", [S1, NAME.gesperrt]);
    await alsService(() => q("select public.audit_g6_planzeilen_ma_nachziehen(false, null)"));
    return szGesperrt(S1);
  },
  // TÉMOINS
  w_sz_planbar_el: () => als("einsatzleiter", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 24, '100 SI', $2, $3)", [S0, NAME.planbar, MID.planbar])),
  w_sz_unveraendert_el: () => als("einsatzleiter", () => q("update public.schicht_zeilen set mit_auto = not mit_auto where id = $1", [ZEILE_GESP])),
  w_sz_vergangen_el: () => als("einsatzleiter", () => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 25, '100 SI', $2, $3)", [P0, NAME.gesperrt, MID.gesperrt])),
  w_zw_planbar_el: () => als("einsatzleiter", () => q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SI')", [S1, MID.planbar])),
  w_zw_unveraendert_el: () => als("einsatzleiter", () => q("update public.zuweisungen set mit_auto = not mit_auto where id = $1", [ZSELBST])),
  w_zw_vergangen_el: () => als("einsatzleiter", () => q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SI')", [P0, MID.gesperrt])),
  w_zw_status_selbst: () => als("ma", () => q("update public.zuweisungen set ablehnungsgrund = 'krank' where id = $1", [ZSELBST])),
  w_rpc_planbar_el: () => als("einsatzleiter", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG(WEITER), JSON.stringify(woche(WEITER, [[[0, zelle("planbar", "100 SI")]]]))]))[0].r.ok ? "" : ":refus"),
  w_rpc_zeile_neu_el: () => als("einsatzleiter", async () => { const [{ r }] = await q("select public.plan_woche_schreiben_zeile($1, $2::jsonb, null) r", [TAG(WEITER), JSON.stringify(woche(WEITER, [[[0, zelle("planbar", "100 SI")]]]))]); return r.ok ? ":kv-" + (r.kv || "?") : ":refus"; }),
  w_kv_kopie_el: () => als("einsatzleiter", async () => {
    const [{ r }] = await q("select public.plan_woche_lesen($1) r", [TAG(NAECHSTE)]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", ["plan:week:" + TAG(NAECHSTE), JSON.stringify(r.woche)]);
  }),
};

const messen = async () => {
  const m = {};
  for (const [k, fn] of Object.entries(FAELLE)) m[k] = await probe(() => urteil(fn));
  return m;
};
const defs = async () => (await q(`select p.proname, md5(pg_get_functiondef(p.oid)) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname in ('audit_g6_plan_tabellen_wache', 'plan_week_kopie_pruefen', 'plan_sperre_zuweisung_wache',
    'plan_sperre_tabelle_pruefen', 'plan_sperre_zeile_pruefen', 'plan_sperre_zeile_person') order by 1`)).map((r) => `${r.proname}:${r.h}`);
const trigger = async () => (await q(`select tgname from pg_trigger where tgrelid = 'public.zuweisungen'::regclass and not tgisinternal order by 1`)).map((r) => r.tgname);

let VOR_AUS, VOR_EIN, AUS, EIN, ZURUECK, DEFS, DEFS2, TRG, RECHTE;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await setz("planung", "tables");             // la production (planung.js:499)
  await setz("schreib_zeile.plan_week", "ein");
  await db.exec("set session_replication_role = replica");
  await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
    values ($1, 'Prüfschein SI psr', 'sonstiges', false, '{100 SI}', 'tSiPsr', '{"kategorie":"pruefung"}'::jsonb)`, [TYP]);
  for (const [k, fn, n] of MA) {
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [MID[k], NAME[k], fn]);
    await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MID[k], TYP, n]);
  }
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [MID.selbst, KONTEN.ma.sub]);
  await db.exec("set session_replication_role = origin");
  // les semaines posées par la RPC (interrupteur AUS) : un planbar lundi et mardi
  for (const mon of [NAECHSTE, LETZTE]) {
    const [{ r }] = await als("einsatzleiter", () => q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG(mon), JSON.stringify(woche(mon, [[[0, zelle("planbar", "100 SI")], [1, zelle("planbar", "100 SI")]]]))]));
    if (!r.ok) throw new Error("semaine de départ refusée : " + JSON.stringify(r).slice(0, 200));
  }
  S0 = await schicht(NAECHSTE, 0); S1 = await schicht(NAECHSTE, 1); P0 = await schicht(LETZTE, 0);
  ZEILE_PLAN = (await q("select id from public.schicht_zeilen where schicht_id = $1 and gemeldet_mitarbeiter_id = $2", [S0, MID.planbar]))[0].id;
  // déjà posés avant la Sperre (écriture serveur) : un gesperrt sur la ligne 9 de mardi, des zuweisungen lundi
  ZEILE_GESP = (await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 9, '100 SI', $2, $3) returning id", [S1, NAME.gesperrt, MID.gesperrt]))[0].id;
  ZPLAN = (await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SI') returning id", [S0, MID.planbar]))[0].id;
  ZSELBST = (await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SI') returning id", [S0, MID.selbst]))[0].id;

  VOR_AUS = await messen();
  await setz(KLEF, "ein");
  VOR_EIN = await messen();
  await setz(KLEF, null);
  if (PROD) { AUS = VOR_AUS; EIN = ZURUECK = VOR_EIN; return; }
  await spielen(db, MIG);
  DEFS = await defs();
  TRG = await trigger();
  AUS = await messen();
  await setz(KLEF, "ein");
  EIN = await messen();
  await setz(KLEF, null);
  await spielen(db, MIG);   // rejeu
  DEFS2 = await defs();
  ZURUECK = await messen();
  RECHTE = Object.fromEntries((await q(`select f, has_function_privilege('authenticated', f, 'execute') auth, has_function_privilege('anon', f, 'execute') anon
    from unnest(array['public.plan_sperre_zeile_person(jsonb,text)', 'public.plan_sperre_zeile_pruefen(jsonb,jsonb)',
      'public.plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)', 'public.plan_sperre_zuweisung_wache()']) f`)).map((x) => [x.f, [x.auth, x.anon]]));
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

// LA MESURE (base avec 20261111429900, sans 20261111429950), figée.
const OFFEN = "ok:gesperrt-geplant";
const MESSUNG = {
  sz_ins_id_el: OFFEN, sz_ins_name_el: OFFEN, sz_ins_abgerechnet_el: OFFEN, sz_upd_el: OFFEN,
  sz_ins_kraftstoff: "42501:Diese Rolle darf »schicht_zeilen« nicht ",
  sz_upd_kraftstoff: "42501:Diese Rolle darf die Spalte »gemeldet_mi",
  zw_ins_el: OFFEN, zw_upd_el: OFFEN, zw_verschieben_el: OFFEN,
  zw_upd_kraftstoff: "42501:Rolle »kraftstoff« darf die Plan-Spalte ",
  zw_verschieben_selbst: "42501:Rolle »mitarbeiter« darf die Plan-Spalte",
  kv_neu_el: "ok:kv-traegt-gesperrt", kv_bestand_el: "ok:kv-ohne:nicht-geplant",
  svc_uebernahme: OFFEN, svc_backfill: OFFEN, svc_nachziehen: OFFEN,
  w_sz_planbar_el: "ok", w_sz_unveraendert_el: "ok", w_sz_vergangen_el: "ok", w_zw_planbar_el: "ok", w_zw_unveraendert_el: "ok",
  w_zw_vergangen_el: "ok", w_zw_status_selbst: "ok", w_rpc_planbar_el: "ok", w_rpc_zeile_neu_el: "ok:kv-server", w_kv_kopie_el: "ok",
};
const NICHT_PLANBAR = "42501:nicht_planbar";
const GESCHLOSSEN = ["sz_ins_id_el", "sz_ins_name_el", "sz_ins_abgerechnet_el", "sz_upd_el", "zw_ins_el", "zw_upd_el", "zw_verschieben_el", "kv_neu_el"];
const EXEMPT = ["svc_uebernahme", "svc_backfill", "svc_nachziehen"];
const ZEUGEN = Object.keys(MESSUNG).filter((k) => k.startsWith("w_"));

describe("Plansperre reste · mesure (sans 20261111429950)", () => {
  it("AUS : chaque chemin tel que mesuré (constat figé)", () => { expect(VOR_AUS).toEqual(MESSUNG); });
  it("EIN (429900 seule) : la RPC juge, les autres chemins restent ouverts — rien ne change", () => { expect(VOR_EIN).toEqual(MESSUNG); });
});

describe("20261111429950 · AUS = la mesure mot pour mot", () => {
  it("mêmes réponses par chemin et par rôle", () => { expect(AUS).toEqual(VOR_AUS); });
  it("le trigger neuf est déclaré (zuweisungen, trg_01_plan_sperre)", () => {
    if (PROD) return;
    expect(TRG).toContain("trg_01_plan_sperre");
  });
});

describe("20261111429950 · EIN ferme chaque chemin réel", () => {
  it.each(GESCHLOSSEN)("%s : refusé nicht_planbar, rien d'écrit", (k) => { expect(EIN[k]).toBe(NICHT_PLANBAR); });
  it("déjà refusés par la RLS / les gardes de colonnes : même refus qu'avant (pas d'oracle)", () => {
    for (const k of ["sz_ins_kraftstoff", "sz_upd_kraftstoff", "zw_upd_kraftstoff", "zw_verschieben_selbst"]) expect([k, EIN[k]]).toEqual([k, MESSUNG[k]]);
  });
  it("copie KV d'une semaine présente dans les tables : remplacée comme avant", () => { expect(EIN.kv_bestand_el).toBe(MESSUNG.kv_bestand_el); });
  it("rattrapages service_role (recopie d'une donnée déjà écrite) : exemptés", () => {
    for (const k of EXEMPT) expect([k, EIN[k]]).toEqual([k, OFFEN]);
  });
  it.each(ZEUGEN)("témoin %s : passe", (k) => { expect(EIN[k]).toBe(MESSUNG[k]); });
});

describe("20261111429950 · rejeu, retour AUS, droits", () => {
  it("rejouable : aucune définition ne bouge", () => { if (!PROD) expect(DEFS2).toEqual(DEFS); });
  it("retour AUS : la mesure mot pour mot", () => { expect(ZURUECK).toEqual(VOR_AUS); });
  it("aucune fonction neuve pour anon ; la résolution de personne pas pour une session", () => {
    if (PROD) return;
    for (const [f, [, anon]] of Object.entries(RECHTE)) expect([f, anon]).toEqual([f, false]);
    expect(RECHTE["public.plan_sperre_zeile_person(jsonb,text)"][0]).toBe(false);
  });
});
