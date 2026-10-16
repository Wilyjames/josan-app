// BUGS-947 / L03 — S072-6, S072-7 et S072-8 (lnwStand.js)
//
// S072-6 : une ligne de FEUILLE (`blatt1`, `blatt2`…) est une PERSONNE a un
//   JOUR, et sa clé vient de la ligne elle-meme. Quand elle manque — un nom
//   vide, un jour vide, une ligne corrigee a la main —, le code retombait sur
//   le MEME INDEX dans le brouillon neuf. Or le plan deplace les lignes : un
//   jour ajoute, une personne retiree, et la correction se reposait sur la
//   ligne D UNE AUTRE PERSONNE, avec sa provenance et sa date. Une correction
//   perdue se voit ; une correction posee chez le voisin se signe.
//
// S072-7 et S072-8 : « pas de liste » n est pas « toutes les Baustellen ». Le
//   filtre tenait `!Array.isArray(d.baustellen)` pour un accord : un document
//   ancien, sans tableau `baustellen`, concourait pour N IMPORTE QUELLE
//   Baustelle, et avec une version plus haute il GAGNAIT. L etat depose d un
//   chantier se lisait alors sur le document d un autre.
import { describe, it, expect } from "vitest";
import { letzterStandInhalt, abgelegteVorbereitung } from "../../../lib/lnwStand.js";

const PERIODE = { von: "2026-10-05", bis: "2026-10-06" };
const T1 = "2026-10-06T09:00:00.000Z";
const T2 = "2026-10-06T10:00:00.000Z";

// ------------------------------------------------------------
//  S072-6 — une correction sans clé ne se repose pas a l aveugle.
// ------------------------------------------------------------
/** Une ligne de feuille SANS nom ni jour : elle n a donc aucune clé. */
const ohneSchluessel = (bemerkungen, am) => ({
  tagFwd: "", name: "", bemerkungen,
  quellen: { bemerkungen: { schicht: "befund", herkunft: "ln-manager", am, von: "LN Muster" } },
});
const mitSchluessel = (tagFwd, name, bemerkungen) => ({ tagFwd, name, bemerkungen });

const dokument = (zeilen) => ({
  id: "dok-s072-6", vorlage: "LNW-FWD", version: 1, erstelltAm: T1, erstelltVon: "LN Muster",
  zeitraum: PERIODE, zustand: "entwurf", felder: {}, tabellen: { blatt1: zeilen },
});

describe("S072-6 — une correction de feuille sans cle part dans « ohneZeile »", () => {
  it("elle ne se pose plus sur la ligne d une autre personne", () => {
    const dok = dokument([ohneSchluessel("von Hand", T2)]);
    // Le brouillon neuf a BOUGE : a l index 0 il y a maintenant quelqu un
    // d autre, avec sa propre remarque.
    const entwurf = { felder: {}, tabellen: { blatt1: [mitSchluessel("Mo 05.10.", "P-ZORA MUSTER", "6 x Sh2")] } };
    const r = letzterStandInhalt({ entwurf, zeilen: [], dokument: dok, planStaende: [] });
    expect(r.ohneZeile).toHaveLength(1);
    expect(r.behalten).toEqual([]);
    // Et la ligne de P-ZORA garde SA remarque, intacte.
    expect(r.tabellen.blatt1[0].bemerkungen).toBe("6 x Sh2");
    expect(r.tabellen.blatt1[0].name).toBe("P-ZORA MUSTER");
  });

  it("une correction AVEC cle se repose toujours, sur SA ligne", () => {
    const korrigiert = {
      tagFwd: "Mo 05.10.", name: "P-ZORA MUSTER", bemerkungen: "von Hand",
      quellen: { bemerkungen: { schicht: "befund", herkunft: "ln-manager", am: T2, von: "LN Muster" } },
    };
    const dok = dokument([korrigiert]);
    // Le brouillon neuf a insere quelqu un AVANT elle : l index change.
    const entwurf = { felder: {}, tabellen: { blatt1: [
      mitSchluessel("Mo 05.10.", "P-ANNA MUSTER", "2 x FA"),
      mitSchluessel("Mo 05.10.", "P-ZORA MUSTER", "6 x Sh2"),
    ] } };
    const r = letzterStandInhalt({ entwurf, zeilen: [], dokument: dok, planStaende: [] });
    expect(r.behalten).toHaveLength(1);
    expect(r.behalten[0].zeile).toBe(1);
    expect(r.tabellen.blatt1[1].bemerkungen).toBe("von Hand");
    // Et la voisine n a rien recu.
    expect(r.tabellen.blatt1[0].bemerkungen).toBe("2 x FA");
  });

  it("une table qui n est PAS une feuille garde son repli par position", () => {
    const korrigiert = {
      feldA: "von Hand",
      quellen: { feldA: { schicht: "befund", herkunft: "ln-manager", am: T2, von: "LN Muster" } },
    };
    const dok = {
      id: "dok-s072-6b", vorlage: "LNW-FWD", version: 1, erstelltAm: T1, erstelltVon: "LN Muster",
      zeitraum: PERIODE, zustand: "entwurf", felder: {}, tabellen: { material: [korrigiert] },
    };
    const entwurf = { felder: {}, tabellen: { material: [{ feldA: "aus dem Plan" }] } };
    const r = letzterStandInhalt({ entwurf, zeilen: [], dokument: dok, planStaende: [] });
    expect(r.behalten).toHaveLength(1);
    expect(r.tabellen.material[0].feldA).toBe("von Hand");
  });
});

// ------------------------------------------------------------
//  S072-7 / S072-8 — une Baustelle demandee doit etre NOMMEE.
// ------------------------------------------------------------
const abgelegt = (o) => ({
  id: "dok", vorlage: "LNW-FWD", version: 1, erstelltAm: T1, erstelltVon: "LN Muster",
  zeitraum: PERIODE, zustand: "entwurf", felder: {}, tabellen: { blatt1: [] }, ...o,
});

describe("S072-7 / S072-8 — un document sans liste de Baustellen ne gagne plus", () => {
  it("un vieux document sans `baustellen` ne concourt plus pour une Baustelle nommee", () => {
    const vieux = abgelegt({ id: "alt", version: 9, erstelltAm: T2 });
    const bon = abgelegt({ id: "neu", version: 1, baustellen: ["P-KW40|0"] });
    expect(abgelegteVorbereitung([vieux, bon], PERIODE, "P-KW40|0").id).toBe("neu");
  });

  it("et seul, il ne gagne pas non plus : il n y a rien de depose pour ce chantier", () => {
    const vieux = abgelegt({ id: "alt", version: 9 });
    expect(abgelegteVorbereitung([vieux], PERIODE, "P-KW40|0")).toBeNull();
  });

  it("un document d UNE AUTRE Baustelle ne gagne pas non plus", () => {
    const autre = abgelegt({ id: "andere", version: 9, baustellen: ["P-KW40|1"] });
    expect(abgelegteVorbereitung([autre], PERIODE, "P-KW40|0")).toBeNull();
  });

  it("SANS Baustelle demandee, tout document de la periode concourt, comme avant", () => {
    const v1 = abgelegt({ id: "a", version: 1 });
    const v2 = abgelegt({ id: "b", version: 2, erstelltAm: T2 });
    expect(abgelegteVorbereitung([v1, v2], PERIODE).id).toBe("b");
  });

  it("la derniere version de LA BONNE Baustelle est prise", () => {
    const v1 = abgelegt({ id: "a", version: 1, baustellen: ["P-KW40|0"] });
    const v2 = abgelegt({ id: "b", version: 2, erstelltAm: T2, baustellen: ["P-KW40|0"] });
    expect(abgelegteVorbereitung([v1, v2], PERIODE, "P-KW40|0").id).toBe("b");
  });
});
