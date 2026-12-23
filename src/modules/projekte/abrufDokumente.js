// La lecture des documents pour « LN freigegeben sans Abruf » : la fiche du projet (les propositions d'Abruf) et la tafel (ProjekteLage) partagent la même requête.
import { sGetStand } from "../../lib/storage.js";

/** 07.12.2026 · M3 (W-C) : la lecture qui dit si elle est tombée (F27, `sGetStand`) — tombée sans rien, c'est une erreur,
 *  jamais `[]` ; tombée avec un miroir non vide : `{ doks, gefallen }` (le miroir reste visible, marqué). */
export const ABRUF_DOK_QK = ["ln-abruf-dokumente"];
export async function dokumenteLesen() {
  const { wert, gefallen } = await sGetStand("state:dokumente", []);
  if (!gefallen) return wert;
  if (Array.isArray(wert) && wert.length) return { doks: wert, gefallen };
  throw new Error("state:dokumente nicht gelesen (" + gefallen + ")");
}
