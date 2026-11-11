// P045-1 (11.11.2026, A.l-supakv) — Verwaltung, base neuve : la ligne state:verwaltung n'existe pas encore.
// Geste du parcours 045 (a/parcours-045-1111 @3ee29f931b) : un Urlaub accordé débite urlaubKonto. Avant : l'écriture
// part en « part » (app_state_eigen_schreiben) qui refuse urlaubKonto (42501) — le compte ne bouge pas.
// TÉMOIN (vert sur coord/train-ecrans-5 ET sur a/l-supakv-1111) : par sGetViele comme par sGet, la Verwaltung (disposition/verwaltung)
// CRÉE la ligne par REST, sans écrire en part. La faute de l écran vient donc d un autre chemin (voir RAPPORT).
// Harnais repris de 046-1-teil-wettlauf-verwaltung-pglite.test.js (même dossier).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async meldungenVomTyp() { return []; } },
}));

const VW = "00000000-0000-4000-8000-0000000a0451";
const KEY = "state:verwaltung";
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const TYPEN = [{ id: "t-test", name: "Testschein", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }];
const ls = new Map();

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'vera@p045.test')", [VW]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'vera@p045.test', 'disposition', 'verwaltung')", [VW]);
  await admin("delete from public.app_state where key = $1", [KEY]);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

async function geraet() {
  vi.resetModules();
  G.sub = VW;
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  const SB = await import("../../supabase.js");
  await ruhe();
  G.anmelden(VW);
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  return { S, SB };
}

describe("P045-1 · Verwaltung, ligne state:verwaltung absente : le premier débit d'Urlaub atterrit", () => {
  it("lecture (ligne absente) puis écriture de urlaubKonto : aucun refus, aucune part, la ligne est créée", async () => {
    await admin("delete from public.app_state where key = $1", [KEY]);
    const D = await geraet();
    const gelesen = await D.S.sGetViele([KEY, "state:hinweise"], {});
    const protokollAb = G.protokoll.length;
    const neu = { ...(gelesen[KEY] || {}), urlaubKonto: { "m-test": { 2026: { anspruch: 30, genommen: 3 } } } };
    let fehler = null;
    try { await D.S.sSet(KEY, neu); } catch (e) { fehler = e; }
    await ruhe();
    const spaeter = G.protokoll.slice(protokollAb);
    const abgelehnt = spaeter.filter((x) => x.status >= 400);
    const teilSchreib = spaeter.filter((x) => x.rpc === "app_state_eigen_schreiben");
    const [z] = await admin("select value from public.app_state where key = $1", [KEY]);
    expect(abgelehnt.map((x) => `${x.rpc || x.tabelle} ${x.status} ${x.fehler || ""}`), "aucune réponse refusée").toEqual([]);
    expect(teilSchreib.length, "pas d'écriture en part pour un profil qui lit la ligne entière").toBe(0);
    expect(fehler).toBeNull();
    expect(z && JSON.parse(z.value).urlaubKonto, "le compte est au serveur").toEqual({ "m-test": { 2026: { anspruch: 30, genommen: 3 } } });
    expect(D.S.ausstehendeSchreibungen().filter((x) => String(x.key).endsWith(KEY)), "rien n'attend ni n'est rejeté").toEqual([]);
  }, 120000);
});
