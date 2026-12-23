// ============================================================
//  A3-PERSONAL (23.12.2026) — LE MOTIF D'UN ANTRAG : LES CHAMPS OUBLIÉS (20261223520000).
//  Lecture réelle (sGet) et écriture réelle (sSet) contre PGlite, sessions et droits de la production,
//  interrupteurs comme en production (motiv_nur_entscheider an, komm:antraege_ansicht eigene).
//   ⓪ AVANT : les champs oubliés arrivent chez qui n'a pas le droit (le défaut) ;
//   ① APRÈS : plus aucun mot du motif ; qui, quand, typ, statut, et art/von/bis d'une Änderung restent ;
//   ② APRÈS : qui avait le droit, et l'auteur, lisent exactement comme avant ;
//   ③ APRÈS : une écriture de la liste masquée ne perd aucun champ caché ;
//   ④ INVERSE : la spec revient à l'octet ; rejouée deux fois, la migration ne change rien.
//  Monde inventé. AUCUN navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "state:antraege";
const MIG = "20261223520000_antraege_motiv_restfelder_1223.sql";
const PROFILE = ["master", ...ALLE_PROFILE.filter((p) => p !== "master")];
const LIEST = { urlaub: ["master", "chefin", "lohn", "teamleiter", "verwaltung"], gespraech: ["master", "chefin", "teamleiter"],
  sonstige: ["master", "chefin", "teamleiter"], krank: ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung"] };   // droits de production
const uid = (i) => `00000000-0000-4000-8000-0000117100${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(PROFILE.map((d, i) => [d, uid(i + 1)]));
const maId = (d) => "m-" + d;
const maName = (d) => "Person " + d.charAt(0).toUpperCase() + d.slice(1);
const GEHEIM = "GEHEIM";
const reste = (d) => ({ antragGrund: GEHEIM + " antrag " + d, entscheidGrund: GEHEIM + " entscheid " + d, zurueckGrund: GEHEIM + " zurueck " + d });
const ANTRAEGE = PROFILE.flatMap((d) => [
  { id: "u-" + d, name: maName(d), maId: maId(d), typ: "urlaub", art: "Urlaub", von: "2027-02-01", bis: "2027-02-05", status: "genehmigt", ...reste(d),
    aenderung: { art: "kuerzen", von: "2027-02-01", bis: "2027-02-03", grund: GEHEIM + " aenderung " + d, entscheidGrund: GEHEIM + " ae " + d, status: "offen", am: "2026-12-20T08:00:00Z" } },
  { id: "g-" + d, name: maName(d), maId: maId(d), typ: "gespraech", art: "Gespräch", status: "abgelehnt", ...reste(d) },
  { id: "s-" + d, name: maName(d), maId: maId(d), typ: "sonstige", art: "Sonstiges", status: "abgelehnt", ...reste(d) },
  { id: "k-" + d, name: maName(d), maId: maId(d), typ: "krank", art: "Krank", von: "2026-12-16", bis: "2026-12-17", status: "abgelehnt", ...reste(d),
    kommentar: GEHEIM, begruendung: GEHEIM, text: GEHEIM, thema: GEHEIM, notiz: GEHEIM, dateien: [GEHEIM], rueckfrage: GEHEIM, antwort: GEHEIM },
]);
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: [...PROFILE.map((d) => ({ id: maId(d), name: maName(d) })), { id: "m-x", name: "Emil Beispiel" }], baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const karte = (k, w) => (w === null
  ? roh("update public.app_config set value = value - $1::text where key = 'read_from'", [k])
  : roh("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]));
const motiv = (w) => karte("antraege:motiv_nur_entscheider", w);
const eigene = (w) => karte("komm:antraege_ansicht", w);
const zuruecksetzen = () => roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(ANTRAEGE), A]);
const voll = async () => { const v = (await roh("select value from public.app_state where key = $1", [A]))[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
const fehler = () => G.protokoll.filter((p) => p.status >= 400 && (p.tabelle === "app_state" || /^app_state/.test(p.rpc || "")))
  .map((p) => `${p.rpc || p.tabelle}:${p.status}:${p.fehler}`);

let S, Z, E;
async function liesAls(drole) {
  G.anmelden(KONTEN[drole]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen(); E._eigenEintragVergessen();
  G.protokoll.length = 0;
  return S.sGet(A, null, { frisch: true });
}
async function alleLesen() {
  const r = {};
  for (const d of PROFILE) r[d] = { liste: await liesAls(d), fehler: fehler() };
  return r;
}

let VORHER, NACHHER, SPEC0, SPEC1;
const spec = async () => (await roh("select spec::text as s from public.app_state_eigen_spec where grundschluessel = $1", [A]))[0].s;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  const liste = migrationsListe();
  const ohne = liste.filter((f) => f < MIG);
  for (const f of ohne) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  for (const [d, id] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@mo1117.test`]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id, name) values ($1, $2, 'disposition', $3, true, $4, $5)",
      [id, `${d}@mo1117.test`, d, maId(d), maName(d)]);
  }
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(SD)]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [A, JSON.stringify(ANTRAEGE)]);
  await roh("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  Z = await import("../../lib/kvEigenZeile.js");
  E = await import("../../lib/kvEigenEintrag.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
  await motiv("an"); await eigene("eigene");
  VORHER = await alleLesen(); SPEC0 = await spec();
  await spielen(G.db, MIG);
  NACHHER = await alleLesen(); SPEC1 = await spec();
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

const fremd = (d) => (a) => a.maId !== maId(d) && !(LIEST[a.typ] || LIEST.krank).includes(d);

describe("Anträge : les champs oubliés du motif (20261223520000)", () => {
  it("⓪ AVANT : einsatzleiter lit le motif d'une Änderung, qm et lohn le texte d'une Krankmeldung", () => {
    const g = (d, id) => VORHER[d].liste.find((a) => a.id === id);
    expect(g("einsatzleiter", "u-chefin").aenderung.grund).toMatch(GEHEIM);
    expect(g("qm", "k-chefin").antragGrund).toMatch(GEHEIM);
    expect(g("lohn", "k-chefin").rueckfrage).toMatch(GEHEIM);
  });
  it("① APRÈS : sans le droit, plus un mot ; qui, quand, statut et les dates de l'Änderung restent", () => {
    for (const d of PROFILE) {
      expect(NACHHER[d].fehler, d).toEqual([]);
      expect(NACHHER[d].liste.map((a) => [a.id, a.name, a.typ, a.von, a.bis, a.status])).toEqual(VORHER[d].liste.map((a) => [a.id, a.name, a.typ, a.von, a.bis, a.status]));
      for (const a of NACHHER[d].liste.filter(fremd(d))) expect(JSON.stringify(a), `${d} · ${a.id}`).not.toMatch(GEHEIM);
    }
    expect(NACHHER.einsatzleiter.liste.find((a) => a.id === "u-chefin").aenderung).toEqual({ art: "kuerzen", von: "2027-02-01", bis: "2027-02-03", status: "offen", am: "2026-12-20T08:00:00Z" });
  });
  it("② APRÈS : qui a le droit, et l'auteur, lisent comme avant", () => {
    for (const d of PROFILE) for (const a of NACHHER[d].liste.filter((x) => !fremd(d)(x)))
      expect(a, `${d} · ${a.id}`).toEqual(VORHER[d].liste.find((x) => x.id === a.id));
    expect(NACHHER.verwaltung.liste.find((a) => a.id === "u-chefin").aenderung.grund).toMatch(GEHEIM);
  });
  it("③ APRÈS : einsatzleiter et lohn écrivent leur liste masquée — aucun champ caché ne se perd", async () => {
    for (const [d, id] of [["einsatzleiter", "k-chefin"], ["lohn", "u-chefin"]]) {
      await zuruecksetzen(); const l = await liesAls(d);
      const err = await S.sSet(A, l.map((a) => (a.id === id ? { ...a, status: "storniert" } : a))).then(() => null, (x) => x);
      expect(err, d + " " + String(err && (err.code || err.message))).toBeNull();
      const n = await voll();
      for (const alt of ANTRAEGE) expect(n.find((a) => a.id === alt.id), `${d} · ${alt.id}`).toEqual(alt.id === id ? { ...alt, status: "storniert" } : alt);
    }
  });
  it("④ rejouée : inchangée ; INVERSE : la spec d'avant, à l'octet", async () => {
    await spielen(G.db, MIG); expect(await spec()).toBe(SPEC1); expect(SPEC1).not.toBe(SPEC0);
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback", MIG.replace(".sql", "_inverse.sql")), "utf8");
    await G.db.exec(inv); expect(await spec()).toBe(SPEC0); await G.db.exec(inv); expect(await spec()).toBe(SPEC0);
  });
});
