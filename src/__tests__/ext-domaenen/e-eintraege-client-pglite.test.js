// ============================================================
//  K3-DOMAENEN (29.10.2026, #20 6492572997 Punkt 2) — SCHREIBEN JE EINTRAG,
//  Browser-Seite : echtes supabase.js (set) + echtes storage.js (sSet) gegen
//  die PostgREST-Tür in PGlite (alle Migrationen, Spiegel an), wie die Bank
//  von K3-D2 (ext28/d2-cas-je-fiche-client-pglite) :
//   ① Standard (kein read_from["dossiers:cas"]) : der andere hat ein ANDERES
//     Dossier geschrieben → dieselbe Kollision wie 3.5.5, KEIN Aufruf der
//     neuen Tür, nichts überschrieben ;
//   ② eintrag : ANDERES Dossier → 0 Kollisionen, EIN Aufruf
//     kv_eintraege_setzen, keine Schreibung des ganzen Werts, der Schlüssel
//     wird neu gelesen (Wert UND Version) ; die nächste Geste geht auf der
//     genauen Version durch, ohne Neulesen, und überschreibt nichts ;
//   ③ eintrag : DASSELBE Dossier → Kollision, nichts überschrieben ;
//   ④ eintrag : praesenz, zwei Sitzungen gleichzeitig → beide bleiben ;
//   ⑤ Tür fehlt (alter Server) → der ganze Wert wie heute.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000000e5201";
const DK = "state:dossiers", PK = "plan:praesenz:26.10-01.11.2026";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dos = (i, extra = {}) => ({ id: "do-" + i, nr: "D-" + i, faktId: "f-" + i, woche: "KW44", version: 1, stand: "offen", verlauf: [], ...extra });
const zeile = async (key = DK) => { const r = await roh("select value, version from public.app_state where key = $1", [key]); return { wert: JSON.parse(r[0].value), text: r[0].value, v: Number(r[0].version) }; };
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const tuer = () => G.protokoll.filter((p) => p.rpc === "kv_eintraege_setzen");
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
// gelesen : app_state direkt oder über die Tür der Tabellen (kv_tabellen_lesen*)
const gelesen = () => G.protokoll.filter((p) => (p.tabelle === "app_state" && p.op === "select") || /^kv_tabellen_lesen/.test(p.rpc || ""));
const modus = async (d, m) => {
  BF._readFromFuerBank(m == null ? null : { [d + ":cas"]: m });   // die Karte DIESES Browsers ; der Server liest app_config
  await admin(m == null ? "delete from public.app_config where key = 'read_from'"
    : `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
       on conflict (key) do update set value = excluded.value`, m == null ? undefined : [JSON.stringify({ [d + ":cas"]: m })]);
};

let S, SP, BF;
const frisch = async (key = DK, wert = [dos(1), dos(2), dos(3)]) => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(key, null, { frisch: true });
};
// „der andere“ : eine Schreibung am Server
const fremd = async (wertNeu, key = DK) => {
  const { wert } = await zeile(key);
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wertNeu(wert)), key]);
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@e52.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@e52.test', 'disposition', 'master')", [MASTER]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dossiers":"an","praesenz":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [DK, JSON.stringify([dos(1), dos(2), dos(3)])]);
  await roh("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [PK]);
  G.sub = MASTER;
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
  SP = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  BF = await import("../../data/backendFlag.js");
  await ruhe();   // die dynamischen Importe am Ende von supabase.js
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K3-DOMAENEN · Schreiben je Eintrag · Browser", () => {
  it("① Standard : ANDERES Dossier → die Kollision von heute, keine neue Tür, nichts überschrieben", async () => {
    await modus("dossiers", null);
    const liste = await frisch();
    await fremd((w) => setze(w, dos(1, { stand: "erledigt" })));
    const vorher = await zeile();
    G.protokoll.length = 0;
    const e = await S.sSet(DK, setze(liste, dos(3, { stand: "aufgeschoben" }))).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer()).toEqual([]);
    expect(await zeile()).toEqual(vorher);
  });

  it("② eintrag : ANDERES Dossier → 0 Kollisionen, ein Aufruf, neu gelesen ; die nächste Geste überschreibt nichts", async () => {
    await modus("dossiers", "eintrag");
    const liste = await frisch();
    const fremdDos = dos(1, { stand: "erledigt" });
    await fremd((w) => setze(w, fremdDos));
    const { v } = await zeile();
    G.protokoll.length = 0;
    const neu = dos(3, { stand: "aufgeschoben" });
    await S.sSet(DK, setze(liste, neu));
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz(), "keine Schreibung des ganzen Werts").toEqual([]);
    expect(gelesen().length, "nach cas fiche wird der Schlüssel neu gelesen").toBeGreaterThan(0);
    let z = await zeile();
    expect(z.v).toBe(v + 1);
    expect(z.wert).toEqual([fremdDos, dos(2), neu]);
    expect(await S.sGet(DK, [])).toEqual(z.wert);
    expect(S.gelesenVersion(DK)).toMatchObject({ da: true, v: z.v });
    // die nächste Geste : genaue Version, Tür ohne cas fiche, kein Neulesen, das fremde Dossier bleibt
    G.protokoll.length = 0;
    const neu2 = dos(2, { stand: "erledigt" });
    await S.sSet(DK, setze(await S.sGet(DK, []), neu2));
    z = await zeile();
    expect(z.wert).toEqual([fremdDos, neu2, neu]);
    expect(z.text, "der Text ist der des Browsers").toBe(JSON.stringify([fremdDos, neu2, neu]));
    expect(tuer()).toHaveLength(1);
    expect(ganz()).toEqual([]);
    expect(S.gelesenVersion(DK)).toMatchObject({ da: true, v: z.v });
  });

  it("R② (K3-D2 6493827547) Neulesen nach cas fiche scheitert → die nächste Geste schreibt die veraltete Liste NICHT", async () => {
    await modus("dossiers", "eintrag");
    const liste = await frisch();
    const fremdDos = dos(1, { stand: "erledigt" });
    await fremd((w) => setze(w, fremdDos));
    const echtGet = window.storage.get, echtSet = window.storage.set;
    let kaputt = false;
    window.storage.get = async (...a) => { if (kaputt) { kaputt = false; throw new TypeError("Failed to fetch"); } return echtGet.apply(window.storage, a); };
    window.storage.set = async (...a) => { const r = await echtSet.apply(window.storage, a); if (r && r.cas === "fiche") kaputt = true; return r; };
    try {
      const neu = dos(3, { stand: "aufgeschoben" });
      await S.sSet(DK, setze(liste, neu)).catch(() => null);
      expect(kaputt, "das Neulesen ist gescheitert").toBe(false);
      expect((await zeile()).wert).toEqual([fremdDos, dos(2), neu]);
      // die nächste Geste, gebaut auf der VERALTETEN Liste des Tabs (do-1 ohne die Änderung des anderen)
      G.protokoll.length = 0;
      const e = await S.sSet(DK, setze(setze(liste, neu), dos(2, { stand: "erledigt" }))).then(() => null, (x) => x);
      const z = await zeile();
      expect(z.wert.find((d) => d.id === "do-1"), "das Dossier des anderen wird nie überschrieben").toEqual(fremdDos);
      expect(ganz(), "keine Schreibung des ganzen Werts").toEqual([]);
      if (e) expect(e.kollision, String(e)).toBe(true);
    } finally {
      window.storage.get = echtGet;
      window.storage.set = echtSet;
    }
  });

  it("③ eintrag : DASSELBE Dossier → Kollision, nichts überschrieben", async () => {
    await modus("dossiers", "eintrag");
    const liste = await frisch();
    await fremd((w) => setze(w, dos(3, { stand: "erledigt" })));
    const vorher = await zeile();
    const e = await S.sSet(DK, setze(liste, dos(3, { stand: "verworfen" }))).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(await zeile()).toEqual(vorher);
  });

  it("④ eintrag : praesenz, zwei Sitzungen gleichzeitig → beide bleiben", async () => {
    await modus("praesenz", "eintrag");
    const a = { name: "A", kasten: "0|1", seit: "2026-10-26T10:00:00.000Z", bis: 1893456000000 };
    const roh0 = await frisch(PK, { "sz-a": a });
    const b = { name: "B", kasten: "1|0", seit: "2026-10-26T10:01:00.000Z", bis: 1893456000000 };
    await fremd((w) => ({ ...w, "sz-b": b }), PK);
    const ich = { name: "Ich", kasten: "2|0", seit: "2026-10-26T10:02:00.000Z", bis: 1893456000000 };
    await S.sSet(PK, { ...roh0, "sz-c": ich });
    expect((await zeile(PK)).wert).toEqual({ "sz-a": a, "sz-b": b, "sz-c": ich });
    expect(await S.sGet(PK, {})).toEqual({ "sz-a": a, "sz-b": b, "sz-c": ich });
    await modus("praesenz", null);
  });

  it("⑤ Tür fehlt (alter Server) → der ganze Wert wie heute", async () => {
    await modus("dossiers", "eintrag");
    await admin("alter function public.kv_eintraege_setzen(text, jsonb, bigint) rename to kv_eintraege_setzen_weg");
    try {
      const liste = await frisch();
      G.protokoll.length = 0;
      await S.sSet(DK, setze(liste, dos(2, { stand: "x" })));
      expect(tuer().map((p) => p.status)).not.toContain(200);
      expect(ganz().length).toBeGreaterThan(0);
      expect((await zeile()).wert).toEqual([dos(1), dos(2, { stand: "x" }), dos(3)]);
    } finally {
      await admin("alter function public.kv_eintraege_setzen_weg(text, jsonb, bigint) rename to kv_eintraege_setzen");
      SP && window.storage._eintragFuerBank && window.storage._eintragFuerBank();
      await modus("dossiers", null);
    }
  });
});
