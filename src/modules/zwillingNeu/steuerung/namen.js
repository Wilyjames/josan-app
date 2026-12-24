// ============================================================
//  Z2-STEUERUNG — LES MOTS, les mêmes que « Alle Einstellungen » du Planspiel : les Bereiche (DOMN), ce que fait le Zwilling (KL) et les
//  phrases des niveaux (STUFEN_TEXT, une seule liste, lue aussi par le Planspiel). Un test compare avec la page posée dans public/. PUR.
// ============================================================
import { STUFEN_TEXT } from "../../planspiel1215/host/plan1222/regler/_vertrag.js";

export const BEREICH_NAME = Object.freeze({ plan: "Planung", terrain: "Mitarbeiter & Baustelle", res: "Ressourcen", ln: "Leistungsnachweise", geld: "Geld", verw: "Verwaltung",
  komm: "Kommunikation", projekte: "Projekte", netz: "Abläufe", notation: "Bewertung", lohn: "Lohn" });
/** Le signe de chaque Bereich : les mêmes dessins au trait que le menu (gemeinsam/LinienIcon.jsx). */
export const BEREICH_BILD = Object.freeze({ plan: "plan", terrain: "baustelle", res: "truck", ln: "unterschrift", geld: "euro", verw: "users", komm: "chat", projekte: "doc", netz: "sync", notation: "stern", lohn: "wallet" });
/** L'ordre de l'écran : ce que le bureau touche chaque jour d'abord. Le Lohn à la fin, pour la direction et le Lohnbüro (fuerWen.js). */
export const REIHENFOLGE = Object.freeze(["plan", "terrain", "res", "ln", "geld", "verw", "komm", "projekte", "netz", "notation", "lohn"]);
export const STUFEN = Object.freeze([0, 1, 2, 3, 4]);
export const satzVon = (n) => (Number.isInteger(n) && STUFEN_TEXT[n] ? STUFEN_TEXT[n] : "nicht gelesen");
/** Le nom de l'arrêt, au-dessus des lignes : un ou deux mots. */
export const HALT = Object.freeze({ 0: "Aus", 1: "Meldet", 2: "Schlägt vor", 3: "Fragt dich", 4: "Allein" });
/** Le mot court, dit dans les listes et dans l'effet. */
export const TUT = Object.freeze({ 0: "Aus", 1: "Meldet nur", 2: "Schlägt vor", 3: "Nach deinem Ja", 4: "Macht er allein" });
/** Le même mot après un nombre d'Abläufe : « 9 allein, 22 nach deinem Ja ». */
export const TUT_KURZ = Object.freeze({ 1: "nur als Meldung", 2: "als Vorschlag", 3: "nach deinem Ja", 4: "allein" });
export const FOLGE = Object.freeze({
  0: "Er beginnt hier nichts Neues. Die Einstellungen bleiben gespeichert.",
  1: "Er meldet es. Ein Mensch handelt.",
  2: "Er bereitet einen Vorschlag vor. Ein Mensch entscheidet.",
  3: "Er bereitet alles vor und wartet auf dein Ja.",
  4: "Er kündigt es an und handelt 24 Stunden später allein, wenn niemand widerspricht.",
});
