// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) : antragSpanne retire les
// fériés (3ᵉ paramètre, fériés fédéraux par défaut) — src/modules/antraege/logic.js. Banc repris de a/parcours-005-1111
// (p005-01-….rouge.test.js), assertions inchangées. Reste aux appelants App.jsx:22023/:22033 de passer
// feiertageZeitraum(data.stammdaten, von, bis) pour une liste de fériés propre à la maison.
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : Team › Antrag stellen › Urlaub & Abwesenheit ; Von 21.12.2026, Bis 04.01.2027 ;
//  le formulaire affiche « 15 Tage · davon 11 Arbeitstage » ; après l'envoi, Für dich › Gesendet
//  affiche « 21.12. – 04.01. · 11 Arbeitstage ».
//  OR le compte (urlaubVerbuchen, R3.2 ; la liste des absences, audit2 A1) ne débite PAS un jour
//  férié : lu–ve moins les fériés = 9. Le même congé porte deux chiffres selon l'écran, et c'est le
//  plus gros que le Mitarbeiter voit avant d'envoyer.
//  CAUSE : antragSpanne compte lu–ve sans aucun férié.
//  CORRECTION PROPOSÉE : antragSpanne(von, bis, feiertage = null) — `feiertage` = liste ISO ; à
//  défaut, les fériés fédéraux de l'année (lib/lohn.js deutscheFeiertage(jahr)) ; un jour férié lu–ve
//  ne compte pas dans `arbeitstage`. Appelants : App.jsx 22023/22033 passent
//  feiertageZeitraum(data.stammdaten, von, bis) (remplacement ligne pour ligne) ; gesendetAnsicht.js:38
//  garde l'appel à deux arguments (défaut fédéral).
// ============================================================
import { describe, it, expect } from "vitest";
import { antragSpanne } from "../../modules/antraege/logic.js";
import { gesendetKarte } from "../../modules/chat/gesendetAnsicht.js";
import { feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { abwesenheitsListe } from "../../modules/abwesenheit/logic.js";
import { demoData } from "../../lib/demoData.js";

const VON = "2026-12-21", BIS = "2027-01-04";
const sd = demoData().stammdaten;
const fer = feiertageZeitraum(sd, VON, BIS);
const antrag = { id: "p005-u1", typ: "urlaub", art: "Urlaub", name: "Test Person", von: VON, bis: BIS, erstellt: "2026-11-10T22:52:08.000Z" };
// Ce que le compte débite pour ce congé, une fois accordé (la liste des absences lit la règle d'urlaubVerbuchen).
const kontoTage = () => {
  const l = abwesenheitsListe({ antraege: [{ ...antrag, status: "genehmigt" }], heute: "2026-11-11", feiertage: (v, b) => feiertageZeitraum(sd, v, b) });
  return l.urlaub[0].tage;
};

describe("P005-01 · Urlaub : le nombre de jours lu par le Mitarbeiter = celui que le compte débite", () => {
  it("témoin (vert) : 25.12.2026 et 01.01.2027 sont fériés, le compte débite 9 jours", () => {
    expect(fer).toEqual(expect.arrayContaining(["2026-12-25", "2027-01-01"]));
    expect(kontoTage()).toBe(9);
  });
  it("le compteur du formulaire (antragSpanne avec les fériés de la maison) dit 9, pas 11", () => {
    expect(antragSpanne(VON, BIS, fer).arbeitstage).toBe(kontoTage());
  });
  it("sans liste passée, antragSpanne retire au moins les fériés fédéraux (25.12, 01.01)", () => {
    expect(antragSpanne(VON, BIS).arbeitstage).toBe(9);
  });
  it("Für dich › Gesendet dit le même chiffre que le compte", () => {
    expect(gesendetKarte({ ...antrag, status: "eingereicht" }).tage).toBe(kontoTage());
  });
  it("témoin (vert) : une semaine sans férié reste à 5", () => {
    expect(antragSpanne("2026-11-16", "2026-11-22").arbeitstage).toBe(5);
  });
});
