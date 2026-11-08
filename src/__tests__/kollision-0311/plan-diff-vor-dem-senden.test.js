// ============================================================
//  KOLLISION 03.11.2026 — LE DIFF AVANT L'ENVOI (planung.js, fin du fichier).
//  Le vrai repository (planungRepository) contre une PGlite avec toutes les
//  migrations, read_from.planung = tables (harness de hotfix/frische-woche).
//   ① une sauvegarde sans changement : AUCUN appel plan_woche_schreiben*,
//     0 update de schichten, la version de la semaine reste ;
//   ② une case changée : 1 appel, 1 update de schichten (une seule ligne) ;
//   ③ le titre d'un Kasten tapé lettre par lettre (sauvegarde par lettre) :
//     une ligne par lettre, aucun saut de version de Schicht, aucune
//     Baustelle neuve après la première.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const PLANER = "00000000-0000-4000-8000-0000f3110001";
let G, P, W;
const lsMap = new Map();
const klon = (x) => JSON.parse(JSON.stringify(x));

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await G.db.query("insert into auth.users (id, email) values ($1, 'planer@k0311.test')", [PLANER]);
  await G.db.query("insert into public.profiles (id, email, role, drole) values ($1, 'planer@k0311.test', 'disposition', 'master')", [PLANER]);
  G.sub = PLANER;
  await G.db.exec(`
    create table public._k0311_updates (schicht uuid, version_alt int, version_neu int);
    grant all on public._k0311_updates to authenticated;
    create or replace function public._k0311_zaehler() returns trigger language plpgsql security definer set search_path = public as $$
    begin insert into public._k0311_updates values (new.id, old.version, new.version); return new; end $$;
    create trigger trg_zz_k0311 after update on public.schichten for each row execute function public._k0311_zaehler();`);
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
    removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

function woche(tag, titel = "Alpha") {
  const blocks = [titel, "Beta"].map((t, n) => ({ ...W.emptyBlock(), addr: "", rechnr: "", titles: [t, "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, (_, i) => ({ ...W.leererTag(`k0311-${tag}-${n}-${i}`), uhrzeit: i < 5 ? "07:00 - 16:00" : "" })) }));
  return { tag, monday: tag + "T00:00:00.000Z", blocks };
}
const schreibAufrufe = () => G.protokoll.filter((x) => /^plan_woche_schreiben/.test(x.rpc)).length;
async function messen(fn) {
  await G.db.query("truncate public._k0311_updates");
  G.protokoll.length = 0;
  await fn();
  const z = (await G.db.query("select count(*)::int n, count(*) filter (where version_neu <> version_alt)::int versionen, count(distinct schicht)::int zeilen from public._k0311_updates")).rows[0];
  return { aufrufe: schreibAufrufe(), ...z };
}
const wochenVersion = async (tag) => Number((await G.db.query("select version from public.plan_wochen where tag = $1", [tag])).rows[0].version);
const baustellen = async () => (await G.db.query("select count(*)::int n from public.baustellen")).rows[0].n;
async function speichern(tag, schirm) {
  const r = await P.planungRepository.writeWeekZusammengefuehrt(tag, schirm);
  expect(r && r.gespeichert, JSON.stringify(r && r.hinweise)).toBe(true);
  return r.woche;
}

describe("kollision 0311 · le Wochenplan n'envoie que ce qui a changé", { timeout: 300000 }, () => {
  it("① sauvegarde sans changement : 0 appel d'écriture, 0 update, version inchangée", async () => {
    const tag = "2027-03-01";
    await P.planungRepository.writeWeek(tag, woche(tag));
    let schirm = await P.planungRepository.readWeek(tag);
    const v0 = await wochenVersion(tag);
    // la porte qui fusionne le savait déjà (« unveraendert ») ...
    const m = await messen(async () => { for (let i = 0; i < 3; i++) {
      const r = await P.planungRepository.writeWeekZusammengefuehrt(tag, klon(schirm));
      expect(r).toMatchObject({ gespeichert: false, unveraendert: true }); schirm = r.woche; } });
    expect(m).toEqual({ aufrufe: 0, n: 0, versionen: 0, zeilen: 0 });
    // ... la porte directe (writeWeek : semaine courante, cascade, import) le sait maintenant aussi
    const m2 = await messen(async () => { for (let i = 0; i < 3; i++) await P.planungRepository.writeWeek(tag, klon(schirm)); });
    expect(m2, "writeWeek sans changement : aucun appel").toEqual({ aufrufe: 0, n: 0, versionen: 0, zeilen: 0 });
    expect(await wochenVersion(tag)).toBe(v0);
  });

  it("② une case changée : 1 appel, 1 update sur une seule Schicht", async () => {
    const tag = "2027-03-08";
    await P.planungRepository.writeWeek(tag, woche(tag));
    const schirm = await P.planungRepository.readWeek(tag);
    const m = await messen(async () => { const w = klon(schirm); w.blocks[1].days[2].kunde = "Kunde X"; await speichern(tag, w); });
    expect(m).toEqual({ aufrufe: 1, n: 1, versionen: 0, zeilen: 1 });
  });

  it("③ titre tapé lettre par lettre : une ligne par lettre, aucune version, aucune Baustelle neuve", async () => {
    const tag = "2027-03-15";
    await P.planungRepository.writeWeek(tag, woche(tag, "R"));
    let schirm = await P.planungRepository.readWeek(tag);
    const nB = await baustellen();
    const m = await messen(async () => {
      for (const t of ["Ra", "Rat", "Rath", "Rathaus"]) { const w = klon(schirm); w.blocks[0].titles[0] = t; schirm = await speichern(tag, w); }
    });
    expect(m.aufrufe).toBe(4);
    expect({ n: m.n, versionen: m.versionen, zeilen: m.zeilen }).toEqual({ n: 4, versionen: 0, zeilen: 1 });
    expect(await baustellen()).toBe(nB);
  });
});
