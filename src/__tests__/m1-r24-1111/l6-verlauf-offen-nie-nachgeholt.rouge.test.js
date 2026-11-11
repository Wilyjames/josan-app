// M1.r24 · lot 6 — src/lib/verlauf.js:1322 (verlaufNachholen) et :1284 (verlaufGemerkt)
// ① La file durable `verlauf:offen` n'est rejouée par PERSONNE : `verlaufNachholen` n'a aucun appelant hors
//    bancs (déjà relevé le 30.10 : docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md l.193, « 31 #4 », toujours ouvert).
//    Une ligne de Verlauf dont l'écriture en table est tombée (hors ligne) n'arrive donc jamais.
// ② Et le rejeu lui-même REDÉPOSE chaque ligne : `logEreignis(z.e)` repasse par `verlaufGemerkt`, qui dépose
//    une seconde ligne sous une id de file neuve — la file double à chaque rejeu tombé.
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => {
  // Le banc tourne sans navigateur : un disque minimal, posé AVANT les imports (la file durable y vit).
  const ls = new Map();
  globalThis.localStorage = {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => { ls.set(k, String(v)); },
    removeItem: (k) => { ls.delete(k); }, clear: () => ls.clear(), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  };
  return { tabelle: [], fehler: null, aufrufe: 0 };
});
vi.mock("../../lib/verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    verlaufModus: () => "tables",
    verlaufNurEinfuegen: () => false,
    tabelleAnhaengen: async (ev) => {
      zustand.aufrufe++;
      if (zustand.fehler) throw zustand.fehler;
      for (const e of (Array.isArray(ev) ? ev : [ev])) if (!zustand.tabelle.some((t) => t.id === e.id)) zustand.tabelle.push({ ...e });
      return { neu: 1, bereits: 0 };
    },
  };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { logEreignis, verlaufOffen, verlaufNachholen, setVerlaufAkteur } from "../../lib/verlauf.js";

const netzAus = () => Object.assign(new TypeError("Failed to fetch"), { name: "TypeError" });
const ruhe = async (n = 30) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "Person A", drole: "master" });
  Object.assign(zustand, { tabelle: [], fehler: null, aufrufe: 0 });
  localStorage.removeItem("verlauf:offen");
});

describe("Verlauf · die Warteschlange `verlauf:offen`", () => {
  it("① eine offline gefallene Zeile kommt an, sobald das Netz zurück ist und der Verlauf wieder schreibt", async () => {
    zustand.fehler = netzAus();
    await logEreignis({ domaene: "test", aktion: "offline_geste", akteur: "Person A", id: "l6-offline-1" }).catch(() => {});
    expect(verlaufOffen().map((e) => e.id), "die Zeile liegt im Depot").toEqual(["l6-offline-1"]);

    // Das Netz ist zurück : das Ereignis « online », dann eine neue, erfolgreiche Zeile.
    zustand.fehler = null;
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") window.dispatchEvent(new Event("online"));
    await logEreignis({ domaene: "test", aktion: "online_geste", akteur: "Person A", id: "l6-online-2" });
    await ruhe();

    expect(zustand.tabelle.map((e) => e.id).sort(), "die wartende Zeile ist in der Tabelle angekommen").toEqual(["l6-offline-1", "l6-online-2"]);
    expect(verlaufOffen(), "nichts wartet mehr").toEqual([]);
  });

  it("② ein Nachholen, das wieder fällt, legt die Zeile nicht ein zweites Mal ins Depot", async () => {
    zustand.fehler = netzAus();
    await logEreignis({ domaene: "test", aktion: "offline_geste", akteur: "Person A", id: "l6-offline-1" }).catch(() => {});
    expect(verlaufOffen()).toHaveLength(1);
    await verlaufNachholen().catch(() => {});
    await ruhe();
    await verlaufNachholen().catch(() => {});
    await ruhe();
    expect(verlaufOffen().map((e) => e.id), "eine Geste = eine wartende Zeile").toEqual(["l6-offline-1"]);
  });
});
