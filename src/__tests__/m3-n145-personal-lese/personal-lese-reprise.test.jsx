// ============================================================
//  n°145 (ex-n°202) · M3, 22.11.2026 — L'ÉCRAN PERSONAL NE RESTE PLUS ~11 s
//  EN SQUELETTE QUAND SA LECTURE TOMBE.
//
//  MESURÉ sur fd93c08627 (prod) :
//   · `VerwaltungBereich.jsx` (écran « Personal ») rend le squelette tant que
//     `vw.laedt` (= `q.isLoading` de `useVerwaltung`, verwaltung/hooks.js) ;
//   · la requête appelle `verwaltungRepository.uebersicht()` → `kv.uebersicht`
//     (verwaltung/repository.js:531) → `sGet("state:verwaltung")` et
//     `sGet("state:personalakte")` (lib/storage.js:461) → `window.storage.get`
//     (supabase.js:226) → GET app_state ;
//   · @supabase/postgrest-js rejoue SEUL un GET répondu 503/520, ou rejeté par
//     le réseau : 3 reprises, attentes 1 s · 2 s · 4 s. La requête rend la main
//     à 7 000 ms (horloge de banc) ; au navigateur, + la latence de 4 allers-
//     retours : les ~11 s observées ;
//   · `sGet` ne lève pas : il rend le miroir ou, sans miroir, le repli vide.
//     `q.isError` reste faux : APRÈS le squelette, l'écran ne dit RIEN — ni
//     erreur, ni « Erneut versuchen ». Un 500 (non rejoué) donne le même
//     écran vide, sans un mot, tout de suite.
//
//  CE BANC : clé `personal:lese_reprise_1122` sur "an" → en ≤ 3 s l'écran a
//  quitté le squelette et dit l'échec avec un bouton « Erneut versuchen ».
//  Clé AUS : l'écran d'aujourd'hui, à l'identique (squelette jusqu'à 7 s).
//
//  Le VRAI client (src/supabase.js, postgrest-js réel), le VRAI repository,
//  le VRAI hook et le VRAI écran (rendu serveur), un `fetch` de banc, les faux
//  timers de vitest. Aucun réseau. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { Buffer } from "node:buffer";
import { createElement } from "react";

const jwt = ["e30", Buffer.from(JSON.stringify({ sub: "00000000-0000-4000-8000-000000001451", role: "authenticated" })).toString("base64url"), "x"].join(".");
const store = new Map();
const LS = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
  key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

let antwort = () => json({ message: "bank" }, 503);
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
    if (url.includes("/rest/v1/")) return Promise.resolve().then(() => antwort(url));
    return Promise.resolve(json({}, 200));
  });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  const SB = await import("../../supabase.js");
  // la session : un jeton de banc sur le client REST (la garde « ohne Sitzung » le lit)
  const h = SB.supabase.rest.headers; if (typeof h.set === "function") h.set("Authorization", "Bearer " + jwt); else h.Authorization = "Bearer " + jwt;
  RS = await import("react-dom/server");
  QC = (await import("../../data/queryClient.js")).queryClient;
  // Le rendu serveur crée un observateur NEUF à chaque rendu, jamais monté : TanStack le croit « au montage »
  // et peint une requête en erreur comme relancée (pending). Au navigateur, l'observateur de l'écran est
  // monté et ses re-rendus ne relancent rien. `retryOnMount: false` rend ce cas-là, pour le banc seul.
  QC.setQueryDefaults(["verwaltung", "uebersicht"], { retryOnMount: false });
  QO = await import("@tanstack/react-query");
  VB = (await import("../../modules/verwaltung/components/VerwaltungBereich.jsx")).default;
  KARTE = await import("../../lib/schalterKarte.js");
  ST = await import("../../lib/storage.js");
  verlauf = await import("../../lib/verlauf.js");
  verlauf.setVerlaufAkteur({ name: "Verwaltung", rolle: "verwaltung", drole: "verwaltung" });
}, 120000);
afterAll(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

let ab = null; let t0 = 0;
beforeEach(() => {
  QC.clear(); store.clear(); schalter = {};
  // chaque test part d'une maison qui n'a rien lu (ni valeur, ni version, ni miroir)
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k]; ST.kontoWerteVergessen(); ST.spiegelVergessen();
  KARTE.schalterLeserSetzen(() => schalter);
  vi.useFakeTimers(); t0 = Date.now();
});
// Les reprises encore en vol (postgrest-js, partagées en vol par supabase.js) finissent AVANT que
// l'horloge de banc ne s'efface : sinon le test suivant rejoindrait une lecture qui ne rend jamais.
afterEach(async () => { if (ab) { ab(); ab = null; } antwort = () => json({ message: "bank" }, 503); await vi.advanceTimersByTimeAsync(30000); QC.clear(); vi.useRealTimers(); KARTE.schalterLeserSetzen(null); });

const MA = [{ id: "ma-b1", name: "BANC Person", aktiv: true }];
/** L'écran Personal, tel que l'hôte le monte. */
const schirm = () => RS.renderToStaticMarkup(createElement(QO.QueryClientProvider, { client: QC },
  createElement(VB, { view: "dokumente", mitarbeiter: MA, toast: () => {}, akteur: "Verwaltung", drole: "verwaltung" })));
/** Monte l'écran : le premier rendu pose la requête du hook (ses options à lui),
 *  puis un observateur l'active comme le ferait le montage au navigateur. */
function oeffnen() {
  QC.setQueryData(["fuhrpark", "uebersicht"], { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  const html = schirm();
  const q = QC.getQueryCache().find({ queryKey: ["verwaltung", "uebersicht"] });
  const obs = new QO.QueryObserver(QC, q.options);
  ab = obs.subscribe(() => {});
  return html;
}
const imSkelett = (h) => h.includes("vw-skel");
const erneutKnopf = (h) => /<button[^>]*>[^<]*Erneut versuchen[^<]*<\/button>/.test(h);
/** Avance l'horloge par pas de 250 ms jusqu'à `bis`, rend l'instant où l'écran a quitté le squelette. */
async function bisAusDemSkelett(bis) {
  for (let ms = 0; ms <= bis; ms += 250) {
    if (!imSkelett(schirm())) return Date.now() - t0;
    await vi.advanceTimersByTimeAsync(250);
  }
  return null;
}

describe("n°145 · AN : la lecture tombe → l'erreur se dit en ≤ 3 s, avec « Erneut versuchen »", () => {
  for (const [name, fn] of [
    ["503 (rejoué par postgrest-js)", () => json({ message: "bank: Lesung gefallen" }, 503)],
    ["rejet du réseau (timeout, « Failed to fetch »)", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["500 (erreur Supabase, non rejouée)", () => json({ message: "bank: intern" }, 500)],
  ]) {
    it(name, async () => {
      schalter = { "personal:lese_reprise_1122": "an" };
      antwort = fn;
      expect(imSkelett(oeffnen()), "à l'ouverture : le squelette").toBe(true);
      const aus = await bisAusDemSkelett(3000);
      expect(aus, "ms avant la sortie du squelette").not.toBeNull();
      expect(aus).toBeLessThanOrEqual(3000);
      const h = schirm();
      expect(/role="alert"/.test(h), "l'échec se dit (role=alert)").toBe(true);
      expect(erneutKnopf(h), "un bouton « Erneut versuchen »").toBe(true);
    }, 60000);
  }

  it("déjà lue une fois (miroir, version connue) : erreur en ≤ 3 s ; le miroir, rendu à 14 s, prend sa place", async () => {
    schalter = { "personal:lese_reprise_1122": "an" };
    antwort = (url) => (url.includes("state%3Averwaltung")
      ? json({ value: JSON.stringify({ dokumentTypen: [{ id: "t-m", name: "BANC-Spiegel", kategorie: "schein" }] }), version: 5, updated_at: "2026-11-22T00:00:00Z" }, 200)
      : json(null, 200));
    const erst = ST.sGet("state:verwaltung", null); await vi.advanceTimersByTimeAsync(100); await erst;
    for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
    await vi.advanceTimersByTimeAsync(60000);
    antwort = () => json({ message: "bank" }, 503);
    t0 = Date.now(); oeffnen();
    const aus = await bisAusDemSkelett(3000);
    expect(aus).not.toBeNull(); expect(aus).toBeLessThanOrEqual(3000);
    expect(erneutKnopf(schirm())).toBe(true);
    await vi.advanceTimersByTimeAsync(12000);
    const h = schirm();
    expect(erneutKnopf(h), "le dernier état connu a remplacé l'erreur").toBe(false);
    expect(h).toContain("BANC-Spiegel");
  }, 60000);

  it("« Erneut versuchen » relit : le serveur revenu, l'écran sort de l'erreur", async () => {
    schalter = { "personal:lese_reprise_1122": "an" };
    antwort = () => json({ message: "bank" }, 500);
    oeffnen();
    await bisAusDemSkelett(3000);
    expect(erneutKnopf(schirm())).toBe(true);
    antwort = (url) => (url.includes("state%3Averwaltung")
      ? json({ value: JSON.stringify({ dokumentTypen: [{ id: "t-b", name: "BANC-Schein", kategorie: "schein" }] }), version: 3, updated_at: "2026-11-22T00:00:00Z" }, 200)
      : json(null, 200));
    const relu = QC.invalidateQueries({ queryKey: ["verwaltung"] });   // = vw.refresh, que le bouton appelle
    await vi.advanceTimersByTimeAsync(500); await relu;
    const h = schirm();
    expect(imSkelett(h)).toBe(false);
    expect(erneutKnopf(h)).toBe(false);
  }, 60000);
});

describe("n°145 · AUS : l'écran d'aujourd'hui, à l'identique", () => {
  it("MESURE · déjà lue une fois (version connue) : la tête de version PUIS la lecture sont rejouées — 14 s de squelette", async () => {
    antwort = (url) => (url.includes("state%3Averwaltung")
      ? json({ value: JSON.stringify({ dokumentTypen: [] }), version: 5, updated_at: "2026-11-22T00:00:00Z" }, 200)
      : json(null, 200));
    const erst = ST.sGet("state:verwaltung", null); await vi.advanceTimersByTimeAsync(100); await erst;
    for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];   // l'écran rouvert à froid (onglet rechargé : le miroir reste, la mémoire non)
    await vi.advanceTimersByTimeAsync(60000);   // la copie confirmée a vieilli : la tête de version repart
    antwort = () => json({ message: "bank" }, 503);
    t0 = Date.now(); oeffnen();
    const aus = await bisAusDemSkelett(20000);
    expect(aus, "ms de squelette, lecture déjà faite une fois").toBe(14000);
  }, 60000);

  for (const wert of [undefined, "aus", true, "ein"]) {
    it(`clé ${JSON.stringify(wert)} : 503 → squelette jusqu'à 7 s, puis aucun bouton`, async () => {
      schalter = wert === undefined ? {} : { "personal:lese_reprise_1122": wert };
      antwort = () => json({ message: "bank" }, 503);
      oeffnen();
      await vi.advanceTimersByTimeAsync(3000);
      expect(imSkelett(schirm()), "à 3 s : encore le squelette").toBe(true);
      await vi.advanceTimersByTimeAsync(4500);
      const h = schirm();
      expect(imSkelett(h), "à 7,5 s : sorti").toBe(false);
      expect(erneutKnopf(h), "aucun « Erneut versuchen »").toBe(false);
    }, 60000);
  }
});
