// MA-TELEFON 24.12.2026 — une Unfallmeldung refusée après coup se dit hors de sa feuille.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { UNFALL_LISTE_EREIGNIS, einreihen, entfernen, nachholen, unfallLiegtHier, wartende } from "../warteschlange.js";

const e = { id: "u1", am: "2026-12-24T15:15", baustelle: "Übung", hergang: "x", koerperteil: "x", ersteHilfe: false, arbeitsunfaehig: false };
let rufe;
beforeEach(() => {
  const m = new Map(); rufe = [];
  const lager = { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  vi.stubGlobal("localStorage", lager); vi.stubGlobal("window", { localStorage: lager, dispatchEvent: (x) => rufe.push(x.type) });
});
describe("la file des accidents", () => {
  it("dit chaque changement, et garde la raison du refus", async () => {
    expect(unfallLiegtHier()).toBe(false);
    einreihen("a", e); expect(unfallLiegtHier()).toBe(true);
    await nachholen("a", async () => { throw new Error("abgelehnt"); });
    expect(wartende("a")[0].fehler).toBe("abgelehnt"); expect(wartende("b")).toEqual([]);
    entfernen("a", "u1"); expect(unfallLiegtHier()).toBe(false);
    expect(rufe).toEqual([UNFALL_LISTE_EREIGNIS, UNFALL_LISTE_EREIGNIS, UNFALL_LISTE_EREIGNIS]);
  });
  it("l'avis est posé dans le bandeau du Mitarbeiter, avec et sans signature refusée, et ne montre aucun détail", () => {
    const lies = (p) => readFileSync(new URL("../../../components/" + p, import.meta.url), "utf8");
    expect(lies("UnterschriftNachgesendetHinweis.jsx").match(/<UnfallAbgelehntHinweis \/>/g)).toHaveLength(2);
    expect(lies("UnfallAbgelehntHinweis.jsx")).not.toMatch(/hergang|koerperteil|baustelle/);
  });
});
