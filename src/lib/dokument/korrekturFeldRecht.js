// ============================================================
//  14.11.2026 · P52(2) du train 41 = A18 du train 42 (registre TRAIN-41 l.82,
//  TRAIN-42 l.21) — « LA DEMANDE DE CORRECTION "feld" PASSE SOUS LE DROIT
//  "dateien" ». Décision M4 : variante (A), « dateien OU destinataire du
//  document ». Un seul comportement, une seule clé, un seul écrivain.
//
//  CE QUI ÉTAIT MESURÉ AVANT D'ÉCRIRE UNE LIGNE :
//   · `ablage.js#korrekturAnfordern` ne juge QUE `art = manager` ; `feld`,
//     `kunde` et `papier` passent sans juge, la porte étant dans les DEUX
//     listes `ohneWache` du fichier (banc gs0-la-garde-ecartee-ne-juge-rien ⑤).
//   · « feld » n'est PAS la demande d'un manager : c'est celle de CELUI QUI A
//     REÇU le document — `vertrauen.js:755` (« elles vont dans l'AUTRE sens :
//     le terrain, puis le client, demandent au manager »),
//     `MaDokument.jsx:336` (seul appelant non-banc, `art: "feld"`, `von` = le
//     nom de la personne connectée) et `DokumentAnsicht.jsx:827` (§3.2, « LE
//     TERRAIN SIGNALE UN ÉCART », motif obligatoire, aucune cellule réécrite).
//   · LE CHEMIN DU SALARIÉ NE BOUGE PAS, et ce n'est pas une supposition :
//     `torwache.js:78` se tait devant tout mot qui n'est pas un profil de la
//     matrice, « mitarbeiter » compris. Juger « feld » ne ferme donc RIEN au
//     terrain qui n'a pas de profil Dispo.
//   · CE QUI SE FERME, et c'est le trou de A18 : un PROFIL de la matrice SANS
//     le droit « dateien » (un `statistiker`, par exemple) pouvait écrire une
//     demande de correction sur n'importe quel Leistungsnachweis de la maison,
//     sans l'avoir jamais reçu.
//
//  L'EXEMPTION EST NOMMÉE ICI, et pas laissée à une liste : `istEmpfaenger-
//  DesDokuments` le dit en un mot — le document est PASSÉ PAR SES MAINS. Elle
//  se lit sur le document lui-même (son `umlauf`), jamais sur la parole de
//  l'appelant : une porte qui croit son appelant ne juge rien.
//
//  ÉTEINT AU MOINDRE DOUTE, comme `schonUnterwegsStreng.js` : valeur
//  illisible, carte absente, import en échec — jamais un jet. C'est le
//  Standard et l'état de Prod ; éteint, la maison se comporte EXACTEMENT comme
//  avant. Les bancs passent l'interrupteur à la main (`schalter`) plutôt que
//  de bricoler un global.
//
//  Fiche : docs/schalter/dokumente-korrektur-feld-recht.md. A seul l'allume.
// ============================================================
import { gleicherName } from "../format.js";
import { normDokument } from "./objekt.js";
import { UMLAUF_ART, umlaufEintrag } from "./vertrauen.js";

/** La clé de la carte `read_from` (app_config). */
export const FELD_RECHT_DOMAENE = "dokumente:korrektur_feld_recht";

/** `true` quand la demande « feld » est jugée sous « dateien ». `schalter`
 *  (booléen) l'emporte : c'est la main des bancs. Sans lui, la carte décide ;
 *  au moindre doute, AUS. */
export async function feldRechtAktiv({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(FELD_RECHT_DOMAENE) === true;
  } catch { return false; }
}

/** LES DEUX FAITS QUI DISENT « CE DOCUMENT EST PASSÉ PAR SES MAINS » : elle
 *  l'a OUVERT, ou elle l'a DESCENDU. `app_gesendet` n'en est PAS un — son
 *  `von` est celui qui ENVOIE, pas celui qui reçoit ; et son `an` ne porte que
 *  des adresses (maId), que cette porte ne reçoit pas.
 *  Toutes les versions comptent : être partie au document n'est pas une
 *  propriété d'une fassung, et un écart signalé sur la v2 par qui a reçu la v1
 *  reste le signalement de quelqu'un qui l'a eu en main. */
const EMPFANG_ARTEN = Object.freeze([UMLAUF_ART.GEOEFFNET, UMLAUF_ART.HERUNTERGELADEN]);

/** L'EXEMPTION, NOMMÉE : `person` a-t-elle reçu CE document ? Lue sur le
 *  document, jamais sur la parole de l'appelant. Le juge d'un nom est
 *  `gleicherName`, ici comme à la porte du droit. */
export function istEmpfaengerDesDokuments(dokument, person) {
  const name = String(person == null ? "" : person).trim();
  if (!name) return false;
  const d = normDokument(dokument);
  if (!d || d.umlauf === null) return false;   // rien n'a jamais été relevé : on ne sait pas, donc non
  return d.umlauf.map(umlaufEintrag).filter(Boolean)
    .some((e) => EMPFANG_ARTEN.includes(e.art) && !!e.von && gleicherName(e.von, name));
}
