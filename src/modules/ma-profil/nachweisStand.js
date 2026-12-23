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

/** MA-2 (23.12.2026) — « Meine Dokumente » schrieb « gültig bis » auch bei einem Tag, der vorbei ist. Der letzte Tag selbst gilt noch. */
export const dokumentAbgelaufen = (ablauf, jetzt = new Date()) => { const t = String(ablauf || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) && t < jetzt.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); };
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
    const { dateiNachreichen: _weg, ...rest } = x;
    return { ...rest, fileId, fname };
  });
}

// ============================================================
//  M9 L5-v2 (30.11.2026) · C40 — UNE PIÈCE DÉCLARÉE « UNKLAR » OU « UNGÜLTIG » N'AVAIT AUCUN GESTE CHEZ L'HOMME.
//  Le verdict du bureau s'affiche (① ci-dessus), le motif aussi ; mais « Datei nachreichen » n'existait que pour
//  une ligne partie sans réseau (`dateiNachreichen` sans fichier). Sous l'interrupteur, une ligne dont le contrôle
//  dit `unklar` ou `ungueltig` offre le même bouton, par le même chemin (`dateiNachreichen`, ProfilMaquette.jsx :
//  `qualisDateiNachgereicht`, puis la cloche Nachweis de L5, qui garde SA clé verwaltung:nachweis_eingang_glocke_1130).
//  INTERRUPTEUR `ma:nachreichen_unklar_1130`, AUS : AUS (défaut, clé absente, autre valeur, erreur) = comme hier.
//  Interrupteur CLIENT : fiche docs/schalter/ma-nachreichen-unklar-1130.md. Banc src/__tests__/l5/nachreichen-unklar.test.jsx
// ============================================================
import { schalterAn as nachreichenSchalterAn } from "../../data/backendFlag.js";

export const NACHREICHEN_UNKLAR = "ma:nachreichen_unklar_1130";

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function nachreichenUnklarAn() {
  try { return nachreichenSchalterAn(NACHREICHEN_UNKLAR) === true; } catch { return false; }
}

/** La ligne offre-t-elle « Datei nachreichen » ? `pr` = nachweisPruefung(q, …). Pure (hors lecture de la clé). */
export function dateiNachreichenMoeglich(q, pr, an = nachreichenUnklarAn()) {
  if (!q) return false;
  if (q.dateiNachreichen && !q.fileId) return true;   // hier, inchangé
  return an === true && !!pr && (pr.status === "unklar" || pr.status === "ungueltig");
}

/** OÙ VA LE FICHIER NACHGEREICHT. Une ligne libre (partie sans réseau) le reçoit elle-même, comme hier
 *  (`qualisDateiNachgereicht`). Une ligne tirée du lieu (`ausDokument`, la seule qui porte un verdict) n'est PAS
 *  écrite dans state:qualis (`qualisZumSchreiben` la jette, App.jsx) : y poser le fichier le perdrait en silence.
 *  Sous la clé, le fichier part donc comme une pièce NOUVELLE (nouvel id, même désignation et même échéance,
 *  `nachgereichtFuer` = la pièce contrôlée) : elle entre dans « Eingereichte Nachweise » de la Verwaltung, qui la
 *  reprend par le geste d'hier ; le verdict de l'ancienne reste tel quel. → { liste, nachweisId } (liste null : pas lu). */
export function nachreichenZiel(qualis, id, fileId, fname, { neuId, maId, an = nachreichenUnklarAn() } = {}) {
  const q = an === true && Array.isArray(qualis) ? qualis.find((x) => x && x.id === id) : null;
  if (!q || !q.ausDokument || !neuId) return { liste: qualisDateiNachgereicht(qualis, id, fileId, fname), nachweisId: id };
  return { liste: [...qualis, { id: neuId, maId: maId || q.maId, name: q.name, ablauf: q.ablauf || "", fileId, fname, nachgereichtFuer: q.ausDokument }],
    nachweisId: neuId };
}

/** MA-2 (23.12.2026) — « Foto oder PDF » : le sélecteur d'Android offre aussi « tous les fichiers », et un .txt passait. Un type vide
 *  (certains gestionnaires de fichiers) se juge à l'extension. */
export const NACHWEIS_DATEI_TEXT = "Bitte ein Foto oder ein PDF auswählen.";
export function nachweisDateiErlaubt(f) {
  const typ = String((f && f.type) || "").toLowerCase();
  return typ ? typ.startsWith("image/") || typ === "application/pdf" : /\.(pdf|jpe?g|png|webp|heic|heif)$/i.test(String((f && f.name) || ""));
}
