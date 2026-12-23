// SMART · deux questions du cahier V5 §4.2 qui manquaient au catalogue (S1-FRAGEN, 23.12.2026). Clé josan:zwilling_eins_1223 :
// l'écran du catalogue et Josan ne les ajoutent qu'AN ; AUS, SMART_KATALOG est celui d'hier. Même forme que les lignes de katalog.js (« geplant » : c'est leur lecteur qui les rend lisibles).
import { ART, STAND } from "./katalog.js";

const E = (id, domaene, satz, ansicht) => Object.freeze({ id, domaene, art: ART.FRAGE, satz, ansicht, familie: null, auftrag: null, stand: STAND.GEPLANT });
export const FRAGEN_NEU = Object.freeze([
  E("qm-f7", "qualitaet", "Wie steht die DB-Erklärung (R1 bis R17)?", "qmcockpit"),
  // Zwei Zählfragen des Alltags (Messung C4-ABNAHME-2): Josan hielt sie für einen Auftrag.
  E("plan-f11", "planung", "Wie viele Baustellen haben wir diese Woche?", "plan"),
  E("pers-f9", "personen", "Wie viele Mitarbeiter haben wir?", "stamm"),
  E("mat-f7", "material", "Welche Artikel liegen unter dem Mindestbestand?", "material"),
  E("unt-f7", "unterkunft", "Welche Unterkunft endet bald?", "unterkunft"),
  // Die Fragen der Profile Lohn, Fuhrpark, Unterkunft, Verwaltung und LN-Management (23.12.): vorher eine Antwort auf eine andere Frage.
  E("plan-f12", "planung", "Wie viele Stunden ist eine Person geplant?", "plan"),
  E("pers-f10", "personen", "Wer ist neu bei uns?", "stamm"),
  E("pers-f11", "personen", "Welche Telefonnummer hat eine Person?", "stamm"),
  E("ln-f7", "ln", "Welche Leistungsnachweise muss ich prüfen?", "ln"),
  E("fz-f8", "fuhrpark", "Welche Fahrzeuge sind in der Werkstatt?", "fzliste"),
  E("unt-f8", "unterkunft", "Welcher Auszug steht diese Woche an?", "unterkunft"),
  E("unt-f9", "unterkunft", "Welche Miete ist noch offen?", "unterkunft"),
  // Kraftstoff, Material, Fahrgemeinschaft, Projekte, Statistik (23.12.) : dieselbe Messung.
  E("plan-f13", "planung", "Wie viele Schichten gibt es in einem Zeitraum?", "plan"),
  E("lohn-f10", "lohn", "Ist die DATEV-Datei aktuell?", "lohnmonat"),
  E("lohn-f11", "lohn", "Für wen fehlt der Stundennachweis?", "lohnmonat"),
  E("lohn-f12", "lohn", "Welche Lohn-Klärungen sind offen?", "lohn"),
  // Mit Beträgen (Ordre du Chef, 23.12., 22:43) : das Recht ist der Bildschirm Lohn-Monat.
  E("lohn-f13", "lohn", "Warum hat sich der Lohn einer Person geändert?", "lohnmonat"),
  E("lohn-f14", "lohn", "Wie hoch ist die Abrechnung einer Person?", "lohnmonat"),
  E("lohn-f15", "lohn", "Welcher Vorschuss ist offen?", "lohn"),
  E("lohn-f16", "lohn", "Wessen Lohn ist noch nicht freigegeben?", "lohnmonat"),
  E("lohn-f17", "lohn", "Wem fehlt der Stundensatz?", "lohnmonat"),
  E("ma-f16", "mitarbeiter", "Was ist mit meinem Vorschuss?", null),
  E("fuel-f6", "kraftstoff", "Wer hat am meisten getankt?", "fuel"),
  E("fuel-f7", "kraftstoff", "Welche Tankbelege muss ich prüfen?", "fuel"),
  E("mat-f8", "material", "Welches Material ist defekt oder verloren?", "material"),
  E("mat-f9", "material", "Wie viel haben wir von einem Artikel?", "material"),
  E("fg-f5", "fahrgemeinschaft", "In welchem Auto ist noch ein Platz frei?", "fahrgemeinschaft"),
  E("fg-f6", "fahrgemeinschaft", "Welche Fahrt ist noch nicht bestätigt?", "fahrgemeinschaft"),
  E("pro-f6", "projekte", "Welches Projekt endet als Nächstes?", "projekte"),
  E("pro-f7", "projekte", "Welcher Kunde hat die meisten Aufträge?", "monat"),
  E("pro-f8", "projekte", "Welche Angebote sind offen?", "projekte"),
  E("pro-f9", "projekte", "Welche Projektanfragen sind neu?", "projekte"),
  E("qm-f8", "qualitaet", "Welche Reklamationen sind offen?", "abweichungen"),
  E("qm-f9", "qualitaet", "Wann ist das nächste Audit?", "qmcockpit"),
  E("qm-f10", "qualitaet", "Gab es einen Arbeitsunfall?", null),
  E("lohn-f18", "lohn", "Welche Stunden-Reklamationen sind offen?", "lohn"),
  E("wi-f8", "wirtschaft", "Wie hoch ist der Umsatz?", "rentab"),
  E("ma-f11", "mitarbeiter", "Was muss ich noch bestätigen?", null),
  E("ma-f12", "mitarbeiter", "Welche Belege fehlen von mir?", null),
  E("ma-f13", "mitarbeiter", "Ist meine Lohnabrechnung da?", null),
  E("ma-f14", "mitarbeiter", "Läuft ein Nachweis von mir ab?", null),
  E("ma-f15", "mitarbeiter", "Ich möchte mich krank melden", null),
  E("ma-f10", "mitarbeiter", "Wie mache ich etwas in der App?", null),
]);
