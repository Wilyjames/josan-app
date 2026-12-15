// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:lesbar_1215, partie AUTO-KOMM (revue externe, section 2 : « Alles erledigt »).
//  Règle : un écran ne dit « Alles erledigt », « Nichts offen » ni « Alles im grünen Bereich » que si TOUTES les sources
//  qu'il résume sont lues et vides. Une source pas encore lue ou en erreur → l'écran le dit (« Noch nicht alles gelesen »,
//  « Nicht gelesen: Leistungsnachweise »), jamais un « tout est fait ».
//  Écrans : Lage (bureau : « Jetzt erledigen », phrase d'en-tête ; MA : « Noch offen ») et les autres écrans de la fiche.
//  Le Leitstand et la Kette sont à HF-TEXTE (même clé, autres fichiers). AUS : rien de ce fichier ne change l'écran.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const LESBAR_SCHALTER = "hotfix:lesbar_1215";
export const lesbarAn = () => { try { return schalterAn(LESBAR_SCHALTER) === true; } catch { return false; } };

/** Les portes de « Jetzt erledigen » (startTag.dispoErledigen), dites comme une chose. */
export const TUER_WORT = Object.freeze({ unbest: "Bestätigungen", ln: "Leistungsnachweise", antr: "Anträge", msgs: "Nachrichten" });
export const NICHT_GELESEN = "Noch nicht alles gelesen";
export const NICHT_GELESEN_MA = "Noch nicht alles gelesen — sobald alles da ist, steht hier, was offen ist.";

/** Marque, clé AN, les portes que le profil a mais dont la source n'est pas lue (propriété non énumérable : la liste
 *  des lignes reste la même, à l'octet). AUS : la liste telle quelle. */
export function ungelesenMarkieren(zeilen, fehlt) {
  if (lesbarAn() && Array.isArray(zeilen)) Object.defineProperty(zeilen, "ungelesen", { value: Object.freeze([...(fehlt || [])]), enumerable: false });
  return zeilen;
}
/** Les portes non lues d'une liste marquée ; [] clé AUS ou sans marque. */
export const ungelesenVon = (zeilen) => (lesbarAn() && zeilen && Array.isArray(zeilen.ungelesen) ? zeilen.ungelesen : []);
/** « Nicht gelesen: Leistungsnachweise, Anträge ». */
export const ungelesenText = (liste) => `Nicht gelesen: ${(liste || []).map((t) => TUER_WORT[t] || t).join(", ")}`;

/** Mein Zwilling : le titre et la phrase quand une source (Katalog, étapes du Netz) n'est pas encore lue ou est tombée. */
export const MZ_OFFEN_TITEL = "Noch nicht alles gelesen";
export const MZ_OFFEN_SATZ = "Ein Teil deiner Schritte ist noch nicht gelesen — ob etwas bei dir liegt, ist noch offen.";
/** L'état d'une lecture : null/undefined en cours → "laedt", "fehler" → "fehler", sinon "gelesen". */
export const leseStand = (wert, { laedt = undefined, fehler = null } = {}) => (wert === laedt ? "laedt" : wert === fehler ? "fehler" : "gelesen");

/** Mein Zwilling MA (raccord7 maStand) : un domaine encore en lecture ou illisible → jamais « alles erledigt ». */
export const maOffen = (s) => lesbarAn() && !!s && (!!s.laedt || (Array.isArray(s.nichtLesbar) && s.nichtLesbar.length > 0));
export const MA_OFFEN_SATZ = "Ein Teil deiner Bereiche ist noch nicht gelesen — dort kann noch etwas für dich liegen.";

/** La Lage MA (lageMitarbeiter) : le plan, le Kompass et les Nachweise lus pour CHAQUE horizon. Sert de garde aux
 *  phrases « Nichts offen : Schichten bestätigt, …, alle Nachweise da ». */
export function maLageGelesen(lage) {
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  return hz.length > 0 && hz.every((h) => h && h.kompass && h.kompass.gelesen && h.nachweise && h.nachweise.gelesen);
}
