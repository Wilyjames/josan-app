// 26.12.2026 · CSS-BUERO (Auftrag des Chefs : « longues listes au téléphone = tableaux qui glissent »).
// Eine kurze Tabelle wird am Telefon zu Karten (tbl-karten). Ab fünf Zeilen bleibt sie eine Tabelle : der Name steht links fest,
// der Rest gleitet unter dem Finger. Am Rechner ist beides dieselbe Tabelle.
import "./gleitTabelle1226.css";
export const GLEIT_AB = 5;
/** `schmal` : die erste Spalte ist ein Datum oder ein Monat, sie braucht nur dessen Breite. */
export const karten = (zeilen, ab = GLEIT_AB, schmal = false) => (zeilen >= ab ? " gleit-tbl" + (schmal ? " gleit-schmal" : "") : " tbl-karten");
