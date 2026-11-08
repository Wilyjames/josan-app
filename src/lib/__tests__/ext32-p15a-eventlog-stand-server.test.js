// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P15 (a), Koordinator #20 6479000394.
//  Prod `read_from.verlauf = dual` : par `logEreignis`, 3 requêtes d'écriture
//  (rpc verlauf_anhaengen + PATCH state:eventlog + PATCH state:eventlog_stand).
//  (a) : le compteur `state:eventlog_stand` est tenu par le SERVEUR, dans le même
//  mouvement que l'écriture de la tranche (trigger, migration 20261030390100),
//  et il le DIT (`server: true`). Le client qui lit ce marqueur n'écrit plus
//  le compteur : 3 → 2.
//   ① marqueur serveur présent : 2 écritures par acte (eventlog + table) ;
//   ② sans marqueur (base sans la migration, démo, poste seul) : 3, comme avant ;
//   ③ le marqueur ne change rien d'autre : l'entrée est au KV et à la table.
//  ROUGE SANS LE FIX : ① compte 3.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ modus: "dual", aufrufe: [], geschrieben: [] }));
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, ...r) => { zustand.geschrieben.push(String(k)); return echt.sSet(k, ...r); } };
});
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return { ...echt, verlaufModus: () => zustand.modus, tabelleAnhaengen: async (ev) => { zustand.aufrufe.push(ev); return { neu: 1, bereits: 0 }; } };
});

import { MEM, setDemo, sSet, sGet } from "../storage.js";
import { logEreignis, setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_STAND_KEY } from "../verlauf.js";

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  Object.assign(zustand, { modus: "dual", aufrufe: [], geschrieben: [] });
  try { localStorage.removeItem("verlauf:offen"); } catch { /* sans disque */ }
});
const schreibRequests = () => zustand.geschrieben.filter((k) => k.startsWith("state:eventlog")).length + zustand.aufrufe.length;

describe("EXT-32 P15 (a) — le compteur de la fenêtre vive tenu par le serveur", () => {
  it("① marqueur serveur : 2 écritures par acte, le compteur n'est plus écrit par le client", async () => {
    await sSet(EVENTLOG_STAND_KEY, { anzahl: 0, stand: "2026-10-28T20:00:00.000Z", server: true });
    zustand.geschrieben.length = 0;
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect(zustand.geschrieben.filter((k) => k === EVENTLOG_STAND_KEY), "PATCH du compteur").toEqual([]);
    expect(schreibRequests()).toBe(2);
  });
  it("② sans marqueur : 3, comme avant (le client tient le compteur)", async () => {
    await sSet(EVENTLOG_STAND_KEY, { anzahl: 0, stand: "2026-10-28T20:00:00.000Z" });
    zustand.geschrieben.length = 0;
    await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect(schreibRequests()).toBe(3);
    expect((await sGet(EVENTLOG_STAND_KEY, null)).anzahl).toBe(1);
  });
  it("③ l'entrée part au KV et à la table, même id", async () => {
    await sSet(EVENTLOG_STAND_KEY, { anzahl: 0, server: true });
    const ev = await logEreignis({ domaene: "test", aktion: "a", akteur: "X" });
    await new Promise((r) => setTimeout(r, 0));
    expect((await sGet(EVENTLOG_KEY, [])).map((e) => e.id)).toEqual([ev.id]);
    expect(zustand.aufrufe.map((e) => e.id)).toEqual([ev.id]);
  });
});
