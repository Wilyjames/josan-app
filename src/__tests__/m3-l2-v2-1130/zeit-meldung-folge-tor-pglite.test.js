// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026) · C09 — la porte « erledigt » passe les gardes du serveur, droits de prod.
//  PGlite, toutes les migrations, droits de rôle de production (supabase/baseline/rollenrechte-produktion.json),
//  interrupteurs de lecture/écriture des Anträge comme en prod au 30.11 (antraege.form_check = ein,
//  antraege:motiv_nur_entscheider = an, komm:antraege_ansicht = eigene ; portes c15 e18–e22 armées).
//   ① l'Einsatzleitung marque une Nachmeldung accordée « erledigt » ; le Lohn, une Reklamation
//   ② seule la marque `folge` change : statut, autres champs et AUTRES Anträge restent à l'octet (y compris
//      les champs que la lecture projetée cache à ce profil)
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "state:antraege";
const PROFILE = ["master", "einsatzleiter", "lohn", "chefin"];
const uid = (i) => `00000000-0000-4000-8000-0000113011${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(PROFILE.map((d, i) => [d, uid(i + 1)]));
const ANTRAEGE = [
  { id: "nm-1", typ: "nachmeldung", name: "Ma Probe", maId: "m-1", von: "2026-11-26", bis: "2026-11-26", baustelle: "BS-Probe",
    gemeldetMin: 480, detail: "Aushilfe", status: "genehmigt", entschieden: "2026-11-27T10:00:00.000Z", erstellt: "2026-11-26T18:00:00Z" },
  { id: "rk-1", typ: "reklamation", name: "Ma Probe", maId: "m-1", von: "2026-10-28", bis: "2026-10-28", detail: "Pause falsch",
    status: "genehmigt", entschieden: "2026-11-27T10:00:00.000Z", erstellt: "2026-11-20T18:00:00Z" },
  { id: "u-1", typ: "urlaub", name: "Andere Person", maId: "m-2", von: "2026-12-01", bis: "2026-12-03", detail: "Hochzeit", grund: "privat",
    status: "eingereicht", erstellt: "2026-11-10T08:00:00Z" },
];
const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async () => { const v = (await roh("select value from public.app_state where key = $1", [A]))[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
let S, T, E1, E2;

async function als(drole, fn) {
  G.anmelden(KONTEN[drole]);
  S._resetFuerTests && S._resetFuerTests();
  const V = await import("../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: drole, drole });
  return fn();
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");   // monde de banc PGlite seulement : les droits de prod remplacent la semence
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  for (const [d, id] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@l2v2.test`]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv, name) values ($1, $2, 'disposition', $3, true, $4)", [id, `${d}@l2v2.test`, d, "Konto " + d]);
  }
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ firma: "Test", schreibrechte: {}, mitarbeiter: [{ id: "m-1", name: "Ma Probe" }, { id: "m-2", name: "Andere Person" }], baustellen: [] })]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [A, JSON.stringify(ANTRAEGE)]);
  await roh("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await roh(`update public.app_config set value = value || '{"antraege.form_check":"ein","antraege:motiv_nur_entscheider":"an","komm:antraege_ansicht":"eigene","zeit:nachmeldung_reklamation":"an","zeit:meldung_folge_1130":"an"}'::jsonb where key = 'read_from'`);
  await roh("update public.app_state_c15_schalter set scharf = true where tuer in ('e18', 'e19', 'e20', 'e21', 'e22_14')");
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
  T = await import("../../modules/abwesenheit/zeitMeldungFolgeTor.js");
  E1 = await als("einsatzleiter", () => T.zeitMeldungFolgeErledigen({ id: "nm-1", was: "ist", akteur: "einsatzleiter", jetzt: "2026-11-30T09:00:00.000Z" }));
  E2 = await als("lohn", () => T.zeitMeldungFolgeErledigen({ id: "rk-1", was: "korrektur", akteur: "lohn", jetzt: "2026-11-30T09:05:00.000Z" }));
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

describe("C09 · la porte « erledigt », gardes du serveur et droits de prod", () => {
  it("① l'Einsatzleitung (Nachmeldung) et le Lohn (Reklamation) passent", () => {
    expect(E1 && E1.ok, JSON.stringify(E1)).toBe(true);
    expect(E2 && E2.ok, JSON.stringify(E2)).toBe(true);
  });
  it("② seule la marque `folge` change ; les autres Anträge restent à l'octet", async () => {
    const l = await voll();
    expect(l.map((a) => a.id)).toEqual(["nm-1", "rk-1", "u-1"]);
    expect(l[0]).toEqual({ ...ANTRAEGE[0], folge: { erledigtAm: "2026-11-30T09:00:00.000Z", was: "ist" } });
    expect(l[1]).toEqual({ ...ANTRAEGE[1], folge: { erledigtAm: "2026-11-30T09:05:00.000Z", was: "korrektur" } });
    expect(l[2]).toEqual(ANTRAEGE[2]);   // le motif caché à l'Einsatzleitung n'est pas perdu
  });
});
