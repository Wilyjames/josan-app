// 26.12.2026 — ein Büro-Konto in der App des Mitarbeiters : sagt der Server nein, steht es im Blatt vor dem Ausfüllen ; sagt er ja, steht die Liste da. Welt erfunden.
import { it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, text, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";
vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react"), { default: MeineUnfaelle, KONTO_TEXT } = await import("../../modules/arbeitsunfall/components/MeineUnfaelle.jsx");
beforeEach(() => zuruecksetzen());
const zeigen = async (lesen) => text(await rendern(R.createElement(MeineUnfaelle, { lesen }), R));
it("nein (vorab bekannt) : der Satz steht da", async () => { expect(await zeigen(async () => { throw Object.assign(new Error("Nicht freigegeben."), { code: "42501", vorab: true }); })).toBe(KONTO_TEXT); });
it("Netz weg : der Satz von gestern, nicht dieser", async () => { const t = await zeigen(async () => { throw new Error("Netz"); }); expect(t).toContain("gerade nicht lesbar"); expect(t).not.toContain(KONTO_TEXT); });
it("ja : kein Satz ; seine Meldung steht da", async () => { expect(await zeigen(async () => [])).not.toContain(KONTO_TEXT); zuruecksetzen();
  const t = await zeigen(async () => [{ id: "u1", unfall_am: "2026-12-21T09:30:00Z", baustelle: "Musterstadt Gbf" }]); expect(t).toContain("Musterstadt Gbf"); expect(t).not.toContain(KONTO_TEXT); });
