// ============================================================
//  K4-KOLL-EVENTLOG (30.10.2026, Koordinator #43 6521833843) — LE JOURNAL EN
//  INSERT SEUL, SOUS SON INTERRUPTEUR.
//
//  CONSTAT (Prod, 30.10) : `state:eventlog` 307 minutes-appareil en collision,
//  1 876 `ausstand_automatisch_zusammengefuehrt` (≈ 1 680 sur la famille
//  `state:eventlog*`). En `read_from.verlauf = "dual"`, CHAQUE `logEreignis`
//  relit et réécrit la tranche du jour ENTIÈRE (CAS sur la version de la clé),
//  plus, tous les cinquante actes, la tranche d'archive de l'heure et son
//  compteur. Tous les postes ajoutent au MÊME tableau : chacun perd la course,
//  rejoue, et chaque fusion de la file écrit à son tour une ligne de Verlauf —
//  donc une écriture de plus sur la même clé.
//
//  LE REMÈDE : `read_from["verlauf:kv"] = "aus"` (avec `verlauf = "dual"`).
//  La ligne part UNIQUEMENT à la table (`verlauf_anhaengen`, append-only,
//  idempotent par l'id) ; le KV du journal n'est plus ni lu ni écrit pour
//  écrire ; la lecture unit le KV (figé) et la table. Interrupteur absent :
//  'dual' inchangé (⑤).
//
//  Toutes les fixtures sont inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ modus: "kv", nurEinfuegen: false, tabelle: [], anhaengenFehler: null,
  aufrufe: [], kvGelesen: [] }));
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  const merk = (k) => { if (String(k).replace(/^demo:/, "").startsWith("state:eventlog")) zustand.kvGelesen.push(String(k)); };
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
    verlaufNurEinfuegen: () => zustand.modus === "dual" && zustand.nurEinfuegen,
    tabelleAnhaengen: async (ev) => {
      zustand.aufrufe.push(ev);
      if (zustand.anhaengenFehler) throw zustand.anhaengenFehler;
      const liste = Array.isArray(ev) ? ev : [ev];
      let neu = 0;
      for (const e of liste) if (!zustand.tabelle.some((t) => t.id === e.id)) { zustand.tabelle.push({ ...e }); neu++; }
      return { neu, bereits: liste.length - neu };
    },
    tabelleLesen: async ({ von = null, bis = null, max = 5000 } = {}) => {
      const alle = zustand.tabelle.filter((e) => (!von || e.ts >= von) && (!bis || e.ts < bis))
        .sort((a, b) => b.ts.localeCompare(a.ts));
      return { eintraege: alle.slice(0, max), abgeschnitten: alle.length > max };
    },
  };
});

import { MEM, setDemo, sSet } from "../storage.js";
import { logEreignis, verlaufListe, verlaufArchiv, setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY,
  verlaufOffen, zugriffVerweigert } from "../verlauf.js";
import { papierkorbVerlaufNachziehen } from "../../modules/papierkorb/repository.js";

const KV = () => MEM[EVENTLOG_KEY] ?? MEM["demo:" + EVENTLOG_KEY];
const kvFamilieGeschrieben = () => Object.keys(MEM).filter((k) => k.replace(/^demo:/, "").startsWith("state:eventlog"));
const vorTagen = (n) => new Date(Date.now() - n * 86400000).toISOString();

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  Object.assign(zustand, { modus: "dual", nurEinfuegen: true, tabelle: [], anhaengenFehler: null, aufrufe: [], kvGelesen: [] });
  try { localStorage.removeItem("verlauf:offen"); } catch { /* sans disque */ }
});

describe("K4-KOLL-EVENTLOG · 'dual' + verlauf:kv=aus — l'écriture", () => {
  it("① la ligne part à la table SEULE : aucune clé state:eventlog* écrite, aucune relue", async () => {
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect(zustand.tabelle.map((e) => e.id)).toEqual([ev.id]);
    expect(KV(), "la tranche du jour n'est plus réécrite").toBeUndefined();
    expect(kvFamilieGeschrieben(), "ni archive, ni compteur").toEqual([]);
    expect(zustand.kvGelesen, "écrire ne relit plus le KV du journal").toEqual([]);
  });

  it("② cent actes de suite : cent lignes en table, zéro écriture KV (la cause des collisions disparaît)", async () => {
    for (let i = 0; i < 100; i++) await logEreignis({ domaene: "test", aktion: "a" + i, akteur: "X" });
    expect(zustand.tabelle).toHaveLength(100);
    expect(new Set(zustand.tabelle.map((e) => e.id)).size).toBe(100);
    expect(kvFamilieGeschrieben()).toEqual([]);
  });

  it("③ la table refuse → l'entrée attend dans la file hors ligne, rien ne part au KV", async () => {
    zustand.anhaengenFehler = Object.assign(new Error("refus"), { cause: { code: "42501" } });
    const disk = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v)), removeItem: (k) => disk.delete(k) });
    try {
      await expect(logEreignis({ domaene: "test", aktion: "a", akteur: "X" })).rejects.toThrow();
      await new Promise((r) => setTimeout(r, 0));
      expect(KV()).toBeUndefined();
      expect(verlaufOffen().map((e) => e.aktion), "rien n'est perdu : l'entrée attend son rejeu").toEqual(["a"]);
    } finally { vi.unstubAllGlobals(); }
  });

  it("④ un refus d'accès : ni lecture du KV, une id tirée de sa clé (le serveur fait le doublon)", async () => {
    await zugriffVerweigert({ domaene: "lohn", porte: "p1", rolle: "mitarbeiter" });
    await zugriffVerweigert({ domaene: "lohn", porte: "p1", rolle: "mitarbeiter" });
    expect(zustand.kvGelesen).toEqual([]);
    expect(zustand.tabelle).toHaveLength(1);
    expect(String(zustand.tabelle[0].id)).toMatch(/^zv-/);
  });

  it("⑤ interrupteur ABSENT : 'dual' inchangé (le KV puis la même entrée à la table)", async () => {
    zustand.nurEinfuegen = false;
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect((KV() || []).map((e) => e.id)).toEqual([ev.id]);
    expect(zustand.aufrufe.map((e) => e.id)).toEqual([ev.id]);
  });

  it("⑥ la porte du journal MANQUE (client plus neuf que la base) → le KV, comme en 'tables'", async () => {
    zustand.anhaengenFehler = Object.assign(new Error("absent"), { cause: { code: "PGRST202" } });
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    expect((KV() || []).map((e) => e.id)).toEqual([ev.id]);
  });
});

describe("K4-KOLL-EVENTLOG · 'dual' + verlauf:kv=aus — la lecture", () => {
  it("⑦ la fenêtre vive = le KV figé UNI à la table, sans doublon, le plus récent d'abord", async () => {
    zustand.nurEinfuegen = false;
    await sSet(EVENTLOG_KEY, [{ id: "k1", ts: vorTagen(2), domaene: "test", aktion: "x", akteur: "A" },
      { id: "beide", ts: vorTagen(1.5), domaene: "test", aktion: "x", akteur: "A" }]);
    zustand.nurEinfuegen = true;
    zustand.tabelle.push({ id: "beide", ts: vorTagen(1.5), domaene: "test", aktion: "x", akteur: "A" },
      { id: "t-neu", ts: vorTagen(0.1), domaene: "test", aktion: "y", akteur: "A" });
    const l = await verlaufListe("test");
    expect(l.map((e) => e.id)).toEqual(["t-neu", "beide", "k1"]);
    expect(l.unvollstaendig).toBeUndefined();
  });

  it("⑧ la fenêtre vive lit la table comme 'tables' (≤ 5000) : rien de plus jeune que 14 jours ne tombe entre liste et archive ; une coupe se DIT (K3-PRÜFER-E #36 ①)", async () => {
    for (let i = 0; i < 520; i++) zustand.tabelle.push({ id: "t" + i, ts: new Date(Date.now() - i * 60000).toISOString(), domaene: "test", aktion: "y", akteur: "A" });
    const l = await verlaufListe("test");
    expect(l).toHaveLength(520);
    expect(l.some((e) => e.id === "t519"), "la 520e ligne, hors des 500 plus récentes, reste lisible").toBe(true);
    expect(l.unvollstaendig, "lecture entière : pas de marque").toBeUndefined();
    expect((await verlaufArchiv("test")).some((e) => e.id === "t519"), "la fenêtre vive n'est pas l'archive").toBe(false);
    for (let i = 520; i < 5020; i++) zustand.tabelle.push({ id: "t" + i, ts: new Date(Date.now() - i * 60000).toISOString(), domaene: "test", aktion: "y", akteur: "A" });
    expect((await verlaufListe("test")).unvollstaendig, "au delà de 5000, la coupe se dit").toBe(true);
  });

  it("⑨ l'archive = l'archive KV UNIE à la table d'avant la frontière des LIVE_TAGE", async () => {
    zustand.nurEinfuegen = false;
    await sSet(EVENTLOG_ARCHIV_KEY, [{ id: "a-kv", ts: vorTagen(40), domaene: "test", aktion: "x", akteur: "A" }]);
    zustand.nurEinfuegen = true;
    zustand.tabelle.push({ id: "a-tab", ts: vorTagen(20), domaene: "test", aktion: "x", akteur: "A" },
      { id: "vive", ts: vorTagen(1), domaene: "test", aktion: "x", akteur: "A" });
    const ids = (await verlaufArchiv("test")).map((e) => e.id);
    expect(ids).toContain("a-kv");
    expect(ids).toContain("a-tab");
    expect(ids).not.toContain("vive");
  });

  it("⑩ la corbeille : la ligne de restauration vient du serveur (comme en 'tables'), pas un doublon client", async () => {
    const r = await papierkorbVerlaufNachziehen({ id: "pk1", domaene: "plan", grund: "x" }, "Kasten");
    expect(r).toBeNull();
    expect(zustand.tabelle).toHaveLength(0);
  });
});
