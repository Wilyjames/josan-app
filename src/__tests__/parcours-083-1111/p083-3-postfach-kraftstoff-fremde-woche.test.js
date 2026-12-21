// ROUGE VOULU : une Kraftstoff-Anfrage liée à une Schicht d'UNE semaine est comptée dans le Kasten de TOUTES les semaines de la même Baustelle (km, litres, coût, « Ausgabe (n) ») — à verdir par la correction dans src/modules/kraftstoff/logic.js (kraftstoffProBaustelle, `passt`, l.1467-1469)
//
// Parcours 083 (Material / Lager · Kraftstoff), 11.11.2026, joué en local (1366×768), compte p-rolle-material :
// Disposition › Baustellen-Postfach, Kasten « Karlsruhe Gbf · KW 29 · 13.07.26 » → section « KRAFTSTOFF & TANKBELEGE » :
// « 120 km STRECKE · 9.6 L VERBRAUCH · ••• KOSTEN · Ausgabe (1) » pour une seule Anfrage genehmigt, celle de la Schicht
// du 02.11.2026 sur la même Baustelle. La même Anfrage est comptée dans les 25 Kästen de « Karlsruhe Gbf »
// (« 25 Wochen dieser Baustelle ») : la somme des Kästen la multiplie par 25.
//
// La cause : `passt` (logic.js:1466-1475) teste d'abord le préfixe `${weekTag}_${bi}_` du schichtId, puis, s'il échoue,
// le NOM de la Baustelle (`schichtInfo.baustelle`, que KraftstoffAnfrage.jsx:495 pose sur chaque Anfrage de Schicht)
// sans regarder la semaine : une Anfrage dont le schichtId désigne une AUTRE semaine passe par le nom.
//
// Données à la forme réelle : schichtId = `${week.tag}_${bi}_${d}_${pi}` (logic.js:1218), schichtInfo comme
// KraftstoffAnfrage.jsx:495, week.tag comme le Wochenplan (« 02.11-08.11.26 »).
import { describe, it, expect } from "vitest";
import { kraftstoffProBaustelle } from "../../modules/kraftstoff/logic.js";
import { postfachKraftstoff } from "../../modules/dateien/logic.js";

const WOCHE_NOV = "02.11-08.11.26";
const WOCHE_JUL = "13.07-19.07.26";
const ANF = {
  id: "ka-schicht-nov", maId: "ma-banc", name: "Banc Fahrer", status: "angenommen",
  schichtId: `${WOCHE_NOV}_0_1_0`,
  schichtInfo: { baustelle: "Karlsruhe Gbf", uhrzeit: "20:00-04:30", tagLabel: "Dienstag", datum: "03.11.26" },
  zielAdresse: "Karlsruhe Gbf", kmBerechnet: 120, betragFreigegeben: 30.24, fahrzeugTyp: "auto",
};
const FUELREQ = { anfragen: [ANF], transaktionen: [], belege: [] };
const kasten = (weekTag) => ({ key: `${weekTag}|0`, weekTag, bi: 0, title: "Karlsruhe Gbf", addr: "Güterbahnhof Karlsruhe", anrs: [] });

describe("P083-3 · le Kraftstoff d'un Kasten est celui de SA semaine", () => {
  it("témoin : le Kasten de la semaine de la Schicht compte l'Anfrage (120 km, 30,24 €)", () => {
    const k = postfachKraftstoff(FUELREQ, kasten(WOCHE_NOV), {}, 8);
    expect(k.anfragenAnzahl).toBe(1);
    expect(k.km).toBe(120);
    expect(k.betrag).toBe(30.24);
  });

  it("le Kasten de juillet de la même Baustelle ne compte PAS l'Anfrage de la Schicht de novembre", () => {
    const k = postfachKraftstoff(FUELREQ, kasten(WOCHE_JUL), {}, 8);
    expect(k.anfragenAnzahl).toBe(0);
    expect(k.km).toBe(0);
    expect(k.betrag).toBe(0);
  });

  it("même règle au niveau de kraftstoffProBaustelle (nom + semaine d'un autre Kasten)", () => {
    const r = kraftstoffProBaustelle(FUELREQ, { namen: ["Karlsruhe Gbf"], weekTag: WOCHE_JUL, bi: 0, tankbelegZuordnung: {}, verbrauch: 8 });
    expect(r.anfragen.map((a) => a.id)).toEqual([]);
  });
});
