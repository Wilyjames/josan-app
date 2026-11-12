// ============================================================
//  AUDIT 1111 · MATERIAL — l'atelier commun des bancs C1 / A7 / C2
//  (M2.chef-serveur-2, 429300 / 429310 / 429320). PGlite avec TOUTES les
//  migrations, sous RLS (supabase.js + le shim REST de w4), le vrai client
//  (storage.js + materialRepository). Données inventées.
//  Le fichier de banc garde son vi.mock (hissé) ; ici, seulement l'outillage.
// ============================================================
import { vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ruhe } from "../_stille.js";

export const BERTA_U = "00000000-0000-4000-8000-0000a0d17101";
export const MONA_U = "00000000-0000-4000-8000-0000a0d17102";
export const KEY = "state:material";
export const BS = "Audit-Stadt";

export function werkbank(G) {
  const admin = async (text, p) => {
    await ruhe();
    await G.db.exec("reset role");
    await G.db.query("select set_config('request.jwt.claims', '', false)");
    return (await G.db.query(text, p)).rows;
  };
  const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
  const server = async () => JSON.parse((await stand()).value);
  const setzen = async (wert) => admin("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(wert)]);
  /** read_from[<clé>] = valeur (null : retirée = AUS). */
  const schalter = async (k, wert) => {
    await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    if (wert == null) await admin("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
    else await admin("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, wert]);
  };

  let SB;
  async function client(sub) {
    G.sub = sub;
    if (!SB) {
      if (!globalThis.localStorage) vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
      if (!globalThis.window) vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
      SB = (await import("../../supabase.js")).supabase;
    }
    return SB;
  }
  /** La porte large, telle que l'audit l'a mesurée : app_state_eigen_schreiben sous la session de Berta. */
  async function breit(wert) {
    const sb = await client(BERTA_U);
    const vorher = await stand();
    const a = await sb.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(wert), p_version: Number(vorher.version) });
    const nachher = await stand();
    return { error: a.error, data: a.data, nachher: JSON.parse(nachher.value), version: [Number(vorher.version), Number(nachher.version)] };
  }
  async function rpc(sub, name, args) { return (await client(sub)).rpc(name, args); }

  /** Un appareil réel (comme k1/material-rueckgabe-einreichen-pglite) : storage.js + materialRepository. */
  const lsMaps = new Map();
  async function geraet(sub, akteur) {
    vi.resetModules();
    SB = null;
    G.sub = sub;
    if (!lsMaps.has(sub)) lsMaps.set(sub, new Map());
    const ls = lsMaps.get(sub);
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
    await import("../../supabase.js");
    await ruhe();
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
    const M = (await import("../../modules/material/repository.js")).materialRepository;
    await S.sGet(KEY, null);
    return { S, M, ls };
  }
  const berta = () => { lsMaps.delete(BERTA_U); return geraet(BERTA_U, { name: "Berta Probe", drole: "mitarbeiter" }); };
  const mona = () => { lsMaps.delete(MONA_U); return geraet(MONA_U, { name: "Mona Lager", drole: "material" }); };
  /** Un geste du client : son erreur (ou null), et ce que le serveur a gardé. */
  async function geste(fn) {
    let fehler = null, wert = null;
    try { wert = await fn(); } catch (e) { fehler = String((e && e.message) || e); }
    await ruhe();
    return { fehler, wert, s: await server() };
  }

  async function aufbauen(start) {
    G.db = new PGlite({ extensions: { pgcrypto } });
    await G.db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(G.db, f);
    await G.db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(G.db);
    await admin("insert into auth.users (id, email) values ($1, 'berta@audit.test'), ($2, 'mona@audit.test')", [BERTA_U, MONA_U]);
    await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@audit.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
    await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@audit.test', 'material', 'material')", [MONA_U]);
    await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Probe", email: "berta@audit.test" }, { id: "ma-dora", name: "Dora Probe", email: "" }] })]);
    await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(start)]);
    for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
  }
  async function abbauen() { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); }

  return { admin, stand, server, setzen, schalter, breit, rpc, berta, mona, geste, aufbauen, abbauen };
}

export const START = () => ({
  inventar: [
    { id: "art-aud", name: "Aud-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 10, mindest: 1 },
    { id: "art-kabel", name: "Aud-Kabel", kategorie: "Elektro", einheit: "m", bestand: 50, mindest: 1 },
  ],
  bewegungen: [
    { id: "b-berta", artikelId: "art-aud", typ: "ausgabe", menge: 5, baustelle: BS, wer: "Lager Test",
      empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "direkt", ts: "2026-11-02T08:00:00.000Z" },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [],
});
