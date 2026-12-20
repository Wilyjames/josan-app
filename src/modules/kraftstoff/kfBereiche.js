// ============================================================
//  03.11.2026 · LA KRAFTSTOFF-ZENTRALE — les Bereiche du Leitstand.
//  Inhaber : « Kraftstoff … deux profils différents » : la Zentrale du
//  profil Kraftstoff est SON module, `fuel`. Ses neuf onglets sont rangés
//  en quatre Bereiche ; AUCUN onglet n'est retiré ni renommé (n°60), chaque
//  onglet appartient à exactement un Bereich (banc kraftstoff-bereiche).
// ============================================================

export const KF_BEREICHE = Object.freeze([
  { id: "eingang", icon: "fuel", titel: "Anfragen & Ausgabe", unter: "Neue Tankanfragen, Geld und Karte ausgeben, zurücknehmen.", segs: ["postfach", "anfragen", "ar"] },
  { id: "belege", icon: "beleg", titel: "Belege & Geld", unter: "Tankbelege prüfen, Baustellen zuordnen, Rückzahlungen.", segs: ["belege", "zuordnung", "rueck"] },
  { id: "analyse", icon: "chart", titel: "Verbrauch & Bericht", unter: "Verbrauch je Fahrzeug, Navigation, der Bericht.", segs: ["verbrauch", "navigation", "bericht"] },
  { id: "einstellungen", icon: "einstellungen", titel: "Einstellungen", unter: "Preise, Schwellen, Regeln des Moduls.", segs: ["einstellungen"] },
]);

// n°1058-b · ui:entete_alle_1123 (avec n°1055 AN) : la barre `ks-ansicht` (Leitstand | Auswertung) quitte l'écran ;
//  « Auswertung » devient une pastille de la bande, après les quatre Bereiche. KF_BEREICHE ne bouge pas.
export const KF_BEREICHE_AUSWERTUNG = Object.freeze([...KF_BEREICHE,
  Object.freeze({ id: "auswertung", icon: "chart", titel: "Auswertung (Wochen-Tabelle)", unter: "Kilometer, Liter und Kosten je Woche.", segs: ["v1"] })]);

export const KF_REITER_LABEL = Object.freeze({
  postfach: "Postfach", ar: "Ausgabe · Rückgabe", anfragen: "Anfragen", belege: "Belege & Konten", zuordnung: "Zuordnung",
  rueck: "Rückzahlungen", verbrauch: "Verbrauch", navigation: "Navigation", bericht: "Bericht", einstellungen: "Einstellungen",
});
