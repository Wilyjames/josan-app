// AUDIT A1 (30.11.2026) — compagnon du banc « audit-a1-aufgabe-glocke-stumm » : la cloche tombée se dit
// aussi pour la Rückmeldung (todoStatus), la proposition d'organisation, et l'écran choisit l'avertissement.
// Le drapeau `glockeFehler` n'entre jamais dans le magasin (propriété non énumérable). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

let kaputt = false;
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  const sende = (...a) => (kaputt ? Promise.reject(new Error("Failed to fetch")) : echt.notificationsRepository.sende(...a));
  const sendeAlle = (...a) => (kaputt ? Promise.reject(new Error("Failed to fetch")) : echt.notificationsRepository.sendeAlle(...a));
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende, sendeAlle } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { KOORD_KEY, koordinationRepository: ko } = await import("../repository.js");
const { mitGlockeFehler, glockeToast, GLOCKE_FEHLER_TEXT } = await import("../glockeVerdikt.js");

beforeEach(() => { setDemo(true); kaputt = false; for (const k of Object.keys(MEM)) delete MEM[k]; });
const anlegen = () => ko.todoSpeichern({ clientRequestId: "r-erfunden-" + Math.random(), besitzerRolle: "lohn",
  titel: "Belege prüfen (erfunden)", prioritaet: "wichtig", deadline: null, quelle: "zugewiesen", zugewiesenVon: "teamleiter" });

describe("AUDIT A1 · le verdict de la cloche voyage avec le geste", () => {
  it("cloche partie : ni drapeau ni avertissement", async () => {
    const r = await anlegen();
    expect(r.glockeFehler).toBeUndefined();
  });

  it("cloche tombée : le drapeau est lu, mais n'entre ni dans le magasin ni dans un JSON", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    kaputt = true;
    const r = await anlegen();
    expect(r.glockeFehler).toBe(true);
    expect(JSON.stringify(r)).not.toContain("glockeFehler");
    expect({ ...r }.glockeFehler).toBeUndefined();
    expect(JSON.stringify(MEM[KOORD_KEY])).not.toContain("glockeFehler");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("la Rückmeldung (erledigt) tombée se dit aussi", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const t = await anlegen();
    kaputt = true;
    const r = await ko.todoStatus({ id: t.id, status: "erledigt", wer: "lohn" });
    expect(r.glockeFehler).toBe(true);
    warn.mockRestore();
  });

  it("mitGlockeFehler ne touche pas la pièce quand tout est parti", () => {
    const t = { id: "x" };
    expect(mitGlockeFehler(t, { ok: true })).toBe(t);
    expect(mitGlockeFehler([1], { ok: false }).glockeFehler).toBe(true);
  });

  it("l'écran : la confirmation, ou l'avertissement « Aufgabe gespeichert — Benachrichtigung nicht zugestellt »", () => {
    const gesagt = [];
    const toast = (...a) => gesagt.push(a);
    glockeToast(toast, { id: "a" }, "✓ Aufgabe zugewiesen");
    glockeToast(toast, mitGlockeFehler({ id: "b" }, { ok: false }), "✓ Aufgabe zugewiesen");
    expect(gesagt).toEqual([["✓ Aufgabe zugewiesen"], [GLOCKE_FEHLER_TEXT, "warn"]]);
    expect(GLOCKE_FEHLER_TEXT).toBe("Aufgabe gespeichert — Benachrichtigung nicht zugestellt");
  });

  it("GfCockpit (Aufgabe zuweisen) et TeamleiterBereich lisent le verdict", () => {
    const gf = readFileSync(new URL("../components/GfCockpit.jsx", import.meta.url), "utf8");
    const tl = readFileSync(new URL("../components/TeamleiterBereich.jsx", import.meta.url), "utf8");
    expect(gf).toMatch(/const r = await ko\.todoSpeichern\(\{[\s\S]{0,400}glockeToast\(toast, r, "✓ " \+ tt\("Aufgabe zugewiesen"\)/);
    expect(tl).toMatch(/const r = await ko\.todoSpeichern\([^\n]*\n[^\n]*\n\s*glockeToast\(toast, r, "✓ " \+ tt\("Aufgabe zugewiesen"\)/);
    expect(tl).not.toMatch(/toast\("✓ " \+ tt\("Aufgabe zugewiesen"\)\)/);
  });
});
