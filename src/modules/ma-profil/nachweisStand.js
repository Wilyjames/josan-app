// ============================================================
//  12.11.2026 · TERRAIN « DOCUMENTS ET ÉCHÉANCES » (M1.ba-04, ordre M1 07:09Z).
//
//  ① LE VERDICT DU BUREAU N'ARRIVAIT PAS À L'ÉCRAN DE L'HOMME.
//  La Verwaltung contrôle la pièce (`verwaltungRepository.dokumentPruefen`,
//  verwaltung/repository.js l.1276 : geprueft / unklar / ungueltig, motif
//  obligatoire). Le refus sonne chez lui (cloche `dok-pruefung:<dokId>`, avec
//  le motif, « l'écran de l'homme montre laquelle »), mais « Meine Nachweise »
//  ne montrait que l'échéance : une pièce déclarée UNGÜLTIG restait « gültig »
//  en vert, et rien ne disait qu'une pièce déposée attendait encore le contrôle.
//  Le Mitarbeiter lit SES maDokumente (spec eigen de state:verwaltung,
//  20261027040100 l.593) : le verdict se lit là, avec la même règle que la
//  Plansperre (`dokumentPruefung`, verwaltung/logic.js l.159). Le motif vient
//  de SA cloche, jamais d'un nom de type médical (Art. 9 : la cloche ne nomme
//  pas le type, la ligne est déjà la sienne).
//  Registre illisible → AUCUNE pastille : on ne dit pas « nicht geprüft » sur
//  ce qu'on n'a pas lu.
//
//  ② LE NACHWEIS AVEC PHOTO, SANS RÉSEAU.
//  `saveFile` jette hors ligne (n°416 : un binaire n'attend pas en file) ;
//  addQuali affichait le message brut et N'ÉCRIVAIT RIEN — ni la pièce, ni
//  la ligne, alors que la même ligne sans photo part en file. Même règle que
//  la Krankmeldung (lib/files.js `anhangOderOhneNetz`, K1-OFFLINE) : sans
//  réseau, la ligne part SANS le fichier, marquée `dateiNachreichen`, l'écran
//  le dit en allemand et offre « Datei nachreichen » ; un refus du serveur
//  (taille, droit) lève comme avant. Le binaire n'entre toujours pas en file.
//  Banc : src/modules/ma-profil/__tests__/ba04-dok-nachweis-verdikt-offline.test.js
// ============================================================
import { dokumentPruefung } from "../verwaltung/logic.js";

export const NACHWEIS_OHNE_NETZ_TEXT = "Nachweis gespeichert — er wird gesendet, sobald Netz da ist. Die Datei konnte ohne Netz nicht hochgeladen werden: bitte mit Netz „Datei nachreichen“.";
export const DATEI_NACHGEREICHT_TEXT = "Datei nachgereicht";
export const DATEI_NACHREICHEN_OHNE_NETZ_TEXT = "Ohne Netz kann die Datei nicht hochgeladen werden — bitte mit Netz noch einmal.";

/** Le contrôle de la Verwaltung pour UNE ligne de « Meine Nachweise ».
 *  `verw` : state:verwaltung tel que le Mitarbeiter le lit (null = pas lu) ;
 *  `glocken` : ses cloches (motif d'un refus). Rend null quand on ne sait pas. */
export function nachweisPruefung(q, verw, glocken = []) {
  if (!q || !verw || !Array.isArray(verw.maDokumente)) return null;
  if (!q.ausDokument) return { status: "ungeprueft", c: "p", lab: "noch nicht geprüft", grund: null };
  const d = verw.maDokumente.find((x) => x && x.id === q.ausDokument && !x.deletedAt);
  if (!d) return null;
  const status = dokumentPruefung(d);
  if (status === "geprueft") return { status, c: "g", lab: "geprüft", grund: null };
  if (status === "ungeprueft") return { status, c: "p", lab: "noch nicht geprüft", grund: null };
  const g = (Array.isArray(glocken) ? glocken : []).find((n) => n && n.id === "dok-pruefung:" + d.id);
  const grund = g && typeof g.text === "string" && g.text.trim() ? g.text.trim() : null;
  return status === "ungueltig"
    ? { status, c: "r", lab: "ungültig", grund }
    : { status, c: "o", lab: "unklar", grund };
}

/** La ligne libre `id` avec son fichier enfin déposé (l'ordre du registre est gardé). */
export function qualisDateiNachgereicht(qualis, id, fileId, fname) {
  if (!Array.isArray(qualis)) return null;
  return qualis.map((x) => {
    if (!x || x.id !== id) return x;
    const rest = { ...x }; delete rest.dateiNachreichen;
    return { ...rest, fileId, fname };
  });
}
