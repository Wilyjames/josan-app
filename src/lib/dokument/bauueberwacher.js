// ============================================================
//  08.10.2026 · WORTLAUT 513 — LA SIGNATURE DU BAUÜBERWACHER, LA PLUS SIMPLE
//  POSSIBLE.
//
//  « la signature du  bauüberwacher doit etre le plus simple possible...
//  corrige stp et integre tout.. » (le propriétaire, CEO, 08.10.2026, 16 h 40).
//
//  CE QUE CE FICHIER EST. La loi pure du geste direct : quelle zone du
//  document est celle du Bauüberwacher, ce qu'elle porte déjà, le motif
//  quand le geste ne peut pas s'ouvrir, et le nom à pré-remplir dans le pad,
//  lu dans les données du Kasten (l'Ansprechpartner de la cellule, les
//  contacts du Zusatz). Il n'écrit rien, ne lit aucun magasin, ne tient
//  aucune horloge.
//
//  CE QUI RESTE AUX PORTES EXISTANTES. Le droit sur la zone
//  (`darfZoneUnterschreiben`, RECHT kunde), l'ouverture de la session du
//  mode client (`kundenModusPruefen`, `kundenModusSitzung`) et l'écriture
//  (`kundenModusSchreiben` vers `dokumentAblage.unterschreiben`) ne sont
//  pas refaits ici : le geste court passe par les mêmes juges que le long.
//
//  LE NOM PRÉ-REMPLI N'EST PAS UNE VÉRITÉ. L'Ansprechpartner du Kasten est
//  un champ libre écrit par la Disposition (« Hr. Keller · 0170 … »), et
//  rien ne dit qu'il est le Bauüberwacher du jour (KONTROLLE_GRUENDE le
//  nomme : « ob der Ansprechpartner des Tages der Bauüberwacher ist, ist
//  nicht entschieden »). Il est donc PROPOSÉ dans le champ, modifiable d'un
//  tap, et c'est le nom tel qu'il est dans le champ au moment de « Fertig »
//  qui est enregistré. Sans Ansprechpartner connu, le champ est vide et se
//  tape : aucun nom n'est inventé.
// ============================================================
import { RECHT_ART } from "./unterschrift.js";
import { ansprechpartnerZerlegen } from "../sakra-mappe.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** La zone que le Bauüberwacher signe dans l'app : la première zone de droit
 *  « kunde » qui n'est pas papier. `null` quand le modèle n'en a pas (la
 *  Checkliste et la Kontrolle n'en déclarent aucune : rien n'est inventé). */
export function bauueberwacherZone(zonen) {
  const liste = Array.isArray(zonen) ? zonen : [];
  return liste.find((z) => z && !z.papier && z.recht && z.recht.art === RECHT_ART.KUNDE) || null;
}

/**
 *  OÙ EN EST LA ZONE DU BAUÜBERWACHER, lue sur les zones que
 *  `unterschriftenStand` a déjà jugées (chaque zone porte `unterschrift`).
 *    { zone: null }                      aucune zone client sur ce modèle
 *    { zone, unterschrift: {...} }       déjà signée (nom, heure, appareil)
 *    { zone, unterschrift: null }        ouverte
 */
export function bauueberwacherStand(zonen) {
  const zone = bauueberwacherZone(zonen);
  if (!zone) return { zone: null, unterschrift: null };
  return { zone, unterschrift: zone.unterschrift || null };
}

/** Les phrases du refus du geste, écrites une fois pour l'écran et le banc.
 *  Celle de la zone signée se complète du nom et de l'heure par l'écran
 *  (une phrase qui porte un nom n'est pas une clé). */
export const BAUUEBERWACHER_TEXT = Object.freeze({
  geste: "Bauüberwacher unterschreiben lassen",
  keineZone: "Auf diesem Dokument gibt es keine Zone für den Bauüberwacher.",
  schonUnterschrieben: "Der Bauüberwacher hat schon unterschrieben",
  fertig: "Fertig",
  name: "Name des Bauüberwachers",
  vomBauueberwacher: "Vom Bauüberwacher unterschrieben",
});

/**
 *  LE NOM À PRÉ-REMPLIR. Lu dans l'ordre où la maison fait confiance :
 *   ① un contact du Zusatz de l'art « ansprechpartner » (écrit par la
 *     Disposition dans la fiche de la Schicht) ;
 *   ② l'Ansprechpartner de la cellule du Kasten (`ap`), nettoyé de son
 *     numéro et de son courriel (`ansprechpartnerZerlegen`).
 *  Plusieurs Schichten, plusieurs noms : le premier dans l'ordre des Schichten
 *  (jour, puis ligne), et l'écran laisse corriger. Rend `{ name, quelle }` ou
 *  `null` quand rien n'est connu : le champ reste vide, jamais un nom deviné.
 *    einsaetze   les Einsätze du document (`einsaetzeDesDokuments`), ou null
 *    kontakte    les contacts des Schichten (`kontakteDerSchicht`), facultatif
 */
export function ansprechpartnerVorschlag({ einsaetze = null, kontakte = null } = {}) {
  const k = Array.isArray(kontakte) ? kontakte : [];
  const ap = k.find((x) => x && txt(x.art) === "ansprechpartner" && txt(x.name));
  if (ap) return { name: txt(ap.name), quelle: txt(ap.quelle) || "zusatz" };
  const liste = Array.isArray(einsaetze) ? einsaetze.filter((e) => e && txt(e.ap)) : [];
  liste.sort((a, b) => (Number(a.tag) || 0) - (Number(b.tag) || 0) || (Number(a.row) || 0) - (Number(b.row) || 0));
  for (const e of liste) {
    const z = ansprechpartnerZerlegen(e.ap);
    if (txt(z.name)) return { name: txt(z.name), quelle: "kasten" };
  }
  return null;
}
