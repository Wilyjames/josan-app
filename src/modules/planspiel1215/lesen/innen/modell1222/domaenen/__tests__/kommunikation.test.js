import { describe, it, expect } from "vitest";
import { modell } from "../kommunikation.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";

const N = (id, mehr = {}) => ({ id, art: "nachricht", kollege: "Bernd Beispiel", ts: "2026-12-21T08:00:00Z", dringend: false, vonMir: false, gelesen: true, frage: null, aufgabe: null, ...mehr });
describe("Kommunikation : welche Nachricht wartet auf mich?", () => {
  it("source absente", () => leer(modell, ["Nachrichten", "Eingegangene Dateien"]));
  it("ce que chaque Nachricht demande encore", () => {
    const m = vertrag(modell(ein({ post: [N("1", { gelesen: false }), N("2", { gelesen: false, dringend: true }), N("3", { art: "frage", frage: { offen: true } }), N("4", { art: "aufgabe", aufgabe: { titel: "Schlüssel abholen", faellig: "2026-12-20", erledigt: false } }),
      N("5", { art: "frage", vonMir: true, frage: { offen: true } }), N("6"), N("7", { ts: "2026-11-01T08:00:00Z" })] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["nachricht:2", "nachricht:1", "nachricht:3", "nachricht:5", "nachricht:4", "nachricht:6"]);
    expect(von(m, "nachricht:4")).toMatchObject({ name: "Schlüssel abholen – Bernd Beispiel", zustand: "blockiert", frist: "20.12.2026", verantwortlich: "Du", grund: "Frist seit 2 Tagen vorbei · seit 1 Tag" });
    expect(gesten(von(m, "nachricht:4"))).toEqual(["Aufgabe als erledigt melden"]);
    expect(gesten(von(m, "nachricht:3"))).toEqual(["Antworten"]);
    expect(von(m, "nachricht:5")).toMatchObject({ verantwortlich: "Bernd Beispiel", name: "Frage an Bernd Beispiel" });
    expect(gesten(von(m, "nachricht:5"))).toEqual(["Nachfragen"]);
    expect(von(m, "nachricht:6")).toMatchObject({ zustand: "ok", gesten: [] });
  });
  it("un texte de Nachricht passé par erreur ne sort jamais", () => {
    expect(JSON.stringify(modell(ein({ post: [N("1", { text: "GEHEIM", gelesen: false })] })))).not.toContain("GEHEIM");
  });
});
