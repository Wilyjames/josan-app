// ============================================================
//  VERNETZUNG V6.verw.3c (17.12.2026, B5) — DOMAINE verw : LES SEPT DERNIERS ABLÄUFE DE LA VERWALTUNG (7 pas).
//  Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : chacun de ces pas est une règle de la maison, un droit, une alarme qui part déjà
//  hors niveaux, ou un fait que le Zwilling ne peut pas constater. Chaque geste dit pourquoi il reste à 1.
//    sicherheitsrisikoMelden  l'alarme §12 part toujours, hors niveaux : le Zwilling n'y ajoute rien
//    kundenStammSetzen        « un client non réglé n'est jamais supposé » : le type déduit du nom ne vaut pas réglage
//    mitarbeiterEntfernt      même fait que la sortie atteinte des Stammdaten (st.entfernen, Vorschlag de V6.verw.2c)
//    verlauf.richtigstellen   une Richtigstellung ne se corrige pas : jamais écrite sans un humain
//    sperrregelWechseln       V6.reprise : raison technique — écrit par setStammdaten (état de la fenêtre, App.jsx)
//    schreibrechteSetzen      V6.reprise plan.r2 : rechte_setzen (une case, ≤ 4) si rechteGeladen() ; sinon refus (setStammdaten, fenêtre)
//    vorschauHorizontSetzen   V6.reprise : raison technique — écrit par setStammdaten (état de la fenêtre, App.jsx)
// ============================================================
import { SCHREIBRECHT_UMSCHALTEN } from "./planReprise.js";
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

export const VERW_VERWALTUNG_REST_GESTEN = Object.freeze([
  nur("vw.sicherheitsrisiko.melden", "D4.verwaltung.sicherheitsrisiko", "verwaltung.sicherheitsrisikoMelden", "Sicherheitsrisiko melden", "Die Alarmierung nach §12 läuft immer, unabhängig von jeder Stufe"),
  nur("vw.kundenStamm.setzen", "D4.verwaltung.kundenStamm", "verwaltung.kundenStammSetzen", "LNW-Typ eines Kunden einstellen", "Ein nicht eingestellter Kunde wird nie vermutet"),
  nur("vw.austritt.entfernt", "D4.verwaltung.austritt", "verwaltung.mitarbeiterEntfernt", "Ausgetretenen Mitarbeiter entfernen", "Wie im Ablauf „Austritt“ der Stammdaten (ein Fall, ein Vorgang)"),
  nur("vl.richtigstellen", "D4.verlauf.richtigstellen", "verlauf.richtigstellen", "Verlaufseintrag richtigstellen", "Den richtigen Wert einer Richtigstellung kennt nur ein Mensch"),
  nur("st.sperrregelWechseln", "D4.stammdaten.sperrregel", "stammdaten.sperrregelWechseln", "Sperrregel für die Planung umstellen", "Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb"),
  { id: "st.schreibrechteSetzen", ablauf: "D4.stammdaten.schreibrechte", schritt: "stammdaten.schreibrechteSetzen", text: "Schreibrecht ändern", ...SCHREIBRECHT_UMSCHALTEN },   // V6.reprise plan.r2 : rechte_setzen quand les droits viennent de la table ; sinon l'exécuteur refuse (Stammdaten de la fenêtre)
  nur("st.vorschauHorizontSetzen", "D4.stammdaten.vorschauHorizont", "stammdaten.vorschauHorizontSetzen", "Vorschau-Horizont setzen", "Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb"),
]);
export const VERW_VERWALTUNG_REST_AUSLOESER = Object.freeze([]);
