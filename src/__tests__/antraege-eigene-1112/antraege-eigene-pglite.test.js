// ============================================================
//  12.11.2026 — Anträge « eigene » (décision du propriétaire, A …bo4s) :
//  SERVEUR. Migration 20261112431180 (app_state_spec_recht). Lecture réelle
//  de state:antraege par le client (sGet) contre PGlite, sous la session de
//  chacun des 15 profils de bureau, avec les droits de production.
//
//  Sous read_from["komm:antraege_ansicht"] = "eigene" :
//   · les 7 profils sans « antr » et sans Schreibbereich (unterkunft,
//     fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, material,
//     projektmanager) : SA demande entière, celles des autres en liste
//     courte (ni motif, ni « detail », ni AU) ;
//   · lnb (schreiben.zeitbefund, 428500) : la liste entière au serveur ;
//   · les 7 profils avec « antr » : inchangés.
//  Absent ou « an » : chaque lecture = celle d'avant, à l'octet.
//  ROUGE SANS 431180 : ② (les 7 lisent encore les motifs des autres).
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
const MIG = "20261112431180_antraege_eigene_ohne_ansicht.sql";
const PROFILE = ALLE_PROFILE.filter((p) => p !== "master");          // les 14 profils Dispo à compte (master = administrator, témoin à part)
const KURZ_NUR = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "material", "projektmanager"];
const KURZ = new Set(["art", "bis", "deletedAt", "id", "maId", "name", "status", "typ", "von"]);
const uid = (i) => `00000000-0000-4000-8000-0000431180${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(["master", ...PROFILE].map((d, i) => [d, uid(i + 1)]));
const maId = (d) => "m-" + d;
const maName = (d) => "Person " + d.charAt(0).toUpperCase() + d.slice(1);
const ANTRAEGE = ["master", ...PROFILE].map((d, i) => ({
  id: "ae-" + d, name: maName(d), maId: maId(d), typ: i % 3 ? "urlaub" : "krank", art: i % 3 ? "Urlaub" : "Krank",
  von: "2026-11-16", bis: "2026-11-17", status: "eingereicht", detail: "Motiv von " + d, grund: "Grund " + d,
  ...(i % 3 ? {} : { fileId: "f-au-" + d, fname: "au.pdf" }), erstellt: "2026-11-10T08:00:00Z",
}));
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: ANTRAEGE.map((a) => ({ id: a.maId, name: a.name })), baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const wert = (w) => (w === null
  ? roh("update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from'")
  : roh("update public.app_config set value = value || jsonb_build_object('komm:antraege_ansicht', $1::text) where key = 'read_from'", [w]));
const fehler = () => G.protokoll.filter((p) => p.status >= 400 && (p.tabelle === "app_state" || /^app_state/.test(p.rpc || "")))
  .map((p) => `${p.rpc || p.tabelle}:${p.status}:${p.fehler}`);

let S, Z, E, GESPIELT = false;
async function liesAls(drole) {
  G.anmelden(KONTEN[drole]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen(); E._eigenEintragVergessen();
  G.protokoll.length = 0;
  return S.sGet(A, null, { frisch: true });
}
async function alleLesen() {
  const r = {};
  for (const d of ["master", ...PROFILE]) { r[d] = { liste: await liesAls(d), fehler: fehler() }; }
  return r;
}

let AUS, AN, EIGENE;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) { await spielen(G.db, f); if (f === MIG) GESPIELT = true; }
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  for (const [d, id] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@ae1112.test`]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id, name) values ($1, $2, 'disposition', $3, true, $4, $5)",
      [id, `${d}@ae1112.test`, d, maId(d), maName(d)]);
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
  await wert(null); AUS = await alleLesen();
  await wert("an"); AN = await alleLesen();
  await wert("eigene"); EIGENE = await alleLesen();
  await wert(null);
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

describe("Anträge eigene — le serveur (431180)", () => {
  it("⓪ témoin : AUS, les 15 profils lisent toutes les demandes, la leur entière, sans erreur ; les 7 lisent aujourd'hui les motifs des autres", () => {
    for (const d of ["master", ...PROFILE]) {
      expect(AUS[d].fehler, d).toEqual([]);
      expect(AUS[d].liste.map((a) => a.id), d).toEqual(ANTRAEGE.map((a) => a.id));
      expect(AUS[d].liste.find((a) => a.maId === maId(d)), d).toEqual(ANTRAEGE.find((a) => a.maId === maId(d)));
    }
    for (const d of KURZ_NUR) {
      expect(AUS[d].liste.filter((a) => a.maId !== maId(d) && a.detail).length, d + " : la fuite d'aujourd'hui").toBeGreaterThan(0);
    }
  });

  it("① la migration est posée", () => {
    expect(GESPIELT, MIG).toBe(true);
  });

  it("② « eigene » : chacun des 7 lit SA demande entière, celles des autres en liste courte (ni motif ni AU)", () => {
    for (const d of KURZ_NUR) {
      const l = EIGENE[d].liste;
      expect(EIGENE[d].fehler, d).toEqual([]);
      expect(Array.isArray(l) && l.length, d).toBe(ANTRAEGE.length);   // les autres restent (Plan, absences), en court
      for (const a of l) {
        if (a.maId === maId(d)) { expect(a, d + " : la sienne").toEqual(ANTRAEGE.find((x) => x.id === a.id)); continue; }
        expect(Object.keys(a).filter((k) => !KURZ.has(k)), d + " lit trop de " + a.id).toEqual([]);
      }
    }
  });

  it("③ « eigene » : lnb (Zeiterfassung) et les 7 profils avec « antr » lisent comme avant", () => {
    for (const d of ["master", ...PROFILE].filter((x) => !KURZ_NUR.includes(x))) {
      expect(EIGENE[d].fehler, d).toEqual([]);
      expect(EIGENE[d].liste, d).toEqual(AUS[d].liste);
    }
  });

  it("④ « an » (la règle écran du 11.11) : le serveur répond comme AUS, pour les 15", () => {
    for (const d of ["master", ...PROFILE]) expect(AN[d], d).toEqual(AUS[d]);
  });
});
