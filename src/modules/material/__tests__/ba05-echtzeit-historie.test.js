// BA-05 · RETEST-QUEUE l.218 : le filtre « storniert » de l'Echtzeit-Übersicht
// trouve l'Ausgabe stornierte — par des lignes d'histoire à part, pour que la
// somme de l'aperçu reste « draußen » (R11 a6). Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { echtzeitUebersicht, echtzeitHistorie, MAT_STATUS } from "../logic.js";

const inventar = [{ id: "aud-a", name: "Aud-A", bestand: 10, mindest: 0 }];
const bewegungen = [
  { id: "b1", artikelId: "aud-a", typ: "ausgabe", baustelle: "AUD-C", menge: 3, empfaenger: "MA ali", ts: "2026-11-01T08:00:00Z", storniert: true },
  { id: "b2", artikelId: "aud-a", typ: "rueckgabe", baustelle: "AUD-C", menge: 3, stornoVon: "b1", ts: "2026-11-01T09:00:00Z" },
  { id: "b3", artikelId: "aud-a", typ: "ausgabe", baustelle: "AUD-D", menge: 1, uebergabeArt: "depot", ts: "2026-11-02T08:00:00Z", fehlgeschlagen: true },
  { id: "b4", artikelId: "aud-a", typ: "rueckgabe", baustelle: "AUD-D", menge: 1, quelle: "fehlschlag", ts: "2026-11-02T09:00:00Z" },
];

describe("Echtzeit · storniert / fehlgeschlagen", () => {
  it("les deux statuts sont proposés ET produits", () => {
    expect(MAT_STATUS).toEqual(expect.arrayContaining(["storniert", "fehlgeschlagen"]));
    const h = echtzeitHistorie({ inventar, bewegungen });
    expect(h.map((r) => [r.status, r.baustelle, r.menge])).toEqual([["fehlgeschlagen", "AUD-D", 1], ["storniert", "AUD-C", 3]]);
    expect(h.every((r) => r.historisch)).toBe(true);
  });
  it("l'aperçu courant n'en est pas gonflé", () => {
    expect(echtzeitUebersicht({ inventar, bewegungen }).some((r) => r.historisch)).toBe(false);
  });
  it("l'écran lit l'histoire sous ces deux filtres", () => {
    const src = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/echtzeitStatus === "storniert" \|\| echtzeitStatus === "fehlgeschlagen"\) \? echtzeitHistorie\(/);
  });
});
