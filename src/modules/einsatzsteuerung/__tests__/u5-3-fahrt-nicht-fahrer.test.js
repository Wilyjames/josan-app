// ============================================================
//  E5 · U5.3 — LE CARBURANT APPARTIENT AU TRAJET, PAS AU CONDUCTEUR.
//
//  Contrat, verbatim :
//
//      « Le carburant appartient au TRAJET, pas au Fahrer. Le coût doit être
//        réparti entre les occupants du véhicule. »
//
//  CE QUE ÇA CHANGE. Aujourd'hui une Kraftstoff-Anfrage est attachée à un
//  Mitarbeiter — celui qui a payé. La rattacher au TRAJET n'est pas un
//  détail comptable : c'est la différence entre « Anna coûte cher » et « le
//  trajet vers Mainz coûte cher, et Anna le conduit ». Le premier énoncé
//  finit dans une évaluation de personne ; le second dans une décision de
//  planification.
//
//  LE DANGER QUE CE BANC FERME. Si les occupants ne sont pas connus, la
//  tentation est de diviser par 1 — et le conducteur porte tout. Ce n'est
//  pas une approximation prudente : c'est une IMPUTATION, silencieuse, à une
//  personne nommée.
//
//  C'est G2 sous sa SIXIÈME forme — et la première où l'inconnu ne fausse
//  pas un classement, mais désigne un coupable.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le coût se partage entre TOUS les occupants, conducteur compris.
//   F2  occupants inconnus → `unbekannt`. JAMAIS une division par 1.
//   F3  une liste vide non plus : « personne » n'est pas « une personne ».
//   F4  la part hérite de la `lage` du coût — une part d'estimation reste
//       une estimation.
//   F5  un coût inconnu ne se répartit pas : on ne divise pas `null`.
//   F6  les doublons ne gonflent pas le diviseur.
//   F7  le poste porte le nom du TRAJET, pas celui d'une personne.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  fahrtKostenTeilen, fahrtPosten, kraftstoffKosten, verbrauchJe100,
  LAGE, KOSTEN_LABEL, KOSTEN_ART,
} from "../logic.js";

const mesure = verbrauchJe100({ messung: { km: 400, liter: 52 } });   // 13 l/100
const COUT = kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: mesure, preisJeLiter: 1.8 });
const QUATRE = ["ma-anna", "ma-bernd", "ma-carla", "ma-dirk"];

describe("U5.3 — le carburant appartient au trajet", () => {
  it("F1 · le coût se partage entre TOUS les occupants, conducteur compris", () => {
    // En faire un cas a part est precisement l'erreur que cette unite corrige :
    // le conducteur occupe une place comme les autres.
    const r = fahrtKostenTeilen(COUT, QUATRE);
    expect(r.anteile).toHaveLength(4);
    expect(r.jeKopf).toBeCloseTo(COUT.betrag / 4, 2);
    expect(r.anteile.map((a) => a.maId)).toEqual(QUATRE);
    expect(r.grund).toMatch(/4/);
  });

  it("F2 · occupants inconnus → `unbekannt`, JAMAIS une division par 1", () => {
    // Diviser par 1 ferait porter TOUT au conducteur : une imputation
    // nominative deguisee en arrondi.
    for (const inconnu of [null, undefined]) {
      const r = fahrtKostenTeilen(COUT, inconnu);
      expect(r.jeKopf, "surtout pas le montant entier").toBe(null);
      expect(r.lage).toBe(LAGE.UNBEKANNT);
      expect(r.anteile).toHaveLength(0);
      expect(r.grund, "et il dit pourquoi").toMatch(/Insassen unbekannt/);
    }
  });

  it("F3 · une liste vide n'est pas « une personne »", () => {
    const r = fahrtKostenTeilen(COUT, []);
    expect(r.jeKopf).toBe(null);
    expect(r.lage).toBe(LAGE.UNBEKANNT);
  });

  it("F4 · la part hérite de la `lage` du coût", () => {
    // Une part d'estimation reste une estimation : la division ne rend rien
    // plus sur qu'avant.
    const maison = verbrauchJe100({ hausmittel: 8 });
    const estime = kraftstoffKosten({ km: 100, kmLage: LAGE.BERECHNET, verbrauch: maison, preisJeLiter: 1.8 });
    const r = fahrtKostenTeilen(estime, QUATRE);
    expect(r.lage).toBe(LAGE.GESCHAETZT);
    for (const a of r.anteile) expect(a.lage).toBe(LAGE.GESCHAETZT);
  });

  it("F5 · un coût inconnu ne se répartit pas", () => {
    const sansPrix = kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: mesure, preisJeLiter: null });
    const r = fahrtKostenTeilen(sansPrix, QUATRE);
    expect(r.jeKopf, "on ne divise pas null").toBe(null);
    expect(r.lage).toBe(LAGE.UNBEKANNT);
    expect(r.grund).toBeTruthy();
    expect(fahrtKostenTeilen(null, QUATRE).jeKopf).toBe(null);
  });

  it("F6 · les doublons ne gonflent pas le diviseur", () => {
    // Quelqu'un compte pour UNE place, meme s'il apparait deux fois dans la
    // liste — sinon la part de chacun baisse sans que personne ne monte.
    const r = fahrtKostenTeilen(COUT, ["ma-anna", "ma-anna", "ma-bernd", "", null]);
    expect(r.anteile).toHaveLength(2);
    expect(r.jeKopf).toBeCloseTo(COUT.betrag / 2, 2);
  });

  it("F7 · le poste porte le nom du TRAJET, pas celui d'une personne", () => {
    // Pour qu'un ecran ne puisse pas ecrire « Anna : 47 EUR de carburant »
    // sans dire de quel trajet il s'agit.
    const p = fahrtPosten({ ziel: "Mainz Hbf" }, COUT);
    expect(p.name).toContain("Mainz Hbf");
    expect(p.name).toContain(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
    expect(p.betrag).toBe(COUT.betrag);
    // sans destination connue, on garde le libelle nu — mais on n'invente
    // pas un nom de personne a la place.
    expect(fahrtPosten({}, COUT).name).toBe(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
  });
});
