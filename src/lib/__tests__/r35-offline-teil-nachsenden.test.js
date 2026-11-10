// ============================================================
//  r35 (27.10.2026) — DIE OFFLINE-EINGABE EINES MA GEHT NICHT VERLOREN
//  (Koordination, Punkt 2 nach 20261029180600).
//
//  Seit r35 liest der MA state:msgs (und die anderen Projektions-Schlüssel)
//  nur noch als TEIL ; schreiben darf er nur über app_state_eigen_schreiben,
//  und dorthin führt set() nur, wenn die Sitzung den Schlüssel « als Teil
//  gelesen » hat. Nach einem Reload weiß die Sitzung das nicht mehr : das
//  Nachsenden der Offline-Warteschlange lief direkt auf app_state, wurde
//  verweigert und landete im Korb — die Eingabe war für den MA weg.
//   ① offline schreiben → Reload → Nachsenden OHNE vorheriges Lesen :
//     kommt an, nichts verloren (auch die verborgenen Einträge der anderen) ;
//   ② ROT OHNE DEN FIX : derselbe Ablauf mit storage.js von HEAD verliert ;
//   ③ wird trotzdem verweigert : der Eintrag bleibt in der Warteschlange
//     (« teil_verweigert », nie im Korb), sichtbar, und « Erneut versuchen »
//     sendet ihn, sobald der Server ihn annimmt ; das Band sagt es (online).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../__tests__/bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { G } from "../../__tests__/w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../../__tests__/w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000035b0001";
const KEY = "state:msgs";
const ALT = [
  { id: "x1", maId: "m-1", from: "ma", text: "Hallo" },
  { id: "x2", maId: "m-2", from: "ma", text: "Hier Bert Beispiel" },
  { id: "x3", maId: "m-3", from: "dispo", text: "An Carla Clever" }];
const NEU = { id: "x9", maId: "m-1", from: "ma", text: "Offline von der Baustelle" };
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../../__tests__/_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const serverWert = async () => { await ruhe(); return JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value); };
const ls = new Map();
const online = (an) => vi.stubGlobal("navigator", { onLine: an });

// Ein « Tab » : frische Module, dasselbe localStorage (das überlebt den Reload).
async function tab() {
  vi.resetModules();
  // die frischen Module bekommen ein frisches Harnais : dieselbe DB, dasselbe Konto.
  Object.assign((await import("../../__tests__/w4/_pglite-rest.js")).G, { db: G.db, sub: G.sub, protokoll: G.protokoll });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  const S = await import("../storage.js");
  S.setDemo(false);
  await ruhe();
  return S;
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'ma1@r35b.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@r35b.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, { id: "m-3", name: "Carla Clever" }] })]);
  G.sub = MA1;
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const ausgangslage = async () => {
  await ruhe();
  await G.db.exec("reset role");
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
    [KEY, JSON.stringify(ALT)]);
  ls.clear();
};

// Sitzung 1 : liest ihren Teil (nur x1), geht offline, schreibt — die Eingabe
// liegt in der Warteschlange. Dann : Reload, online, Start-Nachsenden.
async function offlineSchreibenUndReload() {
  online(true);
  const S1 = await tab();
  const gesehen = await S1.sGet(KEY);
  expect(gesehen.map((m) => m.id)).toEqual(["x1"]);   // der Teil, nicht mehr
  online(false);
  // Funkloch : das Netz antwortet nicht (die Eingabe liegt schon vorher in der Warteschlange).
  window.storage.set = async () => { throw new TypeError("Failed to fetch"); };
  await S1.sSet(KEY, [...gesehen, NEU]).catch(() => {});
  expect(JSON.parse(localStorage.getItem("ausstand:schreiben"))[KEY]).toBeTruthy();
  online(true);
  const S2 = await tab();   // Reload : kein Lesen vor dem Nachsenden
  const r = await S2.ausstandBeimStart();
  return { S2, r };
}

describe("r35 · Offline-Eingabe eines MA auf einem Teil-Schlüssel", () => {
  it("① offline → Reload → Nachsenden ohne Lesen : kommt an, nichts verloren", async () => {
    await ausgangslage();
    const { S2, r } = await offlineSchreibenUndReload();
    expect(r.gesendet).toBe(1);
    const wert = await serverWert();
    expect(wert.map((m) => m.id).sort()).toEqual(["x1", "x2", "x3", "x9"]);
    expect(wert.find((m) => m.id === "x9").text).toBe(NEU.text);
    expect(S2.ausstehendeSchreibungen()).toEqual([]);
    expect(S2.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 120000);

  it("③ trotzdem verweigert : bleibt in der Warteschlange, sichtbar, erneut sendbar", async () => {
    await ausgangslage();
    // Der Server verweigert die Teil-Schreibung (wie es trg_15 tut) — solange die Sperre steht.
    await ruhe();
    await G.db.exec(`create or replace function public.r35b_sperre() returns trigger language plpgsql as $$
      begin if new.key = 'state:msgs' then raise exception 'Keine Berechtigung (Bank r35)' using errcode = '42501'; end if; return new; end $$;
      create trigger r35b_sperre before insert or update on public.app_state for each row execute function public.r35b_sperre();`);
    let S2;
    try {
      ({ S2 } = await offlineSchreibenUndReload());
      const offen = S2.teilAbgelehnteSchreibungen();
      expect(offen.map((x) => x.key)).toEqual([KEY]);
      expect(S2.ausstehendeSchreibungen().map((x) => x.key)).toContain(KEY);
      // nie still im Korb
      const korb = [...ls.keys()].filter((k) => /korb|beiseite/i.test(k)).map((k) => ls.get(k)).join("");
      expect(korb).not.toContain("Offline von der Baustelle");
      // sichtbar : das Band sagt es, auch online, mit « Erneut versuchen »
      const { createElement } = await import("react");
      const { renderToString } = await import("react-dom/server");
      const Leiste = (await import("../../components/OfflineLeiste.jsx")).default;
      const html = renderToString(createElement(Leiste)).replace(/<!-- -->/g, "");
      expect(html).toContain("1 Eingabe konnte nicht gesendet werden");
      expect(html).toMatch(/<button[^>]*>Erneut versuchen<\/button>/);
      expect(html).toContain("Nachrichten");
      // der nächste automatische Lauf hämmert nicht sofort wieder
      const zweiter = await S2.ausstandSenden();
      expect(zweiter.gesendet).toBe(0);
      expect(S2.teilAbgelehnteSchreibungen().length).toBe(1);
    } finally {
      await ruhe();
      await G.db.exec("drop trigger r35b_sperre on public.app_state; drop function public.r35b_sperre();");
    }
    const r = await S2.teilErneutSenden();
    expect(r.gesendet).toBe(1);
    const wert = await serverWert();
    expect(wert.map((m) => m.id).sort()).toEqual(["x1", "x2", "x3", "x9"]);
    expect(S2.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 120000);
});
