// ============================================================
//  H3 · AUDIT PROD (06.11.2026) — LA SECONDE CONFIRMATION, DANS LE PRODUIT.
//  `backupWiederherstellen` s'arrête avant sa première écriture quand la photo
//  d'avant ne se pose pas (lib/backup.js, WIEDERHERSTELLUNG_OHNE_RUECKWEG), et
//  ne passe sans filet que sur `ohneRueckweg: true`. Il manquait la boîte qui
//  pose la question : sans elle, une photo qui tombe durablement (quota, RLS,
//  délai) fermait le dernier recours de la maison. Les deux appelants de
//  DiagnoseView passent par ici : refus du filet → la question de l'audit,
//  « Kein Rückweg möglich — trotzdem überschreiben? », avec le mot à frapper ;
//  oui → la restauration repart avec `ohneRueckweg: true` (la perte est alors
//  nommée comme avant) ; non → `null`, rien n'est écrit. Toute autre erreur
//  remonte telle quelle. Fichier neuf : DiagnoseView est cité par ligne.
// ============================================================
import { frage } from "../../lib/frage.js";
import { WIEDERHERSTELLUNG_OHNE_RUECKWEG } from "../../lib/backup.js";

export const OHNE_RUECKWEG_FRAGE = "Kein Rückweg möglich — trotzdem überschreiben?";
export const OHNE_RUECKWEG_NICHTS = "Wiederherstellung abgebrochen — es wurde nichts überschrieben.";

export const istOhneRueckwegRefus = (e) => !!(e && e.rueckwegVerloren && String(e.message || "").startsWith(WIEDERHERSTELLUNG_OHNE_RUECKWEG));

/** `lauf()` lance la restauration, `ohne()` la même sans filet
 *  (`ohneRueckweg: true`) ; rend le résultat, ou `null` si la personne refuse
 *  de continuer sans filet. */
export async function wiederherstellenMitRueckfrage(lauf, { ohne, tt = (x) => x, fragen = frage } = {}) {
  try { return await lauf(); }
  catch (e) {
    if (!istOhneRueckwegRefus(e)) throw e;
    const ok = await fragen({ titel: tt(OHNE_RUECKWEG_FRAGE), gefahr: true, text: e.message,
      details: tt("Der aktuelle Stand konnte vorher nicht gesichert werden. Wird jetzt trotzdem überschrieben, gibt es keinen Weg zurück."),
      wort: tt("ÜBERSCHREIBEN"), okLabel: tt("Trotzdem überschreiben") });
    if (!ok || (typeof ok === "object" && ok.ok === false)) return null;
    return await ohne();
  }
}
