// ============================================================
//  P15 (audit Welle 2, 26.10.2026) — LE JOURNAL DANS SA TABLE, CÔTÉ CLIENT.
//
//  Les portes serveur (verlauf_anhaengen / verlauf_seite) sont éprouvées sous
//  PGlite dans scripts/db-test.mjs (section P15). Ici : le CHEMIN du client
//  selon read_from.verlauf — 'kv' inchangé, 'dual' KV + table, 'tables'
//  table avec repli au KV — et la lecture unie, sans doublon, chaque entrée
//  dans une seule des deux listes.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ modus: "kv", tabelle: [], anhaengenFehler: null, aufrufe: [] }));
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    verlaufModus: () => zustand.modus,
    tabelleAnhaengen: async (ev) => {
      zustand.aufrufe.push(ev);
      if (zustand.anhaengenFehler) throw zustand.anhaengenFehler;
      const liste = Array.isArray(ev) ? ev : [ev];
      let neu = 0;
      for (const e of liste) if (!zustand.tabelle.some((t) => t.id === e.id)) { zustand.tabelle.push({ ...e }); neu++; }
      return { neu, bereits: liste.length - neu };
    },
    tabelleLesen: async ({ von = null, bis = null } = {}) => ({
      eintraege: zustand.tabelle.filter((e) => (!von || e.ts >= von) && (!bis || e.ts < bis))
        .sort((a, b) => b.ts.localeCompare(a.ts)),
      abgeschnitten: false,
    }),
  };
});

import { MEM, setDemo, sSet } from "../storage.js";
import { logEreignis, verlaufListe, verlaufArchiv, setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY } from "../verlauf.js";
import { vereinigen, eintragAusZeile, zeileAusEintrag, liveGrenze } from "../verlaufTabelle.js";

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  Object.assign(zustand, { modus: "kv", tabelle: [], anhaengenFehler: null, aufrufe: [] });
});

const vorTagen = (n) => new Date(Date.now() - n * 86400000).toISOString();

describe("P15 · l'écriture selon read_from.verlauf", () => {
  it("'kv' : rien ne part à la table", async () => {
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(zustand.aufrufe).toHaveLength(0);
    expect(await verlaufListe("test")).toHaveLength(1);
  });

  it("'dual' : le KV d'abord, puis la MÊME entrée (même id) à la table", async () => {
    zustand.modus = "dual";
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect(zustand.aufrufe.map((e) => e.id)).toEqual([ev.id]);
    expect(await verlaufListe("test"), "lecture d'avant, une fois").toHaveLength(1);
  });

  it("'dual' : une table qui refuse ne fait rien échouer", async () => {
    zustand.modus = "dual";
    zustand.anhaengenFehler = new Error("réseau");
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(ev.aktion).toBe("a");
    expect(await verlaufListe("test")).toHaveLength(1);
  });

  it("'tables' : la table seule — le KV du journal n'est plus écrit", async () => {
    zustand.modus = "tables";
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(zustand.tabelle).toHaveLength(1);
    expect(MEM[EVENTLOG_KEY] ?? MEM["demo:" + EVENTLOG_KEY]).toBeUndefined();
    expect(await verlaufListe("test")).toHaveLength(1);
  });

  it("'tables' : la table refuse → l'entrée part au KV (rien ne se perd)", async () => {
    zustand.modus = "tables";
    zustand.anhaengenFehler = new Error("42501");
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(zustand.tabelle).toHaveLength(0);
    expect(await verlaufListe("test")).toHaveLength(1);
  });

  it("le rejeu de la file garde l'id et l'heure (idempotence en table)", async () => {
    zustand.modus = "tables";
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X", id: "rejeu-1", ts: "2026-10-20T08:00:00.000Z" });
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X", id: "rejeu-1", ts: "2026-10-20T08:00:00.000Z" });
    expect(ev.id).toBe("rejeu-1");
    expect(zustand.tabelle).toHaveLength(1);
  });
});

describe("P15 · la lecture unie en 'tables'", () => {
  it("trois sources, aucun doublon, chaque entrée dans UNE liste", async () => {
    zustand.modus = "tables";
    const jung = { id: "j1", ts: vorTagen(1), domaene: "test", aktion: "jung", akteur: "A" };
    const alt = { id: "a1", ts: vorTagen(30), domaene: "test", aktion: "alt", akteur: "A" };
    const altImLive = { id: "a2", ts: vorTagen(20), domaene: "test", aktion: "alt_live", akteur: "A" };
    await sSet(EVENTLOG_KEY, [altImLive, jung]);           // fenêtre vive du KV (figée)
    await sSet(EVENTLOG_ARCHIV_KEY, [alt]);                // archive du KV
    zustand.tabelle.push({ ...jung }, { ...alt }, { id: "t1", ts: vorTagen(2), domaene: "test", aktion: "neu", akteur: "B" });
    const live = await verlaufListe("test");
    const archiv = await verlaufArchiv("test");
    expect(live.map((e) => e.id).sort()).toEqual(["j1", "t1"]);
    expect(archiv.map((e) => e.id).sort()).toEqual(["a1", "a2"]);
    const alle = [...live, ...archiv].map((e) => e.id);
    expect(new Set(alle).size, "aucune entrée deux fois").toBe(alle.length);
  });

  it("'dual' lit comme avant (le KV est encore complet)", async () => {
    zustand.modus = "dual";
    await sSet(EVENTLOG_KEY, [{ id: "k1", ts: vorTagen(1), domaene: "test", aktion: "x", akteur: "A" }]);
    zustand.tabelle.push({ id: "nur-tabelle", ts: vorTagen(1), domaene: "test", aktion: "y", akteur: "A" });
    expect((await verlaufListe("test")).map((e) => e.id)).toEqual(["k1"]);
  });
});

describe("P15 · les formes", () => {
  it("vereinigen : l'id fait foi, le plus récent d'abord", () => {
    const kv = [{ id: "a", ts: "2026-10-03" }, { id: "b", ts: "2026-10-01" }];
    const tab = [{ id: "c", ts: "2026-10-02" }, { id: "a", ts: "2026-10-03" }];
    expect(vereinigen(kv, tab).map((e) => e.id)).toEqual(["a", "c", "b"]);
  });

  it("aller-retour entrée → ligne → entrée sans perte des champs du cahier", () => {
    const ev = { id: "x1", ts: "2026-10-26T10:00:00.000Z", domaene: "material", aktion: "status_geaendert",
      akteur: "Lagerchef", rolle: "materialwirtschaft", ref: "KW1|0", vorher: "a", nachher: "b",
      grund: "Lieferung", dateien: ["f-77"], details: { n: 1 }, demo: false };
    const z = { ...zeileAusEintrag(ev), server_id: 7 };
    const zurueck = eintragAusZeile(z);
    expect(zurueck).toEqual(ev);
    expect(zurueck._server.id).toBe(7);
  });

  it("la frontière fenêtre/archive est à LIVE_TAGE jours", () => {
    const g = liveGrenze(Date.parse("2026-10-26T00:00:00.000Z"));
    expect(g).toBe("2026-10-12T00:00:00.000Z");
  });
});
