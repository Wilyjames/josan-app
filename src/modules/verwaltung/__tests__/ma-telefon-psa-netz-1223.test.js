// MA-TELEFON 23.12.2026 — PSA sans réseau : pas de texte brut anglais, et une lecture tombée ne dit pas « nicht gespeichert ».
import { it, expect } from "vitest";
import { ausgabeFehlerText, ausgabeLeseText } from "../psaAusgabe.js";
it("réseau absent : dit en clair", () => {
  const e = new TypeError("TypeError: Failed to fetch");
  expect(ausgabeLeseText(e)).toBe("PSA-Ausgabe: ohne Netz nicht geladen."); expect(ausgabeLeseText(new Error("x"))).toBe("PSA-Ausgabe: nicht geladen.");
  expect(ausgabeFehlerText(e)).toBe("Keine Verbindung — nicht gespeichert. Bitte mit Netz noch einmal.");
  expect(ausgabeFehlerText(new Error("schon unterschrieben"))).toBe("Schon unterschrieben."); expect(ausgabeFehlerText(new Error("abc"))).toBe("Nicht gespeichert: abc");
});
