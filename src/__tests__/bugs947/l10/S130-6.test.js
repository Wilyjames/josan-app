// ============================================================
//  BUGS-947 / L10 · S130-6 — LE JEU D'ESSAI EMPORTAIT UN REGLAGE REEL DE LA
//  MAISON.
//
//  Le fait : `stammdatenMitSaat` posait `fahrzeugKostenTag: 24` SANS
//  REGARDER, et `stammdatenOhneSaat` le SUPPRIMAIT. Une maison reglee a 40 €
//  qui sert une fois le jeu d'essai perdait son chiffre — et le cout
//  vehicule tombait a zero dans tous les totaux, sans un mot, puisque
//  `+sd.fahrzeugKostenTag || 0` traite l'absence comme un zero.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  stammdatenMitSaat, stammdatenOhneSaat, SAAT_FAHRZEUG_KOSTEN_TAG,
} from "../../../modules/einsatzsteuerung/saat.js";

describe("S130-6 · le semis ne touche pas a un reglage reel", () => {
  it("une valeur reglee est GARDEE par le semis", () => {
    const mit = stammdatenMitSaat({ mitarbeiter: [], fahrzeugKostenTag: 40 });
    expect(mit.fahrzeugKostenTag).toBe(40);
    expect(mit.saatFahrzeugKosten).toBeUndefined();
  });

  it("et elle survit a la purge — c'est le defaut meme", () => {
    const mit = stammdatenMitSaat({ mitarbeiter: [], fahrzeugKostenTag: 40 });
    const ohne = stammdatenOhneSaat(mit);
    expect(ohne.fahrzeugKostenTag).toBe(40);
    expect(ohne.saatFahrzeugKosten).toBeUndefined();
  });

  it("un trou est comble par le semis, marque, et repart avec lui", () => {
    const mit = stammdatenMitSaat({ mitarbeiter: [] });
    expect(mit.fahrzeugKostenTag).toBe(SAAT_FAHRZEUG_KOSTEN_TAG);
    expect(mit.saatFahrzeugKosten).toBe(true);
    const ohne = stammdatenOhneSaat(mit);
    expect("fahrzeugKostenTag" in ohne).toBe(false);
    expect("saatFahrzeugKosten" in ohne).toBe(false);
  });

  it("un reglage qui vaut EXACTEMENT la valeur du semis reste quand meme", () => {
    // C'est pour ce cas-la que le marqueur existe : aucune comparaison de
    // valeurs ne peut distinguer « regle a 24 » de « pose par le semis ».
    const mit = stammdatenMitSaat({ mitarbeiter: [], fahrzeugKostenTag: SAAT_FAHRZEUG_KOSTEN_TAG });
    expect(mit.saatFahrzeugKosten).toBeUndefined();
    expect(stammdatenOhneSaat(mit).fahrzeugKostenTag).toBe(SAAT_FAHRZEUG_KOSTEN_TAG);
  });

  it("un taux deja regle pour une fiche de semis n'est pas ecrase", () => {
    const erste = stammdatenMitSaat({ mitarbeiter: [] });
    const id = Object.keys(erste.loehne)[0];
    const satzVorher = erste.loehne[id].std;
    expect(satzVorher).toBeGreaterThan(0);
    const geaendert = { ...erste, loehne: { ...erste.loehne, [id]: { std: 99 } } };
    const zweite = stammdatenMitSaat(geaendert);
    expect(zweite.loehne[id].std).toBe(99);
    // Et un trou est toujours comble.
    const ohneSatz = { ...erste, loehne: { ...erste.loehne, [id]: {} } };
    expect(stammdatenMitSaat(ohneSatz).loehne[id].std).toBe(satzVorher);
  });

  it("les reglages voisins gardent leur contrat d'avant", () => {
    const mit = stammdatenMitSaat({ mitarbeiter: [], verbrauch: 11, preis: 2.1 });
    expect(mit.verbrauch).toBe(11);
    expect(mit.preis).toBe(2.1);
    const leer = stammdatenMitSaat({ mitarbeiter: [] });
    expect(leer.verbrauch).toBe(8);
    expect(leer.preis).toBe(1.85);
  });

  it("la purge retire bien les fiches et les taux du semis", () => {
    const mit = stammdatenMitSaat({ mitarbeiter: [{ id: "MA-echt", name: "Anna Beispiel" }] });
    expect(mit.mitarbeiter.length).toBeGreaterThan(1);
    const ohne = stammdatenOhneSaat(mit);
    expect(ohne.mitarbeiter).toEqual([{ id: "MA-echt", name: "Anna Beispiel" }]);
    expect(Object.keys(ohne.loehne)).toEqual([]);
  });
});
