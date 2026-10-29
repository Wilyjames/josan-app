// ============================================================
//  K4-EGRESS · 29.10.2026 — DIE RECHNUNG AUS DEM CODE (Koordinator #43
//  6497767435 : Org bei 343 GB von 250 GB Egress). BEFUND, KEIN URTEIL :
//  die Bank hält den IST-STAND fest, mit den Bytes, die PGlite rendert.
//
//  supabase.js und storage.js ECHT, gegen die PostgREST-Tür in PGlite
//  (alle Migrationen, RLS je Konto). Gezählt wird jede Antwort (JSON der
//  Zeilen, wie PostgREST sie sendet), je Lesung.
//  `state:dokumente` : 5 MB SYNTHETISCH (Fiche mit felder, tabellen und einer
//  Unterschrift als data-URL — DATEN ERFUNDEN, Form angelehnt an objekt.js).
//
//   ① Boot je Rolle (master, lohn, mitarbeiter) : die Startwelle
//      (ladeplan.js#BOOT_ZUSTAND, 25 Schlüssel, `sGetViele` = GANZ), die
//      Köpfe des Menüs (dokumente_koepfe_stand_lesen) und eine Katalog-Lesung
//      state:dokumente (`sGet`, wie dokumentAblage.liste()).
//   ② state:dokumente nach dem Boot : erneutes `sGet` unverändert = 0 Bytes
//      Wert (Lese-Puffer P5a) ; nach EINER fremden Fiche = GANZ ; nach dem
//      EIGENEN Speichern einer Fiche (setTeil → dokument_setzen) = GANZ ;
//      `sGetViele` = GANZ bei jeder Lesung (kein Puffer).
//   ③ Die Köpfe des Menüs (`dokumenteKoepfe`) : jede Lesung GANZ — sie fragt
//      ohne Version, obwohl kopfStand.js eine Version kennt.
//   ④ Der Filet (App.jsx) : alle 120 s (Tab sichtbar) und bei jedem
//      `visibilitychange` (sichtbar) `refresh({})` = « tout » → die
//      `lade`-Schlüssel per `sGetViele` GANZ + ALLE Wochen + invalidateQueries()
//      für alle Abfragen (also auch die Köpfe). Fake timers : Takte je 10 min.
//   ⑤ Echtzeit-Meldung state:dokumente → die Abfragen ["dokumente", …]
//      (Menü-Köpfe, Listen) laden neu.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { Buffer } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { demoData } from "../../lib/demoData.js";
import { BOOT_ZUSTAND, bootZustandLesen } from "../../lib/ladeplan.js";
import { relesenAuftrag, invalidierungFuer } from "../../lib/echtzeitAbgleich.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const KONTEN = {
  master: { id: "00000000-0000-4000-8000-00000000e601", role: "disposition", drole: "master" },
  lohn: { id: "00000000-0000-4000-8000-00000000e602", role: "disposition", drole: "lohn" },
  mitarbeiter: { id: "00000000-0000-4000-8000-00000000e603", role: "mitarbeiter", drole: null },
};
const DOK = "state:dokumente";
const ZIEL_BYTES = 5_000_000;
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); return (await G.db.query(text, p)).rows; };

// --- die synthetische Ablage (ERFUNDEN) ---
const txt = (n, s) => (s + " ").repeat(Math.ceil(n / (s.length + 1))).slice(0, n);
function fiche(i, maId) {
  const felder = { anr: `A${10000 + i}`, lnNr: `LN-${i}`, baustelle: `BST-${i % 40}` };
  for (let f = 0; f < 16; f++) felder["feld" + f] = txt(60, `Angabe ${f} zu Fiche ${i}`);
  return {
    id: `dok-${i}`, wurzel: `dok-${i}`, version: 1, vorlage: i % 3 ? "leistungsnachweis" : "checkliste", vorlageVersion: "3",
    akte: `AK-${i % 60}`, anr: felder.anr, baustelle: felder.baustelle, kunde: `Kunde ${i % 25}`, zustand: "abgeschlossen",
    erstelltAm: "2026-10-01T08:00:00.000Z", erstelltVon: "dispo@josan-test.invalid", geaendertAm: "2026-10-02T08:00:00.000Z",
    sids: [`s-${i}`], ma: i % 7 === 0 ? maId : `ma-${i % 30}`, felder,
    tabellen: { positionen: Array.from({ length: 25 }, (_, j) => ({ pos: j + 1, text: txt(50, `Leistung ${j}`), menge: j, einheit: "Std", preis: 47.5 })) },
    unterschriften: [{ rolle: "kunde", name: `Kunde ${i % 25}`, am: "2026-10-02T09:00:00.000Z", bild: "data:image/png;base64," + "iVBORw0KGgo".repeat(640) }],
  };
}
let LISTE = [];

// --- der Zähler : jede Antwort an supabase.js, in Bytes ---
let zaehlen = null;          // { name → bytes }
const messen = async (fn) => {
  const vorher = zaehlen; zaehlen = { summe: 0, anfragen: 0 };
  try { await fn(); await ruhe(); return zaehlen; } finally { zaehlen = vorher; }
};
const alsKonto = (k) => { G.sub = KONTEN[k].id; };

let S, SB, KOEPFE, KOPF;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const d = demoData();
  const maId = String(d.stammdaten.mitarbeiter[0].id);
  for (const [name, k] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [k.id, `p-k4-egress-${name}@josan-test.invalid`]);
    await roh("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5, true)",
      [k.id, `p-k4-egress-${name}@josan-test.invalid`, k.role, k.drole, name === "mitarbeiter" ? maId : null]);
  }
  let v = 1;
  const kv = (key, wert) => roh("insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value, version = excluded.version", [key, JSON.stringify(wert), v++]);
  await kv("app:stammdaten", d.stammdaten);
  for (const [k, w] of Object.entries(d.demoStates || {})) await kv("state:" + k, w);
  for (let i = 0; JSON.stringify(LISTE).length < ZIEL_BYTES; i++) LISTE.push(fiche(i, maId));
  await kv(DOK, LISTE);
  // der Zähler hängt an der Datenbank : was eine Abfrage an Zeilen rendert, ist die Antwort
  const echt = G.db.query.bind(G.db);
  G.db.query = async (text, params) => {
    const r = await echt(text, params);
    if (zaehlen && !/^\s*select set_config/i.test(text)) {
      const b = Buffer.byteLength(JSON.stringify(r.rows || []));
      zaehlen.summe += b; zaehlen.anfragen += 1;
      const m = /from public\."?([a-z_0-9]+)"?|select \* from public\.([a-z_0-9]+)\(/i.exec(text);
      const name = m ? (m[2] ? "rpc/" + m[2] : "rest/v1/" + m[1]) : "sonst";
      zaehlen[name] = (zaehlen[name] || 0) + b;
    }
    return r;
  };
  alsKonto("master");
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
  S.setDemo(false);
  KOEPFE = await import("../../lib/dokument/koepfe.js");
  KOPF = await import("../../lib/dokument/kopfStand.js");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const rpc = (name) => SB.supabase.rpc(name);
const neuStart = () => { SB.supabaseSpeicher._lesePufferFuerBank(); KOEPFE._koepfeVergessen(); KOPF._kopfStandVergessen(); };
const BEFUND = {};
const mb = (b) => +(b / 1e6).toFixed(3);

describe("K4-EGRESS ① Boot je Rolle — was GANZ geladen wird", () => {
  it("die synthetische Ablage ist ≈ 5 MB", () => {
    const n = JSON.stringify(LISTE).length;
    expect(n).toBeGreaterThanOrEqual(ZIEL_BYTES); expect(n).toBeLessThan(ZIEL_BYTES * 1.01);
    BEFUND.ablage = { fiches: LISTE.length, mb: mb(n) };
  });
  for (const rolle of Object.keys(KONTEN)) {
    it(`${rolle} : Startwelle, Köpfe, Katalog — Bytes je Lesung`, async () => {
      alsKonto(rolle); neuStart();
      const welle = await messen(() => bootZustandLesen(S.sGetViele));
      const koepfe = await messen(() => KOEPFE.dokumenteKoepfe({ rpc }));
      const katalog = await messen(() => S.sGet(DOK, []));
      BEFUND["boot_" + rolle] = { welle_25_kb: Math.round(welle.summe / 1024), welle_anfragen: welle.anfragen,
        koepfe_mb: mb(koepfe.summe), katalog_mb: mb(katalog.summe) };
      expect(BOOT_ZUSTAND).toHaveLength(25);
      expect(welle.summe).toBeGreaterThan(0);
      // RLS : der Katalog ist für alle drei Konten lesbar — ganz (Befund, keine Schwelle)
      expect(katalog.summe, `${rolle} liest state:dokumente ganz`).toBeGreaterThanOrEqual(ZIEL_BYTES);
      // die Köpfe : ohne tabellen, mit drei felder, Unterschrift 1×1 — Anteil am Katalog (synthetische Form)
      BEFUND["boot_" + rolle].koepfe_anteil = +(koepfe.summe / katalog.summe).toFixed(3);
    }, 120000);
  }
});

describe("K4-EGRESS ② state:dokumente nach dem Boot", () => {
  it("unverändert erneut gelesen (Fokus, Ansicht, Invalidierung über sGet) : 0 Bytes Wert — der Puffer P5a hält", async () => {
    alsKonto("master"); neuStart();
    const erst = await messen(() => S.sGet(DOK, []));
    const wieder = await messen(() => S.sGet(DOK, []));
    BEFUND.dok_sget = { erst_mb: mb(erst.summe), wieder_bytes: wieder.summe };
    expect(erst.summe).toBeGreaterThanOrEqual(ZIEL_BYTES);
    expect(wieder.summe).toBeLessThan(100);
  }, 60000);
  it("über sGetViele (Lesung in der Welle) : JEDES Mal ganz — kein Puffer", async () => {
    const a = await messen(() => S.sGetViele([DOK], []));
    const b = await messen(() => S.sGetViele([DOK], []));
    BEFUND.dok_sgetviele = { erst_mb: mb(a.summe), wieder_mb: mb(b.summe) };
    expect(a.summe).toBeGreaterThanOrEqual(ZIEL_BYTES);
    expect(b.summe).toBeGreaterThanOrEqual(ZIEL_BYTES);
  }, 60000);
  it("EINE fremde Fiche geändert (Version +1) : die nächste Lesung jedes Lesers ist GANZ", async () => {
    await S.sGet(DOK, []);
    const neu = LISTE.slice(); neu[1] = { ...neu[1], geaendertAm: "2026-10-29T10:00:00.000Z" };
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(neu), DOK]);
    const r = await messen(() => S.sGet(DOK, []));
    BEFUND.dok_nach_fremder_fiche_mb = mb(r.summe);
    expect(r.summe).toBeGreaterThanOrEqual(ZIEL_BYTES);
  }, 60000);
  it("das EIGENE Speichern einer Fiche (setTeil → dokument_setzen) : hoch wenige KB, die nächste Lesung GANZ", async () => {
    const liste = await S.sGet(DOK, []);
    const dok = { ...liste[2], geaendertAm: "2026-10-29T11:00:00.000Z" };
    const neu = liste.slice(); neu[2] = dok;
    await S.sSet(DOK, neu, { dok });
    await ruhe();
    const z = (await admin("select version from public.app_state where key = $1", [DOK]))[0];
    expect(Number(z.version)).toBeGreaterThan(1);
    const r = await messen(() => S.sGet(DOK, []));
    BEFUND.dok_nach_eigenem_speichern_mb = mb(r.summe);
    expect(r.summe, "der Puffer ist nach setTeil geleert (EXT-19/EXT-18)").toBeGreaterThanOrEqual(ZIEL_BYTES);
    const wieder = await messen(() => S.sGet(DOK, []));
    expect(wieder.summe).toBeLessThan(100);
  }, 60000);
});

describe("K4-EGRESS ③ die Köpfe des Menüs", () => {
  it("jede Lesung des Menüs ist ganz — ohne Versionsfrage ; mit Version wäre sie 0", async () => {
    alsKonto("master"); neuStart();
    const a = await messen(() => KOEPFE.dokumenteKoepfe({ rpc }));
    const b = await messen(() => KOEPFE.dokumenteKoepfe({ rpc }));
    const c = await messen(() => KOEPFE.dokumenteKoepfe({ rpc }));
    const kopf = await S.sKopf(DOK);
    const mitVersion = await messen(() => KOPF.kopfStandLesen({ rpc, version: kopf && kopf.v }));
    BEFUND.koepfe = { erst_mb: mb(a.summe), zweit_mb: mb(b.summe), dritt_mb: mb(c.summe), mit_version_bytes: mitVersion.summe };
    expect(a.summe).toBeGreaterThan(100_000);
    expect(b.summe, "zweite Menü-Lesung, nichts geändert : ganz").toBe(a.summe);
    expect(c.summe).toBe(a.summe);
    expect(mitVersion.summe, "kopfStandLesen mit bekannter Version : aus dem Speicher").toBe(0);
  }, 60000);
});

describe("K4-EGRESS ④ der Filet und der Fokus (App.jsx)", () => {
  const effekt = APP.slice(APP.indexOf("const abgleich=aenderungsAbgleich();"), APP.indexOf("verlaufScheibenCache(true);return()=>"));
  const ladeKeys = [...new Set([...APP.slice(APP.indexOf("const gebuendelt=leseBuendel(sGetViele)"), APP.indexOf("const inv=invalidierungFuer(")).matchAll(/lade\("([^"]+)"/g)].map((m) => m[1]))];
  it("die Takte stehen im Code : 120 s sichtbar, Fokus = tout, Abgleich 20 s nur ohne Kanal", () => {
    expect(effekt).toContain('const t=setInterval(()=>{if(typeof document!=="undefined"&&document.hidden)return;refresh({});},120000);');
    expect(effekt).toContain('const sichtbar=()=>{if(typeof document!=="undefined"&&!document.hidden)planifie({});};');
    expect(relesenAuftrag({})).toEqual({ tout: true, keys: [] });
    expect(invalidierungFuer({ tout: true, keys: [] })).toEqual({ alle: true, queryKeys: [] });
    expect(APP).toMatch(/if\(inv\.alle\)queryClient\.invalidateQueries\(\);/);
    expect(ladeKeys.length).toBeGreaterThanOrEqual(25);
    BEFUND.filet_lade_schluessel = ladeKeys.length + 4;   // + LOHNSAETZE_KEY, LOHN_KONFIG_KEY, LOHN_KONDITIONEN_KEY, ZEITBEFUND_KEY (Konstanten)
  });
  it("fake timers : 10 min sichtbar = 5 Filets ; verborgen = 0 ; jeder Fokus = 1", async () => {
    vi.useFakeTimers();
    try {
      const zeile = effekt.match(/const t=setInterval\([^\n]*?,120000\);/)[0];
      const doc = { hidden: false };
      const aufrufe = [];
      const t = new Function("document", "refresh", zeile + " return t;")(doc, (x) => aufrufe.push(x));
      vi.advanceTimersByTime(10 * 60_000);
      const sichtbar = aufrufe.length;
      doc.hidden = true; aufrufe.length = 0;
      vi.advanceTimersByTime(10 * 60_000);
      const verborgen = aufrufe.length;
      clearInterval(t);
      const fokus = []; const s = new Function("document", "planifie", effekt.match(/const sichtbar=[^\n]*?;\};/)[0] + " return sichtbar;")({ hidden: false }, (x) => fokus.push(x));
      s(); s();
      BEFUND.takte_10min = { sichtbar, verborgen, fokus: fokus.length };
      expect(sichtbar).toBe(5); expect(verborgen).toBe(0); expect(fokus).toEqual([{}, {}]);
    } finally { vi.useRealTimers(); }
  });
  it("ein Filet (tout) : die lade-Schlüssel ganz, jedes Mal ; dazu die Köpfe ganz (invalidateQueries)", async () => {
    alsKonto("master"); neuStart();
    const keys = ladeKeys.filter((k) => k.includes(":"));
    const a = await messen(() => S.sGetViele(keys, null));
    const b = await messen(() => S.sGetViele(keys, null));
    await KOEPFE.dokumenteKoepfe({ rpc });
    const k = await messen(() => KOEPFE.dokumenteKoepfe({ rpc }));
    BEFUND.filet = { kv_kb: Math.round(a.summe / 1024), kv_wieder_kb: Math.round(b.summe / 1024), koepfe_mb: mb(k.summe),
      je_minute_mb_sichtbar: mb((b.summe + k.summe) / 2) };
    expect(b.summe, "der Filet liest die KV-Schlüssel ohne Puffer").toBe(a.summe);
    expect(k.summe).toBeGreaterThan(100_000);
  }, 60000);
});

describe("K4-EGRESS ⑤ Echtzeit-Meldung state:dokumente", () => {
  it("lädt die Abfragen [\"dokumente\", …] neu — die Köpfe des Menüs inbegriffen", () => {
    const inv = invalidierungFuer({ tout: false, keys: [DOK] });
    const qk = inv.queryKeys.map((q) => JSON.stringify(q));
    expect(qk).toContain(JSON.stringify(["dokumente"]));
    expect(KOEPFE.DOKUMENTE_KOEPFE_QK[0]).toBe("dokumente");   // react-query : ["dokumente"] trifft ["dokumente","koepfe"] (Präfix)
    BEFUND.echtzeit_dokumente_ziele = inv.queryKeys.map((q) => q.join("/"));
  });
  it("Befund ausgeben", () => {
    process.stdout.write("\nK4-EGRESS BEFUND " + JSON.stringify(BEFUND, null, 1) + "\n");
    expect(Object.keys(BEFUND).length).toBeGreaterThan(8);
  });
});
