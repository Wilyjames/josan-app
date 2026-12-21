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
import { WIEDERHERSTELLUNG_OHNE_RUECKWEG, WIEDERHERSTELLUNG_MONATE_FRAGE, monateWiederOeffnenBestaetigen } from "../../lib/backup.js";   // T25 v3 : la question des mois rouverts (fin du fichier)

export const OHNE_RUECKWEG_FRAGE = "Kein Rückweg möglich — trotzdem überschreiben?";
export const OHNE_RUECKWEG_NICHTS = "Wiederherstellung abgebrochen — es wurde nichts überschrieben.";

export const istOhneRueckwegRefus = (e) => !!(e && e.rueckwegVerloren && String(e.message || "").startsWith(WIEDERHERSTELLUNG_OHNE_RUECKWEG));

/** `lauf()` lance la restauration, `ohne()` la même sans filet
 *  (`ohneRueckweg: true`) ; rend le résultat, ou `null` si la personne refuse
 *  de continuer sans filet. */
export async function wiederherstellenMitRueckfrage(lauf, { ohne, tt = (x) => x, fragen = frage } = {}) {
  try { return await lauf(); }
  catch (e) { if (istMonateRefus(e)) return await t25MonateRueckfrage(e, lauf, { ohne, tt, fragen });   // T25 v3 (12.11, propriétaire 13:55Z) : mois rouverts / Freigaben retirées → la liste, puis OUI explicite
    if (!istOhneRueckwegRefus(e)) throw e;
    const ok = await fragen({ titel: tt(OHNE_RUECKWEG_FRAGE), gefahr: true, text: e.message,
      details: tt("Der aktuelle Stand konnte vorher nicht gesichert werden. Wird jetzt trotzdem überschrieben, gibt es keinen Weg zurück."),
      wort: tt("ÜBERSCHREIBEN"), okLabel: tt("Trotzdem überschreiben") });
    if (!ok || (typeof ok === "object" && ok.ok === false)) return null;
    return await ohne();
  }
}

// ============================================================
//  T25 v3 (12.11.2026, M2.chef-lib-a ; décision du propriétaire 13:55Z) — CONFIRMATION.
//  Une photo d'avant une clôture ROUVRE des mois de bureau et RETIRE des Freigaben de paie. La restauration
//  s'arrête avant d'écrire (lib/backup.js, WIEDERHERSTELLUNG_MONATE_FRAGE) ; ici la liste est montrée, avec
//  le mot à frapper. OUI → la même restauration repart, confirmée pour CETTE photo seulement ; non → `null`,
//  rien n'est écrit. La confirmation est oubliée à la sortie, quoi qu'il arrive.
// ============================================================
export const MONATE_FRAGE = "Geschlossene Monate wieder öffnen?";
export const istMonateRefus = (e) => !!(e && e.monateWiederOffen && String(e.message || "").startsWith(WIEDERHERSTELLUNG_MONATE_FRAGE));
async function t25MonateRueckfrage(e, lauf, { ohne, tt, fragen }) {
  const d = e.monateWiederOffen || {};
  const monate = (d.monate_geoeffnet || []).map((x) => x.monat);
  const freigaben = (d.freigaben_entfernt || []).map((x) => x.monat + " · " + (x.name || x.mitarbeiter_ref));
  const text = [monate.length ? tt("Wieder geöffnet werden:") + " " + monate.join(", ") : "",
    freigaben.length ? tt("Zurückgenommen werden die Lohnfreigaben:") + " " + freigaben.join(", ") : ""].filter(Boolean).join("\n");
  const ok = await fragen({ titel: tt(MONATE_FRAGE), gefahr: true, text,
    details: tt("Diese Sicherung stammt von vor dem Monatsabschluss. Wird sie wiederhergestellt, sind diese Monate wieder offen und diese Lohnfreigaben zurückgenommen."),
    wort: tt("WIEDER ÖFFNEN"), okLabel: tt("Wiederherstellen und Monate öffnen") });
  if (!ok || (typeof ok === "object" && ok.ok === false)) { monateWiederOeffnenBestaetigen(null); return null; }
  monateWiederOeffnenBestaetigen(e.sicherungId);
  try { return await wiederherstellenMitRueckfrage(lauf, { ohne, tt, fragen }); }
  finally { monateWiederOeffnenBestaetigen(null); }
}
