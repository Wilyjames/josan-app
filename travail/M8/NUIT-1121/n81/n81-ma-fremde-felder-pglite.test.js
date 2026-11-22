// ============================================================
//  N81 (MESURE TEMPORAIRE, lecture seule, PGlite en mémoire) — le compte
//  Mitarbeiter « Testa Eins » reçoit-il du serveur les champs COMPLETS de
//  conf2 / conf / ist / unterkunft de « Testo Zwei », ou seulement les champs
//  « Tür » (projection W1-b : conf2 {st,ts,v,snap} des Schichten partagées,
//  conf = valeur au Block-Tag partagé, ist = sa Schicht (+ équipe si Sakra),
//  unterkunft = maisons avec séjour propre, {id,name,adresse,kontakt,baustelle}
//  + ses séjours seulement) ?
//  Monde : toutes les migrations du dépôt, seed, droits de prod
//  (rollenrechte-produktion.json), interrupteurs MA armés (comme droits-fuites
//  _basis.js), app_config.read_from = carte prod 0419Z, miroirs kv allumés.
//  DONNÉES INVENTÉES. Ne commite pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const AUS = process.env.N81_AUS || "/tmp/claude-0/-home-user-josan-app/9f1945f4-3937-59eb-804a-fbd4f2201565/scratchpad/n81";
const CARTE = process.env.N81_CARTE || "/home/user/bus/travail/M8/NUIT-1121/controle/carte-prod-0419Z.tsv";

const U = {
  testa: "00000000-0000-4000-8000-00000081a001",
  testo: "00000000-0000-4000-8000-00000081a002",
  dispo: "00000000-0000-4000-8000-00000081a003",
};
const KW = "KW48";
const leer = () => ["", "", "", "", ""];
const z = (fn, name, id) => [fn, name, "", "", id];
const now = new Date();
const montag = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 8 - (now.getUTCDay() || 7))).toISOString();
// b0 : Testa (p0) et Testo (p1) jour 1 (Testa « 100 ») et jour 2 (Testa SAKRA) ; b1 : Testo seul jour 3.
const WOCHE = { tag: KW, monday: montag, blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "A", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("100", "Testa Eins", "testa-1"), z(process.env.N81_OHNE_SAKRA === "1" ? "100" : "SAKRA", "Testa Eins", "testa-1"), leer(), leer(), leer(), leer()],
        [leer(), z("100", "Testo Zwei", "testo-2"), z("100", "Testo Zwei", "testo-2"), leer(), leer(), leer(), leer()]] },
  { a: "Baustelle B", rn: "", t: ["", "", "", "B", "", "", ""], d: [], m: [],
    p: [[leer(), leer(), leer(), z("100", "Testo Zwei", "testo-2"), leer(), leer(), leer()]] }] };

const schicht = (wer, st) => ({ st, ts: `2026-11-20T08:00:00Z`, v: `fp-${wer}`, snap: { a: "Baustelle", fn: "100" },
  grund: `${wer}-C2-GRUND`, stellvertretend: `${wer}-C2-STELLV`, erfasst_von: `${wer}-C2-ERFASST`, quelle: `${wer}-C2-QUELLE`, gedeckt: true, notiz: `${wer}-C2-NOTIZ` });
const WERTE = {
  "state:conf2": {
    [`${KW}_testa eins`]: { ts: 11, maId: "testa-1", kommentar: "EINS-C2-TOP", schichten: { "b0:t1:p0": schicht("EINS", "bestaetigt"), "b0:t2:p0": schicht("EINS", "bestaetigt") } },
    [`${KW}_testo zwei`]: { ts: 22, maId: "testo-2", kommentar: "ZWEI-C2-TOP", schichten: {
      "b0:t1:p1": schicht("ZWEI", "abgelehnt"), "b0:t2:p1": schicht("ZWEI", "bestaetigt"), "b1:t3:p0": schicht("ZWEI", "abgelehnt") } },
  },
  "state:conf": { [`${KW}_testa eins`]: "2026-11-20T09:00:00Z|EINS-C1", [`${KW}_testo zwei`]: "2026-11-20T09:30:00Z|ZWEI-C1" },
  "state:ist": {
    [`${KW}_0_1_0`]: { von: "07:00", bis: "15:00", st: "offen", maId: "testa-1", notiz: "EINS-IST-d1" },
    [`${KW}_0_1_1`]: { von: "06:11", bis: "14:11", st: "offen", maId: "testo-2", notiz: "ZWEI-IST-d1", meldung: "ZWEI-IST-MELD" },
    [`${KW}_0_2_0`]: { von: "07:00", bis: "15:00", st: "offen", maId: "testa-1", notiz: "EINS-IST-d2" },
    [`${KW}_0_2_1`]: { von: "06:22", bis: "14:22", st: "offen", maId: "testo-2", notiz: "ZWEI-IST-d2", meldung: "ZWEI-IST-MELD" },
    [`${KW}_1_3_0`]: { von: "06:33", bis: "14:33", st: "offen", maId: "testo-2", notiz: "ZWEI-IST-d3", meldung: "ZWEI-IST-MELD" },
  },
  "state:unterkunft": { unterkuenfte: [
    { id: "h1", name: "Haus Gemeinsam", adresse: "Teststr. 1", kontakt: "Vermieter X", baustelle: "Baustelle A",
      miete: 1234, eigentuemer: "UK-EIGENTUEMER", notiz: "UK-NOTIZ", zahlungen: [{ betrag: 999, monat: "2026-11" }],
      belegungen: [{ maId: "testa-1", name: "Testa Eins", von: "2026-11-23", bis: "2026-11-27", notiz: "EINS-UK" },
                   { maId: "testo-2", name: "Testo Zwei", von: "2026-11-23", bis: "2026-11-27", notiz: "ZWEI-UK-BEL" }] },
    { id: "h2", name: "ZWEI-UK-HAUS-ALLEIN", adresse: "Teststr. 2", kontakt: "Vermieter Y", baustelle: "Baustelle B",
      miete: 777, eigentuemer: "UK-EIGENTUEMER-2", zahlungen: [],
      belegungen: [{ maId: "testo-2", name: "Testo Zwei", von: "2026-11-25", bis: "2026-11-26", notiz: "ZWEI-UK-BEL2" }] }] },
};
const SCHLUESSEL = Object.keys(WERTE);
const ZWEI = /zwei|testo-2/i;   // toute trace de Testo Zwei

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const versuch = async (fn) => { try { return { ok: true, r: await fn() }; } catch (e) { return { ok: false, fehler: `${e.code || ""} ${String(e.message || e).split("\n")[0]}` }; } };
const parse = (v) => { if (v == null) return v; if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };

// La structure de ce que Testa reçoit pour une clé : par entrée de Testo, les champs.
function zweiFelder(key, wert) {
  const v = parse(wert);
  if (v == null) return null;
  if (key === "state:conf2") {
    const e = v[`${KW}_testo zwei`];
    if (!e) return {};
    return { top: Object.keys(e).sort(), schichten: Object.fromEntries(Object.entries(e.schichten || {}).map(([k, s]) => [k, Object.keys(s || {}).sort()])) };
  }
  if (key === "state:conf") return v[`${KW}_testo zwei`] === undefined ? {} : { wert: v[`${KW}_testo zwei`] };
  if (key === "state:ist") return Object.fromEntries(Object.entries(v).filter(([, e]) => ZWEI.test(JSON.stringify(e))).map(([k, e]) => [k, Object.keys(e).sort()]));
  if (key === "state:unterkunft") return (v.unterkuenfte || []).map((h) => ({ id: h.id, felder: Object.keys(h).sort(),
    fremdeBelegungen: (h.belegungen || []).filter((b) => ZWEI.test(JSON.stringify(b))).map((b) => Object.keys(b).sort()) }));
  return v;
}

const ERGEBNIS = { montag, quellen: {}, tabellen: {}, hinweise: [] };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  // la carte read_from de prod (0419Z), entière
  const carte = JSON.parse(fs.readFileSync(CARTE, "utf8"));
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(carte)]);
  for (const [n, id] of Object.entries(U)) await q("insert into auth.users (id, email) values ($1, $2)", [id, `${n}@n81.test`]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'testa@n81.test', 'mitarbeiter', 'testa-1', 'Testa Eins')", [U.testa]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'testo@n81.test', 'mitarbeiter', 'testo-2', 'Testo Zwei')", [U.testo]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@n81.test', 'dispo', 'einsatzleiter')", [U.dispo]);
  await q("insert into public.mitarbeiter (name, source_key) values ('Testa Eins', 'testa-1'), ('Testo Zwei', 'testo-2')");
  const setzen = (key, value) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(value)]);
  await setzen("app:stammdaten", { firma: "Test", schreibrechte: {}, mitarbeiter: [
    { id: "testa-1", name: "Testa Eins", email: "testa@n81.test", tel: "1" }, { id: "testo-2", name: "Testo Zwei", email: "testo@n81.test", tel: "2" }] });
  await setzen(`plan:week:${KW}`, WOCHE);
  await setzen("plan:index", [KW]);
  // miroirs : tous les domaines du registre dont la clé est l'une des quatre (ou une famille unterkunft)
  const doms = (await q("select domaene, schluessel from public.kv_spiegel_quellen")).filter((r) => SCHLUESSEL.includes(r.schluessel) || /unterkunft/.test(r.schluessel)).map((r) => r.domaene);
  ERGEBNIS.spiegelDomaenen = doms;
  await db.query("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify(Object.fromEntries(doms.map((d) => [d, "an"])))]);
  for (const [k, v] of Object.entries(WERTE)) await setzen(k, v);
  for (const d of doms) { const r = await versuch(() => q("select public.kv_spiegel_angleichen($1, true)", [d])); if (!r.ok) ERGEBNIS.hinweise.push(`angleichen ${d}: ${r.fehler}`); }
  // kv_zeilen (schreib_zeile.* = ein en prod) : rangées depuis le blob, si le domaine existe
  for (const d of ["ist", "unterkunft", "bestaetigungen", "bestaetigungen_v1"]) {
    const a = await versuch(() => q("select public.kv_zeilen_rueckfuellen($1, true) r", [d]));
    const b = await versuch(() => q("select public.kv_zeilen_form_rueckfuellen($1) r", [d]));
    ERGEBNIS.hinweise.push(`kv_zeilen ${d}: rueckfuellen ${a.ok ? JSON.stringify(a.r[0].r).slice(0, 160) : a.fehler} ; form ${b.ok ? JSON.stringify(b.r[0].r).slice(0, 120) : b.fehler}`);
  }
}, 900000);

afterAll(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  fs.writeFileSync(path.join(AUS, process.env.N81_OHNE_SAKRA === "1" ? "n81-ergebnis-ohne-sakra.json" : "n81-ergebnis.json"), JSON.stringify(ERGEBNIS, null, 2));
  if (db) await db.close();
});

describe("N81 · ce que la session de Testa Eins reçoit de Testo Zwei", () => {
  it("contrôle : la Dispo voit tout (le monde contient bien les traces de Testo)", async () => {
    const r = await als("dispo", () => q("select key, value from public.app_state where key = any($1::text[])", [SCHLUESSEL]));
    ERGEBNIS.dispoSieht = r.map((x) => x.key).sort();
    for (const x of r) expect(x.value, x.key).toMatch(ZWEI);
  });

  it("① REST GET app_state (select … where key = …)", async () => {
    const aus = {};
    for (const k of SCHLUESSEL) {
      const r = await versuch(() => als("testa", () => q("select value from public.app_state where key = $1", [k])));
      aus[k] = r.ok ? (r.r.length ? { zeile: true, zwei: zweiFelder(k, r.r[0].value) } : { zeile: false }) : r;
    }
    ERGEBNIS.quellen.rest_app_state = aus;
  });

  it("② kv_tabellen_lesen / _versioniert (porte du client, IMMER_UEBER_TUER, kvs:*)", async () => {
    const a = await versuch(() => als("testa", () => q("select key, value, version, quelle, da from public.kv_tabellen_lesen($1::text[])", [SCHLUESSEL])));
    ERGEBNIS.quellen.kv_tabellen_lesen = a.ok ? Object.fromEntries(a.r.map((z) => [z.key, { quelle: z.quelle, da: z.da, zwei: zweiFelder(z.key, z.value) }])) : a;
    const b = await versuch(() => als("testa", () => q("select key, value, version, quelle, da from public.kv_tabellen_lesen_versioniert($1::text[], $2::bigint[])", [SCHLUESSEL, SCHLUESSEL.map(() => null)])));
    ERGEBNIS.quellen.kv_tabellen_lesen_versioniert = b.ok ? Object.fromEntries(b.r.map((z) => [z.key, { quelle: z.quelle, da: z.da, zwei: zweiFelder(z.key, z.value) }])) : b;
  });

  it("③ kv_zeilen_lesen (lies_zeile.* = ein)", async () => {
    const a = await versuch(() => als("testa", () => q("select * from public.kv_zeilen_lesen($1::text[])", [SCHLUESSEL])));
    ERGEBNIS.quellen.kv_zeilen_lesen = a.ok ? Object.fromEntries(a.r.map((z) => [z.key, { quelle: z.quelle, grund: z.grund, da: z.da, zwei: z.value ? zweiFelder(z.key, z.value) : null }])) : a;
  });

  it("④ la part : app_state_eigen_lesen / app_state_eigen_viele_lesen (kvEigen.js)", async () => {
    const einzeln = {};
    for (const k of SCHLUESSEL) {
      const r = await versuch(() => als("testa", () => q("select public.app_state_eigen_lesen($1) r", [k])));
      einzeln[k] = r.ok ? (r.r[0].r ? { zwei: zweiFelder(k, parse(r.r[0].r).value), eigeneDa: JSON.stringify(parse(r.r[0].r).value).includes("EINS") } : null) : r;
    }
    ERGEBNIS.quellen.app_state_eigen_lesen = einzeln;
    const v = await versuch(() => als("testa", () => q("select public.app_state_eigen_viele_lesen($1::text[]) r", [SCHLUESSEL])));
    ERGEBNIS.quellen.app_state_eigen_viele_lesen = v.ok ? Object.fromEntries(SCHLUESSEL.map((k) => { const e = parse(v.r[0].r)?.[k]; return [k, e ? { zwei: zweiFelder(k, parse(e).value) } : null]; })) : v;
  });

  it("⑤ balayage : toute table / vue publique lisible par authenticated qui porte une trace de Testo", async () => {
    const rel = await q(`select c.relname, c.relkind from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','v','m','p') and has_any_column_privilege('authenticated', c.oid, 'SELECT') order by 1`);
    for (const { relname, relkind } of rel) {
      // service : la relation porte-t-elle une trace de Testo d'un des quatre domaines ?
      const svc = await versuch(() => q(`select count(*)::int n from public."${relname}" t where row_to_json(t)::text ~* 'ZWEI-(C2|C1|IST|UK)|testo zwei_|testo-2'`));
      if (!svc.ok || !svc.r[0].n) continue;
      const spalten = (await q(`select a.attname from pg_attribute a where a.attrelid = ('public."' || $1 || '"')::regclass and a.attnum > 0 and not a.attisdropped
        and has_column_privilege('authenticated', a.attrelid, a.attnum, 'SELECT') order by a.attnum`, [relname])).map((x) => `"${x.attname}"`);
      const r = await versuch(() => als("testa", () => q(`select row_to_json(t)::text j from (select ${spalten.join(", ")} from public."${relname}") t`)));
      const treffer = r.ok ? r.r.map((x) => x.j).filter((j) => /ZWEI-(C2|C1|IST|UK)|testo zwei_|testo-2/i.test(j)) : [];
      ERGEBNIS.tabellen[relname] = { art: relkind, service: svc.r[0].n, testa: r.ok ? treffer.length : r.fehler, beispiel: treffer.slice(0, 3).map((j) => j.slice(0, 600)) };
    }
  });

  it("⑥ l'état des projections et du schalter (lecture service)", async () => {
    ERGEBNIS.spec = await q("select grundschluessel, spec::text from public.app_state_eigen_spec where grundschluessel = any($1::text[]) order by 1", [SCHLUESSEL]);
    ERGEBNIS.schalter = { ma: await q("select * from public.app_state_ma_schalter"), matrix: await q("select * from public.app_state_matrix_schalter") };
    ERGEBNIS.leseliste = (await versuch(() => q("select muster, regel from public.app_state_ma_leseliste where muster = any($1::text[]) order by 1", [SCHLUESSEL]))).r;
    const verb = {};
    for (const k of SCHLUESSEL) { const r = await versuch(() => als("testa", () => q("select public.app_state_lesbar($1) l", [k]))); verb[k] = r.ok ? r.r[0]?.l : r.fehler; }
    ERGEBNIS.lesbarFuerTesta = verb;
  });
});
