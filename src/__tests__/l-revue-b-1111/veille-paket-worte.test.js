// l-revue-b (11.11.2026) · revue de src/lib/dokument/veille.js et nachweisPaketDokument.js.
//  ① La veille émettait DEUX anomalies au même `id` pour une même paire (même
//    Lieferant+Betrag+Tag ET même nom+Tag) : clé React en double, ligne doublée.
//  ② Le PDF du Nachweis-Paket (remis au client) imprimait les codes « nicht_bewertet »,
//    « pruefung » : le repli « nicht bewertet » ne servait jamais (le manifeste
//    porte toujours un code).
import { describe, it, expect } from "vitest";
import * as V from "../../lib/dokument/veille.js";
import { nachweisPaketDokument } from "../../lib/dokument/nachweisPaketDokument.js";

describe("① une paire, une anomalie", () => {
  it("deux Belege semblables sur les deux critères : des ids tous différents", () => {
    const E = (w) => ({ wurzel: w, wurzelArt: "persistent", name: "Tankbeleg-Aral.pdf", anzeige: { lieferant: "Aral", betragCt: 4590, datum: "2026-10-05" }, zeiger: [{ ziel: { art: "kasten", id: "k" } }], dateien: [{ dateiId: "f-" + w, sha256: "s-" + w }] });
    const liste = V.veille([E("w1"), E("w2")]).anomalien;
    const dubl = liste.filter((a) => a.art === "dublette_wahrscheinlich");
    expect(dubl).toHaveLength(1);
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length);
    expect(dubl[0].werte.merkmale).toEqual(["lieferant_betrag_tag", "name_tag"]);
    expect(dubl[0].werte.merkmal).toBe("lieferant_betrag_tag");
  });
});

describe("② le PDF du paquet parle allemand, pas en codes", () => {
  const werte = (m) => JSON.stringify(nachweisPaketDokument(m));
  it("« nicht_bewertet » et « pruefung » ne sont pas imprimés", () => {
    const a = werte({ stueckliste: [], bewertung: "nicht_bewertet", vollstaendig: false });
    expect(a).not.toMatch(/nicht_bewertet/);
    expect(a).toMatch(/nicht bewertet/);
    const b = werte({ stueckliste: [], bewertung: "pruefung", vollstaendig: false, deckung: { ergebnis: "pruefung" } });
    expect(b).not.toMatch(/"pruefung"|: pruefung/);
    expect(b).toMatch(/in Prüfung/);
  });
  it("témoin : « gedeckt » reste « gedeckt »", () => {
    expect(werte({ stueckliste: [], bewertung: "gedeckt", vollstaendig: true, deckung: { ergebnis: "gedeckt" } })).toMatch(/Ergebnis: gedeckt/);
  });
});
