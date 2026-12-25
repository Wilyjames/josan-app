// ============================================================
//  FAUTE A.l-horsligne (bus 20261111T034849Z-…-h8gd), même bloquant que
//  P100-06 = P070-01, par l'autre bouton : public/boot-wache.js.
//  « Neu laden » de l'écran de démarrage (#boot0, 12 s sans app) désinscrivait
//  TOUS les Service Worker et vidait les caches josan-cockpit-* sans regarder
//  le réseau. Hors ligne / serveur muet, c'est justement le cas où l'écran
//  parle : l'app et le Vorrat hors ligne étaient détruits (page d'erreur du
//  navigateur), et `unregister` faisait perdre l'abonnement Push.
//  Règle (celle de src/lib/hartNeuLaden.js) : hors ligne rien n'est détruit ;
//  sinon registration.update() d'abord, le cache ne part que si un update()
//  a répondu ; le Worker n'est plus jamais désinscrit.
//  Le fichier est un script classique (CSP, pas de module) : on l'exécute
//  dans un bac à sable vm avec une fausse fenêtre.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import vm from "node:vm";

const CODE = fs.readFileSync("public/boot-wache.js", "utf8");

function element(tag) {
  const e = { tag, enfants: [], attrs: {}, ecoute: {}, isConnected: true,
    setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { this.enfants.push(c); c.parentNode = this; return c; },
    removeChild(c) { this.enfants = this.enfants.filter((x) => x !== c); c.parentNode = null; },
    addEventListener(t, fn) { (this.ecoute[t] ||= []).push(fn); }, querySelector() { return null; } };
  return e;
}

function monde({ onLine, update = async () => {}, regs = 1, controller = {} } = {}) {
  const log = { geloescht: [], reload: 0, folge: [], abgemeldet: 0, hoert: {} };
  const minuteries = [];
  const boot = element("div"); let uhr = 0, takt = null;   // 25.12.2026 : le bouton « Erneut versuchen » vient d'un battement (hors ligne 4 s, sinon une minute)
  const fenster = {
    location: { reload: () => { log.reload++; log.folge.push("reload"); } },
    Date: { now: () => uhr }, setInterval: (fn) => { takt = fn; return 1; }, clearInterval() {},
    setTimeout: (fn, ms) => { minuteries.push({ fn, ms }); return minuteries.length; },
    addEventListener: (t, fn) => { (log.hoert[t] ||= []).push(fn); },
    document: { getElementById: (id) => (id === "boot0" ? boot : null), createElement: element },
    navigator: { onLine, serviceWorker: { controller, getRegistrations: async () => Array.from({ length: regs }, () => ({
      update: async () => { log.folge.push("update"); return update(); },
      unregister: async () => { log.abgemeldet++; log.folge.push("unregister"); return true; },
    })) } },
    caches: { keys: async () => ["josan-cockpit-v2", "josan-cockpit-v2-daten", "fremd"], delete: async (k) => { log.geloescht.push(k); log.folge.push("delete"); return true; } },
    Promise,
  };
  fenster.window = fenster;
  vm.runInNewContext(CODE, fenster);
  for (const t of [0, 3000, 61_000]) { uhr = t; takt(); }
  const knopf = boot.enfants[0].enfants.find((c) => c.tag === "button");
  const klick = () => knopf.ecoute.click.forEach((fn) => fn());
  return { fenster, log, klick, minuteries };
}
const ruhe = () => new Promise((r) => setTimeout(r, 15));
const netzTot = async () => { throw new TypeError("Failed to update a ServiceWorker: An unknown error occurred when fetching the script."); };

describe("boot-wache « Neu laden » : jamais de Worker désinscrit, cache seulement avec la preuve du réseau", () => {
  it("le réseau répond : update() AVANT l'effacement, ni unregister ni cache étranger, UN rechargement", async () => {
    const { log, klick } = monde({ onLine: true });
    klick(); await ruhe();
    expect(log.abgemeldet, "unregister = abonnement Push perdu").toBe(0);
    expect(log.folge).toEqual(["update", "delete", "delete", "reload"]);
    expect(log.geloescht.sort()).toEqual(["josan-cockpit-v2", "josan-cockpit-v2-daten"]);
  });
  it("onLine dit vrai mais le serveur est muet (update() refuse) : rien d'effacé, un rechargement", async () => {
    const { log, klick } = monde({ onLine: true, update: netzTot });
    klick(); await ruhe();
    expect(log.geloescht, "sans preuve du réseau, le cache est la seule copie de l'app").toEqual([]);
    expect(log.abgemeldet).toBe(0);
    expect(log.reload).toBe(1);
  });
  it("hors ligne, un Worker tient la page : rien d'effacé, on ne questionne pas le serveur, UN rechargement", async () => {
    const { log, klick } = monde({ onLine: false });
    klick(); await ruhe();
    expect(log.folge).toEqual(["reload"]);
  });
  it("hors ligne sans Worker qui tient la page : pas de rechargement dans le vide, on attend `online` (une seule écoute)", async () => {
    const { fenster, log, klick } = monde({ onLine: false, controller: null });
    klick(); klick(); await ruhe();
    expect(log.reload).toBe(0);
    expect(log.geloescht).toEqual([]);
    expect((log.hoert.online || []).length).toBe(1);
    fenster.navigator.onLine = true;
    log.hoert.online[0](); await ruhe();
    expect(log.reload).toBe(1);
    expect(log.geloescht.length).toBe(2);
    expect(log.abgemeldet).toBe(0);
  });
  it("aucun Worker inscrit : le cache part, un rechargement", async () => {
    const { log, klick } = monde({ onLine: true, regs: 0 });
    klick(); await ruhe();
    expect(log.geloescht.length).toBe(2);
    expect(log.reload).toBe(1);
  });
  it("le navigateur pend : la minuterie de 2,5 s recharge une seule fois", async () => {
    const { log, klick, minuteries } = monde({ onLine: true, update: () => new Promise(() => {}) });
    klick();
    const frist = minuteries.find((m) => m.ms === 2500);
    expect(frist).toBeTruthy();
    frist.fn(); await ruhe();
    expect(log.reload).toBe(1);
    expect(log.geloescht).toEqual([]);
  });
});
