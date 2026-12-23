// ============================================================
//  A3-PERSONAL (23.12.2026) — LE MOTIF D'UN ANTRAG AU VERLAUF (20261223520100, 20261223520200).
//  Vraies sessions contre PGlite, droits de la production, les trois portes de lecture du Verlauf.
//   ⓪ AVANT : einsatzleiter, lohn et verwaltung reçoivent un motif qu'ils n'ont pas le droit de lire (le défaut) ;
//   ① APRÈS : le motif seulement avec le droit du type ; la ligne, elle, reste, dans l'ordre d'avant ;
//   ② mes gestes, mon nom, les autres types et domaines : comme avant ; clé éteinte : rien n'est caché ;
//   ③ rejouée : inchangée ; INVERSE : les trois fonctions reviennent à l'octet.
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

const MIG = "20261223520100_verlauf_antrag_motiv_1223.sql", REST = "20261223520200_verlauf_antrag_motiv_rest_1223.sql";
const PROFILE = ["master", ...ALLE_PROFILE.filter((p) => p !== "master")];
const uid = (i) => `00000000-0000-4000-8000-0000117100${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(PROFILE.map((d, i) => [d, uid(i + 1)]));
const maId = (d) => "m-" + d;
const maName = (d) => "Person " + d.charAt(0).toUpperCase() + d.slice(1);
const GEHEIM = "GEHEIM";
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: [...PROFILE.map((d) => ({ id: maId(d), name: maName(d) })), { id: "m-x", name: "Emil Beispiel" }], baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const karte = (k, w) => (w === null
  ? roh("update public.app_config set value = value - $1::text where key = 'read_from'", [k])
  : roh("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]));
const motiv = (w) => karte("antraege:motiv_nur_entscheider", w);
const eigene = (w) => karte("komm:antraege_ansicht", w);

const ZEILEN = [["antrag_abgelehnt", "urlaub"], ["antrag_abgelehnt", "sonderurlaub"], ["antrag_abgelehnt", "krank"], ["antrag_abgelehnt", "gespraech"], ["antrag_abgelehnt", "sonstige"],
  ["urlaub_aenderung_beantragt", "Abwesenheit"], ["urlaub_aenderung_abgelehnt", "Abwesenheit"], ["antrag_zurueckgezogen", "Abwesenheit"],
  ["antrag_abgelehnt", "tausch"], ["buchung", "urlaub", "verwaltung"],
  ["urlaub_storniert", "-", "verwaltung"], ["zeitbefund_abwesenheit", "-", "zeitbefund"],   // 520200
  ["antrag_abgelehnt", "krank", "antraege", maName("lohn")], ["antrag_abgelehnt", "gespraech", "antraege", "Emil Beispiel", KONTEN.lohn]];
// droits de production : sonder.antrag_urlaub, personal.gesundheit_lesen, sonder.antrag_sonstige
const DARF = { u: ["master", "chefin", "lohn", "teamleiter", "verwaltung"], k: ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung"], s: ["master", "chefin", "teamleiter"] };
const darf = (d, z) => {
  if (z.aktion === "urlaub_storniert") return DARF.u.includes(d);
  if (z.aktion === "zeitbefund_abwesenheit") return DARF.u.includes(d) && DARF.k.includes(d);
  const [aktion, typ] = z.aktion.startsWith("urlaub_aenderung") ? [z.aktion, "urlaub"] : [z.aktion, JSON.parse(z.ref).typ];
  if (z.domaene !== "antraege" || typ === "tausch" || (d === "lohn" && /Person Lohn|gespraech/.test(z.ref) && (z.ref.includes("Person Lohn") || z.eigen))) return true;
  if (aktion === "antrag_zurueckgezogen") return DARF.s.includes(d);
  return DARF[/urlaub/.test(typ) ? "u" : typ === "krank" ? "k" : "s"].includes(d);
};
const PORTEN = { seite: ["select * from public.verlauf_seite()"], refs: ["select * from public.verlauf_zu_refs($1)", () => [ZEILEN.map(([, typ, , name = "Emil Beispiel"]) => JSON.stringify({ antragId: "x", typ, name }))]],
  richtig: ["select * from public.verlauf_richtigstellungen('antrag_abgelehnt')"] };
const als = (d, q, a = []) => G.reihe(async () => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[d], role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(q, a)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
});
async function alleLesen() {
  const letzte = Math.max(...(await roh("select id from public.event_log where akteur is not null")).map((r) => +r.id));   // le geste de lohn lui-même
  const r = {};
  for (const d of PROFILE) { r[d] = {}; for (const [p, [q, a]] of Object.entries(PORTEN)) r[d][p] = (await als(d, q, a ? a() : [])).map((z) => ({ ...z, eigen: +z.server_id === letzte })); }
  return r;
}
const defs = async () => JSON.stringify((await roh("select proname, pg_get_functiondef(oid) d, proacl::text from pg_proc where proname in ('verlauf_seite','verlauf_zu_refs','verlauf_richtigstellungen') order by 1")));

let S, VORHER, NACHHER, DEF0, DEF1;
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
  S.setDemo(false);
  await ruhe(); await ruhe();
  await motiv("an"); await eigene("eigene");
  // comme en production : le masque du Verlauf (418650) est allumé
  await roh("update public.app_state_c15_schalter set scharf = true where tuer = 'e21_02'");
  await karte("verlauf:antraege_wie_bildschirm", "an");
  await roh("select public.verlauf_antraege_anwenden()");
  for (const [aktion, typ, domaene = "antraege", name = "Emil Beispiel", akteur = null] of ZEILEN)
    await roh("insert into public.event_log (am, typ, tabelle, domaene, aktion, akteur, akteur_name, grund, ref_text, payload, quelle_key) values (now(), 'x', 'app_state', $1, $2, $3, 'x', $4, $5, '{}'::jsonb, 'verlauf')",
      [domaene, aktion, akteur, `${GEHEIM} ${aktion} ${typ} ${name}`, JSON.stringify({ antragId: "x", typ, name })]);
  VORHER = await alleLesen(); DEF0 = await defs();
  await spielen(G.db, MIG); await spielen(G.db, REST);
  NACHHER = await alleLesen(); DEF1 = await defs();
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });


describe("Verlauf : le motif d'un Antrag (20261223520100)", () => {
  it("⓪ AVANT : einsatzleiter, lohn et verwaltung reçoivent un motif sans en avoir le droit, par les trois portes", () => {
    for (const d of ["einsatzleiter", "lohn", "verwaltung"]) for (const p of Object.keys(PORTEN))
      expect(VORHER[d][p].filter((z) => z.grund && !darf(d, z)).length, `${d} · ${p}`).toBeGreaterThan(0);
  });
  it("① APRÈS : le motif seulement avec le droit ; les mêmes lignes, et rien d'autre ne change", () => {
    for (const d of PROFILE) for (const p of Object.keys(PORTEN))
      expect(NACHHER[d][p], `${d} · ${p}`).toEqual(VORHER[d][p].map((z) => ({ ...z, grund: darf(d, z) ? z.grund : null })));
    const el = NACHHER.einsatzleiter.seite.filter((z) => z.domaene === "antraege" && z.grund).map((z) => JSON.parse(z.ref).typ).sort();
    expect(el).toEqual(["krank", "krank", "tausch"]);
    expect(NACHHER.verwaltung.seite.find((z) => z.aktion === "urlaub_aenderung_beantragt").grund).toMatch(GEHEIM);
  });
  it("①b la porte e21_02 fermée (418650 sans effet) : qm et les autres ne reçoivent pas plus de motifs", async () => {
    await roh("update public.app_state_c15_schalter set scharf = false where tuer = 'e21_02'");
    const l = await alleLesen(); await roh("update public.app_state_c15_schalter set scharf = true where tuer = 'e21_02'");
    for (const d of PROFILE) for (const p of Object.keys(PORTEN)) expect(l[d][p].filter((z) => z.grund && !darf(d, z)), `${d} · ${p}`).toEqual([]);
  });
  it("② lohn lit son geste et la ligne à son nom ; clé éteinte : comme avant", async () => {
    const l = NACHHER.lohn.seite.filter((z) => z.grund);
    expect(l.some((z) => z.ref.includes("Person Lohn"))).toBe(true); expect(l.some((z) => z.eigen)).toBe(true);
    await motiv(null); expect(await alleLesen()).toEqual(VORHER); await motiv("an");
  });
  it("③ rejouée : inchangée ; INVERSE : les définitions et les droits d'avant, à l'octet, deux fois", async () => {
    await spielen(G.db, MIG); await spielen(G.db, REST); expect(await defs()).toBe(DEF1); expect(DEF1).not.toBe(DEF0);
    const nur = async () => (await roh("select prosrc from pg_proc where proname = 'verlauf_antrag_grund'"))[0].prosrc;
    await G.db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/rollback", REST.replace(".sql", "_inverse.sql")), "utf8")); const b = await nur();
    await spielen(G.db, MIG); expect(await nur()).toBe(b); expect(b).not.toMatch(/urlaub_storniert/);
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback", MIG.replace(".sql", "_inverse.sql")), "utf8");
    await G.db.exec(inv); expect(await defs()).toBe(DEF0); await G.db.exec(inv); expect(await defs()).toBe(DEF0);
  });
});
