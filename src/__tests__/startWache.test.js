// 05.11.2026 · URGENT — « JOSAN COCKPIT · wird geladen » sans fin après une
// déconnexion survenue app fermée (Inhaber, Brave, /lage). lib/startWache.js.
// Le banc fait NE JAMAIS RÉPONDRE la reprise de session, la lecture du profil
// et les lectures de démarrage : l'écran doit sortir de l'attente, sans boucle.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { START_WACHE_MS, sitzungAbgelaufen, startWacheEntscheid, bootSichtbar, hilfeZeigen } from "../lib/startWache.js";
import { profilWartefrist, profilNotausgang } from "../lib/profil-laden.js";

// Un document minimal (le banc tourne sans DOM) : l'écran de démarrage de
// l'app est un drapeau, les éléments posés par la garde une liste.
function fauxDocument() {
  const d = { boot: false, kinder: [] };
  const element = () => {
    const el = { attrs: {}, kinder: [], parentNode: null, klicks: [], textContent: "", type: "",
      setAttribute(k, v) { el.attrs[k] = v; }, appendChild(c) { c.parentNode = el; el.kinder.push(c); return c; },
      removeChild(c) { el.kinder = el.kinder.filter((x) => x !== c); c.parentNode = null; },
      addEventListener(_n, f) { el.klicks.push(f); }, click() { el.klicks.forEach((f) => f()); } };
    return el;
  };
  d.body = element();
  d.createElement = () => element();
  d.querySelector = (sel) => {
    if (sel === ".boot .boot-c") return d.boot ? {} : null;
    if (sel === "#boot0") return null;
    if (sel === "[data-anker='start.wache']") return d.body.kinder.find((k) => k.attrs["data-anker"] === "start.wache") || null;
    return null;
  };
  return d;
}
let document = fauxDocument();
afterEach(() => { document = fauxDocument(); vi.useRealTimers(); });
const appBoot = () => { document.boot = true; };

describe("startWache · décision pure", () => {
  it("le jeton échu se reconnaît", () => {
    expect(sitzungAbgelaufen({ expires_at: 100 }, 101_000)).toBe(true);
    expect(sitzungAbgelaufen({ expires_at: 200 }, 101_000)).toBe(false);
    expect(sitzungAbgelaufen(null)).toBe(false);
  });
  it("écran parti → rien ; session incertaine → la porte ; session confirmée → l'aide", () => {
    expect(startWacheEntscheid({ bootSichtbar: false, durchNotausgang: true })).toBe("ok");
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true })).toBe("anmelden");
    expect(startWacheEntscheid({ bootSichtbar: true, abgelaufen: true })).toBe("anmelden");
    expect(startWacheEntscheid({ bootSichtbar: true })).toBe("hilfe");
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, schonEntschieden: true })).toBe("ok");
  });
  it("la garde est courte : quelques secondes", () => {
    expect(START_WACHE_MS).toBeLessThanOrEqual(10_000);
    expect(profilWartefrist({ online: true }) + START_WACHE_MS).toBeLessThanOrEqual(20_000);
  });
  it("l'écran de démarrage se lit au DOM, sans l'écrire", () => {
    expect(bootSichtbar(document)).toBe(false);
    appBoot();
    expect(bootSichtbar(document)).toBe(true);
  });
});

describe("startWache · tout se tait : reprise de session, profil, lectures de démarrage", () => {
  // La chaîne, rejouée avec une horloge : la lecture du profil ne répond pas
  // (veilleur S57 : la mémoire de l'appareil entre), l'app monte et attend ses
  // lectures pour toujours. La garde doit ramener au formulaire, UNE fois, et
  // effacer ce qui ferait recommencer le tunnel au rechargement.
  function simuliere({ gemerktesProfil = { role: "disposition" }, ladungen = 3 }) {
    vi.useFakeTimers();
    const geraet = { token: "alt", profil: gemerktesProfil };
    const bilan = { zurAnmeldung: 0, reloads: 0, ecrans: [] };
    for (let i = 0; i < ladungen; i++) {
      // ① la session vient de l'appareil (jamais de réponse du serveur)
      if (!geraet.token) { bilan.ecrans.push("anmeldung"); continue; }
      // ② le profil ne répond pas ; le veilleur tranche à l'échéance
      vi.advanceTimersByTime(profilWartefrist({ online: true }));
      if (profilNotausgang({ gemerkt: geraet.profil }) !== "offline_weiter") { bilan.ecrans.push("netz"); continue; }
      // ③ l'app monte et attend pour toujours
      appBoot();
      let entschieden = false;
      setTimeout(() => {
        const u = startWacheEntscheid({ bootSichtbar: bootSichtbar(document), durchNotausgang: true, schonEntschieden: entschieden });
        if (u === "anmelden") { entschieden = true; bilan.zurAnmeldung++; geraet.token = null; geraet.profil = null; document.boot = false; }
      }, START_WACHE_MS);
      vi.advanceTimersByTime(START_WACHE_MS * 10);   // longtemps après : une seule décision
      bilan.ecrans.push(bootSichtbar(document) ? "boot" : "anmeldung");
      // ④ la personne recharge (ou la Versionswache) : nouveau tour
    }
    return bilan;
  }
  it("la porte au bout de la garde, puis la porte à chaque rechargement — jamais le tunnel deux fois", () => {
    const b = simuliere({ ladungen: 5 });
    expect(b.ecrans).toEqual(["anmeldung", "anmeldung", "anmeldung", "anmeldung", "anmeldung"]);
    expect(b.zurAnmeldung).toBe(1);
    expect(b.reloads).toBe(0);
  });
  it("sans mémoire de l'appareil : l'écran réseau (qui a son bouton), jamais l'attente", () => {
    const b = simuliere({ gemerktesProfil: null, ladungen: 2 });
    expect(b.ecrans).toEqual(["netz", "netz"]);
  });
});

describe("startWache · l'aide quand la session est confirmée", () => {
  it("offre « Abmelden », se pose une fois, part avec l'écran de démarrage", () => {
    vi.useFakeTimers();
    appBoot();
    const ab = vi.fn();
    const weg = hilfeZeigen(document, { onAbmelden: ab });
    hilfeZeigen(document, { onAbmelden: ab });
    expect(document.body.kinder.length).toBe(1);
    document.querySelector("[data-anker='start.wache']").kinder[1].click();
    expect(ab).toHaveBeenCalledTimes(1);
    document.boot = false;
    vi.advanceTimersByTime(1500);
    expect(document.querySelector("[data-anker='start.wache']")).toBe(null);
    weg();
  });
});

describe("startWache · branchement dans AuthGate", () => {
  const a = readFileSync(resolve(__dirname, "..", "AuthGate.jsx"), "utf8");
  it("le crochet est posé, avec la sortie vers la porte qui efface session locale et mémoire du tunnel", () => {
    const zeile = a.split("\n").find((l) => l.includes("useStartWache({")) || "";
    expect(zeile).toMatch(/aktiv: !!\(session && profile && zustand === "ok"\)/);
    expect(zeile).toMatch(/sitzungOertlichSchliessen\(\); profilVergessen\(\); weltVergessen\(\);/);
    expect(zeile).toMatch(/startseiteBeiAbmeldung\(\); setInfo\(tt\(START_WACHE_TEXT\)\)/);
    expect(zeile).not.toMatch(/reload/);
  });
  it("le veilleur S57 signale l'entrée par la mémoire de l'appareil", () => {
    expect(a).toMatch(/durchDenNotausgang = true; notausgangRef\.current = true;/);
  });
});
