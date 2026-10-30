// ============================================================
//  K3-KOLL-REST (30.10.2026, Koordinator #20 6521834160 Punkt 4) —
//  SCHREIBEN JE EINTRAG für state:material, state:fuelreq, state:unterkunft*,
//  state:conf2, state:ln. Echtes supabase.js (set) + echtes storage.js (sSet)
//  gegen die PostgREST-Tür in PGlite (alle Migrationen), Muster :
//  ext-domaenen/e-eintraege-client-pglite (K3-DOMAENEN).
//   ① je Schlüssel, Schalter <d>:cas = eintrag : der andere hat einen
//     ANDEREN Eintrag geschrieben → 0 Kollisionen, ein Aufruf
//     kv_eintraege_setzen, keine Schreibung des ganzen Werts, beide bleiben ;
//   ② DERSELBE Eintrag → Kollision, nichts überschrieben ;
//   ③ ein NEUER Listeneintrag bei bewegter Version (material.verbrauch :
//     Doppel-Scan und Plafond hängen an der ganzen Liste) → Kollision wie
//     heute ; material.audit (reines Protokoll) geht durch ;
//   ④ Standard (kein Schalter) → die Kollision von heute, keine Tür ;
//   ⑤ LAST : 8 Gesten je Schlüssel, jede mit einer fremden Schreibung eines
//     anderen Eintrags zwischen Lesen und Schreiben ; gezählt werden
//     Kollisionen und Schreibungen des ganzen Werts, ohne und mit Schalter.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000000c0e41";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const zeile = async (key) => { const r = await roh("select value, version from public.app_state where key = $1", [key]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const tuer = () => G.protokoll.filter((p) => p.rpc === "kv_eintraege_setzen" && p.status === 200);
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };

// je Schlüssel : Domäne, Startwert, „meine“ Geste und die des anderen (ANDERER Eintrag), dieselbe Geste (GLEICHER Eintrag)
const e = (id, x = {}) => ({ id, stand: "offen", ...x });
const FAELLE = [
  { key: "state:material", d: "material",
    start: { inventar: [e("a1"), e("a2")], bewegungen: [], rueckgaben: [], verbrauch: [e("v1"), e("v2")], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], geloeschteStammdaten: [] },
    // verbrauch zurücknehmen + audit (material/repository.js:503)
    meins: (w, i) => ({ ...w, verbrauch: setze(w.verbrauch, e("v1", { storniert: true, n: i })), audit: [...w.audit, e("au-m" + i)] }),
    fremd: (w, i) => ({ ...w, inventar: setze(w.inventar, e("a2", { bestand: i })), audit: [...w.audit, e("au-f" + i)] }),
    gleich: (w) => ({ ...w, verbrauch: setze(w.verbrauch, e("v1", { storniert: "fremd" })) }) },
  { key: "state:fuelreq", d: "kraftstoff",
    start: { anfragen: [e("k1"), e("k2")], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] },
    meins: (w, i) => ({ ...w, anfragen: setze(w.anfragen, e("k1", { status: "freigegeben", n: i })), chats: [...w.chats, e("ch-m" + i)] }),
    fremd: (w, i) => ({ ...w, anfragen: setze(w.anfragen, e("k2", { status: "abgelehnt", n: i })) }),
    gleich: (w) => ({ ...w, anfragen: setze(w.anfragen, e("k1", { status: "fremd" })) }) },
  { key: "state:unterkunft", d: "unterkunft",
    start: { unterkuenfte: [e("u1"), e("u2")] },
    meins: (w, i) => ({ ...w, unterkuenfte: setze(w.unterkuenfte, e("u1", { name: "Haus " + i })) }),
    fremd: (w, i) => ({ ...w, unterkuenfte: setze(w.unterkuenfte, e("u2", { name: "Fremd " + i })) }),
    gleich: (w) => ({ ...w, unterkuenfte: setze(w.unterkuenfte, e("u1", { name: "fremd" })) }) },
  { key: "state:unterkunft_zuordnungen", d: "unterkunft",
    start: { zuordnungen: [e("z1"), e("z2")] },
    meins: (w, i) => ({ ...w, zuordnungen: setze(w.zuordnungen, e("z1", { bett: i })) }),
    fremd: (w, i) => ({ ...w, zuordnungen: setze(w.zuordnungen, e("z2", { bett: 100 + i })) }),
    gleich: (w) => ({ ...w, zuordnungen: setze(w.zuordnungen, e("z1", { bett: -1 })) }) },
  ...[["state:unterkunft_vertraege", "vertraege"], ["state:unterkunft_zahlungen", "zahlungen"]].map(([key, p]) => ({
    key, d: "unterkunft",
    start: { [p]: [e("x1"), e("x2")] },
    meins: (w, i) => ({ ...w, [p]: setze(w[p], e("x1", { betrag: i })) }),
    fremd: (w, i) => ({ ...w, [p]: setze(w[p], e("x2", { betrag: 100 + i })) }),
    gleich: (w) => ({ ...w, [p]: setze(w[p], e("x1", { betrag: -1 })) }) })),
  { key: "state:conf2", d: "bestaetigung",
    start: { "26.10_Anna": { ts: "t0", schichten: {} }, "26.10_Bert": { ts: "t0", schichten: {} } },
    meins: (w, i) => ({ ...w, "26.10_Anna": { ts: "m" + i, schichten: { b0: { st: "bestaetigt" } } } }),
    fremd: (w, i) => ({ ...w, "26.10_Bert": { ts: "f" + i, schichten: { b1: { st: "abgelehnt" } } } }),
    gleich: (w) => ({ ...w, "26.10_Anna": { ts: "fremd", schichten: {} } }) },
  { key: "state:ln", d: "ln",
    start: { "KA|26.10|0|0": { st: "angefordert" }, "MA|26.10|1|0": { st: "angefordert" } },
    meins: (w, i) => ({ ...w, "KA|26.10|0|0": { st: "hochgeladen", n: i } }),
    fremd: (w, i) => ({ ...w, "MA|26.10|1|0": { st: "akzeptiert", n: i } }),
    gleich: (w) => ({ ...w, "KA|26.10|0|0": { st: "abgelehnt" } }) },
];

const modus = async (d, m) => {
  BF._readFromFuerBank(m == null ? null : { [d + ":cas"]: m });
  await admin(m == null ? "delete from public.app_config where key = 'read_from'"
    : `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
       on conflict (key) do update set value = excluded.value`, m == null ? undefined : [JSON.stringify({ [d + ":cas"]: m })]);
};
let S, BF;
const frisch = async (f) => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(f.start), f.key]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(f.key, null, { frisch: true });
};
const fremd = async (key, fn) => {
  const { wert } = await zeile(key);
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(fn(wert)), key]);
};
const versuch = (p) => p.then(() => null, (x) => x);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@koll.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@koll.test', 'disposition', 'master')", [MASTER]);
  for (const f of FAELLE) {
    await roh(`insert into public.app_state (key, value, version) values ($1, $2, 1)
               on conflict (key) do update set value = excluded.value`, [f.key, JSON.stringify(f.start)]);
  }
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
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  BF = await import("../../data/backendFlag.js");
  await ruhe();   // die dynamischen Importe am Ende von supabase.js
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

// eine Geste wie im Betrieb : lesen, der andere schreibt dazwischen, schreiben
async function geste(f, i) {
  const w = await frisch(f);
  await fremd(f.key, (x) => f.fremd(x, i));
  const err = await versuch(S.sSet(f.key, f.meins(w, i)));
  return err;
}

describe("K3-KOLL-REST · Schreiben je Eintrag", () => {
  for (const f of FAELLE) {
    it(`① ${f.key} : ANDERER Eintrag → 0 Kollisionen, eine Tür, kein ganzer Wert, beide bleiben`, async () => {
      await modus(f.d, "eintrag");
      G.protokoll.length = 0;
      const err = await geste(f, 1);
      const z = await zeile(f.key);
      expect(err, String(err)).toBe(null);
      expect(tuer()).toHaveLength(1);
      expect(ganz(), "keine Schreibung des ganzen Werts").toEqual([]);
      expect(z.wert).toEqual(f.meins(f.fremd(f.start, 1), 1));
      expect(await S.sGet(f.key, null)).toEqual(z.wert);
      await modus(f.d, null);
    });

    it(`② ${f.key} : DERSELBE Eintrag → Kollision, nichts überschrieben`, async () => {
      await modus(f.d, "eintrag");
      const w = await frisch(f);
      await fremd(f.key, f.gleich);
      const vorher = await zeile(f.key);
      const err = await versuch(S.sSet(f.key, f.meins(w, 2)));
      expect(err && err.kollision, String(err)).toBe(true);
      expect(await zeile(f.key)).toEqual(vorher);
      await modus(f.d, null);
    });
  }

  it("③ material : NEUER verbrauch bei bewegter Version → Kollision (Doppel-Scan, Plafond) ; audit allein geht durch", async () => {
    const f = FAELLE[0];
    await modus("material", "eintrag");
    let w = await frisch(f);
    await fremd(f.key, (x) => f.fremd(x, 3));
    const vorher = await zeile(f.key);
    const err = await versuch(S.sSet(f.key, { ...w, verbrauch: [...w.verbrauch, e("v-neu")], audit: [...w.audit, e("au-neu")] }));
    expect(err && err.kollision, String(err)).toBe(true);
    expect(await zeile(f.key)).toEqual(vorher);
    w = await frisch(f);
    await fremd(f.key, (x) => f.fremd(x, 4));
    expect(await versuch(S.sSet(f.key, { ...w, audit: [...w.audit, e("au-nur")] }))).toBe(null);
    expect((await zeile(f.key)).wert.audit.map((a) => a.id)).toEqual(["au-f4", "au-nur"]);
    await modus("material", null);
  });

  it("④ Standard (kein Schalter) : ANDERER Eintrag → die Kollision von heute, keine Tür", async () => {
    for (const f of FAELLE) {
      await modus(f.d, null);
      G.protokoll.length = 0;
      const err = await geste(f, 5);
      expect(err && err.kollision, f.key + " " + String(err)).toBe(true);
      expect(tuer()).toEqual([]);
    }
  }, 120000);

  it("⑤ LAST : 8 Gesten je Schlüssel mit fremder Schreibung dazwischen — Kollisionen und ganze Schreibungen, ohne / mit Schalter", async () => {
    const N = 8;
    const messen = async (m) => {
      let kollisionen = 0, ganze = 0;
      for (const f of FAELLE) {
        await modus(f.d, m);
        for (let i = 0; i < N; i++) {
          G.protokoll.length = 0;
          const err = await geste(f, 100 + i);
          if (err && err.kollision) kollisionen++;
          else if (err) throw err;
          ganze += ganz().length;
        }
        await modus(f.d, null);
      }
      return { gesten: N * FAELLE.length, kollisionen, ganze };
    };
    const vorher = await messen(null);
    const nachher = await messen("eintrag");
    console.info("[K3-KOLL-REST LAST]", JSON.stringify({ vorher, nachher }));
    fs.mkdirSync("tmp", { recursive: true });
    fs.writeFileSync("tmp/koll-rest-last.json", JSON.stringify({ vorher, nachher }) + "\n");
    expect(vorher.kollisionen).toBe(N * FAELLE.length);
    expect(nachher).toEqual({ gesten: N * FAELLE.length, kollisionen: 0, ganze: 0 });
  }, 900000);
});
