// ============================================================
//  K4-MATERIAL-RUECKGABE · 30.10.2026 (HOTFIX Nr. 14, r363.1, Koordinator #43
//  6522185611, Beweis des Inhabers 6522328030) — « Materialverfolgung : die
//  Rückgabe funktioniert nicht » ; MA-App : « 1 Eingabe konnte nicht gesendet
//  werden — Material ».
//
//  AUFBAU. PGlite mit ALLEN Migrationen, supabase.js + storage.js + der echte
//  materialRepository (die PostgREST-Tür in PGlite, w4/_pglite-rest.js). Je
//  Konto ein eigener Modulgraph (eigenes localStorage, eigener Adapter).
//  state:material trägt, was ein Lager im Betrieb trägt : zwei Artikel, eine
//  Ausgabe an Berta, eine an Dora, eine Rückgabe von Dora, Vorschlag-
//  Entscheidungen, Journal. DATEN ERFUNDEN.
//
//  ① MA gibt ganz zurück (4 von 4) → state:material übernimmt, kein Banner,
//     nichts wartet.
//  ② Material-Manager gibt frei → Bestand stimmt (draußen 0), Ausgabe
//     geschlossen, Glocke « Rückgabe fällig » weg, Verlauf hat den Eintrag.
//  ③ MA gibt teilweise zurück (1 von 3) → übernommen, Freigabe → draußen 2.
//  ④ MA gibt zurück, nachdem ein anderes Gerät state:material geändert hat
//     (fremde Schreibung zwischen Lesen und Schreiben) → übernommen.
//  ⑤ Ausgabe vom MA (Mitnehmen, der heutige Weg des Scans) → übernommen,
//     Lager rechnet sie ab.
//  ⑥ MA quittiert eine Depot-Übergabe → übernommen (empfangBestaetigt).
//  ⑦ Gegenprobe (Variante a, K4 #43) : ein ECHTER Wert für den verborgenen
//     Schlüssel vorschlagEntscheidungen wird verweigert (42501), der Server
//     bleibt — nur der leere Platzhalter des Clients wird übergangen.
//  Alles zweimal : Lesen über den KV (kvs:material = kv) und über die Tabellen
//  (kvs:material = tables, Prod seit 29.10 ; Deploy #43 6522565245 :
//  `nachsenden_abgebrochen` / `verweigert` auf state:material).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4MatRest || (globalThis.__k4MatRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k4MatRest || (globalThis.__k4MatRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const BERTA_U = "00000000-0000-4000-8000-00004a7e0001";
const MONA_U = "00000000-0000-4000-8000-00004a7e0002";
const KEY = "state:material";
const BS = "Musterstadt";
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const server = async () => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
const JETZT = Date.now();
const vor = (tage) => new Date(JETZT - tage * 86400000).toISOString();

const START = () => ({
  inventar: [
    { id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, preis: 40, standort: "Regal 1", notiz: null, createdAt: vor(60) },
    { id: "art-fern", name: "Funkgerät", kategorie: "Kommunikation", einheit: "Stück", bestand: 6, mindest: 1, preis: 300, standort: "Regal 2", notiz: null, createdAt: vor(60) },
    { id: "art-lampe", name: "Warnleuchte", kategorie: "Sicherung", einheit: "Stück", bestand: 5, mindest: 1, preis: 80, standort: "Regal 3", notiz: null, createdAt: vor(60) },
  ],
  bewegungen: [
    { id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
    { id: "b-berta-fern", artikelId: "art-fern", typ: "ausgabe", menge: 3, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
    { id: "b-berta-depot", artikelId: "art-lampe", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", uebergabeArt: "depot", einheitNr: null, ts: vor(1) },
    { id: "b-dora-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", einheitNr: null, ts: vor(20) },
  ],
  rueckgaben: [
    { id: "r-dora-alt", artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-dora", maName: "Dora Muster", fotoId: "file:alt", status: "abgelehnt", createdAt: vor(10) },
  ],
  verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: { "art-sh2|nachbestellen": { status: "abgelehnt", wer: "Mona Lager", ts: vor(5) } },
  qrEinzelKategorien: {},
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: vor(20) }],
});

const lsMaps = new Map();
async function geraet(sub, akteur) {
  vi.resetModules();
  G.sub = sub;
  if (!lsMaps.has(sub)) lsMaps.set(sub, new Map());
  const ls = lsMaps.get(sub);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
  const M = (await import("../../modules/material/repository.js")).materialRepository;
  const L = await import("../../modules/material/logic.js");
  const SB = await import("../../supabase.js");
  return { S, M, L, SB };
}
const matQueue = (S) => S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY));
const fehlerAm = () => G.protokoll.filter((p) => p.status >= 400 && (p.key === KEY || String(p.key || "").endsWith(KEY)));
const draussen = (s, artikelId) => {
  let n = 0;
  for (const b of s.bewegungen) if (b.artikelId === artikelId && b.empfaengerId !== "ma-dora" && b.empfaenger !== "Dora Muster")
    n += b.typ === "ausgabe" ? Number(b.menge) : b.typ === "rueckgabe" ? -Number(b.menge) : 0;
  return n;
};
async function maGibtZurueck(artikelId, menge) {
  const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
  await B.S.sGet(KEY, null);
  G.protokoll.length = 0;
  let fehler = null, neu = null;
  try {
    neu = await B.M.rueckgabeEinreichen({ artikelId, baustelle: BS, menge, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:rueck-" + artikelId + "-" + menge, fotoName: "rueck.jpg", notiz: null, zustand: "einsatzbereit" });
  } catch (e) { fehler = String(e && e.message); console.error("FEHLER", fehler); }
  await ruhe();
  return { B, neu, fehler };
}
async function managerEntscheidet(rueckId) {
  const M = await geraet(MONA_U, { name: "Mona Lager", drole: "material" });
  await M.S.sGet(KEY, null);
  G.protokoll.length = 0;
  let fehler = null;
  try { await M.M.rueckgabeEntscheiden({ id: rueckId, status: "akzeptiert", wer: "Mona Lager", notiz: "geprüft", rolle: "material" }); }
  catch (e) { fehler = String(e && e.message); console.error("FEHLER", fehler); }
  await ruhe();
  return { M, fehler };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@mat.test'), ($2, 'mona@mat.test')", [BERTA_U, MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@mat.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@mat.test', 'material', 'material')", [MONA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@mat.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

for (const MODUS of ["kv", "tables"]) describe(`K4-MATERIAL-RUECKGABE · MA-Material-Kreislauf → state:material übernimmt, kein Banner, Bestand stimmt (kvs:material = ${MODUS})`, () => {
  beforeAll(async () => {
    lsMaps.clear();
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(START()), KEY]);
    const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
    if (MODUS === "tables") await admin(sqlFuer("schalten", "material", "dual"));
    await admin(sqlFuer("schalten", "material", MODUS));
    const modus = (await admin("select value ->> 'kvs:material' as m from public.app_config where key = 'read_from'"))[0];
    expect((modus && modus.m) || "kv").toBe(MODUS);
    if (MODUS === "tables") expect((await admin("select count(*)::int n from public.material_kv_eintraege"))[0].n, "der Spiegel trägt state:material").toBeGreaterThan(0);
  }, 120000);
  let ganzId;
  it("① MA gibt ganz zurück (4 von 4) : am Server, keine Ablehnung, nichts wartet", async () => {
    const { B, neu, fehler } = await maGibtZurueck("art-sh2", 4);
    // Prod (Deploy #43 6522743158) : « 403 POST rpc/app_state_eigen_schreiben » — hier zuerst die Antwort der Tür
    expect(fehlerAm().map((p) => ({ rpc: p.rpc, status: p.status, fehler: p.fehler })), "keine Ablehnung am Server").toEqual([]);
    expect(fehler).toBeNull();
    expect(B.S.teilAbgelehnteSchreibungen(), "Banner « konnte nicht gesendet werden — Material »").toEqual([]);
    expect(matQueue(B.S)).toEqual([]);
    const s = await server();
    const r = s.rueckgaben.find((x) => x.id === neu.id);
    expect(r && { status: r.status, maId: r.maId, menge: r.menge }).toEqual({ status: "pruefung", maId: "ma-berta", menge: 4 });
    // nichts Fremdes verloren
    expect(s.vorschlagEntscheidungen).toEqual(START().vorschlagEntscheidungen);
    expect(s.rueckgaben.map((x) => x.id)).toEqual(expect.arrayContaining(["r-dora-alt"]));
    expect(s.bewegungen.find((b) => b.id === "b-dora-sh2").empfaenger).toBe("Dora Muster");
    ganzId = neu.id;
  }, 180000);

  it("② Material-Manager gibt frei : Bestand stimmt, Ausgabe geschlossen, Glocke weg, Verlauf hat den Eintrag", async () => {
    expect(ganzId).toBeTruthy();
    const { M, fehler } = await managerEntscheidet(ganzId);
    expect(fehler).toBeNull();
    expect(fehlerAm(), JSON.stringify(fehlerAm())).toEqual([]);
    expect(matQueue(M.S)).toEqual([]);
    const s = await server();
    expect(s.rueckgaben.find((x) => x.id === ganzId).status).toBe("akzeptiert");
    expect(draussen(s, "art-sh2"), "Bertas Sh2 sind zurück").toBe(0);
    const art = s.inventar.find((a) => a.id === "art-sh2");
    expect(M.L.artikelStand(art, s.bewegungen).draussen, "draußen = nur Doras 2").toBe(2);
    expect(M.L.meinMaterial(s.inventar, s.bewegungen, "Berta Muster").filter((x) => x.artikelId === "art-sh2")).toEqual([]);
    // Glocke « Rückgabe fällig » : für Sh2 auf der Baustelle ist nur noch Doras Menge offen (vorher 6, jetzt 2)
    const offenSh2 = M.L.offeneRueckgaben(s.inventar, s.bewegungen, [], new Date(), s.rueckgaben).find((r) => r.artikelId === "art-sh2");
    expect(offenSh2 && offenSh2.menge, "Glocke : Bertas 4 Sh2 sind nicht mehr fällig").toBe(2);
    // ZUG5 (04.11.2026) : S1 EIN (20261103180000 + 180290, banc s1-rls-fermer « ils n'écrivent plus le KV du journal ») —
    // un profil sans ansicht.verlauf (material) ne lit plus state:eventlog ; son entrée part à la table (verlauf_anhaengen).
    // Le Verlauf = KV ∪ table (verlaufTabelle.vereinigen) : l'entrée doit être dans l'un des deux.
    const ev = (await admin("select value from public.app_state where key = 'state:eventlog'"))[0];
    const inTabelle = (await admin("select 1 from public.event_log where aktion = 'rueckgabe_freigegeben' and ref_text = $1", [ganzId])).length > 0;
    expect(inTabelle || !!(ev && JSON.parse(ev.value).some((e) => e && e.aktion === "rueckgabe_freigegeben" && e.ref === ganzId)), "Verlauf").toBe(true);
  }, 180000);

  let teilId;
  it("③ MA gibt teilweise zurück (1 von 3), Freigabe → noch 2 draußen", async () => {
    const { B, neu, fehler } = await maGibtZurueck("art-fern", 1);
    expect(fehler).toBeNull();
    expect(fehlerAm(), JSON.stringify(fehlerAm())).toEqual([]);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(matQueue(B.S)).toEqual([]);
    teilId = neu.id;
    expect((await server()).rueckgaben.some((x) => x.id === teilId)).toBe(true);
    const { fehler: f2 } = await managerEntscheidet(teilId);
    expect(f2).toBeNull();
    expect(draussen(await server(), "art-fern")).toBe(2);
  }, 240000);

  it("④ MA gibt zurück, nachdem ein anderes Gerät state:material geändert hat → übernommen, nichts wartet", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, null);
    // fremde Schreibung NACH dem Lesen des MA : das Lager bucht etwas für Dora
    const v = await server();
    v.bewegungen.push({ id: "b-dora-fern", artikelId: "art-fern", typ: "ausgabe", menge: 1, baustelle: BS, wer: "Mona Lager",
      empfaenger: "Dora Muster", empfaengerId: "ma-dora", einheitNr: null, ts: new Date().toISOString() });
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v), KEY]);
    G.protokoll.length = 0;
    let fehler = null, neu = null;
    try {
      neu = await B.M.rueckgabeEinreichen({ artikelId: "art-fern", baustelle: BS, menge: 2, maId: "ma-berta", maName: "Berta Muster",
        fotoId: "file:rueck-4", fotoName: "rueck.jpg", zustand: "einsatzbereit" });
    } catch (e) { fehler = String(e && e.message); console.error("FEHLER", fehler); }
    await ruhe(); await ruhe();
    expect(fehler).toBeNull();
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(matQueue(B.S)).toEqual([]);
    const s = await server();
    expect(s.rueckgaben.some((x) => x.id === neu.id), "die Rückgabe liegt am Server").toBe(true);
    expect(s.bewegungen.some((b) => b.id === "b-dora-fern"), "die fremde Buchung bleibt").toBe(true);
  }, 240000);
  it("⑤ Ausgabe vom MA (Mitnehmen) : übernommen, kein Banner, das Lager rechnet sie ab", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, null);
    const vorher = (await server()).bewegungen.length;
    G.protokoll.length = 0;
    let fehler = null;
    try {
      await B.M.bewegungBuchen({ artikelId: "art-sh2", typ: "ausgabe", baustelle: BS, menge: 2, wer: "Berta Muster",
        empfaenger: "Berta Muster", empfaengerId: "ma-berta", zustand: "einsatzbereit" });
    } catch (e) { fehler = String(e && e.message); }
    await ruhe();
    expect(fehler).toBeNull();
    expect(fehlerAm(), JSON.stringify(fehlerAm())).toEqual([]);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(matQueue(B.S)).toEqual([]);
    const s = await server();
    expect(s.bewegungen.length).toBe(vorher + 1);
    expect(draussen(s, "art-sh2"), "Berta hat 2 Sh2 draußen").toBe(2);
    expect(s.vorschlagEntscheidungen).toEqual(START().vorschlagEntscheidungen);
  }, 240000);

  it("⑥ MA quittiert eine Depot-Übergabe : übernommen, empfangBestaetigt am Server", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    await B.S.sGet(KEY, null);
    G.protokoll.length = 0;
    let fehler = null;
    try { await B.M.uebergabeBestaetigen("b-berta-depot", "Berta Muster", { zustand: "einsatzbereit", annahme: "voll" }); }
    catch (e) { fehler = String(e && e.message); }
    await ruhe();
    expect(fehler).toBeNull();
    expect(fehlerAm(), JSON.stringify(fehlerAm())).toEqual([]);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(matQueue(B.S)).toEqual([]);
    const b = (await server()).bewegungen.find((x) => x.id === "b-berta-depot");
    expect({ empfangBestaetigt: b.empfangBestaetigt, annahme: b.annahme }).toEqual({ empfangBestaetigt: true, annahme: "voll" });
  }, 240000);
  it("⑦ verborgener Schlüssel mit echtem Wert : 42501, der Server bleibt", async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    const sicht = await B.S.sGet(KEY, null);
    expect(sicht && sicht.vorschlagEntscheidungen, "die MA-Sicht verbirgt den Schlüssel").toBeUndefined();
    const vorher = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
    G.sub = BERTA_U;
    const wert = { ...sicht, vorschlagEntscheidungen: { "art-sh2|nachbestellen": { status: "akzeptiert", wer: "Berta Muster", ts: new Date().toISOString() } } };
    const r = await B.SB.supabase.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(wert), p_version: Number(vorher.version) });
    expect(r.error && r.error.code, JSON.stringify(r.error)).toBe("42501");
    const nachher = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
    expect({ version: String(nachher.version), ve: JSON.parse(nachher.value).vorschlagEntscheidungen })
      .toEqual({ version: String(vorher.version), ve: JSON.parse(vorher.value).vorschlagEntscheidungen });
  }, 240000);
});
