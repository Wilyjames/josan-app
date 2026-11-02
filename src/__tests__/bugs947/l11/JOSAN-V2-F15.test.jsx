// ============================================================
//  BUGS-947 / L11 · C-SUR — JOSAN-V2-F15 : LA TACHE STORNEE SE ROUVRAIT.
//
//  La boite de stornierung de cet ecran promet en toutes lettres : « Eine
//  stornierte Aufgabe kann auf diesem Bildschirm nicht wieder geöffnet
//  werden. » La garde du bouton « In Bearbeitung » (l.767-769) excluait
//  `in_arbeit`, `erledigt`, `geprueft` et `blockiert` — et pas `storniert`.
//  Le bouton s'affichait donc sur une tache stornee, et un clic la reposait
//  en `in_arbeit` : l'ecran dementait sa propre boite.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { AufgabeZeile } from "../../../modules/koordination/components/TeamleiterBereich.jsx";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

const ko = {};
const zeile = (status) => renderToStaticMarkup(createElement(AufgabeZeile, {
  t: { id: "t1", titel: "Kabelschacht sichern", status, quelle: "zugewiesen",
    zugewiesenVon: "teamleiter", besitzerRolle: "material" },
  ko, toast: () => {}, akteur: "teamleiter",
}));

describe("BUGS-947 L11 · F15 — « In Bearbeitung » ne rouvre pas une tache stornee", () => {
  it("une tache STORNEE ne porte plus le bouton « In Bearbeitung »", () => {
    expect(zeile("storniert")).not.toContain("In Bearbeitung");
  });

  it("elle ne porte aucun des deux chemins de reprise", () => {
    const h = zeile("storniert");
    // « Weiter » est le mot de la reprise d'une tache BLOQUEE : il n'a rien
    // a faire sur une stornee non plus.
    expect(h).not.toContain("Weiter");
    // Ni « Erledigt », ni la stornierung elle-meme : les gardes d'origine
    // excluaient deja `storniert`, et on ne les a pas touchees.
    expect(h).not.toContain("Erledigt");
    expect(h).not.toContain("Stornieren");
  });

  it("et la boite dit la verite : sur cet ecran, rien ne la ramene", () => {
    const h = zeile("storniert");
    for (const mot of ["In Bearbeitung", "Weiter", "Wieder öffnen",
      "Abschließen (geprüft)"])
      expect(h, mot).not.toContain(mot);
  });

  it("les statuts qui DOIVENT porter la reprise la portent toujours", () => {
    // La correction ne retire qu'un statut : les autres chemins restent.
    expect(zeile("offen")).toContain("In Bearbeitung");
    expect(zeile("zugewiesen")).toContain("In Bearbeitung");
    expect(zeile("unzureichend")).toContain("In Bearbeitung");
    // Une tache bloquee garde SON mot, « Weiter » — un mot par geste.
    const bl = zeile("blockiert");
    expect(bl).toContain("Weiter");
    expect(bl).not.toContain("In Bearbeitung");
  });
});
