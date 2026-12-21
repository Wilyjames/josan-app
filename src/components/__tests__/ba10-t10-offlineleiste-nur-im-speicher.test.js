// ============================================================
//  M1.ba-10 (11.11.2026) — T-10 (routée par M2.audit-transverse ; AUDIT-BUSINESS 35 #6) :
//  le bandeau hors ligne ne promet plus « nichts geht verloren » quand la file
//  n'a pas pu aller sur le disque (quota plein : lib/storage.js rend
//  `nurImSpeicher: true`). Un rechargement effacerait ces saisies : le bandeau
//  dit de ne pas recharger.
// ============================================================
import { describe, it, expect } from "vitest";
import * as OL from "../OfflineLeiste.jsx";

describe("ba-10 · T-10 · OfflineLeiste et la file en mémoire seule", () => {
  it("la porte existe", () => { expect(typeof OL.wartetText).toBe("function"); });
  it("file sur le disque : la promesse d'avant, mot pour mot", () => {
    expect(OL.wartetText(1, false)).toBe("1 Änderung wartet — nichts geht verloren, sie werden automatisch gesendet.");
    expect(OL.wartetText(3, false)).toBe("3 Änderungen warten — nichts geht verloren, sie werden automatisch gesendet.");
  });
  it("file en mémoire seule : pas de « nichts geht verloren », « nicht neu laden »", () => {
    const t = OL.wartetText(2, true);
    expect(t).not.toMatch(/nichts geht verloren/);
    expect(t).toMatch(/nicht neu laden/);
    expect(t.startsWith("2 Änderungen warten")).toBe(true);
  });
  it("rien en attente : la phrase neutre", () => {
    expect(OL.wartetText(0, false)).toBe("Deine Eingaben werden gespeichert und später gesendet.");
  });
});
