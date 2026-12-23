// P1 (23.12.2026) — UNE LECTURE TOMBÉE N'EST PAS « RIEN ». `sGet` rend le repli `null` aussi quand la lecture tombe :
//  l'Akte et la Checkliste disaient alors « Diese Baustelle hat noch keine Akte » et offraient d'en créer une seconde.
//  Ici : sans aucune valeur (ni serveur, ni dernier état connu), la requête ÉCHOUE — l'écran peut le dire.
import { sGetStand } from "../../lib/storage.js";
import { AKTEN_KEY } from "../../lib/akte.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../lib/dokument/ablage.js";

export const AKTEN_LESEFEHLER = "Die Akten konnten nicht gelesen werden.";
export const AKTEN_LAEDT = "Die Akten werden noch gelesen.";

/** La valeur du magasin ; `null` = lue et absente ; lève quand la lecture est tombée sans dernier état connu. */
export async function gelesenOderFehler(schluessel) {
  const { wert, gefallen } = await sGetStand(schluessel, null);
  if (wert == null && gefallen) throw new Error("Konnte nicht gelesen werden.");
  return wert;
}

/** La requête du registre des Akten (Akte, Checkliste, Kontrolle). LnManagementView partage la clé et y garde `null` aussi sur une panne :
 *  `aktenGefallen` le reconnaît au Lesefehler du magasin. */
export const aktenAbfrage = () => ({ queryKey: ["akten", "raw"], queryFn: () => gelesenOderFehler(AKTEN_KEY) });

/** La liste des documents ; vide ET tombée = une erreur, plus « Dieses Dokument gibt es nicht mehr ». */
export async function dokumenteOderFehler() {
  const liste = await dokumentAblage.liste();
  if (!liste.length && leseFehlerFuer(DOKUMENTE_KEY)) throw new Error("Konnte nicht gelesen werden.");
  return liste;
}

/** `q` = le résultat de la requête : lecture tombée, sans aucun registre connu ? */
export const aktenGefallen = (q) => q.data == null && (!!q.isError || !!leseFehlerFuer(AKTEN_KEY));
/** Lu (même vide) ? Sinon l'écran ne dit rien d'une Akte absente. */
export const aktenGelesen = (q) => q.data !== undefined && !aktenGefallen(q);
