// M10 (03.12) zwilling-lernen — les DONNÉES INVENTÉES des bancs du lot L (aucun nom de personne : des fonctions et des Abläufe
// génériques ; aucune donnée de paie : des nombres de jours ouvrés). Partagées par le banc vitest, la scène Chromium et le
// générateur de l'empreinte AUS (prise sur la base fc3f77f57a).
export const LF = [
  { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung" },
  { id: "fuhrpark_uebergabe", name: "Fuhrpark" }, { id: "verwaltung", name: "Verwaltung" }, { id: "personal_lohn", name: "Lohnbüro" },
];
export const LM = [
  { id: "baustelle_vorbereiten", name: "Baustelle vorbereiten", version: 1, schritte: [
    { nr: 1, funktion_id: "einsatzleitung", titel: "Verkehrsschilder bestellen", frist_werktage: 3 },
    { nr: 2, funktion_id: "verwaltung", titel: "Unterlagen ablegen", frist_werktage: 2 },
    { nr: 3, funktion_id: "einsatzleitung", titel: "Einsatz planen", frist_werktage: 2 }] },
  { id: "fahrzeugwechsel", name: "Fahrzeugwechsel", version: 1, schritte: [
    { nr: 1, funktion_id: "einsatzleitung", titel: "Übergabe vorbereiten", frist_werktage: 2 },
    { nr: 2, funktion_id: "fuhrpark_uebergabe", titel: "Übergabe", frist_werktage: 1 }] },
  { id: "monatsabschluss_lohn", name: "Monatsabschluss", version: 1, schritte: [
    { nr: 1, funktion_id: "einsatzleitung", titel: "Liste prüfen", frist_werktage: 2 },
    { nr: 2, funktion_id: "personal_lohn", titel: "Abschließen", frist_werktage: 3 }] },
  { id: "auslagen", name: "Auslagen", version: 1, schritte: [
    { nr: 1, funktion_id: "einsatzleitung", titel: "Beleg sichten", frist_werktage: 2 },
    { nr: 2, funktion_id: "verwaltung", titel: "Beleg buchen", frist_werktage: 2 },
    { nr: 3, funktion_id: "einsatzleitung", titel: "Erstatten", frist_werktage: 2 },
    { nr: 4, funktion_id: "fuhrpark_uebergabe", titel: "Fahrtenbuch", frist_werktage: 2 }] },
  { id: "alt", name: "Alt", archiviert: true, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Fahrzeug holen", frist_werktage: 1 }] },
];
const s = (ablauf_id, nr, funktion_id, n, median_wt, mit_frist, im_soll) => ({ ablauf_id, nr, funktion_id, n, median_wt, mittel_wt: median_wt, mit_frist, im_soll });
/** La réponse de netz_messung(30) (forme de 20261203000300). */
export const LMESS = {
  tage: 30, von: "2026-11-04", bis: "2026-12-03", gekappt: false, gesamt: { n: 52, median_wt: 2, mit_frist: 50, im_soll: 36 },
  schritte: [
    s("baustelle_vorbereiten", 1, "einsatzleitung", 9, 5, 9, 3),     // 9 cas, médiane 5 > Frist 3 : Frist 3 → 5 ; 33 % : escalade ; mot « Verkehr… schild » → Sicherung
    s("fahrzeugwechsel", 1, "einsatzleitung", 5, 2, 5, 5),           // 5 cas, médiane = Frist : pas de délai ; voisin Fuhrpark → wandern
    s("baustelle_vorbereiten", 3, "einsatzleitung", 4, 6, 4, 0),     // 4 cas : proposé aussi depuis le 24.12 (hier sous le seuil de 5)
    s("monatsabschluss_lohn", 1, "einsatzleitung", 8, 4, 8, 2),      // Lohn : Frist oui, escalade seulement Erinnerung, jamais wandern
    s("auslagen", 3, "einsatzleitung", 6, 1, 6, 1),                  // Geld (Erstatten) : Frist 2 → 1, escalade seulement Erinnerung, jamais wandern
    s("auslagen", 1, "einsatzleitung", 7, 2, 7, 7),                  // = Frist, 100 % : rien ; Ablauf « Auslagen » (Geld, par le mot) : jamais wandern malgré le voisin Fuhrpark (n° 4)
    s("alt", 1, "einsatzleitung", 12, 4, 12, 0),                     // archivé : rien
  ],
  funktionen: [{ funktion_id: "einsatzleitung", n: 51, median_wt: 3, mittel_wt: 3.2, mit_frist: 51, im_soll: 18, offen: 14, ueberfaellig: 6 },
    { funktion_id: "sicherung", n: 3, median_wt: 1, mittel_wt: 1, mit_frist: 3, im_soll: 3, offen: 1, ueberfaellig: 0 },
    { funktion_id: "fuhrpark_uebergabe", n: 2, median_wt: 1, mittel_wt: 1, mit_frist: 2, im_soll: 2, offen: 0, ueberfaellig: 0 }],
  engpaesse: [{ funktion_id: "einsatzleitung", ueberfaellig: 6, median_wt: 3 }], auto_geschlossen: 4, auto_gruende: { fakt_da: 4 }, auto_vorschlaege: 0,
};
