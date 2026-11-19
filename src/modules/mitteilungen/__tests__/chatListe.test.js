// 04.11.2026 · Inhaber 04.11 (Profil LN) — Mitteilungen, Chat mit Mitarbeitern :
// die Avatare tragen einen sanften Ton aus dem Namen, und wer Nachrichten hat,
// steht oben.
import { describe, expect, it } from "vitest";
import { AVATAR_TOENE, avatarTon, avatarTonKlasse, sortiereChatListe } from "../chatListe.js";

describe("avatarTon — deterministischer Ton aus dem Namen", () => {
  it("gleicher Name, gleicher Ton (auch mit Leerzeichen und Groß/klein)", () => {
    expect(avatarTon("Arvid Brachfeld")).toBe(avatarTon("Arvid Brachfeld"));
    expect(avatarTon("  arvid brachfeld ")).toBe(avatarTon("Arvid Brachfeld"));
  });
  it("bleibt im Bereich 0 … AVATAR_TOENE-1, auch für leere Namen", () => {
    for (const n of ["", null, undefined, "A", "Ölçer Şahin", "Zoë", "Joris Fernbach", "x".repeat(400)]) {
      const t = avatarTon(n);
      expect(Number.isInteger(t)).toBe(true);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThan(AVATAR_TOENE);
    }
  });
  it("verteilt echte Namen auf mehrere Töne (nicht alle gleich gold)", () => {
    const namen = ["Joris Fernbach", "Enno Sandmark", "Arvid Brachfeld", "Sverre Morgental", "Linus Tannreich",
      "Marek Nowak", "Ion Popescu", "Ahmet Yilmaz", "Jean Dupont", "Anna Schmidt"];
    expect(new Set(namen.map(avatarTon)).size).toBeGreaterThanOrEqual(3);
  });
  it("die Klasse ist die, die die Feuille kennt", async () => {
    const { MITTEILUNGEN_CHAT_CSS } = await import("../../../styles/mitteilungenChat.js");
    for (let i = 0; i < AVATAR_TOENE; i++) expect(MITTEILUNGEN_CHAT_CSS).toContain(".mc-ton-" + i);
    expect(avatarTonKlasse("Arvid Brachfeld")).toMatch(/^mc-ton-[0-5]$/);
  });
});

describe("sortiereChatListe — wer Nachrichten hat, steht oben", () => {
  const z = (name, u, ts) => ({ m: { name }, u, last: ts ? { ts } : undefined });
  it("mit Nachrichten vor ohne ; Ungelesene zuerst ; jüngste zuerst ; dann A → Z", () => {
    const ein = [
      z("Zora", 0, null), z("Anton", 0, null),
      z("Milan", 0, "2026-11-01T10:00:00Z"),
      z("Timon", 0, "2026-11-03T10:00:00Z"),
      z("Fabian", 2, "2026-10-01T10:00:00Z"),
    ];
    expect(sortiereChatListe(ein).map((x) => x.m.name)).toEqual(["Fabian", "Timon", "Milan", "Anton", "Zora"]);
  });
  it("verändert die Eingabe nicht und verträgt leere Eingaben", () => {
    const ein = [z("B", 0, null), z("A", 0, null)];
    const kopie = [...ein];
    sortiereChatListe(ein);
    expect(ein).toEqual(kopie);
    expect(sortiereChatListe(null)).toEqual([]);
  });
});
