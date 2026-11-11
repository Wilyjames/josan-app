// ============================================================
//  K1-BAU-MAT3 · 31.10.2026 — Auflagen M1, M2, L2, L3 (Deploy-Review zu
//  fix/material-rueckgabe-pruefung @ 4b1c9afed).
//
//  AUFBAU wie material-rueckgabe-einreichen-pglite.test.js : PGlite mit ALLEN
//  Migrationen, supabase.js + storage.js + der echte materialRepository, jede
//  Anfrage UNTER RLS (_pglite-rest.js). DATEN ERFUNDEN.
//
//  Ⓜ1 drei Beiseitelegungen desselben Schlüssels → alle drei bleiben im
//     Papierkorb (Liste je Schlüssel) ; ein alter Einzelwert gilt als Liste mit
//     einem Eintrag ; das Telefon kennt alle drei geparkten Rückgaben.
//  Ⓜ2 offline einreichen → keine Schreibung des ganzen Schlüssels ; online →
//     genau EINE Rückgabe über die Tür, kein sSet, kein zweites Mal.
//  Ⓛ2 der Merker « gesendet » gehört dem Konto : ein anderes Konto auf dem
//     selben Gerät sieht ihn nicht.
//  Ⓛ3 der Hinweis « Nicht gesendet » verschwindet, sobald der MA dieselbe
//     Position erfolgreich neu eingereicht hat (der geparkte Stand bleibt).
//  Ⓛ4 das Runbook nennt den Schalterwert genau ("an", nicht "ein").
//  Deploy zu 0bd6d5df3 : Ⓜ2b eine endgültig abgelehnte wartende Rückgabe zählt nicht
//     mehr « in Prüfung » ; Ⓜ2c 401/5xx bleiben in der Liste und gehen erneut ;
//     ⓁⓂ4 eine wartende Rückgabe meldet sich (Verlauf, Glocke) erst nach dem Senden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k1MatAusRest || (globalThis.__k1MatAusRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k1MatAusRest || (globalThis.__k1MatAusRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { (globalThis.__k1Glocke || (globalThis.__k1Glocke = [])).push(n); return n; } },
}));

const BERTA_U = "00000000-0000-4000-8000-00004b1e0201";
const DORA_U = "00000000-0000-4000-8000-00004b1e0202";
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
    { id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, createdAt: vor(60) },
    { id: "art-fern", name: "Funkgerät", kategorie: "Kommunikation", einheit: "Stück", bestand: 6, mindest: 1, createdAt: vor(60) },
  ],
  bewegungen: [
    { id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
    { id: "b-berta-fern", artikelId: "art-fern", typ: "ausgabe", menge: 3, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: vor(20) }],
});
const geparkteR = (id, x = {}) => ({ id, artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
  fotoId: "file:" + id, fotoName: "rueck.jpg", zustand: "einsatzbereit", einheitNr: null, status: "pruefung", createdAt: vor(1), ...x });

const lsMaps = new Map();
let geteilt = null;   // Ⓛ2 : EIN Gerät, zwei Konten
async function geraet(sub, akteur, { gleichesGeraet = false } = {}) {
  vi.resetModules();
  G.sub = sub;
  const ls = gleichesGeraet ? (geteilt || (geteilt = new Map())) : (lsMaps.get(sub) || lsMaps.set(sub, new Map()).get(sub));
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
  const T = await import("../../modules/material/rueckgabeTuer.js");
  const SB = await import("../../supabase.js");
  return { S, M, T, SB, ls };
}
const berta = (o) => geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" }, o);
const dora = (o) => geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" }, o);
const ganzerSchluessel = (p) => p.key === KEY && (p.rpc === "app_state_eigen_schreiben" || p.rpc === "app_state_setzen" || p.op === "upsert" || p.op === "update" || p.op === "insert");

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@aus.test'), ($2, 'dora@aus.test')", [BERTA_U, DORA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@aus.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta'), ($2, 'dora@aus.test', 'mitarbeiter', 'mitarbeiter', 'ma-dora')", [BERTA_U, DORA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@aus.test" }, { id: "ma-dora", name: "Dora Muster", email: "dora@aus.test" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  await admin(sqlFuer("schalten", "material", "dual"));
  await admin(sqlFuer("schalten", "material", "tables"));
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K1-BAU-MAT3 · Papierkorb als Liste, Netz-Ausstand über die Tür, Merker je Konto, Hinweis weg nach Neu-Einreichen", () => {
  it("Ⓜ1 drei Beiseitelegungen desselben Schlüssels → alle drei bleiben ; ein alter Einzelwert zählt als Liste mit einem Eintrag", async () => {
    const sicht = await server();
    // der alte Einzelwert, wie ihn das Gerät heute trägt — liegt schon auf dem Gerät, bevor die App startet
    const alt = { json: JSON.stringify({ ...sicht, rueckgaben: [geparkteR("r-korb-0")] }), ts: 1, grund: "verweigert", konto: BERTA_U, verworfenAm: 2,
      verworfenGrund: "Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt", verworfenVon: null, gesehen: false };
    lsMaps.set(BERTA_U, new Map([["ausstand:papierkorb", JSON.stringify({ [KEY]: alt })], ["spiegel:" + KEY, JSON.stringify(sicht)]]));
    const B = await berta();
    await B.S.sGet(KEY, null);
    expect(B.S.papierkorbListen()[KEY].map((e) => e.ts)).toEqual([1]);
    for (const i of [1, 2, 3]) {
      const eintrag = { json: JSON.stringify({ ...sicht, rueckgaben: [geparkteR("r-korb-" + i)] }), ts: 10 + i, grund: "verweigert", konto: BERTA_U };
      expect(await B.S.ausstandSelbstErledigen(KEY, eintrag, { schonAbgelehnt: true })).toBe("beiseitegelegt");
    }
    const liste = B.S.papierkorbListen()[KEY];
    expect(liste.map((e) => e.ts), "nichts überschrieben").toEqual([1, 11, 12, 13]);
    expect(JSON.parse(B.ls.get("ausstand:papierkorb"))[KEY].length).toBe(4);
    // die Leiste sieht den Schlüssel einmal (wie bisher), das Telefon alle geparkten Rückgaben
    expect(B.S.verworfeneSchreibungen().filter((v) => v.key === KEY).length).toBe(1);
    const e = B.S.ausstandEintrag(KEY);
    expect(e.grund).toBe("beiseitegelegt");
    expect(e.alle.length).toBe(3);
    expect([...B.T.nichtGesendetIds(e)].sort()).toEqual(["r-korb-0", "r-korb-1", "r-korb-2", "r-korb-3"]);
    // ein Gerät mit nur EINER Beiseitelegung schreibt wie bisher den Einzelwert
    lsMaps.delete(BERTA_U);
    const B1 = await berta();
    await B1.S.sGet(KEY, null);
    await B1.S.ausstandSelbstErledigen(KEY, { json: JSON.stringify(sicht), ts: 5, grund: "verweigert", konto: BERTA_U }, { schonAbgelehnt: true });
    expect(Array.isArray(JSON.parse(B1.ls.get("ausstand:papierkorb"))[KEY]), "eine Beiseitelegung : das Format von heute").toBe(false);
  }, 240000);

  it("Ⓜ2 offline einreichen → kein ganzer Schlüssel ; online → genau eine Rückgabe über die Tür, kein sSet", async () => {
    lsMaps.delete(BERTA_U);
    const B = await berta();
    await B.S.sGet(KEY, null);
    const echt = B.SB.supabase.rpc;
    let offline = true;
    B.SB.supabase.rpc = (name, args) => (offline && name === "material_rueckgabe_einreichen"
      ? Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" }, status: 0 })
      : echt(name, args));
    G.protokoll.length = 0;
    const neu = await B.M.rueckgabeEinreichen({ artikelId: "art-fern", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:offline", fotoName: "rueck.jpg", zustand: "einsatzbereit" });
    await ruhe();
    expect(neu && neu.wartetAufNetz, "das Telefon sagt « wartet auf Netz »").toBe(true);
    expect(G.protokoll.filter(ganzerSchluessel), "offline : kein ganzer Schlüssel").toEqual([]);
    expect(JSON.parse(B.ls.get("ausstand:schreiben") || "{}")[KEY], "nichts in der Warteschlange des ganzen Schlüssels").toBeUndefined();
    expect((await server()).rueckgaben.some((x) => x.id === neu.id)).toBe(false);
    expect(B.T.ausstehendeRueckgaben().map((x) => x.id)).toEqual([neu.id]);
    // das Telefon zählt sie wie vorher (kein doppeltes Zurückgeben)
    expect((await B.M.uebersicht()).rueckgaben.some((x) => x.id === neu.id && x.status === "pruefung")).toBe(true);
    // online
    offline = false;
    G.protokoll.length = 0;
    const r = await B.T.ausstehendeSenden();
    await ruhe();
    expect(r).toEqual({ gesendet: 1, offen: 0, abgelehnt: 0 });
    expect(G.protokoll.filter((p) => p.rpc === "material_rueckgabe_einreichen").map((p) => p.status)).toEqual([200]);
    expect(G.protokoll.filter(ganzerSchluessel), "online : kein sSet").toEqual([]);
    const s = await server();
    expect(s.rueckgaben.filter((x) => x.id === neu.id).map((x) => x.status)).toEqual(["pruefung"]);
    expect(B.T.ausstehendeRueckgaben()).toEqual([]);
    const r2 = await B.T.ausstehendeSenden();
    expect(r2.gesendet).toBe(0);
    expect((await server()).rueckgaben.filter((x) => x.id === neu.id).length).toBe(1);
    B.SB.supabase.rpc = echt;
  }, 240000);

  it("Ⓛ2 der Merker « gesendet » gehört dem Konto : ein anderes Konto auf demselben Gerät sieht ihn nicht", async () => {
    geteilt = null;
    const B = await berta({ gleichesGeraet: true });
    await B.S.sGet(KEY, null);
    const neu = await B.M.rueckgabeEinreichen({ artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:l2", fotoName: "rueck.jpg", zustand: "einsatzbereit" });
    await ruhe();
    expect(B.T.gesendeteRueckgaben().map((x) => x.id)).toContain(neu.id);
    expect([...geteilt.keys()]).toContain(`material:rueckgaben:gesendet:${BERTA_U}`);
    expect(geteilt.has("material:rueckgaben:gesendet"), "kein Geräte-Merker ohne Konto").toBe(false);
    const D = await dora({ gleichesGeraet: true });
    await D.S.sGet(KEY, null);
    expect(D.T.gesendeteRueckgaben().map((x) => x.id), "Dora sieht Bertas Merker nicht").not.toContain(neu.id);
  }, 240000);

  it("Ⓛ3 « Nicht gesendet » verschwindet nach erfolgreichem Neu-Einreichen derselben Position ; der geparkte Stand bleibt", async () => {
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(START()), KEY]);   // frische Positionen : Ⓜ2/Ⓛ2 haben schon eingereicht
    lsMaps.delete(BERTA_U);
    const B0 = await berta();
    await B0.S.sGet(KEY, null);
    const sv = await server();
    const R = geparkteR("r-l3-geparkt", { artikelId: "art-fern", menge: 1 });
    const korb = { [KEY]: { json: JSON.stringify({ ...sv, rueckgaben: [...sv.rueckgaben, R] }), ts: 1, grund: "verweigert", konto: BERTA_U, verworfenAm: 2,
      verworfenGrund: "Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt", verworfenVon: null, gesehen: false } };
    B0.ls.set("ausstand:papierkorb", JSON.stringify(korb));
    B0.ls.set("spiegel:" + KEY, JSON.stringify(sv));
    const B = await berta();
    await B.S.sGet(KEY, null);
    const vorher = B.S.ausstandEintrag(KEY);
    const hinweisVorher = B.T.nichtGesendetHinweisIds(vorher);
    expect([...hinweisVorher]).toEqual([R.id]);
    const anz = (e, l) => B.T.maRueckgabeAnzeige({ rueckgaben: B.T.mitGeparkten(l, e), ungesendet: B.T.nichtGesendetIds(e), hinweis: B.T.nichtGesendetHinweisIds(e),
      artikelId: "art-fern", baustelle: BS, maId: "ma-berta", maName: "Berta Muster", menge: 3 });
    expect(anz(vorher, sv.rueckgaben).zeile).toBe(B.T.NICHT_GESENDET_WORT);
    // der MA gibt erneut zurück — über die Tür, erfolgreich
    const neu = await B.M.rueckgabeEinreichen({ artikelId: "art-fern", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:l3-neu", fotoName: "rueck.jpg", zustand: "einsatzbereit" });
    await ruhe();
    expect(neu && !neu.nichtGesendet && !neu.wartetAufNetz).toBe(true);
    const nachher = B.S.ausstandEintrag(KEY);
    expect([...B.T.nichtGesendetHinweisIds(nachher)], "der Hinweis ist weg").toEqual([]);
    const a = anz(nachher, (await B.M.uebersicht()).rueckgaben);
    expect({ ungesendet: a.ungesendet, zeile: a.zeile }).toEqual({ ungesendet: 0, zeile: "zur Prüfung eingereicht — Bestand noch unverändert" });
    expect(a.pending, "die geparkte zählt nicht doppelt").toBe(1);
    expect(JSON.parse(B.ls.get("ausstand:papierkorb"))[KEY].json, "der geparkte Stand bleibt unangetastet").toBe(korb[KEY].json);
    // eine kleinere Neu-Einreichung deckt eine größere geparkte NICHT
    const R2 = geparkteR("r-l3-gross", { artikelId: "art-sh2", menge: 3, createdAt: vor(1) });
    const e2 = { ...nachher, alle: [JSON.stringify({ rueckgaben: [R2] })] };
    expect([...B.T.nichtGesendetHinweisIds(e2, { gesendet: [{ ...R2, id: "r-klein", menge: 1, createdAt: new Date().toISOString() }] })]).toContain(R2.id);
  }, 240000);

  it("Quelle : Schalter material:rueckgabe_nachholen bleibt AUS ; der Netz-Ausstand braucht ihn nicht", async () => {
    const src = fs.readFileSync(new URL("../../modules/material/rueckgabeTuer.js", import.meta.url), "utf8");
    expect(src).toMatch(/schalterAn\(NACHHOLEN_SCHALTER\)/);
    expect(src).not.toMatch(/ausstehendeSenden[^\n]*schalterAn/);
    const repo = fs.readFileSync(new URL("../../modules/material/repository.js", import.meta.url), "utf8");
    expect(repo).toMatch(/tuer && tuer\.netz\) && ausstehendMerken\(neu/);
  });

  it("Ⓛ4 Runbook : der Schalterwert heißt genau \"an\" ; \"ein\" ist ausdrücklich AUS (der Leser vergleicht genau mit \"an\")", () => {
    const rb = fs.readFileSync(new URL("../../../docs/schalter/material-rueckgabe-runbook.md", import.meta.url), "utf8");
    expect(rb).toMatch(/material:rueckgabe_nachholen/);
    expect(rb).toMatch(/genau `"an"`/);
    expect(rb).toMatch(/\*\*`"ein"` schaltet nichts ein\.\*\*/);
    const flag = fs.readFileSync(new URL("../../data/backendFlag.js", import.meta.url), "utf8");
    expect(flag, "der Leser, auf den sich das Runbook beruft").toMatch(/konfig\[domain\] === "an"/);
  });

  // ---- Deploy zu 0bd6d5df3 -------------------------------------------------------
  /** Die Tür antwortet, wie man es ihr sagt ; sonst der echte Server. */
  const tuerAntwort = (B) => {
    const echt = B.SB.supabase.rpc; let antwort = null;
    B.SB.supabase.rpc = (name, args) => (antwort && name === "material_rueckgabe_einreichen" ? Promise.resolve(antwort) : echt(name, args));
    return { setze: (a) => { antwort = a; }, zurueck: () => { B.SB.supabase.rpc = echt; } };
  };
  const NETZ = { data: null, error: { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" }, status: 0 };
  const verlaufSpur = () => G.protokoll.filter((p) => /verlauf|event/i.test(`${p.rpc || ""} ${p.key || ""} ${p.tabelle || ""}`));
  async function offlineEinreichen(B, x = {}) {
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(START()), KEY]);
    await B.S.sGet(KEY, null);
    return B.M.rueckgabeEinreichen({ artikelId: "art-fern", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:dep", fotoName: "rueck.jpg", zustand: "einsatzbereit", ...x });
  }

  it("Ⓜ2b eine endgültig abgelehnte wartende Rückgabe (22023) zählt nicht mehr « in Prüfung » und bleibt sichtbar abgelehnt", async () => {
    lsMaps.delete(BERTA_U);
    const B = await berta();
    const tuer = tuerAntwort(B);
    tuer.setze(NETZ);
    const neu = await offlineEinreichen(B);
    expect(neu.wartetAufNetz).toBe(true);
    tuer.setze({ data: null, error: { code: "22023", message: "Rückgabemenge ist höher als die noch zugeordnete Menge" }, status: 400 });
    const r = await B.T.ausstehendeSenden();
    expect(r).toEqual({ gesendet: 0, offen: 0, abgelehnt: 1 });
    expect(B.T.ausstehendeRueckgaben(), "zählt nicht mehr").toEqual([]);
    const sicht = await B.M.uebersicht();
    expect(sicht.rueckgaben.some((x) => x.id === neu.id && x.status === "pruefung"), "nicht « in Prüfung » am Telefon").toBe(false);
    expect(B.T.abgelehnteAusstehende().map((x) => [x.id, x.code])).toEqual([[neu.id, "22023"]]);
    tuer.zurueck();
  }, 240000);

  it("Ⓜ2c 401 und 503 sind nicht endgültig : die Rückgabe bleibt in der Liste und geht beim nächsten Mal", async () => {
    lsMaps.delete(BERTA_U);
    const B = await berta();
    const tuer = tuerAntwort(B);
    tuer.setze(NETZ);
    const neu = await offlineEinreichen(B);
    for (const a of [{ data: null, error: { code: "PGRST301", message: "JWT expired" }, status: 401 }, { data: null, error: { code: "", message: "Service Unavailable" }, status: 503 }]) {
      tuer.setze(a);
      const r = await B.T.ausstehendeSenden();
      expect(r, JSON.stringify(a.status)).toEqual({ gesendet: 0, offen: 1, abgelehnt: 0 });
      expect(B.T.ausstehendeRueckgaben().map((x) => x.id)).toEqual([neu.id]);
    }
    tuer.setze(null);
    const ok = await B.T.ausstehendeSenden();
    expect(ok).toEqual({ gesendet: 1, offen: 0, abgelehnt: 0 });
    expect((await server()).rueckgaben.filter((x) => x.id === neu.id).length).toBe(1);
    tuer.zurueck();
  }, 240000);

  it("ⓁⓂ4 eine wartende Rückgabe meldet sich (Glocke des Lagers, Verlauf) erst NACH dem Senden, genau einmal", async () => {
    lsMaps.delete(BERTA_U);
    const B = await berta();
    const tuer = tuerAntwort(B);
    tuer.setze(NETZ);
    globalThis.__k1Glocke = [];
    G.protokoll.length = 0;
    const neu = await offlineEinreichen(B);
    await ruhe();
    const glocke = () => (globalThis.__k1Glocke || []).filter((n) => JSON.stringify(n).includes("Funkgerät"));
    expect(glocke().length, "offline : keine Glocke").toBe(0);
    expect(verlaufSpur().length, "offline : kein Verlauf").toBe(0);
    tuer.setze(null);
    const r = await B.T.ausstehendeSenden();
    await ruhe();
    expect(r.gesendet).toBe(1);
    expect(glocke().length, "nach dem Senden : genau eine Glocke").toBe(1);
    expect(verlaufSpur().length, "nach dem Senden : der Verlauf").toBeGreaterThan(0);
    expect((await server()).rueckgaben.some((x) => x.id === neu.id)).toBe(true);
    tuer.zurueck();
  }, 240000);
});
