// mod-statistik 3 (11.11.2026) — LE SZENARIO LIT LES NOMBRES ALLEMANDS.
// Les champs du Szenario (Wirtschaft.jsx) sont des champs texte `inputMode="decimal"` : sur un téléphone
// allemand, le clavier donne la virgule. `zahl()` lisait `+x` : « 19,5 » était refusé (« … werden gebraucht »
// alors que tout est rempli) et « 2.500 » valait 2,50 €. Fonctions pures, données inventées.
import { describe, it, expect } from "vitest";
import { szenarioSchritt, szenarioRechnen } from "../../modules/statistik/wirtschaft.js";

describe("mod-statistik 3 · Szenario : virgule décimale et point des milliers", () => {
  it("« 19,5 » €/h est un taux, pas un champ vide", () => {
    const s = szenarioSchritt({ art: "stundensatz", stunden: "100", satzAlt: "18", satzNeu: "19,5" });
    expect(s.ok).toBe(true);
    expect(s.kostenDelta).toBe(150);
  });
  it("« 2.500,00 » et « 2.500 » valent deux mille cinq cents euros", () => {
    expect(szenarioSchritt({ art: "fehlende_rechnung", betrag: "2.500,00" }).erloesDelta).toBe(2500);
    expect(szenarioSchritt({ art: "fehlende_rechnung", betrag: "2.500" }).erloesDelta).toBe(2500);   // ROUGE avant : 2,5
  });
  it("le résultat après la facture manquante retombe à zéro (1.500 € manquaient)", () => {
    const r = szenarioRechnen({ erloes: 1000, kosten: 2500, szenarien: [{ art: "fehlende_rechnung", betrag: "1.500" }] });
    expect(JSON.stringify(r)).toContain("2500");   // l'Erlös d'après
    expect(JSON.stringify(r)).not.toContain("1001.5");
  });
  it("hôtel au lieu de trajets, saisi à l'allemande", () => {
    const s = szenarioSchritt({ art: "hotel_statt_fahrten", naechte: "4", preisNacht: "79,90", fahrten: "8", kostenJeFahrt: "45,5" });
    expect(s.ok).toBe(true);
    expect(s.kostenDelta).toBe(-44.4);
  });
  it("les nombres déjà nombres passent comme avant ; un texte reste refusé, jamais lu comme zéro", () => {
    expect(szenarioSchritt({ art: "frei", kostenDelta: -120.5 }).kostenDelta).toBe(-120.5);
    expect(szenarioSchritt({ art: "fehlende_rechnung", betrag: "viel" }).ok).toBe(false);
    expect(szenarioSchritt({ art: "fehlende_rechnung", betrag: "" }).ok).toBe(false);
  });
});
