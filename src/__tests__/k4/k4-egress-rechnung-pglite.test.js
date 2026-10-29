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
//      `visibilitychange` (sichtbar) `toutTick` = versionsTout.js : ERST der
//      Versions-Relevé (`aenderungenSeit`, key/version/updated_at ohne Werte),
//      dann `planifie({key})` nur für geänderte Schlüssel ; « tout »
//      (`planifie({})` → die `lade`-Schlüssel per `sGetViele` GANZ + ALLE
//      Wochen + invalidateQueries()) nur noch als Rückfall (erster Tick, ohne
//      Relevé, Relevé gescheitert oder voll). Fake timers : Takte je 10 min.
//   ⑤ Echtzeit-Meldung state:dokumente → die Abfragen ["dokumente", …]
//      (Menü-Köpfe, Listen) laden neu.
//   ⑥ Die Treiber T1–T5. T3/T4 und ④ halten seit r358 den Stand NACH den
//      Fixes fest (K3 fix/egress-tout-version, K4 fix/egress-echtzeitkarte) :
//      die Karte lädt bei state:fuelreq & Co. kein ["dokumente"] mehr, der
//      Filet prüft Versionen statt blind zu invalidieren.
//  DIE ZAHLEN « VORHER » (Basis c7e0a2b6c : blinder tout alle 120 s, sieben
//  Schlüssel mit Karte → ["dokumente"], Menü-Köpfe ganz je state:fuelreq-
//  Änderung) stehen im RENDU #43 6498676264 ; diese Bank sichert sie nicht mehr.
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
import { relesenAuftrag, invalidierungFuer, zieleFuer, aenderungsAbgleich, ECHTZEIT_ZIELE, ECHTZEIT_PRAEFIX_ZIELE } from "../../lib/echtzeitAbgleich.js";
import { versionsTout } from "../../lib/versionsTout.js";
import { TABELLEN_WURZELN } from "../../data/realtimeTabellenKarte.js";
import { ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX } from "../../lib/echtzeitKarte.js";
import { leseBuendel } from "../../lib/refreshLauf.js";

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
  // Prod-Größen (Bericht EGRESS 29.10, #43 6498369792) : state:notifv2 ≈ 299 kB, state:conf2 ≈ 120 kB (ERFUNDEN gefüllt)
  await kv("state:notifv2", Array.from({ length: 700 }, (_, i) => ({ id: "n-" + i, typ: "hinweis", an: "dispo", text: txt(380, "Meldung " + i), ts: "2026-10-29T08:00:00.000Z" })));
  await kv("state:conf2", Object.fromEntries(Array.from({ length: 800 }, (_, i) => ["s-" + i, { ok: true, von: "dispo@josan-test.invalid", am: "2026-10-29T08:00:00.000Z", notiz: txt(60, "bestaetigt " + i) }])));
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
  const TOUT_ZEILE = /const toutTick=versionsTout\(\{[^\n]*?\}\);const t=setInterval\(toutTick,120000\);/;
  it("die Takte stehen im Code : 120 s sichtbar und Fokus = toutTick (Versionen zuerst) ; tout nur als Rückfall", () => {
    expect(effekt).toContain('const toutTick=versionsTout({storage:window.storage,abgleich,planifie,versteckt:()=>typeof document!=="undefined"&&document.hidden,invalidieren:r=>queryClient.invalidateQueries({queryKey:[r]})});const t=setInterval(toutTick,120000);');
    expect(effekt).toContain('const sichtbar=()=>{if(typeof document!=="undefined"&&!document.hidden)toutTick();};');
    expect(effekt).toMatch(TOUT_ZEILE);
    // kein blinder tout mehr im Takt oder beim Fokus
    expect(effekt).not.toMatch(/setInterval\(\(\)=>\{[^\n]*refresh\(\{\}\)/);
    expect(effekt).not.toMatch(/const sichtbar=[^\n]*planifie\(\{\}\)/);
    expect(APP).toMatch(/import \{[^}]*\bversionsTout\b[^}]*\} from "\.\.\/lib\/versionsTout\.js"/);
    // der Rückfall (planifie({})) bleibt « tout »
    expect(relesenAuftrag({})).toEqual({ tout: true, keys: [] });
    expect(invalidierungFuer({ tout: true, keys: [] })).toEqual({ alle: true, queryKeys: [] });
    expect(APP).toMatch(/if\(inv\.alle\)queryClient\.invalidateQueries\(\);/);
    expect(ladeKeys.length).toBeGreaterThanOrEqual(25);
    BEFUND.filet_lade_schluessel = ladeKeys.length + 4;   // + LOHNSAETZE_KEY, LOHN_KONFIG_KEY, LOHN_KONDITIONEN_KEY, ZEITBEFUND_KEY (Konstanten)
  });
  it("fake timers : 10 min sichtbar = 5 Ticks, davon 1 tout (erster Tick) ; verborgen = 0 ; Fokus = je 1 Relevé, nur geänderte Schlüssel", async () => {
    vi.useFakeTimers();
    try {
      const zeile = effekt.match(TOUT_ZEILE)[0];
      const doc = { hidden: false };
      const am = "2026-10-29T08:00:00.000Z";
      let zeilen = [{ key: DOK, version: 7, updated_at: am }, { key: "state:fuelreq", version: 3, updated_at: am }, { key: "state:notifv2", version: 9, updated_at: am }];
      const releves = []; const geplant = []; const invalidiert = [];
      const storage = { aenderungenSeit: async (seit) => { releves.push(seit); return zeilen.map((z) => ({ ...z })); } };
      const abgleich = aenderungsAbgleich();
      const { t, toutTick } = new Function("versionsTout", "window", "abgleich", "planifie", "document", "queryClient", zeile + " return { t, toutTick };")(
        versionsTout, { storage }, abgleich, (x) => geplant.push(x), doc, { invalidateQueries: (o) => invalidiert.push(o.queryKey.join("/")) });
      await vi.advanceTimersByTimeAsync(10 * 60_000);
      const sichtbar = releves.length, toutSichtbar = geplant.filter((x) => !x.key).length, gezieltSichtbar = geplant.filter((x) => x.key).length;
      doc.hidden = true; releves.length = 0;
      await vi.advanceTimersByTimeAsync(10 * 60_000);
      const verborgen = releves.length;
      clearInterval(t);
      doc.hidden = false; releves.length = 0; geplant.length = 0; invalidiert.length = 0;
      const s = new Function("document", "toutTick", effekt.match(/const sichtbar=[^\n]*?;\};/)[0] + " return sichtbar;")(doc, toutTick);
      s(); await vi.advanceTimersByTimeAsync(0);                                   // Fokus, nichts geändert
      zeilen = zeilen.map((z) => (z.key === "state:fuelreq" ? { ...z, version: 4 } : z));
      s(); await vi.advanceTimersByTimeAsync(0);                                   // Fokus, EINE Änderung an state:fuelreq
      BEFUND.takte_10min = { sichtbar, tout_sichtbar: toutSichtbar, gezielt_sichtbar: gezieltSichtbar, verborgen, fokus_releves: releves.length, fokus_geplant: geplant.slice() };
      expect(sichtbar).toBe(5); expect(verborgen).toBe(0);
      expect(toutSichtbar, "nur der erste Tick (ohne Bezugs-Relevé) liest alles").toBe(1);
      expect(gezieltSichtbar, "unverändert : kein Schlüssel neu gelesen").toBe(0);
      expect(releves).toHaveLength(2);
      expect(geplant, "Fokus : kein tout, nur der geänderte Schlüssel").toEqual([{ key: "state:fuelreq" }]);
      expect(invalidiert.sort()).toEqual([...TABELLEN_WURZELN, ...TABELLEN_WURZELN].sort());   // je sichtbarem Tick die Tabellen-Wurzeln (PRÜFER-13 ①)
      expect(invalidiert).not.toContain("dokumente");
    } finally { vi.useRealTimers(); }
  });
  it("ein Tick ohne Änderung, gemessen (PGlite) : nur der Versions-Relevé, kein Wert, keine Köpfe", async () => {
    alsKonto("master"); neuStart();
    const geplant = [];
    const tick = versionsTout({ storage: SB.supabaseSpeicher, abgleich: aenderungsAbgleich(), planifie: (x) => geplant.push(x) });
    await tick();                                                                  // Bezugs-Relevé (Rückfall tout)
    expect(geplant).toEqual([{}]);
    geplant.length = 0;
    const r = await messen(() => tick());
    BEFUND.tick_unveraendert = { bytes: r.summe, anfragen: r.anfragen, geplant: geplant.length };
    expect(geplant, "nichts geändert : nichts neu gelesen").toEqual([]);
    expect(r.anfragen).toBe(1);
    expect(r.summe).toBeLessThan(50_000);                                          // Schlüssel, Versionen, Zeiten — kein Wert (state:dokumente allein ≈ 5 MB)
  }, 60000);
  it("der Rückfall tout (erster Tick, ohne Relevé) : die lade-Schlüssel ganz, jedes Mal ; dazu die Köpfe ganz (invalidateQueries)", async () => {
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

// ============================================================
//  ⑥ MESSBASIS JE TREIBER (Koordinator 18:50, #43 6498384769) —
//  Zahlen, die ein Fix senken kann (K3-EGRESS-TOUT, K4-EGRESS-KARTE,
//  K3-SCHALTER-D2, K4-EGRESS-NOTIF). T3/T4 halten seit r358 den Stand NACH
//  K4-EGRESS-KARTE fest ; die Zahlen « vorher » : RENDU #43 6498676264. Ein « Tick » = eine Invalidierung, wie
//  `refresh({})` sie alle 120 s und bei jedem Fokus auslöst : jeder montierte
//  Leser liest neu. Gezählt : VOLLE Lesungen (Antwort ≥ 1 MB bzw. ≥ 50 kB).
// ============================================================
describe("K4-EGRESS ⑥ Messbasis vorher, je Treiber", () => {
  const VOLL = 1_000_000;
  const ticks = async (n, leser, zwischen = async () => {}) => {
    let voll = 0, bytes = 0, anfragen = 0;
    for (let i = 0; i < n; i++) { await zwischen(i); const r = await messen(leser); anfragen += r.anfragen; bytes += r.summe; if (r.summe >= VOLL) voll += 1; }
    return { voll, mb: mb(bytes), anfragen };
  };
  const fremdeFiche = async (i) => {
    const z = (await admin("select value from public.app_state where key = $1", [DOK]))[0];
    const l = JSON.parse(z.value); l[i % l.length] = { ...l[i % l.length], geaendertAm: new Date(Date.UTC(2026, 9, 29, 12, i)).toISOString() };
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(l), DOK]);
  };
  it("T1 Listenleser [\"dokumente\"] (dokumentAblage.liste → sGet) : 10 Ticks unverändert / 10 Ticks mit je einer fremden Fiche", async () => {
    alsKonto("master"); neuStart();
    await S.sGet(DOK, []);                                   // der Boot-Lesung des Lesers
    const still = await ticks(10, () => S.sGet(DOK, []));
    const bewegt = await ticks(10, () => S.sGet(DOK, []), fremdeFiche);
    BEFUND.vorher_T1_listenleser_10_ticks = { unveraendert: still, je_tick_eine_fiche: bewegt };
    expect(still.voll).toBe(0);                              // Puffer P5a : version=neq, leere Antwort
    expect(still.anfragen).toBe(10);                         // … aber jedes Mal ein Aufruf
    expect(bewegt.voll).toBe(10);                            // jede fremde Fiche : der ganze Katalog, je montiertem Leser
  }, 120000);
  it("T2 Menü-Köpfe (dokumenteKoepfe, ohne Version) : 10 Ticks unverändert", async () => {
    alsKonto("master"); neuStart();
    await KOEPFE.dokumenteKoepfe({ rpc });
    const r = await ticks(10, () => KOEPFE.dokumenteKoepfe({ rpc }));
    const je = r.mb / 10;
    BEFUND.vorher_T2_koepfe_10_ticks = { ...r, je_lesung_mb: +je.toFixed(3), voll_ab_50kB: r.anfragen };
    expect(je).toBeGreaterThan(0.05);                        // jede Menü-Lesung trägt alle Köpfe, auch ohne Änderung
  }, 120000);
  it("T3 Karte (nach K4-EGRESS-KARTE) : KEIN Schlüssel außer state:dokumente lädt [\"dokumente\"] neu", () => {
    const alle = [...new Set([...Object.keys(ECHTZEIT_ZIELE), ...Object.keys(ECHTZEIT_PRAEFIX_ZIELE), ...Object.keys(ECHTZEIT_KARTE), ...Object.keys(ECHTZEIT_KARTE_PRAEFIX)])];
    const treffer = alle.filter((k) => k !== DOK && (zieleFuer(k) || []).some((z) => z[0] === "dokumente"));
    BEFUND.nachher_T3_karte_auf_dokumente = { anzahl: treffer.length, schluessel: treffer.sort() };
    expect(treffer).toEqual([]);
    // die sieben Schlüssel von « vorher » (RENDU 6498676264) : einzeln, auch über die Präfix-Karte (file:x)
    for (const k of ["state:fuelreq", "state:tankbelegzuordnung", "state:zeitbefunde", "state:ist", "state:anwesen", "state:durchfuehrung", "file:", "file:k4-egress-x"]) {
      expect((zieleFuer(k) || []).map((z) => z.join("/")), k).not.toContain("dokumente");
    }
    expect((zieleFuer(DOK) || []).map((z) => z.join("/")), "state:dokumente selbst lädt die Ablage weiter").toContain("dokumente");
  });
  it("T4 je state:fuelreq-Änderung (nach K4-EGRESS-KARTE) : Listenleser und Menü-Köpfe werden nicht invalidiert — 0 Aufrufe, 0 Bytes", async () => {
    alsKonto("master"); neuStart();
    await S.sGet(DOK, []); await KOEPFE.dokumenteKoepfe({ rpc });
    const inv = invalidierungFuer({ tout: false, keys: ["state:fuelreq"] });
    expect(inv.alle).toBe(false);
    // react-query : ein queryKey trifft jede Abfrage, deren Schlüssel mit ihm BEGINNT
    const trifft = (qk) => inv.queryKeys.some((z) => z.length <= qk.length && z.every((x, i) => x === qk[i]));
    expect(trifft(["dokumente"]), "Listenleser [\"dokumente\"]").toBe(false);
    expect(trifft(KOEPFE.DOKUMENTE_KOEPFE_QK), "Menü-Köpfe [\"dokumente\",\"koepfe\"]").toBe(false);
    const liste = await messen(async () => { if (trifft(["dokumente"])) await S.sGet(DOK, []); });
    const koepfe = await messen(async () => { if (trifft(KOEPFE.DOKUMENTE_KOEPFE_QK)) await KOEPFE.dokumenteKoepfe({ rpc }); });
    BEFUND.nachher_T4_je_fuelreq_aenderung = { listenleser_bytes: liste.summe, listenleser_anfragen: liste.anfragen, koepfe_bytes: koepfe.summe, koepfe_anfragen: koepfe.anfragen };
    expect(liste.anfragen).toBe(0); expect(liste.summe).toBe(0);
    expect(koepfe.anfragen).toBe(0); expect(koepfe.summe).toBe(0);
  }, 60000);
  it("T5 notifv2 (≈ 299 kB) und conf2 (≈ 120 kB) : 10 Ticks unverändert, über sGet und über den Filet (leseBuendel(sGetViele))", async () => {
    alsKonto("master"); neuStart();
    const VOLL_KLEIN = 50_000;
    const zaehle = async (fn) => { let voll = 0, bytes = 0; for (let i = 0; i < 10; i++) { const r = await messen(fn); bytes += r.summe; if (r.summe >= VOLL_KLEIN) voll += 1; } return { voll, mb: mb(bytes) }; };
    const aus = {};
    for (const k of ["state:notifv2", "state:conf2"]) {
      await S.sGet(k, null);
      aus[k] = { groesse_kb: Math.round(JSON.stringify(await S.sGet(k, null)).length / 1024),
        sget: await zaehle(() => S.sGet(k, null)),
        filet: await zaehle(() => { const g = leseBuendel(S.sGetViele); return g(k, null); }) };
    }
    BEFUND.vorher_T5_notif_conf_10_ticks = aus;
    expect(aus["state:notifv2"].sget.voll, "notifv2 über sGet : Puffer P5a").toBe(0);
    expect(aus["state:notifv2"].filet.voll, "notifv2 in einer gebündelten Lesung (getViele) : jedes Mal ganz").toBe(10);
    expect(aus["state:conf2"].sget.voll).toBe(0);
    expect(aus["state:conf2"].filet.voll, "conf2 gebündelt : über die versionierte Tür (IMMER_UEBER_TUER), leer").toBe(0);
  }, 120000);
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
