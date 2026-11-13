// 13.11.2026 · MAJ-OUVERTURE — « un update doit directement toucher l'app ».
// Beim Start / bei der Rückkehr lädt eine veraltete Seite SOFORT neu, wenn nur die Hand
// (kein Feld, kein Entwurf, keine Kamera) da war ; mit echter Arbeit wartet sie wie bisher.
import { describe, it, expect, vi, beforeEach } from "vitest";

const zustand = { hand: true, arbeit: false };
vi.mock("../modules/pwa/neue-version.js", () => ({
  saisieLaeuftIrgendwo: (_d, o) => (o && o.ohneHand ? zustand.arbeit : zustand.hand || zustand.arbeit),
}));
const neu = vi.fn();
vi.mock("../lib/hartNeuLaden.js", () => ({ hartNeuLaden: (...a) => neu(...a) }));
vi.mock("../modules/pwa/updateHinweis.js", () => ({ vorNeuladenMerken: () => {} }));

const { installiereVersionswache } = await import("../lib/versionsWache.js");

function fenster({ online = true } = {}) {
  const hoerer = { doc: {}, win: {} };
  const document = {
    visibilityState: "visible",
    querySelectorAll: () => [{ getAttribute: () => "/assets/index-ALT.js" }],
    addEventListener: (t, f) => { hoerer.doc[t] = f; }, removeEventListener: () => {},
  };
  const speicher = new Map();
  return {
    hoerer, document,
    navigator: { onLine: online },
    sessionStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v) },
    fetch: async () => ({ ok: true, text: async () => '<script type="module" src="/assets/index-NEU.js"></script>' }),
    setInterval: () => 1, clearInterval: () => {},
    addEventListener: (t, f) => { hoerer.win[t] = f; }, removeEventListener: () => {},
  };
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("13.11 · MAJ-OUVERTURE — die neue Fassung beim Öffnen sofort", () => {
  beforeEach(() => { neu.mockClear(); zustand.hand = true; zustand.arbeit = false; });

  it("Start mit veralteter Seite, nur die Hand war da : sofort neu laden", async () => {
    const stopp = installiereVersionswache({ fenster: fenster() });
    await ruhe(); await ruhe();
    expect(neu).toHaveBeenCalledTimes(1);
    stopp();
  });

  it("echte Arbeit (Feld/Entwurf/Kamera) : NICHT sofort — warten wie bisher", async () => {
    zustand.arbeit = true;
    const stopp = installiereVersionswache({ fenster: fenster() });
    await ruhe(); await ruhe();
    expect(neu).not.toHaveBeenCalled();
    stopp();
  });

  it("schon als veraltet erkannt, Arbeit vorbei, Rückkehr in die App : sofort", async () => {
    zustand.arbeit = true;
    const f = fenster();
    const stopp = installiereVersionswache({ fenster: f });
    await ruhe(); await ruhe();
    expect(neu).not.toHaveBeenCalled();
    zustand.arbeit = false;          // die Hand ist noch « gerade da » (zustand.hand) — sie hält hier nicht
    f.hoerer.doc.visibilitychange();
    await ruhe();
    expect(neu).toHaveBeenCalledTimes(1);
    stopp();
  });

  it("Rückkehr aus dem bfcache (pageshow persisted) prüft frisch", async () => {
    zustand.arbeit = true;
    const f = fenster();
    const stopp = installiereVersionswache({ fenster: f });
    await ruhe(); await ruhe();
    zustand.arbeit = false;
    f.hoerer.win.pageshow({ persisted: true });
    await ruhe();
    expect(neu).toHaveBeenCalledTimes(1);
    stopp();
  });

  it("hors ligne : rien", async () => {
    const f = fenster({ online: false });
    f.fetch = async () => { throw new Error("offline"); };
    const stopp = installiereVersionswache({ fenster: f });
    await ruhe(); await ruhe();
    expect(neu).not.toHaveBeenCalled();
    stopp();
  });
});
