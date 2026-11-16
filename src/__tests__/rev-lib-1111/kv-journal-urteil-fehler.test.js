// revue 11.11 (P001-5, part verlaufTabelle.js) : un « oui, le journal KV est ouvert » obtenu sur une ERREUR réseau
// n'est pas un verdict — il ne se garde pas pour la session ; la question repart à la lecture suivante.
import { describe, it, expect, vi } from "vitest";

const antworten = vi.hoisted(() => []);
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => { const a = antworten.shift(); if (a instanceof Error) throw a; return a; } } }));

describe("kvJournalOffen", () => {
  it("erreur réseau → « ouvert » pour cette fois, puis le vrai verdict du serveur est lu et gardé", async () => {
    const { kvJournalOffen } = await import("../../lib/verlaufTabelle.js");
    antworten.push(new TypeError("Failed to fetch"), { data: false, error: null }, { data: true, error: null });
    expect(await kvJournalOffen()).toBe(true);
    expect(await kvJournalOffen(), "le compte au journal fermé doit être reconnu une fois le réseau revenu").toBe(false);
    expect(await kvJournalOffen(), "un vrai verdict se garde : pas de nouvelle question").toBe(false);
    expect(antworten.length).toBe(1);
  });
  it("une erreur rendue par le serveur (error) ne se garde pas non plus", async () => {
    vi.resetModules();
    const { kvJournalOffen } = await import("../../lib/verlaufTabelle.js");
    antworten.length = 0;
    antworten.push({ data: null, error: { message: "timeout" } }, { data: false, error: null });
    expect(await kvJournalOffen()).toBeTruthy();
    expect(await kvJournalOffen()).toBe(false);
  });
});
