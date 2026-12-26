// SMART-1 · 26.12.2026 — ein Passwort-Link für jemand anderen geht nicht hinaus : der Grund nennt diese Person, nicht « dein Passwort ». Alles erfunden.
import { it, expect } from "vitest";
import { passwortFremd } from "../voll1224/konto.js";
import { ZURUECKSETZEN_ALLGEMEIN, ZURUECKSETZEN_LIMIT, ZURUECKSETZEN_UNKLAR } from "../../rechte/zuruecksetzen.js";
it("jeder Grund nennt die Person des Kontos", () => { for (const t of [ZURUECKSETZEN_ALLGEMEIN, ZURUECKSETZEN_LIMIT, ZURUECKSETZEN_UNKLAR]) { const s = passwortFremd(t, "Piet Entwurf"); expect(s).toMatch(/die Geschäftsführung das Passwort von Piet Entwurf zurück\.$/); expect(s).not.toMatch(/\bdein\b/); expect(passwortFremd(t, "")).toMatch(/das Passwort der Person zurück\.$/); } });
it("der Auftrag selbst gibt den Namen an die Tür weiter", async () => { const { readFileSync } = await import("node:fs"); expect(readFileSync(new URL("../voll1224/konto.js", import.meta.url), "utf8")).toMatch(/porte: KONTO_TUER\.LINK, args: \{ email: txt\(k\.email\), name,/); });
