// ============================================================
//  K1-UMZUG-U1 · KERN v2c (31.10.2026, Koordinator, Deploy D6 #43 6542491639) —
//  DIE EIGEN-WACHE : ein Schlüssel, den DIESES Konto « en part » liest
//  (kvEigen.js EIGEN_SCHLUESSEL, supabase.js alsTeilGelesen), geht NIE durch
//  die Zeilen-Tür — der heutige Eigen-Weg (app_state_eigen_schreiben) bleibt.
//  Echtes supabase.js + storage.js gegen PGlite, MA-Konto UNTER RLS.
//  state:material, Rückgabe der MA (wie k4/material-rueckgabe-pglite) :
//   ① Schalter AUS : 200 über app_state_eigen_schreiben, Tür nie gerufen ;
//   ② Schalter EIN (schreib_zeile.u1mat, Domäne angemeldet) : genauso — 200,
//      Tür nie gerufen, nichts Fremdes verloren.
//  Gegenprobe (Mutation « Wache weg ») : dieselbe Bank auf e4e7bdd47 ist rot.
//  Alle Daten erfunden.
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
  const Bf = await import("../../data/backendFlag.js");
  if (KARTE) Bf._readFromFuerBank(KARTE);
  const Z = await import("../../lib/schreibZeile.js");
  Z.zeilenDomaeneAnmelden({ domaene: "u1mat", re: /^state:material$/, teile: TEILE_CLIENT });
  return { S, M, L, SB, Z };
}
const matQueue = (S) => S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY));
const fehlerAm = () => G.protokoll.filter((p) => p.status >= 400 && (p.key === KEY || String(p.key || "").endsWith(KEY)));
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

let KARTE = null;
const TEILE_CLIENT = ["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "audit"].map((t) => ({ teil: t, pfad: t, form: "liste" }))
  .concat([{ teil: "vorschlagEntscheidungen", pfad: "vorschlagEntscheidungen", form: "objekt" }, { teil: "qrEinzelKategorien", pfad: "qrEinzelKategorien", form: "objekt" }]);
const SPEC_SERVER = JSON.stringify(TEILE_CLIENT.map((t) => ({ teil: t.teil, pfad: [t.pfad], form: t.form })));
const tuerGerufen = () => G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen");
// Zulässige MA-Wege : der Eigen-Weg von heute ODER die enge Tür von MAT3 (material_rueckgabe_einreichen, Koordinator nach U4 b8e2b4661).
// Die Kernaussage bleibt : kv_zeilen_setzen wird für einen Eigen-Schlüssel NIE gerufen.
const MA_WEGE = new Set(["app_state_eigen_schreiben", "material_rueckgabe_einreichen"]);
const eigenWeg = () => G.protokoll.filter((p) => MA_WEGE.has(p.rpc));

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
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  try { await admin("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('u1mat', '^state:material$', $1::jsonb, 'U1-Bank')", [SPEC_SERVER]); } catch { /* vorher : kein Kern */ }
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

for (const EIN of [false, true]) describe(`K1-UMZUG-U1 · KERN v2c · Eigen-Wache (Schalter schreib_zeile.u1mat ${EIN ? "EIN" : "AUS"})`, () => {
  beforeAll(async () => {
    lsMaps.clear();
    KARTE = EIN ? { "schreib_zeile.u1mat": "ein" } : {};
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(START()), KEY]);
    await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'schreib_zeile.u1mat') || excluded.value`, [JSON.stringify(KARTE)]);
  }, 120000);
  it(`MA schreibt ihre Part mit sSet : 200 über app_state_eigen_schreiben, die Zeilen-Tür wird NIE gerufen (${EIN ? "EIN" : "AUS"})`, async () => {
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    const alt = await B.S.sGet(KEY, null);
    expect(window.storage.alsTeilGelesen(KEY), "die MA liest state:material « en part »").toBe(true);
    G.protokoll.length = 0;
    const neuR = { id: "r-berta-" + (EIN ? "ein" : "aus"), artikelId: "art-lampe", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster", fotoId: "file:x", status: "pruefung", createdAt: vor(0) };
    let fehler = null;
    try { await B.S.sSet(KEY, { ...alt, rueckgaben: [...(alt.rueckgaben || []), neuR] }); } catch (e) { fehler = String(e && e.message); }
    await ruhe();
    expect(fehler).toBeNull();
    expect(tuerGerufen(), "die Zeilen-Tür bleibt für einen Eigen-Schlüssel zu").toEqual([]);
    expect(eigenWeg().map((p) => p.status), "ein zulässiger MA-Weg (Eigen-Weg oder enge MAT3-Tür), genau einmal").toEqual([200]);
    const s = await server();
    expect(s.rueckgaben.map((x) => x.id)).toEqual(expect.arrayContaining(["r-dora-alt", neuR.id]));
  });

  it(`MA gibt zurück (Repository) : 200 über den Eigen-Weg, die Zeilen-Tür wird NIE gerufen (${EIN ? "EIN" : "AUS"})`, async () => {
    const { B, neu, fehler } = await maGibtZurueck("art-sh2", 4);
    expect(fehler).toBeNull();
    expect(tuerGerufen(), "die Zeilen-Tür bleibt für einen Eigen-Schlüssel zu").toEqual([]);
    expect(fehlerAm().map((p) => ({ rpc: p.rpc, status: p.status, fehler: p.fehler })), "keine Ablehnung am Server").toEqual([]);
    expect(eigenWeg().map((p) => p.status), "ein zulässiger MA-Weg (Eigen-Weg oder enge MAT3-Tür), genau einmal").toEqual([200]);
    expect(matQueue(B.S)).toEqual([]);
    const s = await server();
    expect(s.rueckgaben.find((x) => x.id === neu.id)).toMatchObject({ status: "pruefung", maId: "ma-berta", menge: 4 });
    expect(s.rueckgaben.map((x) => x.id)).toEqual(expect.arrayContaining(["r-dora-alt"]));
    expect(s.bewegungen.find((b) => b.id === "b-dora-sh2").empfaenger).toBe("Dora Muster");
  });
});
