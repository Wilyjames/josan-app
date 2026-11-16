// ============================================================
//  DÉCISION n° 15 (anforderungen D2, ENTSCHEIDUNGEN-1111.md §3) — après un
//  dépôt de Tankbeleg RÉUSSI (pas un rejeu « schon »), l'Anforderung
//  « Tankbeleg senden » ouverte du Mitarbeiter (Frist la plus ancienne) est
//  répondue avec { beleg: transaktionId }. Best-effort : un échec ne bloque
//  jamais le dépôt. Derrière l'interrupteur `kraftstoff:anforderung_schliessen`,
//  AUS par défaut : éteint, rien n'est lu ni écrit.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { zuSchliessendeAnforderung, tankbelegAnforderungSchliessen, ANFORDERUNG_SCHALTER } from "../anforderungSchliessen.js";

const offen = [
  { id: "a-ln", typ: "ln_anfordern", frist: "2026-11-01" },
  { id: "a-2", typ: "tankbeleg_anfordern", frist: "2026-11-12" },
  { id: "a-1", typ: "tankbeleg_anfordern", frist: "2026-11-05" },
];

describe("n° 15 · quelle Anforderung", () => {
  it("le type tankbeleg_anfordern, Frist la plus ancienne", () => {
    expect(zuSchliessendeAnforderung(offen).id).toBe("a-1");
  });
  it("aucune ouverte du bon type : rien", () => {
    expect(zuSchliessendeAnforderung([offen[0]])).toBe(null);
    expect(zuSchliessendeAnforderung(null)).toBe(null);
  });
});

describe("n° 15 · le geste", () => {
  const mk = (an = true) => ({ schalterAn: () => an, lesen: vi.fn(async () => ({ offen })), antworten: vi.fn(async () => ({})) });
  it("interrupteur AUS (défaut) : rien n'est lu ni écrit", async () => {
    const w = mk(false);
    expect(await tankbelegAnforderungSchliessen({ ergebnis: { beleg: {} }, transaktionId: "tx-1" }, w)).toBe(null);
    expect(w.lesen).not.toHaveBeenCalled();
    expect(w.antworten).not.toHaveBeenCalled();
  });
  it("AN : répond la plus ancienne avec { beleg: transaktionId }", async () => {
    const w = mk(true);
    expect(await tankbelegAnforderungSchliessen({ ergebnis: { beleg: {} }, transaktionId: "tx-1" }, w)).toBe("a-1");
    expect(w.antworten).toHaveBeenCalledWith("a-1", { beleg: "tx-1" });
  });
  it("un rejeu (« schon ») ne répond rien", async () => {
    const w = mk(true);
    expect(await tankbelegAnforderungSchliessen({ ergebnis: { schon: true }, transaktionId: "tx-1" }, w)).toBe(null);
    expect(w.antworten).not.toHaveBeenCalled();
  });
  it("un échec du serveur ne remonte jamais", async () => {
    const w = { schalterAn: () => true, lesen: async () => { throw new Error("offline"); }, antworten: vi.fn() };
    expect(await tankbelegAnforderungSchliessen({ ergebnis: {}, transaktionId: "tx-1" }, w)).toBe(null);
  });
  it("le nom de l'interrupteur", () => {
    expect(ANFORDERUNG_SCHALTER).toBe("kraftstoff:anforderung_schliessen");
  });
  it("le geste du MA (hooks.js belegEinreichen) l'appelle sans l'attendre", () => {
    const s = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    const i = s.indexOf("belegEinreichen: async (args, opt) =>");
    const corps = s.slice(i, s.indexOf("},", i));
    expect(corps).toMatch(/void tankbelegAnforderungSchliessen\(\{ ergebnis: r, transaktionId: args && args\.transaktionId \}\)/);
  });
});
