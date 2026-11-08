// ============================================================
//  K4-EGRESS-NOTIF-2 · 29.10.2026 (Koordinator #43 6501224852, Punkt 4) —
//  `state:notifv2` (≈ 299 kB) und `state:conf2` (≈ 120 kB) werden nur bei
//  geänderter Version gelesen, AUCH in der gebündelten Lesung.
//
//  Befund K4-EGRESS (#43 6498676264, T5) : über `sGet` hält der Lese-Puffer
//  (P5a) schon ; in `sGetViele` (Startwelle, Filet `leseBuendel`) kam
//  notifv2 JEDES Mal ganz. conf2 allein geht über die versionierte Tür (leer),
//  aber im Bündel mit `state:conf` (App.jsx, Filet ; BOOT_ZUSTAND) geht das
//  ganze Bündel an app_state — conf2 kam ebenfalls jedes Mal ganz.
//  Fix : dasselbe Muster wie EGRESS-WEITERE (storage.js, VERSIONS_GEPRUEFT),
//  um die zwei Schlüssel erweitert und in `sGetViele` angewandt.
//
//  supabase.js und storage.js ECHT gegen die PostgREST-Tür in PGlite (alle
//  Migrationen, RLS). Gezählt : jede Antwort (JSON der Zeilen), je Tick.
//  Zeitstempel kommen als Text, wie PostgREST sie sendet.
//  Gegenprobe « aus » (read_from["notifications:kv"]) : kein Leser der
//  Glocke fragt `state:notifv2` — weder Wert noch Kopf.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { leseBuendel } from "../../lib/refreshLauf.js";

const faux = vi.hoisted(() => ({ kvAus: false }));
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, kvAus: (d) => d === "notifications" && faux.kvAus };
});

const MASTER = { id: "00000000-0000-4000-8000-00000000e701", role: "disposition", drole: "master" };
const NOTIF = "state:notifv2", CONF2 = "state:conf2", CONF = "state:conf";
const VOLL = 50_000;
const txt = (n, s) => (s + " ").repeat(Math.ceil(n / (s.length + 1))).slice(0, n);
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 10)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); return (await G.db.query(text, p)).rows; };
const NOTIF_WERT = Array.from({ length: 700 }, (_, i) => ({ id: "n-" + i, typ: "hinweis", an: "dispo", text: txt(380, "Meldung " + i), ts: "2026-10-29T08:00:00.000Z" }));
const CONF2_WERT = Object.fromEntries(Array.from({ length: 800 }, (_, i) => ["s-" + i, { ok: true, von: "dispo@josan-test.invalid", am: "2026-10-29T08:00:00.000Z", notiz: txt(60, "bestaetigt " + i) }]));

let zaehlen = null;
const messen = async (fn) => {
  const vorher = zaehlen; zaehlen = { summe: 0, anfragen: 0, sql: [] };
  try { const wert = await fn(); await ruhe(); return { ...zaehlen, wert }; } finally { zaehlen = vorher; }
};
let S, SB, TUER, PF;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, $2)", [MASTER.id, "p-k4-notif2@josan-test.invalid"]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, $3, $4, true)", [MASTER.id, "p-k4-notif2@josan-test.invalid", MASTER.role, MASTER.drole]);
  const kv = (key, wert, v) => roh("insert into public.app_state (key, value, version, updated_at) values ($1, $2, $3, '2026-10-29T08:00:00Z') on conflict (key) do update set value = excluded.value, version = excluded.version", [key, JSON.stringify(wert), v]);
  await kv(NOTIF, NOTIF_WERT, 7); await kv(CONF2, CONF2_WERT, 4); await kv(CONF, { "s-1": true }, 3);
  await kv("state:notifstatus", {}, 1);
  // PostgREST sendet JSON : Zeitstempel als Text. Der Zähler hängt an der Datenbank.
  const echt = G.db.query.bind(G.db);
  G.db.query = async (text, params) => {
    const r = await echt(text, params);
    if (Array.isArray(r.rows)) for (const z of r.rows) for (const k of Object.keys(z || {})) if (z[k] instanceof Date) z[k] = z[k].toISOString();
    if (zaehlen && !/^\s*select set_config/i.test(text)) {
      zaehlen.summe += Buffer.byteLength(JSON.stringify(r.rows || [])); zaehlen.anfragen += 1; zaehlen.sql.push([text, params]);
    }
    return r;
  };
  G.sub = MASTER.id;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, x) => ls.set(k, String(x)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const k of ["warn", "log", "info"]) vi.spyOn(console, k).mockImplementation(() => {});
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  TUER = await import("../../data/kvTabellenLesen.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const neuStart = () => { SB.supabaseSpeicher._lesePufferFuerBank(); TUER._fuerBankZuruecksetzen(); };
const ticks = async (n, fn) => { let voll = 0, mbytes = 0, anfragen = 0; const werte = []; for (let i = 0; i < n; i++) { const r = await messen(fn); mbytes += r.summe; anfragen += r.anfragen; werte.push(r.wert); if (r.summe >= VOLL) voll += 1; } return { voll, kb: Math.round(mbytes / 1024), anfragen, werte }; };
const buendel = (keys, fb) => { const g = leseBuendel(S.sGetViele); return Promise.all(keys.map((k) => g(k, fb))); };
const fragtNach = (r, key) => r.sql.filter(([, p]) => JSON.stringify(p || []).includes(key)).length;

describe("K4-EGRESS-NOTIF-2 ① gebündelte Lesung (sGetViele / leseBuendel) — 10 Ticks unverändert", () => {
  it("state:notifv2 allein im Bündel : 0 volle Lesungen nach der ersten, Wert unverändert", async () => {
    neuStart();
    const erst = await messen(() => buendel([NOTIF], []));
    expect(erst.summe, "die erste Lesung ist ganz").toBeGreaterThanOrEqual(VOLL);
    const r = await ticks(10, () => buendel([NOTIF], []));
    expect(r.voll, "notifv2 gebündelt, unverändert").toBe(0);
    for (const [w] of r.werte) expect(w).toEqual(NOTIF_WERT);
  }, 120000);
  it("state:conf2 mit state:conf im Bündel (App.jsx Filet, BOOT_ZUSTAND) : 0 volle Lesungen nach der ersten", async () => {
    neuStart();
    const erst = await messen(() => buendel([CONF, CONF2], {}));
    expect(erst.summe).toBeGreaterThanOrEqual(VOLL);
    const r = await ticks(10, () => buendel([CONF, CONF2], {}));
    expect(r.voll, "conf2 im gemischten Bündel, unverändert").toBe(0);
    for (const [c1, c2] of r.werte) { expect(c1).toEqual({ "s-1": true }); expect(c2).toEqual(CONF2_WERT); }
  }, 120000);
  it("die Startwelle (25 Schlüssel, mit conf und conf2) und notifv2 im selben Bündel : nach der ersten nichts Volles mehr", async () => {
    neuStart();
    const { BOOT_ZUSTAND } = await import("../../lib/ladeplan.js");
    const keys = [...BOOT_ZUSTAND.map(([k]) => k), NOTIF];
    await S.sGetViele(keys, null);
    const r = await ticks(3, () => S.sGetViele([CONF2, NOTIF, CONF, "state:antraege"], null));
    expect(r.voll).toBe(0);
  }, 120000);
});

describe("K4-EGRESS-NOTIF-2 ② was sich ändert, wird gelesen", () => {
  it("fremde Schreibung (Version +1) : die nächste gebündelte Lesung ist ganz und bringt den neuen Wert", async () => {
    neuStart();
    await buendel([NOTIF], []);
    const neu = [...NOTIF_WERT, { id: "n-neu", typ: "hinweis", an: "dispo", text: "fremd", ts: "2026-10-29T09:00:00.000Z" }];
    await admin("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(neu), NOTIF]);
    const r = await messen(() => buendel([NOTIF], []));
    expect(r.summe).toBeGreaterThanOrEqual(VOLL);
    expect(r.wert[0]).toEqual(neu);
    const still = await ticks(3, () => buendel([NOTIF], []));
    expect(still.voll).toBe(0);
    expect(still.werte[2][0]).toEqual(neu);
  }, 120000);
  it("fremde Schreibung ohne Version (nur updated_at) : erkannt, neuer Wert", async () => {
    neuStart();
    await buendel([CONF, CONF2], {});
    const neu = { ...CONF2_WERT, "s-neu": { ok: false } };
    await admin("update public.app_state set value = $1, updated_at = updated_at + interval '1 second' where key = $2", [JSON.stringify(neu), CONF2]);
    const r = await messen(() => buendel([CONF, CONF2], {}));
    expect(r.wert[1]).toEqual(neu);
  }, 120000);
  it("eigene Schreibung (sSet) : die nächste Lesung ist der geschriebene Wert, nie der gehaltene", async () => {
    neuStart();
    const alt = (await buendel([NOTIF], []))[0];
    const neu = alt.slice(1);
    await S.sSet(NOTIF, neu); await ruhe();
    expect((await buendel([NOTIF], []))[0]).toEqual(neu);
    expect(await S.sGet(NOTIF, [])).toEqual(neu);
  }, 120000);
  it("ein gehaltener Wert ist eine Kopie (wer ändert, ändert nicht den Puffer)", async () => {
    neuStart();
    await buendel([CONF, CONF2], {});
    const [, a] = await buendel([CONF, CONF2], {});
    a["s-0"] = "verändert";
    const [, b] = await buendel([CONF, CONF2], {});
    expect(b["s-0"]).not.toBe("verändert");
  }, 120000);
});

describe("K4-EGRESS-NOTIF-2 ③ über sGet bleibt es bei 0 (Regression)", () => {
  it.each([NOTIF, CONF2])("%s über sGet : 10 Ticks, 0 volle Lesungen", async (k) => {
    neuStart();
    await S.sGet(k, null);
    const r = await ticks(10, () => S.sGet(k, null));
    expect(r.voll).toBe(0);
  }, 120000);
});

describe("K4-EGRESS-NOTIF-2 ④ Gegenprobe read_from[\"notifications:kv\"]", () => {
  it("« aus » : postfachUnionRoh fragt state:notifv2 nicht (weder Wert noch Kopf) — 10 Ticks", async () => {
    PF = PF || await import("../../modules/notifications/postfach.js");
    const { notificationsRepository: nr } = await import("../../modules/notifications/repository.js");
    const spion = vi.spyOn(nr, "meldungenVomTyp").mockResolvedValue([{ id: "t-1", typ: "hinweis", an: "dispo" }]);
    faux.kvAus = true;
    try {
      neuStart();
      let fragen = 0;
      for (let i = 0; i < 10; i++) { const r = await messen(() => PF.postfachUnionRoh()); fragen += fragtNach(r, NOTIF); expect(r.wert.v2).toEqual([{ id: "t-1", typ: "hinweis", an: "dispo" }]); }
      expect(fragen).toBe(0);
    } finally { faux.kvAus = false; spion.mockRestore(); }
  }, 120000);
  it("« an » : postfachUnionRoh liest die Kopie — einmal ganz, danach 0 volle Lesungen", async () => {
    PF = PF || await import("../../modules/notifications/postfach.js");
    neuStart();
    const erst = await messen(() => PF.postfachUnionRoh());
    expect(erst.wert.v2.length).toBeGreaterThan(600);
    const r = await ticks(10, () => PF.postfachUnionRoh());
    expect(r.voll).toBe(0);
  }, 120000);
});
