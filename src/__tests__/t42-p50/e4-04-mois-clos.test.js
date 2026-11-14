// ============================================================
//  E4-04 au 43 — mesure demandée par M4 (…d71ec197c, 21:01Z) : « un mois clos NE BOUGE PAS ; le geste n'est permis
//  que par un vertragWechsel DATÉ (1er jour du premier mois ouvert), avec un banc qui prouve que l'Abrechnung des
//  mois clos est identique avant et après. Sinon E4-04 va dans TROUS. »
//  Banc TÉMOIN (il décrit le code tel qu'il est, il ne le change pas). Monde inventé, aucune donnée réelle.
//  Il mesure, sur le Nachweis d'un mois clos (nachweisMonat, qui lit le contrat du mois par maVertragAm) :
//   ① fiche SANS contrat (le cas E4-04) + vertragWechsel daté du 1er mois ouvert → le mois clos CHANGE ;
//      sous l'interrupteur VERTRAGWECHSEL_RUECKWIRKEND aussi (aucun Verlauf n'est écrit : l'ancien contrat est vide) ;
//   ② contraste, fiche AVEC contrat (le cas E4-08) + le même geste daté → le mois clos est IDENTIQUE.
//  Conclusion pour GESTES-43 : l'app ne sait pas poser un contrat sur une fiche vide sans toucher les mois clos.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { vertragWechsel, vertragAm, vertragSchalterLeserSetzen, VERTRAGWECHSEL_RUECKWIRKEND } from "../../lib/vertrag.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";

const ZU = "2026-09";            // mois clos du monde inventé
const AB = "2026-11-01";         // 1er jour du premier mois ouvert
const NEU = "vollzeit_168";
const sdMit = (ma) => ({ mitarbeiter: [ma], loehne: { [ma.id]: { std: 14 } } });
const einsaetze = [{ name: "Probe Neun", maId: "q1x2y3z", datum: `${ZU}-14`, tag: `${ZU}-14`, von: "07:00", bis: "15:00", stunden: 8, funktion: "Helfer" }];
const nachweis = (ma) => JSON.stringify(nachweisMonat({ monat: ZU, name: ma.name, sd: sdMit(ma), einsaetze }));
const poser = (ma) => ({ ...ma, ...vertragWechsel(ma, NEU, AB) });

afterEach(() => vertragSchalterLeserSetzen(null));

describe("E4-04 au 43 — un contrat daté sur une fiche vide touche-t-il un mois clos ?", () => {
  const leer = { id: "q1x2y3z", name: "Probe Neun", vertrag: "" };
  it("① fiche SANS contrat : aucun Verlauf écrit, le contrat posé vaut pour le mois clos, le Nachweis du mois clos change", () => {
    const nach = poser(leer);
    expect(nach.vertragVerlauf).toBeUndefined();
    expect(vertragAm(leer, `${ZU}-30`)).toBe("");
    expect(vertragAm(nach, `${ZU}-30`)).toBe(NEU);
    expect(nachweis(nach)).not.toBe(nachweis(leer));
  });
  it("① bis — sous l'interrupteur VERTRAGWECHSEL_RUECKWIRKEND : pareil", () => {
    vertragSchalterLeserSetzen((n) => n === VERTRAGWECHSEL_RUECKWIRKEND);
    const nach = poser(leer);
    expect(nach.vertragVerlauf).toBeUndefined();
    expect(vertragAm(nach, `${ZU}-30`)).toBe(NEU);
    expect(nachweis(nach)).not.toBe(nachweis(leer));
  });
  it("② contraste, fiche AVEC contrat : le Verlauf garde l'ancien jusqu'à la veille, le Nachweis du mois clos est identique", () => {
    const alt = { id: "q1x2y3z", name: "Probe Neun", vertrag: "teilzeit_80" };
    const nach = poser(alt);
    expect(nach.vertragVerlauf).toEqual([{ bis: "2026-10-31", vertrag: "teilzeit_80" }]);
    expect(vertragAm(nach, `${ZU}-30`)).toBe("teilzeit_80");
    expect(nachweis(nach)).toBe(nachweis(alt));
  });
});
