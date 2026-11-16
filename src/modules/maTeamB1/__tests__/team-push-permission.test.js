// 08.11.2026 · LAUF 4 · B1-r5 — pushAus branché sur la VRAIE permission (B point 3, fonction manquante).
//  permission refusée / pas d'abonnement → bandeau ; accordée (aktiv) → pas de bandeau ; appareil sans push → rien ; Nur-Ansicht → rien ;
//  « Später » masque. Le conteneur passe pushAus à TeamChats. Contre-preuve (mutant) : zeigePushBanner inversé → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { zeigePushBanner } from "../teamPush.js";
const M = join(dirname(fileURLToPath(import.meta.url)), "..");
describe("Team MA · bandeau « Benachrichtigungen aus »", () => {
  it("refusée (verweigert) ou sans abonnement (inaktiv) → bandeau", () => { expect(zeigePushBanner("verweigert")).toBe(true); expect(zeigePushBanner("inaktiv")).toBe(true); });
  it("accordée et abonnée (aktiv) → pas de bandeau", () => { expect(zeigePushBanner("aktiv")).toBe(false); });
  it("appareil qui ne peut pas → rien (le geste n'aboutirait pas) ; statut inconnu → rien", () => {
    for (const s of ["unsupported", "kein_schluessel", "kein_sw", "nicht_bereit", null]) expect(zeigePushBanner(s), String(s)).toBe(false);
  });
  it("Nur-Ansicht (viewAs) et « Später » → rien", () => {
    expect(zeigePushBanner("inaktiv", { nurLesen: true })).toBe(false);
    expect(zeigePushBanner("verweigert", { spaeter: true })).toBe(false);
  });
  it("le conteneur passe pushAus, le geste et « Später » à TeamChats ; le statut vient de getPushStatus, le geste de subscribeToPush", () => {
    expect(readFileSync(join(M, "TeamMaB1.jsx"), "utf8")).toMatch(/pushAus=\{push\.pushAus\} onEinschalten=\{push\.onEinschalten\} onSpaeter=\{push\.onSpaeter\}/);
    const t = readFileSync(join(M, "teamPush.js"), "utf8");
    expect(t).toMatch(/getPushStatus/); expect(t).toMatch(/subscribeToPush/);
  });
});
