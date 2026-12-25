// ============================================================
//  DÉPLOIEMENT SANS COUPURE (M6.DIAG, 17.11.2026) — ② LE CLIENT.
//  Question du propriétaire : avec beaucoup d'utilisateurs, un serveur qui rend
//  du HTML pour un ancien chunk peut-il faire tourner des onglets en boucle de
//  rechargement ? Et pourquoi l'onglet de 09:24Z a-t-il montré l'écran au lieu
//  de recharger seul ?
//   ① TÉMOIN (clé boot_auto_neu_laden absente, le prod d'aujourd'hui) : l'app ne
//      démarre pas → l'écran parle, AUCUN rechargement (la cause du point 3) ;
//   ② clé an : l'écran recharge SEUL, une fois ; un second départ raté dans la
//      minute → l'écran seul ; la marque est celle de src/lib/neuladung.js ;
//   ③ PIRE CAS : 10 minutes où TOUT échoue à chaque seconde (preloadError,
//      FaulerBildschirm, Versionswache toujours « veraltet », boot-wache) — on
//      compte les rechargements automatiques par onglet, par fenêtre de 60 s.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const quellen = [];
let quelle = "?";
vi.mock("../../lib/hartNeuLaden.js", () => ({ hartNeuLaden: () => { quellen.push({ quelle, t: Date.now() }); return true; } }));

const RACINE = path.resolve(import.meta.dirname, "../../..");
const BOOT = fs.readFileSync(path.join(RACINE, "public/boot-wache.js"), "utf8");

function lagerNeu(werte = {}) {
  const m = new Map(Object.entries(werte));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, m };
}
function el(tag) {
  return { tag, enfants: [], ecoute: {}, isConnected: true, setAttribute() {}, appendChild(c) { this.enfants.push(c); return c; }, removeChild() {},
    addEventListener(t, fn) { (this.ecoute[t] ||= []).push(fn); }, querySelector() { return null; } };
}
/** Un départ de page où l'app ne démarre pas : boot-wache tourne, ses 12 s passent. 25.12.2026 (Ordre du Chef) : l'image reste nue ; le bouton
 *  ne vient que sans réseau (netz-weg-1225.test.js). */
function bootStart({ local = null, sitzung = null }) {
  const log = { reload: 0 }; const uhren = []; const boot = el("div"); let takt = null, vor = -12_000;
  const fenster = {
    location: { reload: () => { log.reload++; quellen.push({ quelle: "boot-wache", t: Date.now() }); } },
    setTimeout: (fn, ms) => { uhren.push({ fn, ms }); return uhren.length; },
    addEventListener() {},
    document: { getElementById: (id) => (id === "boot0" ? boot : null), createElement: el },
    navigator: { onLine: true },   // sans serviceWorker ni caches : rechargement direct
    setInterval: (fn) => { takt = fn; return 1; }, clearInterval() {},
    Date: { now: () => Date.now() + vor }, Promise,
  };
  if (local) fenster.localStorage = local;
  if (sitzung) fenster.sessionStorage = sitzung;
  fenster.window = fenster;
  vm.runInNewContext(BOOT, fenster);
  takt(); expect(log.reload, "rien avant 12 s").toBe(0); vor = 0; takt();
  for (const u of uhren.filter((x) => x.ms === 2500)) u.fn();
  return { log, schirm: boot.enfants.length === 0 };
}

// Le DOM minimal des chemins de rechargement (pas de jsdom dans la maison) : un onglet sans saisie, visible,
// dont la page tourne sur /assets/index-ALT.js ; ses deux stockages.
const SESSION = lagerNeu(); const LOCAL = lagerNeu();
Object.assign(SESSION, { clear: () => SESSION.m.clear() }); Object.assign(LOCAL, { clear: () => LOCAL.m.clear() });
globalThis.sessionStorage = SESSION; globalThis.localStorage = LOCAL;
globalThis.document = { activeElement: null, visibilityState: "visible", addEventListener() {}, removeEventListener() {},
  querySelectorAll: (q) => (q === "script[src]" ? [{ getAttribute: () => "/assets/index-ALT.js" }] : []), querySelector: () => null };
globalThis.window = globalThis;

beforeEach(() => { quellen.length = 0; vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] }); vi.setSystemTime(new Date("2026-11-17T09:24:00Z")); });
afterEach(() => { vi.useRealTimers(); });

describe("① TÉMOIN — sans clé : l'app ne démarre pas, l'écran parle, rien ne recharge", () => {
  it("bundle d'entrée en HTML → 12 s → l'image seule, zéro rechargement (09:24Z)", () => {
    const { log, schirm } = bootStart({ sitzung: lagerNeu() });
    expect(schirm).toBe(true);
    expect(log.reload).toBe(0);
  });
  it("clé gardée sur « aus » ou stockage absent : même chose", () => {
    expect(bootStart({ local: lagerNeu({ "v2:boot_auto_neu_laden": "aus" }), sitzung: lagerNeu() }).log.reload).toBe(0);
    expect(bootStart({ local: lagerNeu({ "v2:boot_auto_neu_laden": "an" }) }).log.reload).toBe(0);
  });
});

describe("② clé boot_auto_neu_laden = an : UN rechargement seul, jamais deux dans la minute", () => {
  it("premier départ raté : rechargement automatique, l'écran reste affiché pendant ce temps", () => {
    const sitzung = lagerNeu();
    const r = bootStart({ local: lagerNeu({ "v2:boot_auto_neu_laden": "an" }), sitzung });
    expect(r.log.reload).toBe(1);
    expect(r.schirm).toBe(true);
    expect(+sitzung.getItem("josan-chunk-neuladung")).toBe(Date.now());
  });
  it("second départ raté 30 s après : l'écran seul ; 61 s après : un nouvel essai", () => {
    const local = lagerNeu({ "v2:boot_auto_neu_laden": "an" }); const sitzung = lagerNeu();
    bootStart({ local, sitzung });
    vi.advanceTimersByTime(30_000);
    expect(bootStart({ local, sitzung }).log.reload).toBe(0);
    vi.advanceTimersByTime(31_000);
    expect(bootStart({ local, sitzung }).log.reload).toBe(1);
  });
  it("une marque posée par FaulerBildschirm (diag:neuladen) il y a 10 s retient aussi", () => {
    const sitzung = lagerNeu({ "diag:neuladen": String(Date.now() - 10_000) });
    expect(bootStart({ local: lagerNeu({ "v2:boot_auto_neu_laden": "an" }), sitzung }).log.reload).toBe(0);
  });
  it("la marque ne s'écrit pas (stockage plein) : pas de rechargement — jamais de boucle sans mémoire", () => {
    const sitzung = lagerNeu(); sitzung.setItem = () => { throw new Error("QuotaExceeded"); };
    expect(bootStart({ local: lagerNeu({ "v2:boot_auto_neu_laden": "an" }), sitzung }).log.reload).toBe(0);
  });
  it("backendFlag garde la clé sur l'appareil, et l'efface quand la carte ne dit plus « an »", async () => {
    const { bootSchalterMerken, BOOT_SCHALTER_KEY } = await import("../../data/backendFlag.js");
    bootSchalterMerken({ boot_auto_neu_laden: "an" });
    expect(localStorage.getItem(BOOT_SCHALTER_KEY)).toBe("an");
    bootSchalterMerken({});
    expect(localStorage.getItem(BOOT_SCHALTER_KEY)).toBe(null);
  });
});

describe("③ PIRE CAS — 10 min où tout échoue à chaque seconde, un onglet", () => {
  it("au plus 1 rechargement auto/min pour la famille « chunk », 1 pour la Versionswache, 2 en tout", async () => {
    sessionStorage.clear(); localStorage.setItem("v2:boot_auto_neu_laden", "an");
    const { installiereChunkNeuladung } = await import("../../lib/neuladung.js");
    const { versucheNeuLaden, planeNachholen } = await import("../../components/FaulerBildschirm.jsx");
    const { neuladenVergessen } = await import("../../lib/neuLadenNachDeploy.js");
    const { installiereVersionswache } = await import("../../lib/versionsWache.js");
    let anfragen = 0;
    const fehler = new TypeError("Failed to fetch dynamically imported module: /assets/Plan-cv2uzlL9.js");
    const start = Date.now();
    for (let sek = 0; sek < 600; sek++) {
      // Chaque seconde est un NOUVEL onglet-vie (après un rechargement, l'état du module repart de zéro) ;
      // seul le sessionStorage de l'onglet survit — c'est la pire hypothèse.
      neuladenVergessen();
      const ereignisse = {};
      const fenster = { addEventListener: (t, fn) => { (ereignisse[t] ||= []).push(fn); }, navigator: { onLine: true },
        setInterval: (fn, ms) => setInterval(fn, ms), clearInterval: (id) => clearInterval(id),
        setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: (id) => clearTimeout(id), removeEventListener() {} };
      installiereChunkNeuladung({ fenster, speicher: sessionStorage, laeuftEingabe: () => false });
      quelle = "neuladung"; for (const fn of ereignisse["vite:preloadError"] || []) fn({ preventDefault() {} });
      quelle = "FaulerBildschirm"; versucheNeuLaden(fehler); const stopp = planeNachholen(fehler, { fenster });
      quelle = "versionsWache";
      const vw = { document, navigator: { onLine: true }, sessionStorage, addEventListener() {}, removeEventListener() {},
        setInterval: () => 0, clearInterval() {},
        fetch: async () => { anfragen++; return new Response('<script type="module" src="/assets/index-NEU.js"></script>', { status: 200 }); } };
      const ab = installiereVersionswache({ fenster: vw });
      await vi.advanceTimersByTimeAsync(0);
      ab();
      bootStart({ local: localStorage, sitzung: sessionStorage });
      quelle = "FaulerBildschirm (nachgeholt)";
      await vi.advanceTimersByTimeAsync(1000);
      if (typeof stopp === "function") stopp();
    }
    const auto = quellen.filter((q) => q.t >= start);
    const chunk = auto.filter((q) => q.quelle !== "versionsWache");
    const fenster60 = (liste) => Math.max(0, ...liste.map((a) => liste.filter((b) => b.t >= a.t && b.t < a.t + 60_000).length));
    expect(fenster60(chunk), "famille chunk : neuladung + FaulerBildschirm + boot-wache").toBeLessThanOrEqual(1);
    expect(fenster60(auto.filter((q) => q.quelle === "versionsWache")), "Versionswache").toBeLessThanOrEqual(1);
    expect(fenster60(auto), "tous chemins confondus").toBeLessThanOrEqual(2);
    expect(auto.length, "10 minutes").toBeLessThanOrEqual(20);
    expect(anfragen, "une question de la Versionswache par départ de page, rien de plus").toBe(600);
    globalThis.__PIRE_CAS__ = { total: auto.length, chunk: chunk.length, par: auto.reduce((o, q) => ((o[q.quelle] = (o[q.quelle] || 0) + 1), o), {}) };
    if (process.env.PIRE_CAS_DATEI) fs.writeFileSync(process.env.PIRE_CAS_DATEI, JSON.stringify(globalThis.__PIRE_CAS__));
    // Le banc n'est pas vide : chaque famille a VRAIMENT rechargé, une fois par minute (sinon le « ≤ » ne prouve rien).
    expect(chunk.length, "la famille chunk recharge une fois par minute").toBeGreaterThanOrEqual(9);
    expect(auto.filter((q) => q.quelle === "versionsWache").length, "la Versionswache aussi").toBeGreaterThanOrEqual(9);
  }, 120_000);
});
