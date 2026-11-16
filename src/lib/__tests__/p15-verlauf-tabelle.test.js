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

const zustand = vi.hoisted(() => ({ modus: "kv", tabelle: [], anhaengenFehler: null, aufrufe: [], leseFehler: null, kvGelesen: [] }));
// r35 (Entscheid a) : chaque lecture du KV du journal est NOTÉE — en 'tables'
// il ne doit plus y en avoir une seule (la ligne de lecture de state:eventlog*
// s'arme après la bascule ; un lecteur qui y tiendrait serait coupé).
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  const merk = (k) => { if (String(k).startsWith("state:eventlog")) zustand.kvGelesen.push(String(k)); };
  return {
    ...echt,
    sGet: (k, ...r) => { merk(k); return echt.sGet(k, ...r); },
    sGetPraefix: (k, ...r) => { merk(k); return echt.sGetPraefix(k, ...r); },
    sGetBereich: (k, ...r) => { merk(k); return echt.sGetBereich(k, ...r); },
    sGetPraefixMit: (k, ...r) => { merk(k); return echt.sGetPraefixMit(k, ...r); },
  };
});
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
    tabelleLesen: async ({ von = null, bis = null } = {}) => { if (zustand.leseFehler) throw zustand.leseFehler; return {
      eintraege: zustand.tabelle.filter((e) => (!von || e.ts >= von) && (!bis || e.ts < bis))
        .sort((a, b) => b.ts.localeCompare(a.ts)),
      abgeschnitten: false,
    }; },
  };
});

import { MEM, setDemo, sSet } from "../storage.js";
import { logEreignis, verlaufListe, verlaufArchiv, setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY,
  verlaufOffen, zugriffVerweigert, zugriffSchluessel, verlaufArchivGezielt } from "../verlauf.js";
import { vereinigen, eintragAusZeile, zeileAusEintrag, liveGrenze, zugriffId, tabelleFehlt } from "../verlaufTabelle.js";

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  Object.assign(zustand, { modus: "kv", tabelle: [], anhaengenFehler: null, aufrufe: [], leseFehler: null, kvGelesen: [] });
  try { localStorage.removeItem("verlauf:offen"); } catch { /* sans disque */ }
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

  // r35 (27.10.2026, Entscheid a) : avant, un refus de la table retombait au
  // KV — une relecture ENTIÈRE de state:eventlog, que la ligne de lecture
  // armée refuse à un profil sans le menu Verlauf. Le refus lève désormais et
  // l'entrée reste dans la file hors ligne (rien ne se perd, rien ne se relit).
  it("'tables' : la table refuse → l'entrée reste dans la file, le KV n'est ni lu ni écrit", async () => {
    zustand.modus = "tables";
    zustand.anhaengenFehler = Object.assign(new Error("refus"), { cause: { code: "42501" } });
    const disk = new Map();   // la file hors ligne vit sur le disque du poste
    vi.stubGlobal("localStorage", { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v)), removeItem: (k) => disk.delete(k) });
    await expect(logEreignis({ domaene: "test", aktion: "a", akteur: "X" })).rejects.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(zustand.tabelle).toHaveLength(0);
    expect(MEM[EVENTLOG_KEY] ?? MEM["demo:" + EVENTLOG_KEY]).toBeUndefined();
    expect(zustand.kvGelesen, "aucune lecture du KV du journal").toEqual([]);
    expect(verlaufOffen().map((e) => e.aktion), "l'entrée attend son rejeu").toEqual(["a"]);
    vi.unstubAllGlobals();
  });

  it("'tables' : la porte du journal MANQUE (client plus neuf que la base) → le KV, comme avant", async () => {
    zustand.modus = "tables";
    zustand.anhaengenFehler = Object.assign(new Error("absent"), { cause: { code: "PGRST202" } });
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(ev.aktion).toBe("a");
    expect((MEM[EVENTLOG_KEY] ?? MEM["demo:" + EVENTLOG_KEY] ?? []).map((e) => e.id)).toEqual([ev.id]);
  });

  it("tabelleFehlt : seule une porte absente compte, jamais un refus de droit ou de forme", () => {
    const f = (code) => tabelleFehlt(Object.assign(new Error(code), { cause: { code } }));
    expect([f("PGRST202"), f("42883"), f("42501"), f("22023"), f("")]).toEqual([true, true, false, false, false]);
  });

  it("le rejeu de la file garde l'id et l'heure (idempotence en table)", async () => {
    zustand.modus = "tables";
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X", id: "rejeu-1", ts: "2026-10-20T08:00:00.000Z" });
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X", id: "rejeu-1", ts: "2026-10-20T08:00:00.000Z" });
    expect(ev.id).toBe("rejeu-1");
    expect(zustand.tabelle).toHaveLength(1);
  });
});

describe("P15 · la lecture en 'tables' (r35 : la table seule)", () => {
  // r35 (27.10.2026, Entscheid a) : avant, la table était UNIE au KV figé
  // (trois sources). La reprise `verlauf_uebernahme_aus_kv` copie le KV dans la
  // table AVANT la bascule (docs/BETRIEB-VERLAUF-TABELLE.md) ; le client ne
  // relit donc plus le KV, et ce qui n'est QUE dans le KV ne se montre plus.
  it("la table seule, chaque entrée dans UNE liste, aucune lecture du KV", async () => {
    zustand.modus = "tables";
    const jung = { id: "j1", ts: vorTagen(1), domaene: "test", aktion: "jung", akteur: "A" };
    const alt = { id: "a1", ts: vorTagen(30), domaene: "test", aktion: "alt", akteur: "A" };
    const nurKv = { id: "k-seul", ts: vorTagen(20), domaene: "test", aktion: "alt_live", akteur: "A" };
    await sSet(EVENTLOG_KEY, [nurKv, jung]);
    await sSet(EVENTLOG_ARCHIV_KEY, [alt]);
    zustand.kvGelesen = [];
    zustand.tabelle.push({ ...jung }, { ...alt }, { id: "t1", ts: vorTagen(2), domaene: "test", aktion: "neu", akteur: "B" });
    const live = await verlaufListe("test");
    const archiv = await verlaufArchiv("test");
    expect(live.map((e) => e.id).sort()).toEqual(["j1", "t1"]);
    expect(archiv.map((e) => e.id)).toEqual(["a1"]);
    expect(zustand.kvGelesen, "aucune lecture de state:eventlog*").toEqual([]);
    const alle = [...live, ...archiv].map((e) => e.id);
    expect(new Set(alle).size, "aucune entrée deux fois").toBe(alle.length);
  });

  it("une table illisible se DIT (unvollstaendig), jamais un vide muet", async () => {
    zustand.modus = "tables";
    zustand.leseFehler = new Error("réseau");
    const live = await verlaufListe();
    const archiv = await verlaufArchiv();
    expect(live).toEqual([]);
    expect(live.unvollstaendig).toBe(true);
    expect(archiv.unvollstaendig).toBe(true);
    expect(zustand.kvGelesen).toEqual([]);
  });

  it("l'archive ciblée (marque de rectification) lit la table, pas le KV", async () => {
    zustand.modus = "tables";
    zustand.tabelle.push({ id: "r1", ts: vorTagen(30), domaene: "test", aktion: "eintrag_richtiggestellt", akteur: "A", ref: { korrigiert: "o1" } },
      { id: "o1", ts: vorTagen(31), domaene: "test", aktion: "x", akteur: "A" },
      { id: "z1", ts: vorTagen(32), domaene: "test", aktion: "y", akteur: "A" });
    const r = await verlaufArchivGezielt({ aktionen: ["eintrag_richtiggestellt"], ids: ["o1"] });
    expect(r.map((e) => e.id)).toEqual(["r1", "o1"]);
    expect(zustand.kvGelesen).toEqual([]);
  });

  it("un refus d'accès : ni lecture du KV, une id tirée de sa clé (le serveur fait le doublon)", async () => {
    zustand.modus = "tables";
    const jetzt = new Date("2026-10-27T10:00:30.000Z");
    const ev = await zugriffVerweigert({ domaene: "test", porte: "p-r35", rolle: "lohn", grund: "g" }, jetzt);
    const id = zugriffId(zugriffSchluessel({ domaene: "test", porte: "p-r35", rolle: "lohn" }, jetzt));
    expect(ev && ev.id).toBe(id);
    expect(id).toMatch(/^[A-Za-z0-9_-]{4,64}$/);
    expect(zugriffId(zugriffSchluessel({ domaene: "test", porte: "p-r35", rolle: "lohn" }, new Date("2026-10-27T10:00:59.000Z"))), "même minute, même id").toBe(id);
    expect(zugriffId(zugriffSchluessel({ domaene: "test", porte: "p-r35", rolle: "lohn" }, new Date("2026-10-27T10:01:00.000Z")))).not.toBe(id);
    expect(zustand.tabelle.map((e) => e.id)).toEqual([id]);
    expect(zustand.kvGelesen).toEqual([]);
  });

  it("'kv' (Rückweg) : lit le KV comme avant", async () => {
    await sSet(EVENTLOG_KEY, [{ id: "k1", ts: vorTagen(1), domaene: "test", aktion: "x", akteur: "A" }]);
    expect((await verlaufListe("test")).map((e) => e.id)).toEqual(["k1"]);
    expect(zustand.kvGelesen.length).toBeGreaterThan(0);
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
