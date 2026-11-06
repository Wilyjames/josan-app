// Sonde du relecteur C.rel-trig (pas une pièce du lot) : parité AVANT/APRÈS sur 70+
import fs from "node:fs";
const LOG = (...a) => fs.appendFileSync(process.env.SONDE_LOG || "/dev/null", a.join(" ") + "\n");
// écritures (state:*, file:*, plan:*, demo:, faux claims, RPC definer, renommage),
// mutants propres au relecteur, gain mesuré.
import { describe, it, expect, beforeAll } from "vitest";
import { MIGRATION_SQL, vorlage, kopie, abdruck } from "../srv-app-state-declencheurs/_welt.js";
import { U, STAMMDATEN } from "../w4/_ma-schreiben.js";

const C = (wer, extra = {}) => JSON.stringify({ sub: U[wer], user_role: wer === "dispo" ? "einsatzleiter" : "mitarbeiter", role: "authenticated", ...extra });
const ID = { anna: { claims: C("anna"), role: "authenticated" }, dispo: { claims: C("dispo"), role: "authenticated" },
  service: { claims: JSON.stringify({ role: "service_role" }), role: "service_role" }, none: { claims: "", role: null },
  // RPC SECURITY DEFINER appelée par Anna : rôle propriétaire, claims d'Anna
  anna_definer: { claims: C("anna"), role: null },
  claims_null: { claims: "null", role: "authenticated" }, claims_sans_role: { claims: JSON.stringify({ sub: U.anna }), role: "authenticated" },
  anon: { claims: JSON.stringify({ role: "anon" }), role: "anon" },
  faux_service: { claims: JSON.stringify({ sub: U.anna, role: "service_role" }), role: "authenticated" },
  claims_casses: { claims: " ", role: null } };
const INTENT = "6f1c2a7e-0b4d-4c1e-9a55-3d2e8f7a1b90";
const W = {
  "state:msgs": [{ id: "m1" }, { id: "m9" }], "file:a1": { name: "x.pdf", data: "QUJD" }, "file:demo-b": { name: "y" },
  "plan:week:2026-W47": { schichten: { s1: { maId: "anna-a" } } }, "plan:praesenz:2026-W47": { wer: [] },
  "state:conf2": { "2026-W47": { schichten: { s1: { ok: true } } } },
  "state:ist": { "anna-a|2026-11-09": { st: "ok", von: "06:00", meldung: "forge" } },
  "demo:state:ist": { k: { st: "ok", meldung: "forge" } },
  "state:material": { inventar: [{ id: "a1", qrKennung: "Q1" }, { id: "a2", qrKennung: "Q1" }] },
  "demo:state:material": { inventar: [{ id: "a1", qrKennung: "Q1" }, { id: "a2", qrKennung: "Q1" }] },
  "state:sonstige_antraege": { antraege: [{ id: "t9", typ: "tausch", maId: "bert-b", schichtRef: { woche: "2026-W47", key: "s1" } }], checkins: [] },
  "demo:state:sonstige_antraege": { antraege: [{ id: "t9", typ: "tausch", maId: "bert-b", schichtRef: { woche: "2026-W47", key: "s1" } }], checkins: [] },
  "app:stammdaten": { ...STAMMDATEN, schreibrechte: { lohn: ["mitarbeiter"], plan: ["mitarbeiter"] }, dokumentRegel: "locker" },
  "demo:app:stammdaten": { ...STAMMDATEN, schreibrechte: { lohn: ["mitarbeiter"] } },
  "state:lohnsaetze": { x: 99 }, "demo:state:lohnsaetze": { x: 99 }, "state:qualis": [{ id: "q9" }],
};
const OPS = [];
for (const wer of ["anna", "dispo", "service", "none"]) for (const [k, v] of Object.entries(W)) OPS.push({ n: `${wer}:${k}`, id: wer, key: k, wert: v, kopf: wer === "dispo" && k.startsWith("plan:") });
for (const k of ["app:stammdaten", "state:ist", "state:lohnsaetze", "plan:week:2026-W47", "file:a1", "state:conf2"]) {
  for (const id of ["anna_definer", "claims_null", "claims_sans_role", "anon", "faux_service", "claims_casses"]) OPS.push({ n: `${id}:${k}`, id, key: k, wert: W[k] });
}
OPS.push({ n: "anna:rename msgs→stammdaten", id: "anna", rename: ["state:msgs", "app:stammdaten"] });
OPS.push({ n: "dispo:rename file→demo", id: "dispo", rename: ["file:a1", "file:a1b"] });
OPS.push({ n: "anna:kopf-intent", id: "anna", key: "state:conf2", wert: { a: 1 }, kopf: true });
OPS.push({ n: "dispo:kopf-non-json", id: "dispo", key: "state:qualis", wert: [{ id: "q1" }], kopfRoh: "x-schreib-intent: " + INTENT });
OPS.push({ n: "dispo:kopf-valeur", id: "dispo", key: "state:qualis", wert: [{ id: "q2" }], kopfRoh: JSON.stringify({ "x-autre": "x-schreib-intent" }) });
OPS.push({ n: "anna:version+5", id: "anna", key: "state:conf2", wert: { a: 2 }, sprung: 5 });

async function eins(db, o) {
  const s = ID[o.id];
  await db.query("select set_config('request.jwt.claims', $1, false)", [s.claims]);
  if (o.kopf) await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "x-schreib-intent": INTENT })]);
  if (o.kopfRoh) await db.query("select set_config('request.headers', $1, false)", [o.kopfRoh]);
  if (s.role) await db.exec(`set role ${s.role}`);
  try {
    if (o.rename) await db.query("update public.app_state set key = $2 where key = $1", o.rename);
    else await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + ${o.sprung || 1}`, [o.key, JSON.stringify(o.wert)]);
    return "ok";
  } catch (e) { return `${e.code}:${String(e.message).slice(0, 120)}`; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.headers', '', false)");
  }
}
const FN = ["app_state_override_uebernehmen", "app_state_schreibrechte_garde", "app_state_dokumentregel_wache", "app_state_ma_tausch_garde",
  "app_state_ist_pruefung_garde", "app_state_material_code_garde", "app_state_ma_eigene_garde", "app_state_teilrecht_garde",
  "app_state_feldprojektion_garde", "schreib_quittung_setzen", "app_state_listen_papierkorb"];
async function calls(db) {
  await db.query("select pg_stat_force_next_flush()"); await db.query("select 1");
  const r = await db.query("select coalesce(sum(calls),0)::int n from pg_stat_user_functions where schemaname='public' and funcname = any($1)", [FN]);
  return r.rows[0].n;
}
async function lauf(vorl, sql) {
  const db = await kopie(vorl, sql);
  const c0 = await calls(db);
  const aus = []; for (const o of OPS) aus.push(await eins(db, o));
  const c1 = await calls(db);
  const defs = (await db.query("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal order by 1")).rows;
  const r = { aus, abdruck: await abdruck(db), appels: c1 - c0, defs };
  await db.close(); return r;
}
const bloc = (name) => { const i = MIGRATION_SQL.indexOf(`create trigger ${name}\n`); const j = MIGRATION_SQL.indexOf("();", i) + 3; return [i, j]; };
const imBloc = (name, von, nach) => { const [i, j] = bloc(name); const b = MIGRATION_SQL.slice(i, j); if (!b.includes(von)) throw new Error(`mutant ${name}: ${von}`); return MIGRATION_SQL.slice(0, i) + b.replace(von, nach) + MIGRATION_SQL.slice(j); };
const G2 = "coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role'";
export const MUT_REL = [
  ["R1 ma_eigene: WHEN sur current_user", imBloc("trg_15_app_state_ma_eigene", G2, "current_user <> 'service_role'")],
  ["R2 ma_eigene: role = authenticated exigé", imBloc("trg_15_app_state_ma_eigene", G2, "coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'authenticated'")],
  ["R3 ma_eigene: plan:% exclu", imBloc("trg_15_app_state_ma_eigene", "when (", "when (new.key not like 'plan:%' and ")],
  ["R4 ma_eigene: file:% exclu", imBloc("trg_15_app_state_ma_eigene", "when (", "when (new.key not like 'file:%' and ")],
  ["R5 ma_eigene: INSERT oublié", imBloc("trg_15_app_state_ma_eigene", "before insert or update", "before update")],
  ["R6 teilrecht: state:% seulement", imBloc("trg_16_app_state_teilrecht", "when (", "when (new.key like 'state:%' and ")],
  ["R7 schreibrechte: sous claims seulement", imBloc("app_state_schreibrechte_garde_trg", "when (", "when (coalesce(current_setting('request.jwt.claims', true), '') <> '' and ")],
  ["R8 ma_tausch renommé (ordre)", MIGRATION_SQL.replace("create trigger trg_15_app_state_ma_tausch\n", "create trigger trg_19z_app_state_ma_tausch\n")],
  ["R9 ist: demo: seul jugé par la clé réelle", imBloc("trg_15z_app_state_ist_pruefung", "new.key in ('state:ist', 'demo:state:ist')", "new.key = 'state:ist'")],
  ["R10 feldprojektion: WHEN auth.uid()", imBloc("trg_17_app_state_feldprojektion", "coalesce(current_setting('request.jwt.claims', true), '') <> ''\n            and " + G2, "auth.uid() is not null")],
];
let VORL, AV, AP, AP2;
beforeAll(async () => { VORL = await vorlage(); AV = await lauf(VORL, null); AP = await lauf(VORL, MIGRATION_SQL); AP2 = await lauf(VORL, MIGRATION_SQL + "\n" + MIGRATION_SQL); }, 600000);
const diff = (a, b) => { const d = []; a.aus.forEach((x, i) => { if (x !== b.aus[i]) d.push(`${OPS[i].n}: ${x} ≠ ${b.aus[i]}`); }); for (const t of Object.keys(a.abdruck)) if (a.abdruck[t] !== b.abdruck[t]) d.push(`table ${t}`); return d; };
describe("C.rel-trig · sonde", () => {
  it(`parité sur ${OPS.length} écritures`, () => {
    LOG("OPS", OPS.length, "refus AVANT", AV.aus.filter((x) => x !== "ok").length, "appels AVANT", AV.appels, "APRÈS", AP.appels);
    LOG(OPS.map((o, i) => `${o.n} → ${AV.aus[i].slice(0, 60)}`).join("\n"));
    expect(diff(AV, AP)).toEqual([]);
  });
  it("rejeu ×2 : mêmes effets, mêmes définitions", () => { expect(diff(AP, AP2)).toEqual([]); expect(AP2.defs).toEqual(AP.defs); });
  it("ordre : mêmes noms, même ordre", () => { expect(AP.defs.map((d) => d.tgname)).toEqual(AV.defs.map((d) => d.tgname)); });
  it("rollback (défs d'avant rejouées) : mêmes définitions qu'AVANT", async () => {
    const db = await kopie(VORL, MIGRATION_SQL);
    for (const d of AV.defs.filter((x) => AP.defs.find((y) => y.tgname === x.tgname).d !== x.d)) { await db.exec(`drop trigger ${d.tgname} on public.app_state; ${d.d};`); }
    const defs = (await db.query("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal order by 1")).rows;
    expect(defs).toEqual(AV.defs); await db.close();
  });
  for (const [n, sql] of MUT_REL) it(`mutant ${n} : tué`, async () => { const m = await lauf(VORL, sql); const d = diff(AV, m); LOG(n, "→", d.length ? d.slice(0, 2).join(" | ") : "SURVIT"); expect(d.length).toBeGreaterThan(0); }, 120000);
  it("gain mesuré : 300 écritures state:msgs (Dispo) et 300 plan:* (Dispo)", async () => {
    const t = async (sql) => { const db = await kopie(VORL, sql); const r = []; for (const k of ["state:msgs", "plan:week:2026-W48"]) { const a = performance.now(); for (let i = 0; i < 300; i++) await eins(db, { id: "dispo", key: k, wert: [{ id: "m" + i }] }); r.push(performance.now() - a); } await db.close(); return r; };
    const a1 = await t(null), b1 = await t(MIGRATION_SQL), a2 = await t(null), b2 = await t(MIGRATION_SQL);
    LOG("GAIN ms msgs AVANT", Math.min(a1[0], a2[0]).toFixed(0), "APRÈS", Math.min(b1[0], b2[0]).toFixed(0), "| plan AVANT", Math.min(a1[1], a2[1]).toFixed(0), "APRÈS", Math.min(b1[1], b2[1]).toFixed(0));
  }, 300000);
});
