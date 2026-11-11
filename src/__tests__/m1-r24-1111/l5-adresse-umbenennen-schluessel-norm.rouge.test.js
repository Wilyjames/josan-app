// ============================================================
//  M1.r24 · lot 5 — RENOMMER UNE BAUSTELLE PERD SON ADRESSE QUAND LE CARNET
//  L'ÉCRIT AUTREMENT (casse, blancs, Unicode) QUE LE KASTEN.
//
//  La LECTURE du carnet reconnaît le nom sans égard à la casse, aux blancs ni
//  à la forme Unicode (lib/baustellen-adresse.js `baustellenAdresse`, n°399 :
//  « l'adresse était là et le nom ne la trouvait pas » ; « une seule autorité
//  pour "ce nom désigne-t-il le même chantier" »). Le DÉMÉNAGEMENT de
//  l'adresse au renommage (lib/adresseUmbenennen.js) cherche, lui, la clef au
//  caractère près (`buch[a]`) : il rend `null`, l'adresse reste sous l'ancien
//  nom, et la Baustelle renommée n'en a plus (« OHNE STARTADRESSE »).
//  En-tête du fichier : « L'ADRESSE SUIT LE NOM … aucun orphelin, A10 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";

describe("lot 5 · l'adresse suit le nom, avec la norme de la lecture", () => {
  it("carnet « bahnhof nord », Kasten « Bahnhof Nord » → renommé « Bahnhof Süd » : l'adresse suit", () => {
    const ADR = "Hauptstraße 1, 11111 Teststadt";
    const adrBuch = { "bahnhof nord": ADR };   // saisi à la main dans Kraftstoff › Adressen
    const weeks = [{ tag: "26.10-01.11.26", blocks: [{ titles: ["Bahnhof Nord", "", "", "", "", "", ""] }] }];
    // Avant : tous les lecteurs trouvent l'adresse sous le nom du Kasten.
    expect(baustellenAdresse(adrBuch, "Bahnhof Nord")).toBe(ADR);

    const r = adresseNachUmbenennen({ adrBuch, alt: "Bahnhof Nord", neu: "Bahnhof Süd", weeks, wocheTag: "26.10-01.11.26", bi: 0 });
    const danach = r ? r.adrBuch : adrBuch;   // l'appelant n'écrit rien quand la règle rend null
    expect(baustellenAdresse(danach, "Bahnhof Süd"), "la Baustelle renommée garde son adresse").toBe(ADR);
    expect(baustellenAdresse(danach, "Bahnhof Nord"), "aucun orphelin sous l'ancien nom (plus aucun Kasten ne le porte)").toBe("");
  });
});
