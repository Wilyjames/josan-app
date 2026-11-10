// ============================================================
//  EXT-04 · CH1 (Koordinator 28.10, PR #9 ③) — DAS 3-s-NETZ LIEST NUR.
//
//  Solange `chat:<id>` abgewiesen ist, liest der offene Faden alle drei
//  Sekunden neu (chat/fadenNetz.js). Die ohne-Geste-Regel verlangt: eine
//  Relektüre schreibt NIE (kein POST/PATCH/DELETE, keine schreibende RPC).
//
//  Gespielt im Team-Modus über das REST-Double (PGlite, alle Migrationen):
//   ① die Abfrage, die `useKonversation` beim Netz wiederholt, ist genau
//     `chatRepository.nachrichten(konvId)`;
//   ② fünf Runden davon, als Mitarbeiter auf einem Faden mit fremden,
//     UNGELESENEN Nachrichten → nur Lesungen im Protokoll, und der Faden in
//     app_state bleibt Version für Version unverändert (die Lesemarkierung
//     gehört der Geste „Faden öffnen“, nicht dem Netz).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-00000e04a001";
const KONV = "s_kw44_b3_t1";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const schreibend = () => G.protokoll.filter((p) => (p.op && p.op !== "select") || (p.rpc && !/lesen|lesbar|meldungen|praefix/.test(p.rpc)));
const faden = async () => (await roh("select value, version from public.app_state where key = $1", ["chat:konv:" + KONV]))[0];

let S, CHAT;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'ma1@ext04n.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@ext04n.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 3)", ["chat:konv:" + KONV,
    // 28.10.2026 · train-r35 : seit Los D (20261029180600, E3 « chat:konv:* nur bei
    // Beteiligung ») liest die MA-Sitzung einen Faden nur, wenn sie beteiligt ist. Anna ist es
    // über eine eigene, frühere Nachricht (c0). Die fremden, UNGELESENEN Nachrichten (c1, c2)
    // und die Zusicherung „das Netz liest nur“ bleiben gleich.
    JSON.stringify({ messages: [
      { id: "c0", vonId: "ma-1", vonName: "Anna Muster", text: "Bin unterwegs", ts: "2026-10-28T08:59:00Z", gelesenVon: ["ma-1"] },
      { id: "c1", vonId: "ma-2", vonName: "Bert Beispiel", text: "Wo bist du?", ts: "2026-10-28T09:00:00Z", gelesenVon: [] },
      { id: "c2", vonId: "ma-3", vonName: "Cora Test", text: "Material fehlt", ts: "2026-10-28T09:01:00Z", gelesenVon: [] }] })]);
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
  ({ chatRepository: CHAT } = await import("../../modules/chat/repository.js"));
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("EXT-04 · CH1 · das 3-s-Netz macht nur GET", () => {
  it("① das Netz wiederholt genau die Lese-Abfrage des Fadens (chatRepository.nachrichten)", async () => {
    vi.resetModules();
    let optionen = null;
    vi.doMock("react", async (orig) => ({ ...(await orig()), useEffect: () => {}, useMemo: (f) => f() }));
    vi.doMock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
      useQuery: (o) => { optionen = o; return { data: [], isLoading: false, error: null }; } }));
    const aufrufe = [];
    vi.doMock("../../modules/chat/repository.js", async (orig) => {
      const echt = await orig();
      return { ...echt, chatRepository: new Proxy(echt.chatRepository, {
        get: (t, k) => (typeof t[k] === "function" ? () => { aufrufe.push(k); return Promise.resolve([]); } : t[k]) }) };
    });
    try {
      const { useKonversation } = await import("../../modules/chat/hooks.js");
      useKonversation(KONV, "ma-1");
      expect(typeof optionen.refetchInterval, "kein Netz am offenen Faden").toBe("function");
      await optionen.queryFn();
      expect(aufrufe, "die wiederholte Abfrage ruft mehr als die Lesung").toEqual(["nachrichten"]);
    } finally {
      vi.doUnmock("react"); vi.doUnmock("@tanstack/react-query"); vi.doUnmock("../../modules/chat/repository.js"); vi.resetModules();
    }
  });

  it("② fünf Netz-Runden als Mitarbeiter: nur Lesungen, der Faden bleibt unverändert", async () => {
    G.sub = MA1;
    await ruhe();
    const vorher = await faden();
    G.protokoll.length = 0;
    for (let i = 0; i < 5; i++) {
      const liste = await CHAT.nachrichten(KONV);
      expect(liste.map((m) => m.id)).toEqual(["c0", "c1", "c2"]);
    }
    await ruhe();
    expect(G.protokoll.length, "das Netz hat gar nicht gelesen").toBeGreaterThan(0);
    expect(schreibend(), "eine Netz-Relektüre hat geschrieben").toEqual([]);
    expect(await faden(), "der Faden (Version, gelesenVon) hat sich durch das Lesen verändert").toEqual(vorher);
  });
});
