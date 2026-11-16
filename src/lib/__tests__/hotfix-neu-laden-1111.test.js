// ============================================================
//  HOTFIX NEU-LADEN · 11.11.2026 — le chunk périmé se répare SEUL, en ligne.
//  Rouge sur origin/coord/train-ecrans-5 (ce967…) : le clic qui ouvre l'écran
//  (handWarGeradeDa) retenait le rechargement ; les deux marques d'anti-boucle
//  étaient lues séparément. Navigateur : scripts/hotfix-neu-laden/deploy-probe.mjs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { aktivitaetBewachen, aktivitaetVergessen, eingabeBeginnt, eingabenVergessen } from "../../modules/pwa/neue-version.js";
import { installiereChunkNeuladung } from "../neuladung.js";
import { versucheNeuLaden } from "../../components/FaulerBildschirm.jsx";
import { eingabeGehtVerloren, zuletztNeuGeladen, neuladenVergessen, neuladenUnterwegs } from "../neuLadenNachDeploy.js";

const CHUNK_WEG = new Error("Failed to fetch dynamically imported module: http://127.0.0.1/assets/Schirm-old.js");
const T = Date.parse("2026-11-11T18:00:00Z");

function fensterDoublure({ online = true } = {}) {
  const lauscher = {};
  const speicher = new Map();
  return {
    navigator: { onLine: online },
    location: { reload: vi.fn() },
    sessionStorage: { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)) },
    addEventListener: (n, f) => { (lauscher[n] ||= []).push(f); },
    feuer: (n, e) => (lauscher[n] || []).forEach((f) => f(e)),
    setInterval, clearInterval, setTimeout, clearTimeout,
  };
}

// Environnement node (pas de jsdom dans le dépôt) : une page en doublure.
const SEITE = new EventTarget();
const SPEICHER = new Map();
const sessionStorage = { getItem: (k) => (SPEICHER.has(k) ? SPEICHER.get(k) : null), setItem: (k, v) => SPEICHER.set(k, String(v)), clear: () => SPEICHER.clear() };
const klick = () => SEITE.dispatchEvent(new Event("pointerdown"));

beforeEach(() => {
  eingabenVergessen(); aktivitaetVergessen(); neuladenVergessen();
  SPEICHER.clear();
  vi.stubGlobal("sessionStorage", sessionStorage);
  aktivitaetBewachen(SEITE);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("HOTFIX NEU-LADEN — le clic qui ouvre l'écran ne retient plus le rechargement", () => {
  it("vite:preloadError juste après un clic : la page recharge seule, une fois", () => {
    klick();   // le clic qui ouvre l'écran jamais visité
    const f = fensterDoublure();
    installiereChunkNeuladung({ fenster: f });
    const e = { preventDefault: vi.fn() };
    f.feuer("vite:preloadError", e);
    expect(f.location.reload).toHaveBeenCalledTimes(1);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(neuladenUnterwegs()).toBe(true);
  });

  it("la barrière, juste après un clic, recharge aussi (pas d'écran bloquant)", () => {
    klick();
    expect(versucheNeuLaden(CHUNK_WEG, T)).toBe(true);
    expect(+sessionStorage.getItem("diag:neuladen")).toBe(T);
  });

  it("un champ texte avec focus et valeur retient toujours (on attend le blur)", () => {
    const doc = { activeElement: { tagName: "INPUT", type: "text", value: "3 Std" } };
    vi.stubGlobal("document", doc);
    expect(eingabeGehtVerloren()).toBe(true);
    expect(versucheNeuLaden(CHUNK_WEG, T)).toBe(false);
    doc.activeElement = { tagName: "BODY" };   // blur
    expect(eingabeGehtVerloren()).toBe(false);
    expect(versucheNeuLaden(CHUNK_WEG, T)).toBe(true);
  });

  it("un formulaire inscrit retient toujours", () => {
    eingabeBeginnt("ln:sakra:x");
    expect(versucheNeuLaden(CHUNK_WEG, T)).toBe(false);
  });

  it("ANTI-BOUCLE : un rechargement par neuladung.js il y a 10 s bloque la barrière (une marque commune)", () => {
    sessionStorage.setItem("josan-chunk-neuladung", String(T - 10_000));
    expect(zuletztNeuGeladen()).toBe(T - 10_000);
    expect(versucheNeuLaden(CHUNK_WEG, T)).toBe(false);
  });

  it("ANTI-BOUCLE : et inversement, neuladung.js lit la marque de la barrière", () => {
    const f = fensterDoublure();
    f.sessionStorage.setItem("diag:neuladen", String(Date.now() - 10_000));
    installiereChunkNeuladung({ fenster: f });
    f.feuer("vite:preloadError", { preventDefault: vi.fn() });
    expect(f.location.reload).not.toHaveBeenCalled();
  });

  it("hors ligne : comportement inchangé, aucun rechargement", () => {
    const f = fensterDoublure({ online: false });
    installiereChunkNeuladung({ fenster: f });
    f.feuer("vite:preloadError", { preventDefault: vi.fn() });
    expect(f.location.reload).not.toHaveBeenCalled();
  });
});
