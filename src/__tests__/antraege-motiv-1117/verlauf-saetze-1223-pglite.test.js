// ============================================================
//  A3-PERSONAL (23.12.2026) — LE VERLAUF ET LES LOHNSÄTZE (20261223520400).
//  Vraies sessions contre PGlite, droits copiés de la production, les portes de lecture et la lecture directe.
//   ⓪ AVANT : Teamleitung et QM lisent les taux ; ① APRÈS : « — » sans lohn.saetze_lesen, la ligne reste, le droit garde tout ;
//   ② rejouée : inchangée ; INVERSE : à l'octet ; ③ dans les deux ordres avec 520300, et après 624000.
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

const MIG = "20261223520400_verlauf_lohnsaetze_1223.sql";
const PROFILE = ["master", ...ALLE_PROFILE.filter((p) => p !== "master")];
const uid = (i) => `00000000-0000-4000-8000-0000117100${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(PROFILE.map((d, i) => [d, uid(i + 1)]));
const maId = (d) => "m-" + d;
const maName = (d) => "Person " + d.charAt(0).toUpperCase() + d.slice(1);
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: [...PROFILE.map((d) => ({ id: maId(d), name: maName(d) })), { id: "m-x", name: "Emil Beispiel" }], baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const karte = (k, w) => (w === null
  ? roh("update public.app_config set value = value - $1::text where key = 'read_from'", [k])
  : roh("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]));
const als = (d, q, a = []) => G.reihe(async () => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[d], role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(q, a)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
});
const MIT_RECHT = ["master", "chefin", "lohn"], SCHIRM_OHNE = ["teamleiter", "qm"];
const SAETZE = [
  ["lohn_einstellung_gesetzt", "s-1", { schluessel: "F2-mindestlohn", gueltigAb: "2026-01", wert: "GEHEIM-D", rolle: "lohn" }],
  ["lohn_konfig_geaendert", "s-2", { regeln: ["a"] }],
  ["vma_regel_geaendert", "s-3", { modus: "satz", satz: "GEHEIM-D", schwelle: "GEHEIM-D", gueltigAb: null, lohnart: "1" }],
  ["zuschlag_regel_geaendert", "s-4", { regel: "Nacht", feld: "Satz", gueltigAb: "01.01.2026", neuesFeld: "GEHEIM-D" }],
  ["zuschlag-regel geloescht", "s-5", { regel: "Nacht" }],
  ["nachweis_satz_geaendert", "s-6", { satz: "GEHEIM-D", einheit: "%" }],
  ["funktions_zusatz_ausgangswert_geaendert", "s-7", { funktion: "Probe", einheit: "EUR/h" }],
  ["lohn_regel_geaendert", "s-8", null],
  ["eintrag_richtiggestellt", "s-9", { art: "korrektur", korrigiert: "x", richtig: "GEHEIM-R", vorher: { aktion: "vma_regel_geaendert", akteur: "x", vorher: "GEHEIM-V", nachher: "GEHEIM-N" } }],
];
const ANDERE = [["pausenregel_geaendert", "a-1", { feld: "min" }], ["eintrag_richtiggestellt", "a-2", { art: "korrektur", korrigiert: "y", richtig: "r", vorher: { aktion: "pausenregel_geaendert", vorher: "a" } }]];
const zeilen = [...SAETZE, ...ANDERE];
const satz = (zz) => zz.filter((z) => z.ref.startsWith("s-")), andere = (zz) => zz.filter((z) => z.ref.startsWith("a-"));
const PERSON = "20261223520300_verlauf_personendaten_ohne_wert_1223.sql", TEMPO = "20261223624000_verlauf_hp_plan_behalten_1223.sql";
const inverse = async (f) => G.db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/rollback", f.replace(".sql", "_inverse.sql")), "utf8"));
const lesen = async () => { const r = {}; for (const d of PROFILE) r[d] = {
  gezielt: ((await als(d, "select public.verlauf_gezielt($1::text[], null, null, null, 5000) r", [[...new Set(zeilen.map((z) => z[0]))]]))[0].r.zeilen || []).filter((z) => z.domaene === "lohn"),
  seite: await als(d, "select * from public.verlauf_seite() where domaene = 'lohn' order by server_id"),
  refs: await als(d, "select * from public.verlauf_zu_refs($1) order by server_id", [zeilen.map((z) => z[1])]),
  richtig: await als(d, "select * from public.verlauf_richtigstellungen() order by server_id"),
  direkt: await als(d, "select id as server_id, aktion, akteur_name as akteur, ref_text as ref, vorher, nachher, payload from public.event_log where domaene = 'lohn' order by id") }; return r; };
const defs = async () => JSON.stringify(await roh("select proname, pg_get_functiondef(oid) d, proacl::text from pg_proc where proname in ('verlauf_wert_maske','verlauf_details_maske','verlauf_direkt_verdeckt') order by 1"));

let S, VORHER, DEF0;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  const liste = migrationsListe();
  const ohne = liste.filter((f) => f < MIG && f !== PERSON);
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
  for (const [aktion, ref, details] of zeilen)
    await roh("insert into public.event_log (am, typ, tabelle, domaene, aktion, akteur_name, vorher, nachher, ref_text, payload, quelle_key) values (now(), 'x', 'app_state', 'lohn', $1, 'x', 'GEHEIM-V', 'GEHEIM-N', $2, $3::jsonb, 'verlauf')", [aktion, ref, JSON.stringify({ details })]);
  VORHER = await lesen(); DEF0 = await defs();
  await spielen(G.db, MIG);
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

const geheim = (x) => JSON.stringify(x).includes("GEHEIM");
const TUEREN = ["seite", "refs", "richtig", "gezielt"];
const pruefen = async (wo) => {
  const N = await lesen();
  for (const d of PROFILE) {
    for (const t of TUEREN) {
      expect(N[d][t].map((z) => [z.server_id, z.aktion, z.akteur, z.ref, z.grund]), `${wo} · ${d} · ${t} : la trace reste`).toEqual(VORHER[d][t].map((z) => [z.server_id, z.aktion, z.akteur, z.ref, z.grund]));
      expect(andere(N[d][t]), `${wo} · ${d} · ${t} : les autres lignes`).toEqual(andere(VORHER[d][t]));
    }
    if (MIT_RECHT.includes(d)) expect(N[d], `${wo} · ${d} a le droit`).toEqual(VORHER[d]);
    else { expect(geheim(satz(N[d].direkt).concat(...TUEREN.map((t) => satz(N[d][t])))), `${wo} · ${d}`).toBe(false); expect(N[d].direkt, d).toEqual(andere(VORHER[d].direkt)); }
  }
  return N;
};
describe("Verlauf : les Lohnsätze (20261223520400)", () => {
  it("⓪ AVANT : Teamleitung et QM lisent chaque taux, par les portes et en direct", () => {
    for (const d of [...MIT_RECHT.slice(0, 2), ...SCHIRM_OHNE]) { expect(satz(VORHER[d].seite).filter(geheim), d).toHaveLength(9); expect(satz(VORHER[d].direkt).filter(geheim), d).toHaveLength(9); }
  });
  it("① APRÈS : « — » pour qui n'a pas lohn.saetze_lesen ; la règle, la date et la personne restent", async () => {
    const N = await pruefen("posée");
    for (const d of SCHIRM_OHNE) {
      expect(satz(N[d].seite).every((z) => z.vorher === "—" && z.nachher === "—"), d).toBe(true);
      const von = (r) => N[d].seite.find((z) => z.ref === r).details;
      expect(von("s-1")).toEqual({ schluessel: "F2-mindestlohn", gueltigAb: "2026-01", wert: "—", rolle: "lohn" });
      expect(von("s-3")).toEqual({ modus: "satz", satz: "—", schwelle: "—", gueltigAb: null, lohnart: "1" });
      expect(von("s-4")).toEqual({ regel: "Nacht", feld: "Satz", gueltigAb: "01.01.2026", neuesFeld: "—" });
      expect(von("s-9")).toEqual({ art: "korrektur", korrigiert: "x", richtig: "—", vorher: { aktion: "vma_regel_geaendert", akteur: "x", vorher: "—", nachher: "—" } });
    }
  });
  it("② rejouée : inchangée ; INVERSE : à l'octet, deux fois, puis reposable", async () => {
    const d1 = await defs(); expect(d1).not.toBe(DEF0);
    await spielen(G.db, MIG); expect(await defs()).toBe(d1);
    await inverse(MIG); expect(await defs()).toBe(DEF0); await inverse(MIG); expect(await lesen()).toEqual(VORHER);
    await spielen(G.db, MIG); expect(await defs()).toBe(d1);
  });
  it("③ les deux ordres avec 520300, chaque inverse seul, et après 624000", async () => {
    await inverse(MIG);
    await spielen(G.db, PERSON); const p = await defs(); await spielen(G.db, MIG); const pm = await defs(); await pruefen("après 520300");
    await inverse(MIG); expect(await defs()).toBe(p); await inverse(PERSON); expect(await defs()).toBe(DEF0);
    await spielen(G.db, MIG); const m = await defs(); await spielen(G.db, PERSON); expect((await defs()).length).toBe(pm.length); await pruefen("avant 520300");
    await inverse(PERSON); expect(await defs()).toBe(m); await inverse(MIG); expect(await defs()).toBe(DEF0);
    await spielen(G.db, TEMPO); const t = await defs(); expect(t).toContain("SRV2 20261223624000");
    await spielen(G.db, MIG); await pruefen("après 624000"); await inverse(MIG); expect(await defs()).toBe(t); await spielen(G.db, MIG);
  });
});
