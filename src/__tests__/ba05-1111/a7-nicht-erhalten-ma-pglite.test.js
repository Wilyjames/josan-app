// ============================================================
//  BA-05 · BLOQUANT TERRAIN A7 (M2.audit-material …qrfe) — LE MITARBEITER
//  SIGNALE « MATERIAL NICHT ERHALTEN ». Sakra-Mappe → « Nicht erhalten » →
//  materialRepository.nichtErhaltenMelden → écriture de state:material ; la
//  règle MA (20261027035900 l.1078) n'avait pas de partie `nichtErhalten` →
//  « rest: gleich » → refus 42501 à chaque essai. Migration 20261111418420.
//  Décor et cas A7 repris du banc de M2 (material-ma-entlastet-sich-selbst-
//  pglite.rouge.test.js) ; + deux gardes. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-0000a0d17101";
const KEY = "state:material";
const BS = "Audit-Stadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];

const START = () => ({
  inventar: [{ id: "art-aud", name: "Aud-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 10, mindest: 1 }],
  bewegungen: [
    { id: "b-berta", artikelId: "art-aud", typ: "ausgabe", menge: 5, baustelle: BS, wer: "Lager Test",
      empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "direkt", ts: "2026-11-02T08:00:00.000Z" },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [],
});

let SB;
async function als(sub) {
  G.sub = sub;
  if (!SB) {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
    SB = (await import("../../supabase.js")).supabase;
  }
  return SB;
}
async function schreiben(wert) {
  const sb = await als(BERTA_U);
  const vorher = await stand();
  const a = await sb.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(wert), p_version: Number(vorher.version) });
  const nachher = await stand();
  return { error: a.error, data: a.data, nachher: JSON.parse(nachher.value) };
}
const neu = async () => admin("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(START())]);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@audit.test')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@audit.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Probe", email: "berta@audit.test" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const MELDUNG = (mehr = {}) => ({ id: "ne-aud-1", schluessel: "ne-aud-1", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud",
  menge: 2, person: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z", gemeldetVon: "Berta Probe", ...mehr });

describe("BA-05 A7 · Material nicht erhalten — le Mitarbeiter peut signaler", () => {
  it("un signalement neuf à son nom est accepté", async () => {
    await neu();
    const v = START(); v.nichtErhalten.push(MELDUNG());
    const x = await schreiben(v);
    expect(x.nachher.nichtErhalten.some((m) => m.id === "ne-aud-1"), JSON.stringify(x.error)).toBe(true);
  }, 300000);
  it("garde : il ne retire ni ne réécrit un signalement existant", async () => {
    await neu();
    const base = START(); base.nichtErhalten.push(MELDUNG({ id: "ne-alt", schluessel: "ne-alt", gemeldetVon: "Lager Test", person: "Lager Test" }));
    await admin("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(base)]);
    const v = structuredClone(base); v.nichtErhalten = [];
    const x = await schreiben(v);
    expect(x.nachher.nichtErhalten.map((m) => m.id)).toEqual(["ne-alt"]);
  }, 300000);
  it("garde : un signalement au nom d'un AUTRE n'est pas écrit", async () => {
    await neu();
    const v = START(); v.nichtErhalten.push(MELDUNG({ id: "ne-fremd", schluessel: "ne-fremd", gemeldetVon: "Carl Fremd", person: "Carl Fremd" }));
    const x = await schreiben(v);
    expect(x.nachher.nichtErhalten.some((m) => m.id === "ne-fremd")).toBe(false);
  }, 300000);
});
