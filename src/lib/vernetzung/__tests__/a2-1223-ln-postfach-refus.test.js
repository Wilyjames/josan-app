// ============================================================
//  A2-TERRAIN (23.12.2026) — LE REFUS DU POSTFACH N'EST PAS UN SUCCÈS.
//  `lnPostfachRepository` ne jette pas : il rend `{ refus }`. Les gestes du Zwilling ne lisaient pas cette réponse et
//  rendaient « fait ». Cas vu : fermer une semaine sans la Deckung mesurée (des LN peuvent être encore ouverts) : la porte
//  refuse, rien n'est écrit, et le geste passait pour réussi. Ici la vraie porte, sans magasin : elle refuse avant de lire.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { lnPostfachRepository } from "../../../modules/ln/postfachRepository.js";
import { gesteVon, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/ln.js";

const G = "ln.ln.postfachWoche.";
const lauf = async (id, ctx) => { const x = gesteVon(G + id); return x.ausfuehren(x.entwurf(ctx), {}); };
beforeEach(() => { _bancGestenLeeren(); registrieren(); });
afterEach(() => vi.restoreAllMocks());

describe("Postfach der Woche : ein Nein der Porte ist kein Erfolg", () => {
  it("KW schließen ohne gemessene Deckung : der Schritt scheitert und sagt warum", async () => {
    expect((await lnPostfachRepository.kwSchliessen({ kw: "2026-KW51", von: "Zwilling" })).refus.code).toBe("deckung_nicht_gemessen");
    await expect(lauf("postfachKwSchliessen", { kw: "2026-KW51" })).rejects.toThrow(/Deckung|gemessen/i);
  });
  it("dasselbe für die sechs anderen Gesten und für die Rücknahme", async () => {
    const nein = async () => ({ refus: { code: "probe", text: "Nein der Porte (erfunden)" } });
    for (const n of ["erwartungBestaetigen", "erwartungZuruecknehmen", "ausnahmeSetzen", "ausnahmeZuruecknehmen", "prioritaetSetzen", "kwSchliessen", "kwOeffnen"]) vi.spyOn(lnPostfachRepository, n).mockImplementation(nein);
    const ctx = { kw: "2026-KW51", sid: "s1", aufgabeId: "a1", stufe: "hoch" }, hin = ["postfachErwartungBestaetigen", "postfachErwartungZuruecknehmen", "postfachAusnahmeSetzen", "postfachAusnahmeZuruecknehmen", "postfachPrioritaetSetzen", "postfachKwSchliessen", "postfachKwOeffnen"];
    for (const id of hin) await expect(lauf(id, ctx), id).rejects.toThrow("Nein der Porte");
    for (const id of hin) { const x = gesteVon(G + id); if (x.rueckgaengig) await expect(x.rueckgaengig(x.entwurf(ctx), {}, {}), id).rejects.toThrow(/Nein der Porte|Inzwischen geändert/); }   // A1 24.12 : Priorität und KW öffnen haben jetzt ein Rückgängig ; ohne Ergebnis des Hinwegs ist nichts zurückzunehmen
  });
  it("ein Ja bleibt ein Ja", async () => {
    vi.spyOn(lnPostfachRepository, "ausnahmeSetzen").mockResolvedValue({ ausnahme: { sid: "s1" } });
    await expect(lauf("postfachAusnahmeSetzen", { sid: "s1" })).resolves.toEqual({ sid: "s1" });
  });
});
