// 11.11.2026 · revue du domaine « suche » — SucheKopf : une seconde cible arrivée
// pendant que la première se cherche encore arrête l'ancienne poursuite ; rien ne
// court plus après le démontage. Pas de DOM dans le dépôt : on joue les effets du
// composant à la main (react simulé) sur une fenêtre et un document factices.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const effekte = [];
vi.mock("react", async (orig) => ({ ...(await orig()), useRef: (v) => ({ current: v }), useEffect: (f) => { effekte.push(f); } }));
vi.mock("../../gemeinsam/ModulSuche.jsx", () => ({ default: () => null }));

const { default: SucheKopf } = await import("../SucheKopf.jsx");
const { zielSetzen, ZIEL_EREIGNIS } = await import("../ziel.js");

let hoerer, gesucht;
beforeEach(() => {
  vi.useFakeTimers();
  effekte.length = 0; hoerer = []; gesucht = [];
  globalThis.window = { addEventListener: (n, f) => hoerer.push([n, f]), removeEventListener: (n, f) => { hoerer = hoerer.filter((h) => h[1] !== f); } };
  globalThis.document = { querySelector: (sel) => { gesucht.push(sel); return null; } };   // la ligne n'arrive jamais
});
afterEach(() => { vi.useRealTimers(); delete globalThis.window; delete globalThis.document; });

const montieren = () => { SucheKopf({ modulId: "m", quellen: [], views: ["liste"], view: "liste" }); return effekte.map((f) => f()).filter(Boolean); };

describe("rev-suche-1111 · SucheKopf", () => {
  it("K1 · une seconde cible pendant la recherche de la première : seule la seconde est encore cherchée", () => {
    zielSetzen("liste", "alt");
    const aufraeumen = montieren();
    vi.advanceTimersByTime(200);                              // la poursuite de « alt » tourne
    zielSetzen("liste", "neu");
    hoerer.filter(([n]) => n === ZIEL_EREIGNIS).forEach(([, f]) => f());
    gesucht.length = 0;
    vi.advanceTimersByTime(2000);
    expect(gesucht.some((s) => s.includes('"neu"'))).toBe(true);
    expect(gesucht.filter((s) => s.includes('"alt"'))).toEqual([]);   // avant : « alt » était encore cherchée
    aufraeumen.forEach((f) => f());
  });
  it("K2 · après le démontage, plus aucune recherche ne court", () => {
    zielSetzen("liste", "alt");
    const aufraeumen = montieren();
    vi.advanceTimersByTime(100);
    zielSetzen("liste", "neu");
    hoerer.filter(([n]) => n === ZIEL_EREIGNIS).forEach(([, f]) => f());
    vi.advanceTimersByTime(100);
    aufraeumen.forEach((f) => f());
    gesucht.length = 0;
    vi.advanceTimersByTime(5000);
    expect(gesucht).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });
});
