// ============================================================
//  perf-0311 (03.11.2026) — LA CARTE PAS ENCORE LUE N'EST PAS « kv ».
//
//  Mesuré en Prod (lecture seule) : sous read_from["verlauf:kv"] = "aus"
//  (31.10, 23:50Z), des CLIENTS écrivaient encore state:eventlog et ses
//  tranches d'archive (01.11, 02.11, 03.11 09:27Z). Cause : avant la première
//  réponse de app_config, `modusFuer` rend « kv » et `logEreignis` partait au
//  KV entier. Ici : sans carte, la dernière carte lue ; sinon la table d'abord,
//  le KV en repli ; aucun événement
//  perdu ; une tranche ne se réécrit que si elle change. Fixtures inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const z = vi.hoisted(() => ({ modus: "kv", aussteht: false, karte: null, tabelle: [], tabFehler: null,
  kv: new Map(), sets: [] }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    DEMO: false,
    istTeamModus: () => true,
    sGet: async (k, d) => (z.kv.has(k) ? JSON.parse(JSON.stringify(z.kv.get(k))) : d),
    sSet: async (k, v) => { z.sets.push(k); z.kv.set(k, JSON.parse(JSON.stringify(v))); },
    sSeriell: async (_k, fn) => fn(),
    frischGelesen: () => true,
    sGetPraefix: async (p) => ({ zeilen: [...z.kv.entries()].filter(([k]) => k.startsWith(p)).map(([key, wert]) => ({ key, wert })), abgeschnitten: false }),
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    konfigAusstehend: () => z.aussteht,
    konfigZuletzt: () => z.karte,
    verlaufKvAus: () => false,
    schreibZeile: () => false,
  };
});
vi.mock("../../lib/verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    verlaufModus: () => z.modus,
    verlaufNurEinfuegen: () => false,
    tabelleAnhaengen: async (ev) => {
      if (z.tabFehler) throw z.tabFehler;
      for (const e of Array.isArray(ev) ? ev : [ev]) if (!z.tabelle.some((t) => t.id === e.id)) z.tabelle.push(e);
      return { neu: 1, bereits: 0 };
    },
  };
});

import { logEreignis, setVerlaufAkteur, EVENTLOG_KEY, liveTagKey } from "../../lib/verlauf.js";

const kvVerlauf = () => z.sets.filter((k) => k.startsWith("state:eventlog"));
const gestern = () => new Date(Date.now() - 86400000).toISOString();

beforeEach(() => {
  setVerlaufAkteur(null);
  Object.assign(z, { modus: "kv", aussteht: false, karte: null, tabelle: [], tabFehler: null, kv: new Map(), sets: [] });
  try { localStorage.removeItem("verlauf:offen"); } catch { /* sans disque */ }
});

describe("perf-0311 · la trace du démarrage n'écrit plus le KV du journal", () => {
  it("① carte pas encore lue, aucune carte connue : la ligne part à la table SEULE, sans attendre", async () => {
    z.aussteht = true;
    const ev = await logEreignis({ domaene: "test", aktion: "start", akteur: "X" });
    expect(z.tabelle.map((e) => e.id)).toEqual([ev.id]);
    expect(kvVerlauf(), "aucune clé state:eventlog* écrite").toEqual([]);
  });

  it("② relecture tombée, dernière carte « dual » + verlauf:kv = aus (Prod au 03.11) : la table seule", async () => {
    z.aussteht = true; z.karte = { verlauf: "dual", "verlauf:kv": "aus" };
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(z.tabelle).toHaveLength(1);
    expect(kvVerlauf()).toEqual([]);
  });

  it("③ dernière carte « tables » : la table seule ; un refus (hors porte absente) reste dans la file, PAS au KV", async () => {
    z.aussteht = true; z.karte = { verlauf: "tables" };
    z.tabFehler = Object.assign(new Error("refus"), { cause: { code: "42501" } });
    await expect(logEreignis({ domaene: "test", aktion: "a", akteur: "X" })).rejects.toThrow();
    expect(kvVerlauf()).toEqual([]);
  });

  it("④ aucune carte ET table refusée : le KV en repli — l'événement n'est pas perdu", async () => {
    z.aussteht = true; z.tabFehler = Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(z.kv.get(EVENTLOG_KEY).map((e) => e.id)).toEqual([ev.id]);
  });

  it("⑤ dernière carte « dual » sans interrupteur : le chemin dual d'avant (KV + table)", async () => {
    z.aussteht = true; z.karte = { verlauf: "dual" };
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect(z.kv.get(EVENTLOG_KEY).map((e) => e.id)).toEqual([ev.id]);
    expect(z.tabelle.map((e) => e.id)).toEqual([ev.id]);
  });

  it("⑥ cent traces au démarrage sans carte : cent lignes, toutes en table, zéro écriture KV", async () => {
    z.aussteht = true;
    const evs = await Promise.all(Array.from({ length: 100 }, (_, i) => logEreignis({ domaene: "test", aktion: "a" + i, akteur: "X" })));
    expect(new Set(z.tabelle.map((e) => e.id))).toEqual(new Set(evs.map((e) => e.id)));
    expect(kvVerlauf()).toEqual([]);
  });

  it("⑦ carte LUE « kv » (aucune lecture en attente) : le KV comme avant", async () => {
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(z.kv.get(EVENTLOG_KEY).map((e) => e.id)).toEqual([ev.id]);
    expect(z.tabelle).toEqual([]);
  });

  it("⑧ carte « tables » lue : ni KV, une ligne en table", async () => {
    z.modus = "tables";
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(kvVerlauf()).toEqual([]);
    expect(z.tabelle).toHaveLength(1);
  });
});

describe("perf-0311 · une tranche ne se réécrit que si elle change", () => {
  it("⑨ rotation du jour : la tranche d'hier porte déjà ces entrées → elle n'est PAS réécrite, rien n'est perdu", async () => {
    const alt = [{ id: "g1", ts: gestern(), domaene: "t", aktion: "x" }, { id: "g2", ts: gestern(), domaene: "t", aktion: "y" }];
    const k = liveTagKey(alt[0].ts);
    z.kv.set(EVENTLOG_KEY, alt);
    z.kv.set(k, alt);   // une rotation précédente a écrit la tranche, puis s'est interrompue
    const ev = await logEreignis({ domaene: "test", aktion: "neu", akteur: "X" });
    expect(z.sets).not.toContain(k);
    expect(z.kv.get(k).map((e) => e.id)).toEqual(["g1", "g2"]);
    expect(z.kv.get(EVENTLOG_KEY).map((e) => e.id)).toEqual([ev.id]);
  });

  it("⑩ rotation du jour, tranche partielle : seules les entrées absentes s'ajoutent, une fois", async () => {
    const alt = [{ id: "h1", ts: gestern(), domaene: "t", aktion: "x" }, { id: "h2", ts: gestern(), domaene: "t", aktion: "y" }];
    const k = liveTagKey(alt[0].ts);
    z.kv.set(EVENTLOG_KEY, alt);
    z.kv.set(k, [alt[0]]);
    await logEreignis({ domaene: "test", aktion: "neu", akteur: "X" });
    expect(z.kv.get(k).map((e) => e.id)).toEqual(["h1", "h2"]);
  });
});
