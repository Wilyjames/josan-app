// ============================================================
//  K1-MATERIAL-FIX · 31.10.2026 (Teil A) — « Prüfung » zeigt keine Rückgabe.
//  Inhaber, 31.10. ~08:45Z (Koordinator-Auftrag, wörtlich) : « Actuellement,
//  au niveau du Prüfung, au niveau du Rückgabe, on dit keine Rückgabe. C'est
//  pas vrai. Parce que il y a des gens qui ont fait le Rückgabe, qui ont fait
//  le Rückgabe hier, ça devrait montrer. Il y a une erreur. »
//  BEFUND #43 6541398645 ; Messung Deploy : 0 Rückgaben am Server, ein
//  MA-Konto schrieb 28 Mal den ganzen Schlüssel, abgelehnt, 3 Mal geparkt.
//
//  AUFBAU wie src/__tests__/k4/material-rueckgabe-pglite.test.js : PGlite mit
//  ALLEN Migrationen, supabase.js + storage.js + der echte materialRepository.
//  Bertas Gerät trägt, was das Gerät aus Prod trägt : eine GEPARKTE Schreibung
//  von state:material (teil_verweigert, 3 Versuche) mit einer Rückgabe, die
//  nie ankam ; seither hat das Lager Berta etwas Neues ausgegeben (der
//  geparkte Stand ist alt). DATEN ERFUNDEN.
//
//  ① Berta gibt zurück, während der alte Stand geparkt ist → die Rückgabe liegt
//     am Server mit status « pruefung » und steht in der Prüf-Liste des Lagers ;
//     ihr Telefon zeigt sie, und die geparkte nennt es « nicht gesendet ».
//  ② Schalter AUS (Standard) : das Öffnen holt NICHTS nach.
//  ③ Schalter AN : die geparkte Rückgabe kommt an, ein zweites Öffnen legt keine
//     Dublette an, der geparkte Stand bleibt unangetastet.
//  ④ Rechte : Berta kann über die Tür keine Rückgabe für Dora einreichen (42501).
//  ⑤ Gerät ohne geparkten Stand : die Rückgabe geht über die enge Tür, nicht über
//     den ganzen Schlüssel ; das Lager gibt frei → « akzeptiert ».
//  K1-MATERIAL-FIX-2 : ⑥ nur geparkt ist NIE « wird geprüft » ; ⑦ der Prod-Fall
//     Papierkorb (« automatisch beiseitegelegt ») : sichtbar, AUS holt nichts, AN
//     holt einmal nach ; ⑧ hat der MA neu eingereicht, keine Dublette.
//  Lesemodus : tables (Prod seit 29.10) und kv.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k1MatRest || (globalThis.__k1MatRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k1MatRest || (globalThis.__k1MatRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const BERTA_U = "00000000-0000-4000-8000-00004b1e0001";
const MONA_U = "00000000-0000-4000-8000-00004b1e0002";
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
    { id: "b-dora-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", einheitNr: null, ts: vor(20) },
  ],
  rueckgaben: [
    { id: "r-dora-alt", artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-dora", maName: "Dora Muster", fotoId: "file:alt", status: "abgelehnt", createdAt: vor(10) },
  ],
  verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: { "art-sh2|nachbestellen": { status: "abgelehnt", wer: "Mona Lager", ts: vor(5) } },
  qrEinzelKategorien: {},
  // r363.4s : der Schlüssel der Baustellen-QR liegt im selben Wert
  baustellenQr: { musterstadt: { baustelle: BS, token: "bsqr-test-1", erzeugtAm: vor(2), alt: [] } },
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: vor(20) }],
});
const R_PARK = { id: "r-berta-geparkt", artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
  fotoId: "file:geparkt", fotoName: "rueck.jpg", notiz: null, zustand: "einsatzbereit", einheitNr: null, status: "pruefung", createdAt: vor(1) };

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
  const T = await import("../../modules/material/rueckgabeTuer.js").catch(() => null);   // auf der Basis gibt es die Tür nicht
  const SB = await import("../../supabase.js");
  return { S, M, L, T, SB, ls };
}
const berta = () => geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
const mona = () => geraet(MONA_U, { name: "Mona Lager", drole: "material" });
/** Die Prüf-Liste des Lagers : dieselbe Regel wie MaterialVerfolgung.jsx:132. */
const pruefListe = (s) => (s.rueckgaben || []).filter((r) => r.status === "pruefung");

/** Bertas Gerät wie in Prod : ihr Stand von damals mit der nie angekommenen
 *  Rückgabe, geparkt nach 3 Ablehnungen ; der Spiegel trägt den Server-Stand. */
async function parkenWieInProd() {
  lsMaps.delete(BERTA_U);
  const B = await berta();
  const sicht = await B.S.sGet(KEY, null);
  const geparkt = { ...sicht, vorschlagEntscheidungen: {}, rueckgaben: [...(sicht.rueckgaben || []), R_PARK],
    audit: [...(sicht.audit || []), { id: "a-geparkt", aktion: "rueckgabe_eingereicht", zielId: R_PARK.id, wer: "Berta Muster", maId: "ma-berta", ts: R_PARK.createdAt }] };
  B.ls.set("ausstand:schreiben", JSON.stringify({ [KEY]: { json: JSON.stringify(geparkt), ts: Date.now() - 3600000, grund: "teil_verweigert",
    konto: BERTA_U, teilAm: Date.now() - 3600000, teilVersuche: 3, teilFehler: { art: "recht", code: "42501", status: 403 } } }));
  B.ls.set("spiegel:" + KEY, JSON.stringify(sicht));
  // seither : das Lager gibt Berta etwas Neues aus — der geparkte Stand ist alt
  const v = await server();
  v.bewegungen.push({ id: "b-berta-lampe-neu", artikelId: "art-lampe", typ: "ausgabe", menge: 1, baustelle: BS, wer: "Mona Lager",
    empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: new Date().toISOString() });
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v), KEY]);
  return JSON.stringify(geparkt);
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@matfix.test'), ($2, 'mona@matfix.test')", [BERTA_U, MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@matfix.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@matfix.test', 'material', 'material')", [MONA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@matfix.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

for (const MODUS of ["tables", "kv"]) describe(`K1-MATERIAL-FIX Teil A · jede MA-Rückgabe landet in der Prüfung (kvs:material = ${MODUS})`, () => {
  let geparktJson;
  beforeAll(async () => {
    lsMaps.clear();
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(START()), KEY]);
    const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
    if (MODUS === "tables") await admin(sqlFuer("schalten", "material", "dual"));
    await admin(sqlFuer("schalten", "material", MODUS));
    geparktJson = await parkenWieInProd();
  }, 120000);

  let neuId;
  it("① Rückgabe bei geparktem altem Stand : am Server « pruefung », in der Prüf-Liste ; das Telefon zeigt sie und nennt die geparkte « nicht gesendet »", async () => {
    const B = await berta();
    await B.S.sGet(KEY, null);
    G.protokoll.length = 0;
    let fehler = null, neu = null;
    try {
      neu = await B.M.rueckgabeEinreichen({ artikelId: "art-fern", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
        fotoId: "file:rueck-fern-1", fotoName: "rueck.jpg", notiz: null, zustand: "einsatzbereit" });
    } catch (e) { fehler = String(e && e.message); }
    await ruhe();
    const s = await server();
    const r = neu && s.rueckgaben.find((x) => x.id === neu.id);
    expect(r && { status: r.status, maId: r.maId, menge: r.menge }, `am Server (Fehler: ${fehler})`).toEqual({ status: "pruefung", maId: "ma-berta", menge: 1 });
    expect(pruefListe(s).map((x) => x.id), "Prüf-Liste des Lagers").toContain(neu.id);
    // nichts Fremdes verloren, die neue Ausgabe des Lagers bleibt
    expect(s.bewegungen.some((b) => b.id === "b-berta-lampe-neu")).toBe(true);
    expect(s.vorschlagEntscheidungen).toEqual(START().vorschlagEntscheidungen);
    expect(s.baustellenQr).toEqual(START().baustellenQr);
    // das Telefon : die neue Rückgabe steht in seiner Liste, die geparkte heißt « nicht gesendet »
    const sicht = await B.M.uebersicht();
    expect(sicht.rueckgaben.map((x) => x.id)).toEqual(expect.arrayContaining([neu.id, R_PARK.id]));
    const ungesendet = B.T.nichtGesendetIds(B.S.ausstandEintrag(KEY));
    expect([...ungesendet], "nur die geparkte ist nicht gesendet").toEqual([R_PARK.id]);
    // der geparkte Stand ist nicht überschrieben
    expect(B.S.ausstandEintrag(KEY).json).toBe(geparktJson);
    neuId = neu.id;
  }, 240000);

  it("② Schalter AUS (Standard) : das Öffnen holt die geparkte Rückgabe NICHT nach", async () => {
    const B = await berta();
    await B.S.sGet(KEY, null);
    B.T._nachholenFuerBank();
    const r = await B.T.rueckgabenNachholenBeimOeffnen();
    await ruhe();
    expect(r && r.an).toBe(false);
    expect((await server()).rueckgaben.some((x) => x.id === R_PARK.id)).toBe(false);
  }, 240000);

  it("③ Schalter AN : die geparkte Rückgabe kommt an, ein zweites Öffnen legt keine Dublette an, der geparkte Stand bleibt", async () => {
    const B = await berta();
    await B.S.sGet(KEY, null);
    B.T._nachholenFuerBank();
    const r1 = await B.T.rueckgabenNachholenBeimOeffnen({ an: true });
    await ruhe();
    expect(r1 && { an: r1.an, gesendet: r1.gesendet, fehler: r1.fehler }).toEqual({ an: true, gesendet: 1, fehler: [] });
    let s = await server();
    expect(s.rueckgaben.filter((x) => x.id === R_PARK.id).map((x) => x.status)).toEqual(["pruefung"]);
    expect(pruefListe(s).map((x) => x.id)).toEqual(expect.arrayContaining([R_PARK.id, neuId]));
    // zweites Öffnen, auch wenn das Gerät nichts mehr weiß (localStorage der Tür geleert)
    B.ls.delete(B.T.kontoSchluessel(B.T.GESENDET_BASIS));   // K1-BAU-MAT3 (L2) : der Merker liegt jetzt je Konto
    B.T._nachholenFuerBank();
    const r2 = await B.T.rueckgabenNachholenBeimOeffnen({ an: true });
    await ruhe();
    expect(r2 && { gesendet: r2.gesendet, schon: r2.schon }).toEqual({ gesendet: 0, schon: 1 });
    s = await server();
    expect(s.rueckgaben.filter((x) => x.id === R_PARK.id).length, "keine Dublette").toBe(1);
    expect(B.S.ausstandEintrag(KEY).json, "der geparkte Stand bleibt").toBe(geparktJson);
    expect(B.T.nichtGesendetIds(B.S.ausstandEintrag(KEY)).size, "nichts mehr « nicht gesendet »").toBe(0);
  }, 240000);

  it("④ Rechte unverändert : Berta reicht über die Tür keine Rückgabe für Dora ein (42501), der Server bleibt", async () => {
    const B = await berta();
    const vorher = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
    G.sub = BERTA_U;
    const r = await B.SB.supabase.rpc("material_rueckgabe_einreichen", { p_rueckgabe: { id: "r-fremd", artikelId: "art-sh2", baustelle: BS,
      menge: 1, maId: "ma-dora", maName: "Dora Muster", fotoId: "file:x", status: "pruefung" }, p_audit: null });
    expect(r.error && r.error.code, JSON.stringify(r.error)).toBe("42501");
    const nachher = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
    expect(String(nachher.version)).toBe(String(vorher.version));
    // und eine Entscheidung lässt sich über die Tür nicht einschmuggeln
    const r2 = await B.SB.supabase.rpc("material_rueckgabe_einreichen", { p_rueckgabe: { id: "r-berta-schmuggel", artikelId: "art-fern", baustelle: BS,
      menge: 1, maId: "ma-berta", maName: "Berta Muster", fotoId: "file:y", status: "akzeptiert", pruefer: "Berta Muster" }, p_audit: null });
    expect(r2.error, JSON.stringify(r2.error)).toBeNull();
    const x = (await server()).rueckgaben.find((y) => y.id === "r-berta-schmuggel");
    expect({ status: x.status, pruefer: x.pruefer }).toEqual({ status: "pruefung", pruefer: undefined });
  }, 240000);

  it("⑤ Gerät ohne geparkten Stand : die Rückgabe geht über die enge Tür (nicht den ganzen Schlüssel), das Lager gibt frei", async () => {
    lsMaps.delete(BERTA_U);
    const B = await berta();
    await B.S.sGet(KEY, null);
    G.protokoll.length = 0;
    let fehler = null, neu = null;
    try {
      neu = await B.M.rueckgabeEinreichen({ artikelId: "art-lampe", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
        fotoId: "file:rueck-lampe", fotoName: "rueck.jpg", zustand: "einsatzbereit" });
    } catch (e) { fehler = String(e && e.message); }
    await ruhe();
    expect(fehler).toBeNull();
    const wege = G.protokoll.filter((p) => p.rpc === "material_rueckgabe_einreichen" || (p.key === KEY && (p.rpc === "app_state_eigen_schreiben" || p.op === "upsert" || p.op === "update")));
    expect(wege.map((p) => p.rpc || p.op), "nur die enge Tür schreibt").toEqual(["material_rueckgabe_einreichen"]);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(pruefListe(await server()).map((x) => x.id)).toContain(neu.id);
    const M = await mona();
    await M.S.sGet(KEY, null);
    let f2 = null;
    try { await M.M.rueckgabeEntscheiden({ id: neu.id, status: "akzeptiert", wer: "Mona Lager", notiz: "geprüft", rolle: "material" }); }
    catch (e) { f2 = String(e && e.message); }
    await ruhe();
    expect(f2).toBeNull();
    const s = await server();
    expect(s.rueckgaben.find((x) => x.id === neu.id).status).toBe("akzeptiert");
    expect(pruefListe(s).some((x) => x.id === neu.id)).toBe(false);
  }, 240000);

  // ---- K1-MATERIAL-FIX-2 ------------------------------------------------------------
  it("⑥ das Telefon sagt bei einer nur geparkten Rückgabe NIE « wird geprüft » : nicht gezählt, Knopf frei, Wort « nicht gesendet »", async () => {
    const B = await berta();
    const T = B.T;
    const r = (id, menge) => ({ id, artikelId: "art-x", baustelle: BS, menge, maId: "ma-berta", maName: "Berta Muster", status: "pruefung" });
    const nur = T.maRueckgabeAnzeige({ rueckgaben: [r("p1", 2)], ungesendet: new Set(["p1"]), artikelId: "art-x", baustelle: BS, maId: "ma-berta", maName: "Berta Muster", menge: 2 });
    expect(nur).toEqual({ pending: 0, ungesendet: 2, wartet: 0, gesperrt: false, knopf: "Ins Lager zurückbringen", zeile: T.NICHT_GESENDET_WORT });
    expect(T.NICHT_GESENDET_WORT).not.toMatch(/geprüft|Prüfung|nachgeholt/);
    const wartend = T.maRueckgabeAnzeige({ rueckgaben: [r("p1", 2)], ungesendet: new Set(["p1"]), wartend: new Set(["p1"]), artikelId: "art-x", baustelle: BS, maId: "ma-berta", maName: "Berta Muster", menge: 2 });
    expect(wartend, "wartet aufs Netz : sie geht von allein raus, kein zweites Mal").toEqual({ pending: 0, ungesendet: 0, wartet: 2, gesperrt: true, knopf: "Rückgabe wartet auf Netz", zeile: null });
    const gemischt = T.maRueckgabeAnzeige({ rueckgaben: [r("p1", 1), r("s1", 1)], ungesendet: new Set(["p1"]), artikelId: "art-x", baustelle: BS, maId: "ma-berta", maName: "Berta Muster", menge: 2 });
    expect({ pending: gemischt.pending, gesperrt: gemischt.gesperrt, zeile: gemischt.zeile }).toEqual({ pending: 1, gesperrt: false, zeile: T.NICHT_GESENDET_WORT });
    const gesendet = T.maRueckgabeAnzeige({ rueckgaben: [r("s1", 2)], ungesendet: new Set(), artikelId: "art-x", baustelle: BS, maId: "ma-berta", maName: "Berta Muster", menge: 2 });
    expect(gesendet.knopf, "gesendet bleibt « wird geprüft » (heutiges Verhalten)").toBe("Rückgabe wird geprüft");
    expect(T.ohneUngesendete([r("p1", 1), r("s1", 1)], new Set(["p1"])).map((x) => x.id)).toEqual(["s1"]);
    // der Schirm liest genau diese Regel — Zähler, Karte, Knopf, Blatt, Toast
    const jsx = fs.readFileSync(new URL("../../modules/material/components/MaterialMaBereich.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/const pruefung = useMemo\(\(\) => ohneUngesendete\(rueckgaben, ungesendet\)/);
    expect(jsx).toMatch(/const anz = maRueckgabeAnzeige\(/);
    expect(jsx).toMatch(/↩ \{tt\(anz\.knopf\)\}/);
    expect(jsx).toMatch(/rueckgaben=\{mitWartenden\(ohneUngesendete\(rueckgaben, ungesendet\)\)\}/);   // 23.12. (1364a68e8d4) : une Rückgabe qui attend le réseau reste dans la liste
    expect(jsx).toMatch(/rg && rg\.nichtGesendet/);
    expect(jsx).not.toMatch(/pending >= m\.menge \? tt\(/);
  }, 240000);

  const KORB_GRUND = "Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt";
  const R_KORB = { id: "r-berta-korb", artikelId: "art-fern", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
    fotoId: "file:korb", fotoName: "rueck.jpg", zustand: "einsatzbereit", einheitNr: null, status: "pruefung", createdAt: vor(1) };
  /** Wie in Prod (Deploy #43 6541356749 : 3 × ausstand_automatisch_beiseitegelegt) : die Eingabe liegt im Papierkorb, nicht in der Warteschlange. */
  async function inDenKorb(rueck) {
    lsMaps.delete(BERTA_U);
    const B0 = await berta();
    await B0.S.sGet(KEY, null);
    const sv = await server();
    B0.ls.set("ausstand:papierkorb", JSON.stringify({ [KEY]: { json: JSON.stringify({ ...sv, vorschlagEntscheidungen: {}, rueckgaben: [...sv.rueckgaben, ...rueck] }),
      ts: Date.now() - 3600000, grund: "verweigert", konto: BERTA_U, verworfenAm: Date.now() - 3600000, verworfenGrund: KORB_GRUND, verworfenVon: null, gesehen: false } }));
    B0.ls.set("spiegel:" + KEY, JSON.stringify(sv));
    return berta();
  }

  it("⑦ Papierkorb (« automatisch beiseitegelegt ») : das Telefon zeigt die Rückgabe « nicht gesendet » ; AUS holt nichts, AN holt sie einmal nach", async () => {
    const B = await inDenKorb([R_KORB]);
    await B.S.sGet(KEY, null);
    const e = B.S.ausstandEintrag(KEY);
    expect(e && e.grund).toBe("beiseitegelegt");
    expect([...B.T.nichtGesendetIds(e)]).toEqual([R_KORB.id]);
    const sicht = B.T.mitGeparkten((await B.M.uebersicht()).rueckgaben, e);
    expect(sicht.some((x) => x.id === R_KORB.id), "der MA sieht sie").toBe(true);
    B.T._nachholenFuerBank();
    const aus = await B.T.rueckgabenNachholenBeimOeffnen();
    expect(aus && aus.an).toBe(false);
    expect((await server()).rueckgaben.some((x) => x.id === R_KORB.id)).toBe(false);
    B.T._nachholenFuerBank();
    const an = await B.T.rueckgabenNachholenBeimOeffnen({ an: true });
    await ruhe();
    expect(an && { gesendet: an.gesendet, fehler: an.fehler }).toEqual({ gesendet: 1, fehler: [] });
    expect(pruefListe(await server()).filter((x) => x.id === R_KORB.id).length).toBe(1);
    expect(JSON.parse(B.ls.get("ausstand:papierkorb"))[KEY].verworfenGrund, "der Papierkorb bleibt unangetastet").toBe(KORB_GRUND);
  }, 240000);

  it("⑧ keine Dublette : hat der MA seither neu eingereicht, holt AN die alte geparkte NICHT nach (« überholt »)", async () => {
    // Berta trägt 3 Funkgeräte ; am Server in Prüfung : ① (1) + ⑦ (1) → offen 1 ; die geparkte will 2
    const R_ALT = { ...R_KORB, id: "r-berta-korb-alt", menge: 2 };
    const B = await inDenKorb([R_ALT]);
    await B.S.sGet(KEY, null);
    B.T._nachholenFuerBank();
    const an = await B.T.rueckgabenNachholenBeimOeffnen({ an: true });
    await ruhe();
    expect(an && { gesendet: an.gesendet, ueberholt: an.ueberholt }).toEqual({ gesendet: 0, ueberholt: 1 });
    expect((await server()).rueckgaben.some((x) => x.id === R_ALT.id)).toBe(false);
  }, 240000);
});
