// ROUGE VOULU : une Baustellen-Adresse avec PLZ « ABC12 » (Land Deutschland) compte « vollständig » — à verdir par la correction dans src/modules/stammdaten/baustellenAdressen.js (adressStatus)
//
// Parcours 069 (Geschäftsführung · Verwaltung & System › Stammdaten ›
// BAUSTELLEN-ADRESSEN), joué en local : ligne « BÜ Wiesloch » (75 Einsätze,
// sans adresse) → Straße « Hauptstraße 1 », PLZ « ABC12 », Ort « Wiesloch » →
// aucun message ; l'en-tête passe à « 5/5 Adressen vollständig » et toute
// l'app (Unterkunft, Fahrgemeinschaft, Kraftstoff, Karte) lit
// « Hauptstraße 1, ABC12 Wiesloch », qu'aucun géocodeur ne trouvera.
// Une PLZ allemande, c'est cinq chiffres ; hors d'Allemagne, on ne juge pas.
import { describe, it, expect } from "vitest";
import { adressStatus } from "../../modules/stammdaten/baustellenAdressen.js";

const F = { text: "Hauptstraße 1, ABC12 Wiesloch", strasse: "Hauptstraße 1", plz: "ABC12", ort: "Wiesloch", land: "Deutschland" };

describe("Parcours 069 · Baustellen-Adressen — la PLZ allemande", () => {
  it("« ABC12 » et « 6916 » ne rendent pas une adresse allemande « vollständig »", () => {
    expect(adressStatus(F)).not.toBe("vollstaendig");
    expect(adressStatus({ ...F, plz: "6916", text: "Hauptstraße 1, 6916 Wiesloch" })).not.toBe("vollstaendig");
  });
  it("témoins verts : 69168 en Allemagne, « 1010 » en Autriche", () => {
    expect(adressStatus({ ...F, plz: "69168", text: "Hauptstraße 1, 69168 Wiesloch" })).toBe("vollstaendig");
    expect(adressStatus({ ...F, plz: "1010", ort: "Wien", land: "Österreich", text: "Hauptstraße 1, 1010 Wien" })).toBe("vollstaendig");
  });
});
