// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — QUELLE ILLUSTRATION POUR QUELLE CARTE. Les données donnent une clé libre (`bild` :
//  « bei-dir », ou la ligne du jour du métier, smart/profil/fiche.js) ; ici, et seulement ici, elle devient une image.
//  Une clé inconnue : l'ordner, jamais un trou. Les images : bilder/blick-*.svg (dessins de la plateforme, même lumière, mêmes ors).
// ============================================================
import team from "../bilder/blick-team.svg";
import kalender from "../bilder/blick-kalender.svg";
import ordner from "../bilder/blick-ordner.svg";

const WORT = {
  team: "einsatz abwesend neu planbar ohne_zustaendige platz tausch unbestaetigt frei_personal",
  kalender: "posten ruhe ohne_uhrzeit problem wechsel abfahrt naechste raus bereit durchfuehrung monat ist ueberfaellig versorgung bedarf doppelt",
};
const BILD = { team, kalender, ordner };
const NACH = new Map(Object.entries(WORT).flatMap(([bild, l]) => l.split(" ").map((id) => [id, bild])));

export const bildVon = (id) => BILD[NACH.get(String(id || ""))] || BILD.ordner;
