// ============================================================
//  DROITS-FUITES · PERF-B1 (08.11.2026, B.perf) — LA MIGRATION 20261108251000 NE CHANGE AUCUNE LIGNE.
//  Deux fonctions de B1 (20261106120000) réécrites pour le coût : app_state_ma_wochen_kurz et
//  app_state_ma_wkarte_sicht. Ce banc rejoue leurs définitions de B1 sur le même monde et compare,
//  octet pour octet, pour trois rôles (MA sans drole, MA mitarbeiter, Dispo) :
//   ① app_state_eigen_viele_lesen sur les sept clés de B1 ;
//   ② app_state_ma_wochen_kurz et app_state_ma_wkarte_sicht (équipe et non) appelées directement ;
//   ③ les attributs des deux fonctions (volatilité, security definer, search_path, ACL).
//  Le monde mélange : cellules à maId et sans maId (repli par le nom), homonymes, Sakra (SAKRA,
//  « SA W », « 150 », en fonction seconde), semaines dans et hors de la fenêtre, entrées ist avec et
//  sans maId, cartes « <tag>_<nom> » de collègues avec et sans Schicht commune.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { baseAufbauen, setzen, U } from "../w4/_ma-schreiben.js";

const B1 = path.resolve("supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql");
const NEU = path.resolve("supabase/migrations/20261108251000_perf_b1_eigen_viele_namensschluessel.sql");
const KEYS = ["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"];
const FUNKTIONEN = ["app_state_ma_wochen_kurz", "app_state_ma_wkarte_sicht"];

const z2 = (n) => String(n).padStart(2, "0");
const heute = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
const montagVon = (d) => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return m; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const leer = () => ["", "", "", "", ""];

/** La définition d'une fonction dans un fichier de migration : de son « create or replace » à son « revoke ». */
function definition(datei, fn) {
  const s = fs.readFileSync(datei, "utf8");
  const a = s.indexOf(`create or replace function public.${fn}(`);
  const r = s.indexOf(`revoke all on function public.${fn}(`, a);
  const b = s.indexOf("\n", r);
  if (a < 0 || r < 0) throw new Error(`${fn} absente de ${datei}`);
  return s.slice(a, b + 1);
}

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  const rolle = wer === "dispo" ? "einsatzleiter" : "mitarbeiter";
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await baseAufbauen();
  const leute = Array.from({ length: 24 }, (_, i) => ({ id: `p-${i}`, name: `Person ${z2(i)}` }));
  leute[0] = { id: "bert-b", name: "Bert Brandt" };
  leute[1] = { id: "anna-a", name: "Anna Alt" };
  leute[2] = { id: "bert-x", name: "Bert  Brandt" };   // homonyme (espaces doublés : même clé de nom)
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: leute.slice(0, 3) });
  const FN = ["SAKRA", "100", "SA W", "150 Gleis", "200", "175"];
  const ist = {}, conf = {}, conf2 = {}, wa = {}, durch = {}, tags = [];
  for (let w = -18; w < 6; w += 1) {
    const mon = montagVon(heute()); mon.setDate(mon.getDate() + 7 * w);
    const tag = tagVon(mon); tags.push(tag);
    const blocks = Array.from({ length: 6 }, (_, b) => ({ a: `B${b}`, rn: "", t: Array(7).fill(`B${b}`), d: [], m: [],
      p: Array.from({ length: 4 }, (_, pi) => Array.from({ length: 7 }, (_, d) => {
        if (d > 4 || (b + pi + d + w) % 7 === 0) return leer();
        const p = leute[(b * 4 + pi + d + w + 48) % 24];
        const fn = FN[(b + pi + d) % FN.length];
        const zweit = (b + d) % 5 === 0 ? "SAKRA" : "";
        // une cellule sur trois sans maId : le repli par le nom (dans la fenêtre seulement)
        return (pi + d + w) % 3 === 0 ? [fn, p.name, "", "", "", "", zweit] : [fn, p.name, "", "", p.id, "", zweit];
      })) }));
    await setzen(db, `plan:week:${tag}`, { tag, monday: `${mon.toISOString().slice(0, 10)}T00:00:00.000Z`, blocks });
    for (let b = 0; b < 6; b += 1) for (let pi = 0; pi < 4; pi += 1) for (let d = 0; d < 5; d += 1)
      if ((b + pi + d + w) % 2 === 0) ist[`${tag}_${b}_${d}_${pi}`] = { von: "07:00", bis: "15:30", st: "ok",
        ...((b + d) % 3 === 0 ? { maId: leute[(b + d + w + 48) % 24].id } : {}) };
    for (const p of leute) {
      const nk = p.name.toLowerCase();
      if ((w + p.id.length) % 2 === 0) conf[`${tag}_${nk}`] = { ok: true };
      if (w % 3 === 0) wa[`${tag}_${nk}`] = { wa: 1 };
      conf2[`${tag}_${nk}`] = { ts: 1, schichten: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [`b${d}:t${d}:p${d % 4}`, { st: "ok" }])) };
      durch[`${tag}_${nk}`] = { ts: 1, schichten: { "b0:t1:p0": { st: "durchgefuehrt" }, "b2:t3:p1": { st: "offen" } } };
    }
  }
  for (const [key, v] of Object.entries({ "state:ist": ist, "state:conf": conf, "state:conf2": conf2, "state:wa": wa, "state:durchfuehrung": durch,
    "state:verf": { "bert-b": { mo: true }, "anna-a": { di: true }, "p-5": { mi: true } },
    "state:qualis": [{ maId: "bert-b", q: "SAKRA" }, { maId: "p-4", q: "SA" }, { maId: "anna-a", q: "BüP" }, { q: "ohne" }] }))
    await setzen(db, key, v);
  await setzen(db, "plan:index", tags);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

async function abzug() {
  const tags = (await q("select array_agg(split_part(key, ':', 3) order by key) t from public.app_state where key like 'plan:week:%'"))[0].t;
  const aus = {};
  for (const wer of ["bert", "anna", "dispo"]) {
    aus[`${wer}:viele`] = (await als(wer, () => q("select public.app_state_eigen_viele_lesen($1::text[])::text v", [KEYS])))[0].v;
    for (const k of KEYS) aus[`${wer}:${k}`] = (await als(wer, () => q("select public.app_state_eigen_lesen($1)::text v", [k])))[0].v;
  }
  // appels directs (superutilisateur), pour les ids / noms des trois personnes et un nom absent
  for (const [id, name] of [["bert-b", "bert brandt"], ["anna-a", "anna alt"], ["bert-x", "bert brandt"], [null, "anna alt"], ["p-7", null], ["nix", "niemand da"]]) {
    aus[`wk:${id}:${name}`] = (await q("select public.app_state_ma_wochen_kurz('', $1::text[], $2, $3)::text v", [tags, id, name]))[0].v;
    for (const k of ["state:conf", "state:conf2", "state:wa", "state:durchfuehrung"]) for (const team of [true, false])
      aus[`wkt:${id}:${name}:${k}:${team}`] = (await q(
        "select public.app_state_ma_wkarte_sicht('', value::jsonb, $1, $2, $3)::text v from public.app_state where key = $4", [id, name, team, k]))[0].v;
  }
  return aus;
}
const attribute = () => q(`select p.proname, p.provolatile, p.prosecdef, p.proconfig, p.proacl::text acl, pg_get_function_identity_arguments(p.oid) args
                             from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                            where n.nspname = 'public' and p.proname = any($1) order by 1, 6`, [FUNKTIONEN]);

describe("PERF-B1 · 20261108251000 : mêmes lignes, mêmes droits", () => {
  it("avant (B1) / après (PERF-B1) : sorties identiques octet pour octet, attributs identiques", async () => {
    // le monde porte la migration PERF-B1 (baseAufbauen joue tout le répertoire)
    for (const fn of FUNKTIONEN)
      expect((await q("select pg_get_functiondef(oid) d from pg_proc where proname = $1", [fn]))[0].d).toContain("PERF-B1");
    const nachher = await abzug();
    const attrNachher = await attribute();
    // l'avant : les définitions de B1, rejouées telles quelles
    for (const fn of FUNKTIONEN) await db.exec(definition(B1, fn));
    for (const fn of FUNKTIONEN)
      expect((await q("select pg_get_functiondef(oid) d from pg_proc where proname = $1", [fn]))[0].d).not.toContain("PERF-B1");
    const vorher = await abzug();
    const attrVorher = await attribute();
    // le banc ne compare pas du vide : la MA reçoit des lignes, la Dispo davantage
    expect(JSON.parse(JSON.parse(vorher["bert:viele"])["state:ist"].value)).not.toEqual({});
    expect(Object.keys(JSON.parse(JSON.parse(vorher["anna:viele"])["state:conf2"].value)).length).toBeGreaterThan(0);
    expect(Object.keys(nachher)).toEqual(Object.keys(vorher));
    for (const k of Object.keys(vorher)) expect([k, nachher[k]]).toEqual([k, vorher[k]]);
    expect(attrNachher).toEqual(attrVorher);
    // retour à l'état du répertoire
    for (const fn of FUNKTIONEN) await db.exec(definition(NEU, fn));
  }, 600000);
});
