// ROUGE VOULU : PR-off-f-03 — le bouton « Neu laden » de l'écran de démarrage (public/boot-wache.js:14-27) désinscrit le service worker et vide les caches josan-cockpit-* MÊME hors ligne : l'app disparaît de l'appareil jusqu'au retour du réseau — à verdir par la garde nommée dans docs/PROFILS-1111/off-f.md (la même que P070-01 a reçue dans src/lib/hartNeuLaden.js:32)
// ============================================================
//  PROFILS 1111 · off-f — 11.11.2026.
//  Mesuré au navigateur (scripts/profils-1111/off-f-sonde.mjs, PR-off-f-03) :
//  hors ligne, écran « Die App startet nicht … » → « Neu laden » → 51 fichiers
//  du cache effacés, un onglet neuf rend ERR_INTERNET_DISCONNECTED.
//  Ce banc exécute le fichier LIVRÉ dans une fenêtre feinte.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "public/boot-wache.js"), "utf8");

function fenster({ onLine }) {
  const spur = { abgemeldet: 0, geloescht: [], neuGeladen: 0 };
  const knoten = (tag) => ({ tag, kinder: [], attr: {}, hoerer: {}, setAttribute(k, v) { this.attr[k] = v; }, appendChild(k) { this.kinder.push(k); },
    addEventListener(n, f) { this.hoerer[n] = f; }, querySelector: () => null });
  const boot = { ...knoten("div"), isConnected: true };
  const document = { getElementById: (id) => (id === "boot0" ? boot : null), createElement: knoten };
  const navigator = { onLine, serviceWorker: { getRegistrations: async () => [{ unregister: async () => { spur.abgemeldet++; return true; } }] } };
  const caches = { keys: async () => ["josan-cockpit-v2"], delete: async (k) => { spur.geloescht.push(k); return true; } };
  const location = { reload: () => { spur.neuGeladen++; } };
  const window = { caches };
  new Function("window", "document", "navigator", "caches", "location", QUELLE)(window, document, navigator, caches, location);
  const knopf = () => { const box = boot.kinder.find((k) => k.attr["data-anker"] === "boot.wache"); return box && box.kinder.find((k) => k.tag === "button"); };
  return { spur, knopf };
}

afterEach(() => { vi.useRealTimers(); });

async function klick(onLine) {
  vi.useFakeTimers();
  const f = fenster({ onLine });
  await vi.advanceTimersByTimeAsync(12500);   // la garde parle après 12 s sans app
  const k = f.knopf();
  expect(k, "le bouton « Neu laden » de la garde").toBeTruthy();
  k.hoerer.click();
  await vi.advanceTimersByTimeAsync(3000);
  return f.spur;
}

describe("PR-off-f-03 · « Neu laden » de l'écran de démarrage, hors ligne", () => {
  it("témoin : en ligne, le worker et les caches sont remis à neuf, puis la page recharge", async () => {
    const s = await klick(true);
    expect(s.abgemeldet).toBe(1);
    expect(s.geloescht).toEqual(["josan-cockpit-v2"]);
    expect(s.neuGeladen).toBeGreaterThan(0);
  });
  it("hors ligne : rien n'est effacé (le cache est la seule copie de l'app), la page recharge seulement", async () => {
    const s = await klick(false);
    expect(s.neuGeladen).toBeGreaterThan(0);
    expect(s.geloescht).toEqual([]);
    expect(s.abgemeldet).toBe(0);
  });
});
