// ============================================================
//  A3-PERSONAL (23.12.2026) — LE VERLAUF ET LES DONNÉES D'UNE PERSONNE (20261223520300).
//  Vraies sessions contre PGlite, droits copiés de la production, les trois portes de lecture.
//   ⓪ AVANT : six profils lisent anniversaire, adresse, téléphone, e-mail d'avant et d'après ;
//   ① posée, clé AUS : identique ; ② clé AN : « Telefon geändert » pour TOUS, la ligne reste, la lecture directe ne la rend plus ;
//   ③ rejouée : inchangée ; INVERSE : les deux masques reviennent à l'octet.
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

const MIG = "20261223520300_verlauf_personendaten_ohne_wert_1223.sql";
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
const MIT_SCHIRM = ["master", "chefin", "teamleiter", "qm"], OHNE_SCHIRM = ["einsatzleiter", "verwaltung"];
const FELDER = ["geburtstag", "start", "tel", "email"];
const zeilen = [...FELDER.map((f) => ["mitarbeiter_geaendert", `m-${f}`, { feld: f, name: "Emil Beispiel" }]),
  ["mitarbeiter_geaendert", "m-eintritt", { feld: "eintritt", name: "Emil Beispiel" }],
  ["eintrag_richtiggestellt", "m-korr", { art: "korrektur", korrigiert: "x", richtig: "GEHEIM-R", vorher: { aktion: "mitarbeiter_geaendert", vorher: "GEHEIM-V", nachher: "GEHEIM-N" } }],
  ["funktion_angelegt", "m-funk", {}]];
const lesen = async () => { const r = {}; for (const d of PROFILE) r[d] = {
  seite: await als(d, "select * from public.verlauf_seite() where domaene = 'stammdaten' order by server_id"),
  refs: await als(d, "select * from public.verlauf_zu_refs($1) order by server_id", [zeilen.map((z) => z[1])]),
  richtig: await als(d, "select * from public.verlauf_richtigstellungen() order by server_id"),
  direkt: await als(d, "select id as server_id, aktion, akteur_name as akteur, ref_text as ref, vorher, nachher, payload from public.event_log where domaene = 'stammdaten' order by id") }; return r; };
const defs = async () => JSON.stringify(await roh("select proname, pg_get_functiondef(oid) d, proacl::text from pg_proc where proname in ('verlauf_wert_maske','verlauf_details_maske','verlauf_direkt_verdeckt') order by 1"));
const schalter = (w) => karte("verlauf:personendaten_ohne_wert_1223", w);

let S, VORHER, DEF0;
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
  for (const [aktion, ref, details] of zeilen)
    await roh("insert into public.event_log (am, typ, tabelle, domaene, aktion, akteur_name, vorher, nachher, ref_text, payload, quelle_key) values (now(), 'x', 'app_state', 'stammdaten', $1, 'x', 'GEHEIM-V', 'GEHEIM-N', $2, $3::jsonb, 'verlauf')", [aktion, ref, JSON.stringify({ details })]);
  await schalter("an"); VORHER = await lesen(); DEF0 = await defs();
  await spielen(G.db, MIG);
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

const geheim = (x) => JSON.stringify(x).includes("GEHEIM");
const nurAndere = (zz) => zz.filter((z) => !["m-eintritt", "m-funk"].includes(z.ref));
describe("Verlauf : les données d'une personne (20261223520300)", () => {
  it("⓪ AVANT : les six profils lisent les quatre données", () => {
    for (const d of [...MIT_SCHIRM, ...OHNE_SCHIRM]) expect(nurAndere(VORHER[d].seite).filter(geheim)).toHaveLength(5);
    for (const d of MIT_SCHIRM) expect(nurAndere(VORHER[d].direkt).filter(geheim)).toHaveLength(5);
  });
  it("② clé AN : plus aucune valeur, pour personne, par les trois portes ni en lecture directe ; la trace et les autres champs restent", async () => {
    const N = await lesen();
    for (const d of PROFILE) for (const p of ["seite", "refs", "richtig"]) {
      expect(geheim(nurAndere(N[d][p])), `${d} · ${p}`).toBe(false);
      expect(N[d][p].map((z) => [z.server_id, z.aktion, z.akteur, z.ref]), `${d} · ${p}`).toEqual(VORHER[d][p].map((z) => [z.server_id, z.aktion, z.akteur, z.ref]));
      expect(N[d][p].filter((z) => ["m-eintritt", "m-funk"].includes(z.ref)), d).toEqual(VORHER[d][p].filter((z) => ["m-eintritt", "m-funk"].includes(z.ref)));
    }
    for (const d of [...MIT_SCHIRM, ...OHNE_SCHIRM]) {
      expect(N[d].seite.slice(0, 4).map((z) => [z.vorher, z.nachher])).toEqual(["Geburtstag", "Adresse", "Telefon", "E-Mail"].map((w) => [null, `${w} geändert`]));
      expect(N[d].seite[0].details).toEqual({ feld: "geburtstag", name: "Emil Beispiel" });
    }
    for (const d of PROFILE) { expect(geheim(nurAndere(N[d].direkt)), d).toBe(false); expect(N[d].direkt).toEqual(VORHER[d].direkt.filter((z) => ["m-eintritt", "m-funk"].includes(z.ref))); }
  });
  it("① clé AUS : identique à hier, tous les profils", async () => {
    for (const w of [null, "ein"]) { await schalter(w); expect(await lesen()).toEqual(VORHER); }
    await schalter("an");
  });
  it("③ rejouée : inchangée ; INVERSE : à l'octet, puis reposable", async () => {
    const d1 = await defs(); expect(d1).not.toBe(DEF0);
    await spielen(G.db, MIG); expect(await defs()).toBe(d1);
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback", MIG.replace(".sql", "_inverse.sql")), "utf8");
    await G.db.exec(inv); expect(await defs()).toBe(DEF0); await G.db.exec(inv); expect(await lesen()).toEqual(VORHER);
    await spielen(G.db, MIG); expect(await defs()).toBe(d1);
  });
  it("④ posée après la migration de vitesse 20261223624000 : même effet, et son inverse aussi", async () => {
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback", MIG.replace(".sql", "_inverse.sql")), "utf8");
    await G.db.exec(inv); await spielen(G.db, "20261223624000_verlauf_hp_plan_behalten_1223.sql");
    const d0 = await defs(); expect(d0).toContain("SRV2 20261223624000"); expect(await lesen()).toEqual(VORHER);
    await spielen(G.db, MIG); const N = await lesen();
    for (const d of PROFILE) for (const p of Object.keys(N[d])) expect(geheim(nurAndere(N[d][p])), `${d} · ${p}`).toBe(false);
    await G.db.exec(inv); expect(await defs()).toBe(d0);
  });
});
