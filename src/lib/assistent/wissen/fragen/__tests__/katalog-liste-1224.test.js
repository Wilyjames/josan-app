import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { katalogListe } from "../katalogListe1224.js"; import { LESER } from "../leser/index.js";
const DATEI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "katalog-wily-1224.json");
/** Eine Zeile je Thema : lesbar, und ein Unterschied zeigt genau das Thema. */
const text = (k) => `{\n"aufruf": ${JSON.stringify(k.aufruf)},\n"angaben": ${JSON.stringify(k.angaben)},\n"themen": [\n${k.themen.map((t) => JSON.stringify(t)).join(",\n")}\n],\n"auftraege": [\n${k.auftraege.map((t) => JSON.stringify(t)).join(",\n")}\n],\n"nichtInDerApp": [\n${k.nichtInDerApp.map((t) => JSON.stringify(t)).join(",\n")}\n]\n}\n`;
describe("Der Katalog von Wily als Datei (für das Modell davor)", () => {
  const k = katalogListe(), soll = text(k); if (process.env.WILY_KATALOG === "bauen") fs.writeFileSync(DATEI, soll);
  it("die Datei ist aktuell (sonst : WILY_KATALOG=bauen, dieser Test)", () => expect(fs.readFileSync(DATEI, "utf8") === soll).toBe(true));
  it("jeder Leser steht darin, mit Titel, Satz und wer es fragen darf", () => {
    expect(k.themen.length).toBe(Object.keys(LESER).length - 1); for (const t of k.themen) { expect(t.titel, t.id).toBeTruthy(); expect(t.profile.length, t.id).toBeGreaterThan(0); }
    expect(k.themen.filter((t) => !t.saetze.length).map((t) => t.id)).toEqual([]);
  });
  it("jeder Auftrag steht darin, mit seinem Satz, und keine Nummer ist doppelt", () => {
    expect(k.auftraege.length).toBeGreaterThan(80); for (const t of k.auftraege) { expect(t.art).toBe("auftrag"); expect(t.profile.length, t.id).toBeGreaterThan(0); expect(["karte", "schirm"]).toContain(t.tut); }
    const ids = [...k.themen, ...k.auftraege].map((t) => t.id); expect(new Set(ids).size).toBe(ids.length);
  });
});
