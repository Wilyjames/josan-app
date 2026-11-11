// ============================================================
//  K4-TEIL-ABGELEHNT (30.10.2026, r363.1 · Koordinator #43 6522210824 und
//  6522328030) — « 1 Eingabe konnte nicht gesendet werden — Material ».
//
//  `teilAbgelehnte` entsteht an GENAU einer Stelle : beim Nachsenden der
//  Warteschlange (storage.js, ausstandSenden) wird ein TEIL-Schlüssel
//  (lib/kvEigen.js, EIGEN_SCHLUESSEL — z. B. state:material vom MA) vom
//  Server mit einem 4xx verweigert (istVerweigert). Bisher wusste das Band
//  nur den Schlüssel, und der automatische Lauf versuchte es alle 5 Minuten
//  ohne Ende.
//   ① state:material vom MA, offline geschrieben, beim Nachsenden mit 42501
//     verweigert : das Band nennt den Grund auf Deutsch (« keine Berechtigung »)
//   ② Formfehler (22023) : eigener deutscher Grund, kein Rohcode als Text
//   ③ unbekannter 4xx-Code : « vom Server abgelehnt (Code …) »
//   ④ berechtigte Verweigerung : nach TEIL_AUTO_MAX Läufen kein Auto-Retry mehr
//     (Zähler am Server) ; das Band sagt es
//   ⑤ Grund behoben → « Erneut versuchen » geht durch, Zähler und Grund weg
//   ⑥ Abgrenzung : state:dokumente (dokSetzen {ok:false}, CAS schluessel UND
//     fiche) und state:lohnsaetze (satz_geaendert) landen NIE in teilAbgelehnte
//   ⓪ ohne Sperre : die Material-Eingabe des MA kommt an (Basis-Weg)
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../__tests__/bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { G } from "../../__tests__/w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../../__tests__/w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000035c0001";
const KEY = "state:material";
const ALT = { artikel: [{ id: "a1", name: "Schrauben" }], bewegungen: [
  { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, empfaengerId: "m-1", empfaenger: "Anna Muster", ts: 1 },
  { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 5, empfaengerId: "m-2", empfaenger: "Bert Beispiel", ts: 2 }] };
const NEU = { id: "b9", artikelId: "a1", typ: "rueckgabe", menge: 1, empfaengerId: "m-1", empfaenger: "Anna Muster", ts: 9 };
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../../__tests__/_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const serverWert = async () => { await ruhe(); return JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value); };
const ls = new Map();
const online = (an) => vi.stubGlobal("navigator", { onLine: an });
const AUSSTAND = "ausstand:schreiben";
const eintrag = () => JSON.parse(localStorage.getItem(AUSSTAND) || "{}")[KEY];

async function tab() {
  vi.resetModules();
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
  await roh("insert into auth.users (id, email) values ($1, 'ma1@k4teil.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@k4teil.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] })]);
  await G.db.exec("create sequence if not exists public.k4teil_versuche");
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
  await G.db.exec("reset role"); await roh("select set_config('request.jwt.claims', '', false)");
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
    [KEY, JSON.stringify(ALT)]);
  ls.clear();
};
// Server-Verweigerung simulieren (wie eine MA-Wache) : zählt jeden Versuch (Sequenz, nicht transaktional).
const sperren = async (code, text) => { await ruhe(); await G.db.exec(`create or replace function public.k4teil_sperre() returns trigger language plpgsql as $$
  begin if new.key = '${KEY}' then perform nextval('public.k4teil_versuche'); raise exception '${text}' using errcode = '${code}'; end if; return new; end $$;
  drop trigger if exists k4teil_sperre on public.app_state;
  create trigger k4teil_sperre before insert or update on public.app_state for each row execute function public.k4teil_sperre();`); };
const entsperren = async () => { await ruhe(); await G.db.exec("drop trigger if exists k4teil_sperre on public.app_state;"); };
const versuche = async () => { await ruhe(); return Number((await roh("select case when is_called then last_value else 0 end n from public.k4teil_versuche"))[0].n); };

async function offlineSchreibenUndReload(bauen = (g) => ({ ...g, bewegungen: [...g.bewegungen, NEU] })) {
  online(true);
  const S1 = await tab();
  const gesehen = await S1.sGet(KEY);
  expect(gesehen.bewegungen.map((b) => b.id)).toEqual(["b1", "b2"]);
  online(false);
  window.storage.set = async () => { throw new TypeError("Failed to fetch"); };
  await S1.sSet(KEY, bauen(gesehen)).catch(() => {});
  expect(eintrag()).toBeTruthy();
  online(true);
  const S2 = await tab();
  const r = await S2.ausstandBeimStart();
  return { S2, r };
}
async function band() {
  const { createElement } = await import("react");
  const { renderToString } = await import("react-dom/server");
  const Leiste = (await import("../../components/OfflineLeiste.jsx")).default;
  return renderToString(createElement(Leiste)).replace(/<!-- -->/g, "");
}

describe("K4-TEIL-ABGELEHNT · der Grund einer verweigerten Teil-Schreibung", () => {
  it("⓪ ohne Sperre : Material-Eingabe des MA kommt beim Nachsenden an", async () => {
    await ausgangslage();
    const { S2, r } = await offlineSchreibenUndReload();
    expect(r.gesendet).toBe(1);
    expect((await serverWert()).bewegungen.map((b) => b.id).sort()).toEqual(["b1", "b2", "b9"]);
    expect(S2.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 120000);

  it("① 42501 (MA-Wache) : Band nennt « Material » UND den deutschen Grund", async () => {
    await ausgangslage();
    await sperren("42501", "Keine Berechtigung (Bank K4)");
    try {
      const { S2 } = await offlineSchreibenUndReload();
      const ab = S2.teilAbgelehnteSchreibungen();
      expect(ab.map((x) => x.key)).toEqual([KEY]);
      expect(ab[0].teilGrund).toBe("recht");
      expect(ab[0].teilText).toBe("keine Berechtigung für diesen Eintrag");
      expect(JSON.stringify(eintrag()), "gespeicherter Eintrag ohne Rohtext (M3)").not.toMatch(/Bank K4|illisible|geheim/);
      const html = await band();
      expect(html).toContain("1 Eingabe konnte nicht gesendet werden");
      expect(html).toContain("Material: keine Berechtigung für diesen Eintrag");
      expect(html).not.toMatch(/42501|Bank K4/);
    } finally { await entsperren(); }
  }, 120000);

  it("② 22023 (Form) : eigener deutscher Grund, kein Rohcode", async () => {
    await ausgangslage();
    await sperren("22023", "valeur illisible");
    try {
      const { S2 } = await offlineSchreibenUndReload();
      const ab = S2.teilAbgelehnteSchreibungen();
      expect(ab[0].teilGrund).toBe("form");
      expect(JSON.stringify(eintrag()), "gespeicherter Eintrag ohne Rohtext (M3)").not.toMatch(/Bank K4|illisible|geheim/);
      const html = await band();
      expect(html).toContain("Material: der Server hat den Inhalt als ungültig abgelehnt");
      expect(html).not.toMatch(/illisible|22023/);
    } finally { await entsperren(); }
  }, 120000);

  it("③ unbekannter Code : « vom Server abgelehnt (Code …) »", async () => {
    await ausgangslage();
    await sperren("R5501", "geheim");
    try {
      const { S2 } = await offlineSchreibenUndReload();
      const ab = S2.teilAbgelehnteSchreibungen();
      expect(ab[0].teilGrund).toBe("sonst");
      expect(ab[0].teilText).toBe("vom Server abgelehnt (Code R5501)");
      expect(JSON.stringify(eintrag()), "gespeicherter Eintrag ohne Rohtext (M3)").not.toMatch(/Bank K4|illisible|geheim/);
    } finally { await entsperren(); }
  }, 120000);

  it("④ berechtigte Verweigerung : kein Endlos-Retry ; ⑤ Grund behoben → « Erneut versuchen » geht durch", async () => {
    await ausgangslage();
    await sperren("42501", "Keine Berechtigung (Bank K4)");
    let S2;
    try {
      const vor = await versuche();
      ({ S2 } = await offlineSchreibenUndReload());
      // Pause abgelaufen : der automatische Lauf versucht es wieder — höchstens bis TEIL_AUTO_MAX
      // die Pause (5 min) läuft ab : die Uhr springt je Lauf 6 Minuten weiter
      const echt = Date.now.bind(Date); let vor6 = 0;
      const uhr = vi.spyOn(Date, "now").mockImplementation(() => echt() + vor6);
      try { for (let i = 0; i < 6; i++) { vor6 += 6 * 60 * 1000; await S2.ausstandSenden(); } } finally { uhr.mockRestore(); }
      const nach = await versuche();
      expect(nach - vor).toBe(S2.TEIL_AUTO_MAX);
      expect(eintrag().teilVersuche).toBe(S2.TEIL_AUTO_MAX);
      const html = await band();
      expect(html).toContain("Automatisch wird es nicht mehr versucht");
      expect(S2.teilAbgelehnteSchreibungen().length).toBe(1);
    } finally { await entsperren(); }
    const r = await S2.teilErneutSenden();
    expect(r.gesendet).toBe(1);
    expect((await serverWert()).bewegungen.map((b) => b.id).sort()).toEqual(["b1", "b2", "b9"]);
    expect(S2.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(eintrag()).toBeUndefined();
  }, 180000);

  it("⑦ echte MA-Wache trg_15 (ohne Simulation) : fremde Bewegung entfernt → « keine Berechtigung », Server unverändert", async () => {
    await ausgangslage();
    const { S2 } = await offlineSchreibenUndReload((g) => ({ ...g, bewegungen: g.bewegungen.filter((b) => b.id !== "b2") }));
    const ab = S2.teilAbgelehnteSchreibungen();
    expect(ab.map((x) => [x.key, x.teilGrund, x.teilText])).toEqual([[KEY, "recht", "keine Berechtigung für diesen Eintrag"]]);
    expect((await serverWert()).bewegungen.map((b) => b.id)).toEqual(["b1", "b2"]);
  }, 120000);

  for (const cas of ["schluessel", "fiche"]) {
    it(`⑥ Abgrenzung (dokumente:cas=${cas}) : {ok:false} je Fiche ist Kollision, nie teilAbgelehnt ; lohnsaetze ebenso`, async () => {
      ls.clear();
      online(true);
      const S = await tab();
      const DOK = "state:dokumente";
      expect(window.storage.teilSchluessel(DOK)).toBe(false);
      expect(window.storage.teilSchluessel("state:lohnsaetze")).toBe(false);
      expect(window.storage.teilSchluessel(KEY)).toBe(true);
      // Warteschlange : eine Fiche wartet ; der Server verweigert sie je Fiche
      localStorage.setItem(AUSSTAND, JSON.stringify({ [DOK]: { json: JSON.stringify([{ id: "d1", titel: "neu" }]), ts: 1, grund: "netz", konto: MA1, erw: { da: true, v: 3 } },
        "state:lohnsaetze": { json: JSON.stringify({ loehne: {} }), ts: 1, grund: "netz", konto: MA1, erw: { da: true, v: 2 } } }));
      window.storage.get = async (k) => (k === DOK ? { value: JSON.stringify([{ id: "d1", titel: "alt" }]), version: 3, da: true } : { value: "{}", version: 9, da: true });
      window.storage.dokSetzen = async () => (cas === "fiche" ? { ok: false, grund: "kollision", cas: "fiche" } : { ok: false, grund: "kollision" });
      window.storage.set = async (k) => { const f = new Error("satz_geaendert"); f.status = 409; f.kollision = true; f.key = k; throw f; };
      await S.ausstandSenden();
      expect(S.teilAbgelehnteSchreibungen()).toEqual([]);
    }, 120000);
  }
});
