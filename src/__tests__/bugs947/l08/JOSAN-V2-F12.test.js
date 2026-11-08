// ============================================================
//  BUGS-947 · L08 · JOSAN-V2-F12 — LA TABLE « NOCH FEHLENDE SCHRITTE »
//  SORTAIT SANS COLONNES ET SANS CELLULES.
//
//  CONSTAT (rapport d'audit, 76b259d1c, qualitaet.js l.~108-113) :
//
//    spalten: [{ kopf: "Schritt", wert: (x) => x }],
//    objekte: fehlt,
//
//  Les colonnes etaient donnees en OBJETS. Or `tabelleAus`
//  (dokumentation/logic.js l.385) ne retient que les colonnes en TABLEAU :
//
//    const sp = (spalten || []).filter((s) => Array.isArray(s) && s.length >= 2);
//
//  L'objet tombe donc du filtre : `sp` est vide, `kopf` est vide, et chaque
//  ligne est un tableau vide. La table partait avec un titre et rien dedans.
//  Mesure sur le code d'avant : kopf [] au lieu de ["Schritt"], et six lignes
//  sans aucune cellule.
//
//  CE QUE CELA COUTAIT : les etapes qui manquent a une non-conformite
//  n'apparaissaient JAMAIS au dossier — contre la promesse ecrite en tete de
//  ce fichier meme (« le livre affiche les etapes qui manquent plutot que de
//  les taire »). Un dossier a moitie rempli se lisait comme un dossier plein.
//
//  PORTE REELLE : `qualitaetsbuch`, fonction pure, et `nkFehlendeSchritte`
//  appele par elle. Aucune fonction mockee.
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { periodeSpanne } from "../../../modules/dokumentation/logic.js";
import { qualitaetsbuch } from "../../../modules/dokumentation/buecher/qualitaet.js";
import { nkFehlendeSchritte } from "../../../lib/audit/nichtkonformitaeten.js";

const SPANNE = periodeSpanne({ art: "monat", datum: "2026-06-01" });

// Une non-conformite NUE : rien n'est rempli, donc SIX etapes manquent
// (`ursache_unvollstaendig` est la branche ELSE de `ursache`, elle ne s'ajoute
// pas a elle — c'est `nkFehlendeSchritte` qui le dit, l.209-221).
const NK_NU = {
  id: "NK-1", erfasstAm: "2026-06-10T09:00:00.000Z",
  herkunft: { art: "intern" }, ziel: { bezeichnung: "Musterbahnhof Nord" },
};

// Une non-conformite a MOITIE remplie : l'evaluation et la mesure immediate
// sont la, le reste manque. C'est le cas que le livre promet de ne pas taire.
const NK_HALB = {
  id: "NK-2", erfasstAm: "2026-06-12T09:00:00.000Z",
  herkunft: { art: "intern" }, ziel: { bezeichnung: "Musterstrecke Sued" },
  bewertung: { schwere: "mittel", wesentlich: false },
  sofortmassnahme: { text: "Bereich abgesperrt" },
};

const welt = (nks) => ({ freigaben: {}, nichtkonformitaeten: nks, vorlagen: [], verlauf: [] });
const tabellen = (buch) => buch.objekte.flatMap((o) => (o.bloecke || []).filter((b) => b.typ === "tabelle"));
const schritteTabelle = (buch) => tabellen(buch).find((b) => /fehlende Schritte/i.test(String(b.titel)));

describe("JOSAN-V2-F12 · les etapes qui manquent sont ECRITES au dossier", () => {
  it("premisse : la non-conformite nue a six etapes manquantes, la moitie remplie en a quatre", () => {
    expect(nkFehlendeSchritte(NK_NU)).toEqual(
      ["bewertung", "sofortmassnahme", "ursache", "massnahmen", "wirksamkeit", "abschluss"]);
    expect(nkFehlendeSchritte(NK_HALB)).toEqual(
      ["ursache", "massnahmen", "wirksamkeit", "abschluss"]);
  });

  it("la table existe, et elle a UNE colonne nommee", () => {
    const { buch } = qualitaetsbuch(welt([NK_NU]), { spanne: SPANNE });
    const t = schritteTabelle(buch);
    expect(t, "la table « Noch fehlende Schritte » est au dossier").toBeTruthy();
    expect(t.kopf, "une colonne, et elle porte un nom").toEqual(["Schritt"]);
  });

  it("elle porte UNE LIGNE PAR ETAPE, et chaque ligne a sa cellule remplie", () => {
    const { buch } = qualitaetsbuch(welt([NK_NU]), { spanne: SPANNE });
    const t = schritteTabelle(buch);
    expect(t.zeilen.length).toBe(6);
    for (const z of t.zeilen) {
      expect(z.length, "une cellule par colonne").toBe(1);
      expect(z[0], "et elle n'est ni vide ni le tiret du vide").toBeTruthy();
      expect(z[0]).not.toBe("—");
    }
  });

  it("et ce sont les etapes en toutes lettres, traduites — pas les clefs nues", () => {
    const { buch } = qualitaetsbuch(welt([NK_HALB]), { spanne: SPANNE });
    const dits = schritteTabelle(buch).zeilen.map((z) => z[0]);
    expect(dits).toContain("Ursachenanalyse fehlt");
    expect(dits).toContain("Wirksamkeit nicht geprüft");
    // 28.10.2026 · EXT-03 — « nicht abgeschlossen » → « Noch nicht geschlossen » : le livre dit
    // désormais le MOT DE L'ÉCRAN (NK_FEHLT_WORT, lu par NkRegister.jsx) ; « Inhalt = Bildschirm ».
    // Même force : l'étape de clôture, en toutes lettres, présente.
    expect(dits).toContain("Noch nicht geschlossen");
    expect(dits, "ce qui EST fait ne s'y trouve pas").not.toContain("Bewertung fehlt");
    expect(dits, "ni la clef nue de la source").not.toContain("ursache");
  });

  it("un dossier complet n'a pas de table du tout — on ne dit pas « rien ne manque » avec une table vide", () => {
    const complet = {
      ...NK_HALB, id: "NK-3",
      ursache: { warum: ["a", "b", "c", "d", "e"] },
      massnahmen: [{ id: "M-1", text: "Gelaender erneuert", gemeldetAm: "2026-06-15" }],
      wirksamkeit: { geprueftAm: "2026-06-20", selbstgeprueft: false },
      abschluss: { am: "2026-06-21" },
    };
    expect(nkFehlendeSchritte(complet), "premisse : plus rien ne manque").toEqual([]);
    const { buch } = qualitaetsbuch(welt([complet]), { spanne: SPANNE });
    expect(schritteTabelle(buch)).toBeFalsy();
  });
});
