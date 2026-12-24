// S5 · 24.12.2026 — « Hey Wily, … » : l'appel n'est pas dans la question ; une personne qui porte un nom semblable garde le sien. Noms INVENTÉS.
import { describe, it, expect } from "vitest";
import { ohneAnrede } from "../../lib/assistent/anrede1224.js";

describe("Wily, gerufen", () => {
  it("Wily, Hey Wily, Willy, Wily : devant ou derrière, écrit ou dicté", () => {
    for (const s of ["Wily, wer arbeitet morgen?", "Hey Wily, wer arbeitet morgen?", "hey wily wer arbeitet morgen?", "Willy wer arbeitet morgen?", "Hallo Willi, wer arbeitet morgen?", "OK Wiley: wer arbeitet morgen?", "Wily, wer arbeitet morgen?", "Hey Wily wer arbeitet morgen?", "Wer arbeitet morgen, Wily?", "Salut Wily, wer arbeitet morgen?"]) expect(ohneAnrede(s), s).toBe("Wer arbeitet morgen?");
    expect(ohneAnrede("Wily, plane Max Muster morgen ein.")).toBe("Plane Max Muster morgen ein.");
  });
  it("sans appel : la phrase telle quelle, à l'octet", () => {
    for (const s of ["Wer arbeitet morgen?", "Was hat Wily verhindert?", "  Will er  morgen arbeiten?", "Wie viele Stunden?", "Willkommen", "Weil es regnet", "Josan-Bahnbetrieb anrufen", "", "Villa Muster belegen"]) expect(ohneAnrede(s), s).toBe(s);
  });
  it("une personne du plan s'appelle presque pareil : l'ordre qui la nomme la trouve", () => {
    const N = ["Willy Muster", "Max Beispiel"];
    for (const s of ["Willy Muster ist morgen krank", "Willy ist morgen krank", "Willy Muster, wo arbeitet er?", "Plane Willy morgen ein", "Wo arbeitet Willy Muster?", "Ruf an, Willy"]) expect(ohneAnrede(s, N), s).toBe(s);
    expect(ohneAnrede("Hey Wily, plane Willy Muster morgen ein", N)).toBe("Plane Willy Muster morgen ein");
    expect(ohneAnrede("Willy, wer arbeitet morgen?", N)).toBe("Wer arbeitet morgen?");
  });
  it("le nom seul : ce que Wily sait faire", () => { expect(ohneAnrede("Hey Wily")).toBe("Was kannst du?"); expect(ohneAnrede("Wily?")).toBe("Was kannst du?"); });
});
