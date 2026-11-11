// ============================================================
//  REV-DATENCENTER 1111 · parcours 066 F1 bis — LA FICHE D'UNE PIÈCE JUGE
//  AVEC LES PIÈCES SAISIES SANS FICHIER.
//
//  « ＋ Dokument hinzufügen » (Verwaltung) range la pièce sans `dateiId` ni
//  `fname`. La fiche du VIEUX titre (avec fichier, échu le 01.11) disait
//  « Aufenthaltstitel · abgelaufen » pour la personne, alors qu'un titre
//  valide jusqu'en 2029 est saisi et contrôlé — le plan la tient pour
//  planifiable. La liste du centre ne change pas : la pièce sans fichier
//  n'y entre pas. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { abgedeckteAnforderungen, eintragZurZeile } from "../../modules/datencenter/blicke.js";

const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const g = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-01-01T08:00:00Z" };
const ALT = { id: "d-alt", mitarbeiterId: "m-e", typId: "t-auf", dateiId: "f1", fname: "alt.pdf", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-01", pruefung: g, createdAt: "2024-01-01" };
const NEU = { id: "d-neu", mitarbeiterId: "m-e", typId: "t-auf", ausgestelltAm: "2026-11-02", ablaufAm: "2029-11-01", pruefung: g, createdAt: "2026-11-02" };

function fiche(maDokumente) {
  const VW = { dokumentTypen: [AUF], maFunktionen: {}, maDokumente };
  const l = leseDatencenter({ quellen: { verwaltung: VW, mitarbeiter: [{ id: "m-e", name: "E. Muster" }], _stand: { gelesenAm: "2026-11-11", fehlendeQuellen: [] } } });
  const e = eintragZurZeile(l.eintraege, "md:d-alt");
  return { liste: l.eintraege.map((x) => x.wurzel),
    anf: abgedeckteAnforderungen({ eintraege: l.eintraege, stand: l.stand, verwaltung: VW, stammdaten: {}, eintrag: e, stichtag: "2026-11-11" }) };
}

describe("066 F1 bis · la fiche ne dit plus « abgelaufen » quand un titre valide est saisi sans fichier", () => {
  it("avec le titre valide sans fichier : le vieux titre ne porte plus l'exigence", () => {
    const { anf, liste } = fiche([ALT, NEU]);
    expect(anf.filter((r) => r.ergebnis === "abgelaufen")).toEqual([]);
    expect(liste, "la liste du centre ne reçoit pas la pièce sans fichier").toEqual(["md:d-alt"]);
  });

  it("garde-fou : seul, le vieux titre reste « abgelaufen »", () => {
    expect(fiche([ALT]).anf.map((r) => r.ergebnis)).toEqual(["abgelaufen"]);
  });

  it("garde-fou : un titre sans fichier lui aussi échu ne couvre rien", () => {
    const { anf } = fiche([ALT, { ...NEU, ablaufAm: "2026-11-05" }]);
    expect(anf.map((r) => r.ergebnis)).toEqual(["abgelaufen"]);
  });
});
