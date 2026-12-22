// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LA PIÈCE JOINTE COMME OBJET (planspiel:innen_modell_1222). PUR.
//  Une Rechnung, une photo, un permis, un Mietvertrag : posé dans la pièce où il arrive, avec ses quatre états, comptés par le moteur de
//  l'app v2/dossier/belegStand.js (erhalten → zugeordnet → geprüft → angenommen ; aucun ne se saute). Un pas que l'app ne tient pas pour
//  cette sorte de pièce se dit (« wird nicht eingetragen »), il n'est ni compté fait ni demandé.
// ============================================================
import { belegStand } from "../../../../../v2/dossier/belegStand.js";
import { bed, objekt } from "./_hilfeW2.js";

/** Une pièce ne s'ajoute pas au compte de la phrase du haut : son affaire y est déjà. */
export const istStueck = (o) => /^(rechnung|foto|mietvertrag|schein):/.test(o.id);

/**
 * @param b { id, art, name, stufe, ziel: { id, wort } | null (ce à quoi la pièce appartient), pruefung: true | false | null,
 *            gefuehrt = l'app tient le contrôle de cette pièce ; warten = la phrase tant que le contrôle manque ; links, verantwortlich, … }
 */
export function stueck({ ziel, pruefung = null, gefuehrt = true, warten = "Noch nicht geprüft.", gut = null, abgelehnt = "Bei der Prüfung abgelehnt.", bedingungen = [], links = [], ...o }) {
  const s = belegStand({ erhalten: true, zuordnung: ziel ? { engagementId: ziel.id, bestaetigt: true } : null, pruefung: gefuehrt ? pruefung : null, annahme: gefuehrt && pruefung === true ? true : null });
  const da = (x) => s.erreicht.includes(x), nein = s.stufe === "abgelehnt", offen = !ziel || (gefuehrt && !nein && s.offen != null);
  const schritt = (id, ja, noch) => bed(id, da(id) ? ja : !gefuehrt ? `${ja}: wird nicht eingetragen` : nein && id === "geprueft" ? "Geprüft und abgelehnt" : noch, da(id) ? "ok" : !gefuehrt ? null : nein ? (id === "geprueft" ? "blockiert" : null) : false);
  return objekt({
    zustand: nein || offen ? "offen" : "ok",   // l'arrêt est celui de l'affaire (la Panne, le véhicule) : la pièce ne le compte pas une seconde fois
    grund: !ziel ? "Die Datei ist da, gehört aber noch zu nichts." : nein ? abgelehnt : offen ? warten : gut || `Liegt vor und gehört zu ${ziel.wort}.`,
    getan: ziel ? `Erhalten und zugeordnet: ${ziel.wort}.` : "Erhalten.", beweise: "Die Datei liegt in der App.", fehlt: nein ? "Eine neue Datei oder eine neue Entscheidung." : offen ? (ziel ? "Die Prüfung." : "Die Zuordnung.") : "Nichts.",
    ...o, links: [ziel && ziel.id, ...links],
    bedingungen: [bed("erhalten", "Erhalten", "ok"), bed("zugeordnet", ziel ? `Zugeordnet: ${ziel.wort}` : "Noch nicht zugeordnet", !!ziel), schritt("geprueft", "Geprüft", "Noch nicht geprüft"), schritt("akzeptiert", "Angenommen", "Noch nicht angenommen"), ...bedingungen],
  });
}
