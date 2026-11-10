// ROUGE VOULU : une Fahrt s'enregistre avec « Abfahrt 25:99 » (ou « morgen früh ») — à verdir par la correction dans src/modules/fahrgemeinschaft/logic.js (fahrtFehler)
//
// Parcours 069 (Geschäftsführung · Fahrgemeinschaften › Fahrten › « + Neue
// Fahrt »), joué en local : le champ ABFAHRT est un champ texte libre ; la porte
// `fahrtFehler` juge Datum, Ziel, Fahrer, Plätze — jamais l'heure. « 25:99 »
// passe, part dans la cloche des Mitfahrer (« · Abfahrt 25:99 », repository.js
// ~l. 626) et dans le tri des départs. (Le geste réel s'est arrêté plus tôt :
// aucun Fahrer du monde de banc n'a de Führerschein — voir P069-02 —, d'où ce
// banc au niveau de la porte et du dépôt, en démo.)
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { fahrtFehler } from "../../modules/fahrgemeinschaft/logic.js";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const FAHRT = { datum: "2099-11-12", baustelle: "P069-BS", fahrerId: "p069-fahrer", fahrerName: "P069 Fahrer", plaetze: 3 };

describe("Parcours 069 · Fahrgemeinschaft — l'heure de départ impossible", () => {
  it("la porte refuse « 25:99 », « 7:75 » et un texte qui n'est pas une heure", () => {
    for (const z of ["25:99", "7:75", "morgen früh"]) {
      expect(fahrtFehler({ ...FAHRT, abfahrtZeit: z }), `« ${z} » passe la porte`).toBeTruthy();
    }
  });

  it("le dépôt n'enregistre pas une Fahrt partant à 25:99", async () => {
    let fehler = null;
    try { await fahrgemeinschaftRepository.anlegen({ ...FAHRT, abfahrtZeit: "25:99" }, "banc"); } catch (e) { fehler = e; }
    expect(fehler, "la Fahrt à 25:99 a été enregistrée").toBeTruthy();
    expect((await fahrgemeinschaftRepository.liste()).filter((f) => f.abfahrtZeit === "25:99")).toEqual([]);
  });

  it("témoins verts : vide, « 06:30 » et « 6:30 » passent", () => {
    for (const z of ["", "06:30", "6:30"]) expect(fahrtFehler({ ...FAHRT, abfahrtZeit: z })).toBeNull();
  });
});
