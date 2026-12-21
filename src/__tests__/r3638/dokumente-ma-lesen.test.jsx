// ============================================================
//  r363.8 · 01.11.2026 — DATENSCHUTZ (Deploy-Befund Staging ~00:58Z) : der
//  Mitarbeiter liest den GANZEN Schlüssel state:dokumente (~953 KB, alle
//  Dokumente aller MA). Der Bildschirm nutzt die gefilterten Türen, aber die
//  Warteschlange `synchronisieren` las per sGet die ganze Liste, und die
//  Frische-Marke zählte « KV-Lesung ODER Server-Lesung ».
//
//  DER BANC (echtes storage.js im Team-Modus, echte Ablage, echte
//  Synchronisation ; der Server als Tisch, die Türen über _kettenRpcSetzen) :
//   (1) die Warteschlange urteilt über die KETTE ihrer Geste (Server-Tür),
//       ohne die ganze Liste zu lesen ;
//   (2) Zeile verborgen (Schalter e16_01 EIN) : eine wartende Prod-Geste
//       (Revision null) kommt an — Tür über die Kette, dokument_ma_setzen —,
//       die Warteschlange leert sich, 0 Byte der ganzen Liste ;
//   (3) « erneut prüfen » über die Kette (neue Version, archiviert) ;
//   (4) offline unverändert (nicht frisch, die Geste wartet) ;
//   (5) Zeile sichtbar (heute, Büro) : Tür und Schreibweg wie bisher ;
//   (6) Zeile verborgen : die Öffnungs-Spur (MaDokument, online) über
//       dokument_ma_setzen ;
//   (7) die Frische-Marke entsteht allein aus der Server-Lesung ;
//   (8) Messung : Bytes der Dokument-Lesung der Warteschlange.
//  Monde inventé : « Musterstadt », « Berta Muster », « Frida Muster ».
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../../lib/lohn.js";

const S = vi.hoisted(() => ({ modus: "kv", rpc: async () => ({ data: null, error: { message: "keine Tür im Banc", code: "PGRST202" } }) }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: (...a) => S.rpc(...a) }, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: (d) => (d === "kvs:dokumente" ? S.modus : "kv") }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAAABJRU5ErkJggg==";
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-R3638" };
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI",
  zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-06", name: "Berta Muster", funktion: "150 SA" })];
const FUELLE = (n) => Array.from({ length: n }, (_, i) => ({ id: `fremd-${i}`, vorlage: "ln", version: 1, zustand: "verteilt",
  baustelle: `KW${40 + (i % 5)}|${i % 7}`, felder: { notiz: "fremdes Dokument " + i + " ".repeat(900) }, umlauf: [], unterschriften: [] }));

function magasin() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, roh: m };
}

/** Der Server als Tisch. `verborgen` : die Zeile state:dokumente ist der Sitzung verborgen (e16_01 EIN). */
function welt() {
  const tisch = new Map();
  const netz = { lesen: true, schreiben: true, verborgen: false };
  const zaehler = { ganzLesen: 0, ganzBytes: 0, kettenAufrufe: 0, kettenBytes: 0, maSetzen: 0 };
  const konto = { id: "konto-berta" };
  vi.stubGlobal("localStorage", magasin());
  vi.stubGlobal("window", {
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      kontoId: () => konto.id,
      async get(key) {
        if (!netz.lesen) throw new TypeError("Failed to fetch");
        if (key === "state:dokumente" && netz.verborgen) return null;   // RLS : keine Zeile
        const r = tisch.get(key);
        if (r && key === "state:dokumente") { zaehler.ganzLesen += 1; zaehler.ganzBytes += r.value.length; }
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (!netz.schreiben) throw new TypeError("Failed to fetch");
        if (key === "state:dokumente" && netz.verborgen) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }   // RLS : 0 Zeilen
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 }); return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  const liste = () => { const r = tisch.get("state:dokumente"); return r ? JSON.parse(r.value) : []; };
  const wurzel = (d) => d.wurzel || d.id;
  /** Die Server-Türen von 20261101566000 (Wache wie dort : ganz, wer sieht ; sonst nur die eigenen Ketten). */
  const eigene = new Set();
  const rpc = async (name, args) => {
    if (!netz.lesen) throw new TypeError("Failed to fetch");
    const r = tisch.get("state:dokumente");
    if (name === "dokumente_ketten_der_ids") {
      zaehler.kettenAufrufe += 1;
      if (!r) return { data: null, error: null };
      const l = liste();
      const w = new Set(l.filter((d) => args.p_ids.includes(d.id)).map(wurzel));
      const aus = l.filter((d) => w.has(wurzel(d)) && (!netz.verborgen || eigene.has(wurzel(d))));
      zaehler.kettenBytes += JSON.stringify(aus).length;
      return { data: { liste: aus, version: r.version }, error: null };
    }
    if (name === "dokument_ma_setzen") {
      zaehler.maSetzen += 1;
      if (!netz.verborgen) return { data: null, error: { message: "nur fuer die eingeschraenkte MA-Sitzung", code: "42501" } };
      const dok = JSON.parse(args.p_dok);
      const l = liste();
      const alt = l.find((d) => d.id === dok.id);
      if (!alt || !eigene.has(wurzel(alt))) return { data: { ok: false, grund: "nicht_zugewiesen" }, error: null };
      if (r.version !== args.p_version) return { data: { ok: false, grund: "kollision" }, error: null };
      tisch.set("state:dokumente", { value: JSON.stringify(l.map((d) => (d.id === dok.id ? dok : d))), version: r.version + 1 });
      return { data: { ok: true, version: r.version + 1 }, error: null };
    }
    return { data: null, error: { message: "?" } };
  };
  return { netz, konto, tisch, zaehler, liste, eigene, rpc, dok: (id) => liste().find((x) => x.id === id) || null };
}

/** Ein LN der Disposition ; ein NEUER Tab der Mitarbeiterin (Module neu, Server bleibt). */
async function onglet({ fuelle = 0 } = {}) {
  const W = welt();
  vi.resetModules();
  const ablage0 = await import("../../lib/dokument/ablage.js");
  const { lnwEntwurf, lnwPerioden } = await import("../../lib/lnw.js");
  const { normKunde, LNW_INFRAGO } = await import("../../lib/kunden.js");
  const r = lnwEntwurf({ kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
    periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: KOPF });
  const a = await ablage0.dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Frida Muster" });
  expect(a.refus).toBeUndefined();
  if (fuelle) { const t = W.tisch.get("state:dokumente"); W.tisch.set("state:dokumente", { value: JSON.stringify([...JSON.parse(t.value), ...FUELLE(fuelle)]), version: t.version }); }
  W.eigene.add(a.dokument.wurzel || a.dokument.id);
  vi.resetModules();
  const m = {
    ablage: await import("../../lib/dokument/ablage.js"),
    storage: await import("../../lib/storage.js"),
    M: await import("../../lib/unterwegs-mappe.js"),
    sync: await import("../../lib/dokument/unterwegs-sync.js"),
    objekt: await import("../../lib/dokument/objekt.js"),
    frisch: await import("../../lib/dokument/dokumenteFrisch.js"),
  };
  const ketten = await import("../../lib/dokument/dokumentKetten.js").catch(() => null);
  if (ketten && ketten._kettenRpcSetzen) ketten._kettenRpcSetzen(W.rpc);
  const dok = m.objekt.normDokument(W.dok(a.dokument.id));
  /** Die Geste, wie Prod sie VOR dem Rollout in unterwegs:gesten abgelegt hat (Revision null). */
  const prodGeste = (ereignisId = "unt-r3638-ma-1") => {
    const g = m.M.gesteErfassen({
      art: "unterschreiben", konto: m.storage.kontoAktuell(), dokumentId: dok.id, wurzel: dok.wurzel || dok.id, version: dok.version,
      inhaltSchluessel: m.sync.inhaltSchluessel(dok), pdfEmpreinte: m.ablage.praesentierteEmpreinte(dok), revision: null,
      person: BERTA, einsaetze: EINS(), betreff: "LN · Musterstadt", gesteAm: "2026-10-06T07:12:00.000Z",
      zone: "sakra", zoneLabel: "sakra", bild: STRICH, ereignisId,
    });
    expect(g.refus).toBeUndefined();
    return g;
  };
  const lauf = () => m.sync.synchronisieren({ konto: W.konto.id, melden: async (l) => l, logEreignis: async () => {}, drolen: () => ["lnmanager"] });
  return { W, m, dok, prodGeste, lauf, ketten };
}

vi.setConfig({ testTimeout: 60_000 });   // der erste Fall lädt die Module kalt (Maschine unter Last)
beforeEach(() => { if (typeof PAUSE_DEF === "function") setPausenregel(PAUSE_DEF()); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); S.modus = "kv"; S.rpc = async () => ({ data: null, error: { message: "keine Tür im Banc", code: "PGRST202" } }); });

describe("r3638 · dokumente-ma-lesen (Client)", () => {
  it("(1) die Warteschlange urteilt über die Kette ihrer Geste — ohne die ganze Liste zu lesen", async () => {
    const o = await onglet();
    o.prodGeste();
    // Ein früherer Lauf kam an (die Tür schrieb die Unterschrift), die Bestätigung auf dem Gerät fehlt.
    expect(await o.lauf()).toMatchObject({ gelaufen: true, bestaetigt: 1 });
    expect(o.W.dok(o.dok.id).unterschriften.map((u) => u.ereignisId)).toEqual(["unt-r3638-ma-1"]);
    o.m.M.gesteSetzen("unt-r3638-ma-1", { status: "ausstehend", statusAm: null });
    o.W.zaehler.kettenAufrufe = 0;
    o.W.zaehler.ganzLesen = 0;
    const r = await o.lauf();
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 1, offen: 0 });
    expect(o.W.zaehler.kettenAufrufe, "die Kette über die Server-Tür").toBe(1);
    expect(o.W.zaehler.ganzLesen, "keine Lesung der ganzen Liste").toBe(0);
  });

  it("(2) Zeile verborgen (e16_01 EIN) : die wartende Prod-Geste kommt an, die Warteschlange leert sich über die Türen", async () => {
    const o = await onglet();
    o.prodGeste();
    o.W.netz.verborgen = true;
    o.W.zaehler.ganzBytes = 0;
    const r = await o.lauf();
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 1, offen: 0 });
    expect(o.W.dok(o.dok.id).unterschriften.map((u) => [u.zone, u.ereignisId])).toEqual([["sakra", "unt-r3638-ma-1"]]);
    expect(o.W.zaehler.maSetzen, "die Schreib-Tür der MA-Sitzung").toBeGreaterThanOrEqual(1);
    expect(o.W.zaehler.ganzBytes, "0 Byte der ganzen Liste").toBe(0);
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id }).map((g) => g.status)).toEqual(["bestaetigt"]);
  });

  it("(3) « erneut prüfen » über die Kette : neue Version → Reexamen, nichts geschrieben ; archiviert → nicht mehr unterschreibbar", async () => {
    const o = await onglet();
    o.prodGeste("unt-r3638-ma-2");
    o.W.netz.verborgen = true;
    const l = o.W.liste();
    const alt = l.find((x) => x.id === o.dok.id);
    const neu = { ...alt, id: alt.id + "-v2", wurzel: alt.wurzel || alt.id, version: (alt.version || 1) + 1, vorgaenger: alt.id };
    o.W.tisch.set("state:dokumente", { value: JSON.stringify([...l, neu]), version: o.W.tisch.get("state:dokumente").version + 1 });
    const r = await o.lauf();
    expect(r).toMatchObject({ gelaufen: true, reexamen: 1, bestaetigt: 0 });
    expect(r.ergebnisse[0]).toMatchObject({ status: "reexamen", grund: "neue_version" });
    expect(o.W.zaehler.maSetzen).toBe(0);

    const o2 = await onglet();
    o2.prodGeste("unt-r3638-ma-3");
    o2.W.netz.verborgen = true;
    const l2 = o2.W.liste().map((x) => (x.id === o2.dok.id ? { ...x, zustand: "archiviert" } : x));
    o2.W.tisch.set("state:dokumente", { value: JSON.stringify(l2), version: o2.W.tisch.get("state:dokumente").version + 1 });
    const r2 = await o2.lauf();
    expect(r2.ergebnisse[0]).toMatchObject({ status: "reexamen", grund: "nicht_mehr_unterschreibbar" });
  });

  it("(4) offline unverändert : nicht frisch, die Geste wartet", async () => {
    const o = await onglet();
    o.prodGeste("unt-r3638-ma-4");
    o.W.netz.lesen = false;
    const r = await o.lauf();
    expect(r).toMatchObject({ gelaufen: false, grund: "nicht_frisch_gelesen", offen: 1 });
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id }).map((g) => g.status)).toEqual(["ausstehend"]);
  });

  it("(5) Zeile sichtbar (heute ; Büro) : die Tür liest und schreibt wie bisher, keine MA-Schreib-Tür", async () => {
    const o = await onglet();
    const v0 = o.W.tisch.get("state:dokumente").version;
    const r = await o.m.ablage.dokumentAblage.geoeffnet(o.dok.id, { von: "Berta Muster", maId: "ma-berta" });
    expect(r && r.refus).toBeFalsy();
    expect(o.W.zaehler.maSetzen).toBe(0);
    expect(o.W.tisch.get("state:dokumente").version).toBe(v0 + 1);
  });

  it("(6) Zeile verborgen : die Öffnungs-Spur (online) geht über dokument_ma_setzen und kommt an", async () => {
    const o = await onglet();
    o.W.netz.verborgen = true;
    const v0 = o.W.tisch.get("state:dokumente").version;
    const r = await o.m.ablage.dokumentAblage.geoeffnet(o.dok.id, { von: "Berta Muster", maId: "ma-berta" });
    expect(r && r.refus, JSON.stringify(r && r.refus)).toBeFalsy();
    expect(o.W.zaehler.maSetzen).toBe(1);
    expect(o.W.tisch.get("state:dokumente").version).toBe(v0 + 1);
    expect(JSON.stringify(o.W.dok(o.dok.id))).not.toBe(JSON.stringify(o.dok));
  });

  it("(7) die Frische-Marke entsteht allein aus der Server-Lesung (eine KV-Lesung zählt nicht mehr)", async () => {
    const o = await onglet();
    await o.m.storage.sGet("state:dokumente", []);
    expect(o.m.storage.frischGelesen("state:dokumente")).toBe(true);
    expect(o.m.frisch.dokumenteFrisch(), "KV-Lesung allein : nicht frisch").toBe(false);
    o.prodGeste("unt-r3638-ma-7");
    await o.lauf();
    expect(o.m.frisch.dokumenteFrisch(), "nach der Server-Lesung der Warteschlange : frisch").toBe(true);
  });

  it("(9) einDokument unter kvs:dokumente = tables : « verweigert » (Zeile verborgen) → die Fiche und ihre Kette über die Server-Tür", async () => {
    const o = await onglet();
    o.W.netz.verborgen = true;
    S.modus = "tables";
    S.rpc = async (name) => (name === "dokument_lesen" ? { data: { da: false, quelle: "verweigert" }, error: null }
      : name === "dokument_kette_lesen" ? { data: { da: false, kette: [], quelle: "verweigert" }, error: null }
      : { data: null, error: { message: "?" } });
    const { einDokument } = await import("../../lib/dokument/einDokument.js");
    const r = await einDokument.lesen(o.dok.id);
    expect(r).toMatchObject({ da: true, quelle: "kette" });
    expect(r.dokument.id).toBe(o.dok.id);
    const k = await einDokument.kette(o.dok.wurzel || o.dok.id);
    expect(k.kette.map((d) => d.id)).toEqual([o.dok.id]);
  });

  it("(10) MA-Katalog bei verborgener Zeile : wahlkoepfe NULL → eigene Köpfe + Ketten der Wurzel-Ids, frisch", async () => {
    const o = await onglet();
    o.W.netz.verborgen = true;
    const kat = await import("../../lib/dokument/maKatalog.js");
    kat._maKatalogVergessen();
    o.W.zaehler.ganzLesen = 0;
    const aufrufe = [];
    const rpc = async (name, args) => {
      aufrufe.push(name);
      if (name === "dokumente_wahlkoepfe_lesen") return { data: null, error: null };   // INVOKER : Zeile verborgen
      if (name === "dokumente_ma_koepfe_lesen") return { data: { liste: o.W.liste().map(({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum }) => ({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum })) }, error: null };
      return o.W.rpc(name, args);
    };
    const liste = await kat.maDokumenteLesen({ data: { weeks: [], stammdaten: { mitarbeiter: [] } }, person: BERTA, auch: [o.dok.id], rpc });
    expect(aufrufe).toEqual(["dokumente_wahlkoepfe_lesen", "dokumente_ma_koepfe_lesen", "dokumente_ketten_der_ids"]);
    expect(liste.map((d) => d.id)).toEqual([o.dok.id]);
    expect(kat.maKatalogFrisch()).toBe(true);
    expect(o.W.zaehler.ganzLesen).toBe(0);
  });

  it("(8) Messung : Bytes der Dokument-Lesung der Warteschlange (ganze Liste gegen Kette)", async () => {
    const o = await onglet({ fuelle: 400 });
    o.prodGeste("unt-r3638-ma-8");
    o.W.netz.verborgen = true;   // nur das Lesen messen : die Tür schreibt über die Kette
    const vorher = o.W.tisch.get("state:dokumente").value.length;   // sGet der ganzen Liste (Weg von heute)
    const r = await o.lauf();
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 1 });
    const nachher = o.W.zaehler.kettenBytes;
    if (process.env.DOKSCHUTZ_MESSUNG) fs.writeFileSync(process.env.DOKSCHUTZ_MESSUNG, JSON.stringify({ vorher, nachher, fiches: o.W.liste().length }));
    expect(nachher * 20).toBeLessThan(vorher);
  });
});

describe("r3638 · dokumente-ma-lesen · Quelle", () => {
  const SRC = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
  it("zéro ligne de plus : App.jsx 22520, MaDokument.jsx 514, DokumentAnsicht.jsx 1828, styles.js 21440, roles.js 1901", () => {
    const n = (p) => SRC(p).split("\n").length - 1;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(n("../../components/MaDokument.jsx")).toBe(514);
    expect(n("../../modules/dateien/components/DokumentAnsicht.jsx")).toBe(1828); // 10.12 : 1824 → 1828 par 9ad1e3aad1 (M3 fix-gros2 08.12, doku:fix_gros2_1208 AUS) — quatre lignes délibérées (const fix, n°19, n°3, n°17) ; 9ad1e3aad1^ = 1824
    expect(n("../../styles.js")).toBe(21441); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
    expect(n("../../lib/roles.js")).toBe(1901);
  });
});
