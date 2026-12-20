// ============================================================
//  n°251 · 22.11.2026 — BANC DE DÉBIT : EN PANNE, LA CLÉ personal:lese_reprise_1122
//  NE CRÉE PAS DE RAFALE DE RELECTURES DE FOND.
//
//  Sous AN (n°145, personalLeseReprise1122.js) la requête ['verwaltung','uebersicht']
//  a une échéance de 2,5 s et finit EN ERREUR (sous AUS elle finit « réussie » sur le
//  repli vide). Une requête en erreur est périmée pour react-query : tout montage
//  d'un consommateur, tout retour du réseau, peut la relancer. Ce banc compte les
//  requêtes HTTP Personal émises pendant 60 s de panne, AN contre AUS.
//
//  Le VRAI client (src/supabase.js, postgrest-js réel), le VRAI repository, le VRAI
//  hook (ses options), le VRAI queryClient ; un `fetch` de banc ; faux timers.
//  Harnais repris de src/__tests__/m3-n145-personal-lese. DONNÉES INVENTÉES.
// ============================================================
import { writeFileSync } from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { Buffer } from "node:buffer";
import { createElement } from "react";

const jwt = ["e30", Buffer.from(JSON.stringify({ sub: "00000000-0000-4000-8000-000000002511", role: "authenticated" })).toString("base64url"), "x"].join(".");
const store = new Map();
const LS = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
  key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

let antwort = () => json({ message: "bank" }, 503);
const anfragen = []; let t0 = 0;
let ST; let RS; let QC; let QO; let VB; let KARTE; let verlauf; let schalter = {};

beforeAll(async () => {
  vi.stubGlobal("localStorage", LS);
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "bank.staging.localhost" }, localStorage: LS });
  vi.stubEnv("VITE_SUPABASE_URL_STAGING", "https://bank.supabase.co");
  vi.stubEnv("VITE_SUPABASE_KEY_STAGING", "sb_publishable_bank");
  vi.stubGlobal("fetch", (u) => {
    const url = String((u && u.url) || u);
    if (url.includes("/rest/v1/app_config")) return Promise.resolve(json([], 200));
    if (url.includes("/rest/v1/")) { anfragen.push({ ms: Date.now() - t0, was: decodeURIComponent(url.replace(/^.*\/rest\/v1\//, "")).slice(0, 70) }); return Promise.resolve().then(() => antwort(url)); }
    return Promise.resolve(json({}, 200));
  });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  const SB = await import("../../supabase.js");
  // la session : un jeton de banc sur le client REST (la garde « ohne Sitzung » le lit)
  const h = SB.supabase.rest.headers; if (typeof h.set === "function") h.set("Authorization", "Bearer " + jwt); else h.Authorization = "Bearer " + jwt;
  RS = await import("react-dom/server");
  QC = (await import("../../data/queryClient.js")).queryClient;
  // ICI, PAS de `retryOnMount: false` de banc : ce banc compte justement ce que les montages relancent.
  QO = await import("@tanstack/react-query");
  VB = (await import("../../modules/verwaltung/components/VerwaltungBereich.jsx")).default;
  KARTE = await import("../../lib/schalterKarte.js");
  ST = await import("../../lib/storage.js");
  verlauf = await import("../../lib/verlauf.js");
  verlauf.setVerlaufAkteur({ name: "Verwaltung", rolle: "verwaltung", drole: "verwaltung" });
}, 120000);
afterAll(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

let ab = null;
beforeEach(() => {
  QC.clear(); store.clear(); schalter = {};
  // chaque test part d'une maison qui n'a rien lu (ni valeur, ni version, ni miroir)
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k]; ST.kontoWerteVergessen(); ST.spiegelVergessen();
  KARTE.schalterLeserSetzen(() => schalter);
  vi.useFakeTimers(); t0 = Date.now(); anfragen.length = 0;
});
// Les reprises encore en vol (postgrest-js, partagées en vol par supabase.js) finissent AVANT que
// l'horloge de banc ne s'efface : sinon le test suivant rejoindrait une lecture qui ne rend jamais.
afterEach(async () => { if (ab) { ab(); ab = null; } antwort = () => json({ message: "bank" }, 503); await vi.advanceTimersByTimeAsync(30000); QC.clear(); vi.useRealTimers(); KARTE.schalterLeserSetzen(null); });


const MA = [{ id: "ma-b1", name: "BANC Person", aktiv: true }];
const KEY = ["verwaltung", "uebersicht"];
const AN = { "personal:lese_reprise_1122": "an" };
const schirm = () => RS.renderToStaticMarkup(createElement(QO.QueryClientProvider, { client: QC },
  createElement(VB, { view: "dokumente", mitarbeiter: MA, toast: () => {}, akteur: "Verwaltung", drole: "verwaltung" })));
/** Les options de la requête, celles que le HOOK pose (rendu de l'écran), puis un observateur monté comme au navigateur. */
function optionen() {
  QC.setQueryData(["fuhrpark", "uebersicht"], { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  schirm();
  return QC.getQueryCache().find({ queryKey: KEY }).options;
}
const montieren = (o) => new QO.QueryObserver(QC, o).subscribe(() => {});
const nurPersonal = () => anfragen.filter((a) => /state:verwaltung|state:personalakte/.test(a.was));

/**
 *  60 s de panne. `o` : { fokus: bascule de focus toutes les 10 s ; netz: retour du réseau toutes les 15 s ;
 *  montagen: un AUTRE consommateur de useVerwaltung se monte (1 s) toutes les 5 s — 20 fichiers l'appellent ;
 *  klicks: instants (ms) d'un clic sur « Erneut versuchen » (= vw.refresh) }.
 *  Rend { n: requêtes Personal, zeiten: leurs instants, lesungen: lectures lancées (queryFn) }.
 */
async function panne(karte, o = {}) {
  schalter = karte;
  antwort = o.antwort || (() => json({ message: "bank" }, 503));
  const opt = optionen();
  let lesungen = 0;
  const cache = QC.getQueryCache();
  const ab2 = cache.subscribe((ev) => { if (ev && ev.type === "updated" && ev.action && ev.action.type === "fetch" && JSON.stringify(ev.query.queryKey) === JSON.stringify(KEY)) lesungen += 1; });
  if (o.vorgelesen) {
    //  « DÉJÀ LU, PUIS PANNE » (revue M8) : une première lecture RÉUSSIE — la requête garde ensuite sa
    //  donnée, périmée, quand elle tombe en erreur ; les montages passent alors par refetchOnMount.
    antwort = (url) => (url.includes("state%3Averwaltung")
      ? json({ value: JSON.stringify({ dokumentTypen: [{ id: "t-v", name: "BANC-Vorher", kategorie: "schein" }] }), version: 5, updated_at: "2026-11-22T00:00:00Z" }, 200)
      : json(null, 200));
    ab = montieren(opt);
    await vi.advanceTimersByTimeAsync(31000);   // lue, puis périmée (staleTime 30 s)
    if (QC.getQueryState(KEY)?.status !== "success") throw new Error("banc : la première lecture devait réussir");
    //  `ohneSpiegel` : onglet sans miroir ni mémoire — la valeur tardive ne peut pas remplacer l'erreur, elle RESTE (avec la donnée).
    if (o.ohneSpiegel) { for (const k of Object.keys(ST.MEM)) delete ST.MEM[k]; ST.kontoWerteVergessen(); ST.spiegelVergessen(); }
    antwort = o.antwort || (() => json({ message: "bank" }, 503));
    anfragen.length = 0; t0 = Date.now(); lesungen = 0;
  } else ab = montieren(opt);
  const kurz = [];
  for (let ms = 0; ms < 60000; ms += 250) {
    await vi.advanceTimersByTimeAsync(250);
    const t = ms + 250;
    if (o.fokus && t % 10000 === 0) { QO.focusManager.setFocused(false); QO.focusManager.setFocused(true); }
    if (o.netz && t % 15000 === 0) { QO.onlineManager.setOnline(false); QO.onlineManager.setOnline(true); }
    if (o.montagen && t % 5000 === 0) kurz.push({ bis: t + 1000, ab: montieren(optionen()) });   // les options du hook À CE RENDU (il les rebâtit à chaque rendu)
    for (const k of kurz) if (k.ab && t >= k.bis) { k.ab(); k.ab = null; }
    if (o.klicks && o.klicks.includes(t)) QC.invalidateQueries({ queryKey: ["verwaltung"] });
  }
  for (const k of kurz) if (k.ab) k.ab();
  await vi.advanceTimersByTimeAsync(20000);   // ce qui est en vol finit
  ab2();
  QO.focusManager.setFocused(undefined); QO.onlineManager.setOnline(true);
  const p = nurPersonal();
  return { n: p.length, zeiten: p.map((a) => a.ms), lesungen, status: QC.getQueryState(KEY)?.status };
}
const MESSUNG = {};
const messen = async (name, o) => {
  const aus = await panne({}, o);
  QC.clear(); for (const k of Object.keys(ST.MEM)) delete ST.MEM[k]; ST.kontoWerteVergessen(); ST.spiegelVergessen(); anfragen.length = 0; t0 = Date.now();
  const an = await panne(AN, o);
  MESSUNG[name] = { AUS: { n: aus.n, lesungen: aus.lesungen, status: aus.status }, AN: { n: an.n, lesungen: an.lesungen, status: an.status } };
  return { aus, an };
};
afterAll(() => { try { writeFileSync(process.env.N251_MESSUNG || "/dev/null", JSON.stringify(MESSUNG, null, 1)); } catch { /* mesure facultative */ } });

describe("n°251 · 60 s de panne (503) : AN n'émet pas plus de requêtes que AUS", () => {
  it("① écran monté, rien d'autre : AN ≤ AUS, et sous AN rien après la lecture du montage", async () => {
    const { aus, an } = await messen("① montage seul", {});
    expect(an.status).toBe("error");
    expect(an.lesungen, "une seule lecture lancée : celle du montage").toBe(1);
    expect(an.n).toBeLessThanOrEqual(aus.n);
    expect(Math.max(...an.zeiten), "dernière requête : la queue des reprises de postgrest-js, comme sous AUS").toBeLessThanOrEqual(Math.max(...aus.zeiten));
  }, 120000);

  it("② + bascule de focus de la fenêtre toutes les 10 s : aucune relecture (refetchOnWindowFocus)", async () => {
    const { aus, an } = await messen("② focus", { fokus: true });
    expect(an.lesungen).toBe(1);
    expect(an.n).toBeLessThanOrEqual(aus.n);
  }, 120000);

  it("③ + le réseau revient toutes les 15 s (refetchOnReconnect) : AN ≤ AUS", async () => {
    const { aus, an } = await messen("③ réseau", { netz: true });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
  }, 120000);

  it("④ + un autre consommateur de useVerwaltung se monte toutes les 5 s : AN ≤ AUS", async () => {
    const { aus, an } = await messen("④ montages", { montagen: true });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
  }, 120000);

  it("④b DÉJÀ LU, puis panne + un autre consommateur monté toutes les 5 s : AN ≤ AUS (la requête en erreur garde sa donnée)", async () => {
    const { aus, an } = await messen("④b déjà lu + montages", { vorgelesen: true, montagen: true });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
    expect(an.lesungen).toBeLessThanOrEqual(aus.lesungen);
  }, 120000);

  it("④c DÉJÀ LU, puis panne, tout ensemble (focus, réseau, montages) : AN ≤ AUS", async () => {
    const { aus, an } = await messen("④c déjà lu, tout", { vorgelesen: true, fokus: true, netz: true, montagen: true });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
  }, 120000);

  it("④d DÉJÀ LU, puis panne SANS miroir (l'erreur reste, avec la donnée périmée) + montages : AN ≤ AUS", async () => {
    const { aus, an } = await messen("④d déjà lu, sans miroir, montages", { vorgelesen: true, ohneSpiegel: true, montagen: true });
    expect(an.status).toBe("error");
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
    expect(an.lesungen).toBeLessThanOrEqual(aus.lesungen);
  }, 120000);

  it("⑤ tout ensemble + deux clics « Erneut versuchen » (20 s, 40 s) : AN ≤ AUS ; les lectures AN = montage + clics", async () => {
    const { aus, an } = await messen("⑤ tout + 2 clics", { fokus: true, netz: true, montagen: true, klicks: [20000, 40000] });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
    expect(an.lesungen, "montage + 2 clics").toBe(3);
  }, 120000);

  it("⑥ rejet du réseau (« Failed to fetch ») au lieu du 503, tout ensemble : AN ≤ AUS", async () => {
    const { aus, an } = await messen("⑥ réseau rejeté, tout", { fokus: true, netz: true, montagen: true, antwort: () => Promise.reject(new TypeError("Failed to fetch")) });
    expect(an.n, `AN ${an.n} (${an.lesungen} lectures) contre AUS ${aus.n} (${aus.lesungen})`).toBeLessThanOrEqual(aus.n);
  }, 120000);
});
