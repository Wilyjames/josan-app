// ============================================================
//  03.11.2026 · LES BEREICHE DES PROJEKTE — Ressort « Projekte ».
//  Inhaber (03.11 soir) : « Projekte & Nachträge doit également avoir sa
//  centrale ». Même langage que Kraftstoff et Unterkunft : un Kopf (Ressort),
//  des Bereiche. L'étage 1 n'a pas d'onglets mais trois parties — la liste
//  des projets, le Baustellen-Register (avec les numéros du plan sans
//  projet), le Preiskatalog. Chaque partie est dans exactement un Bereich ;
//  AUCUNE n'est retirée (n°60) : le Bereich choisit ce qui se montre.
// ============================================================

import { projektDokuAn } from "./projektDoku1214.js";   // DOK (14.12) : l'onglet Dokumentation sous sa clé (bas de fichier)

export const PJ_BEREICHE = Object.freeze([
  { id: "projekte", icon: "doc", titel: "Projekte & Nachträge", unter: "Budget, Soll/Ist und Nachträge je Projekt.", segs: ["projekte"] },
  { id: "register", icon: "liste", titel: "Baustellen-Register", unter: "Nummern aus dem Plan, nach Kunde geordnet.", segs: ["register"] },
  { id: "katalog", icon: "euro", titel: "Preiskatalog", unter: "Verkaufspreise je Kunde und Funktion.", segs: ["katalog"] },
]);

export const PJ_REITER_LABEL = Object.freeze({
  projekte: "Projekte & Nachträge", register: "Baustellen-Register", katalog: "Preiskatalog",
});

// ------------------------------------------------------------
//  DOK (14.12.2026) · ordre Z1 (Q1) : l'onglet « Dokumentation » du module, sous la clé projekte:dokumentation_1214.
//  AUS : rien ne change (aucun objet touché). AN : + un Bereich « dokumentation » ajouté à la liste DÉJÀ construite
//  (`pjListe`, l'objet neuf rendu par lnVersandEinstieg) — PJ_BEREICHE et PJ_REITER_LABEL restent figés, intouchés.
// ------------------------------------------------------------

export const PJ_DOKU_BEREICH = Object.freeze({ id: "dokumentation", icon: "doc", titel: "Dokumentation",
  unter: "Wochenbericht je Baustelle und KW — unterschrieben, als PDF.", segs: ["dokumentation"] });

/** Ajoute l'onglet à `liste` ({ bereiche, reiter }) sous clé AN ; rend `liste`. Jamais deux fois. */
export function pjDokuEinstieg(liste) {
  let an; try { an = projektDokuAn(); } catch { an = false; }
  if (!an || !liste || !Array.isArray(liste.bereiche) || liste.bereiche.some((b) => b && b.id === PJ_DOKU_BEREICH.id)) return liste;
  liste.bereiche = [...liste.bereiche, PJ_DOKU_BEREICH];
  liste.reiter = { ...(liste.reiter || {}), dokumentation: PJ_DOKU_BEREICH.titel };
  return liste;
}
