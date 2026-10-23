// BUGS-947 · L06 · S169-1 — LA CONSOMMATION CONFIRMEE DISPARAISSAIT SANS UN MOT.
//
// `ereignisSchluessel` fabrique l'empreinte qui dit « ces deux lignes sont le
// MEME evenement ». Elle oubliait `storniert`. Une consommation annulee puis
// RESAISIE a l'identique portait donc la meme empreinte que l'annulation :
// `bewegungenEntdoppeln` gardait la PREMIERE ligne — la stornierte —, fondait
// la saisie valide dedans, et `schichtBilanz` passe les lignes `storniert`.
// Resultat : les pieces consommees ne comptaient plus, sans erreur ni message.
//
// On compte donc les pieces AVANT et APRES le bilan.
import { describe, it, expect } from "vitest";
import { bewegungenLesen, ereignisSchluessel, bewegungenEntdoppeln, schichtBilanz }
  from "../../../modules/material/bewegung.js";

const SCHICHT = { sid: "sch-1", baustelle: "Bf Altona", tag: "2026-10-05" };
const ARTIKEL = { id: "a1", name: "Leitkegel 75 cm", verbrauchsart: "verbrauch" };

/** La ligne annulee, puis la MEME saisie refaite — meme article, meme Schicht,
 *  meme quantite, meme unite, meme acteur. C'est le cas mesure. */
const ROH = () => ([
  { id: "b1", artikelId: "a1", name: ARTIKEL.name, typ: "verbrauch", menge: 6,
    einheit: "Stück", akteur: "Marek", ts: "2026-10-05T07:00:00Z",
    schicht: SCHICHT, storniert: true },
  { id: "b2", artikelId: "a1", name: ARTIKEL.name, typ: "verbrauch", menge: 6,
    einheit: "Stück", akteur: "Marek", ts: "2026-10-05T07:12:00Z",
    schicht: SCHICHT },
]);
const GELESEN = () => bewegungenLesen(ROH()).bewegungen;

describe("S169-1 · l'empreinte de dedoublonnage porte le drapeau storniert", () => {
  it("une ligne stornierte et sa resaisie ne sont PAS le meme evenement", () => {
    const [annule, valide] = GELESEN();
    expect(annule.storniert).toBe(true);
    expect(valide.storniert).toBe(false);
    expect(ereignisSchluessel(annule)).not.toBe(ereignisSchluessel(valide));
  });

  it("les deux lignes survivent au dedoublonnage : rien n'est fondu", () => {
    const { bewegungen, zusammengefasst } = bewegungenEntdoppeln(GELESEN());
    expect(bewegungen).toHaveLength(2);
    expect(zusammengefasst).toHaveLength(0);
    expect(bewegungen.map((b) => b.id).sort()).toEqual(["b1", "b2"]);
  });

  it("LE COMPTE DES PIECES : 6 consommees avant, 6 confirmees apres", () => {
    const gelesen = GELESEN();
    // AVANT le bilan : une seule ligne valide, 6 pieces.
    const pieces = gelesen.filter((b) => !b.storniert).reduce((n, b) => n + b.menge, 0);
    expect(pieces).toBe(6);

    // APRES le bilan : les 6 memes pieces, confirmees.
    const bilanz = schichtBilanz({ bewegungen: gelesen, schicht: SCHICHT, inventar: [ARTIKEL] });
    const z = bilanz.zeilen.find((x) => x.artikelId === "a1");
    expect(z, "la position existe dans le bilan").toBeTruthy();
    expect(z.benutzt).toBe(pieces);
    expect(z.bestaetigterVerbrauch).toBe(pieces);
    // Et l'annulation reste LISIBLE : elle ne compte pas, elle ne disparait pas.
    expect(z.herkunft.some((h) => h.quelle === "storno")).toBe(true);
  });

  it("un storno SEUL ne fabrique aucune consommation confirmee", () => {
    const nur = bewegungenLesen([ROH()[0]]).bewegungen;
    const bilanz = schichtBilanz({ bewegungen: nur, schicht: SCHICHT, inventar: [ARTIKEL] });
    const z = bilanz.zeilen.find((x) => x.artikelId === "a1");
    expect(z.benutzt).toBe(0);
    expect(z.bestaetigterVerbrauch).toBe(null);
  });
});
