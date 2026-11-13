// ============================================================
//  REV-LN 1111 · D1 — TRANCHÉ selon la recommandation (délégation de Proprietaire
//  du 10.11) : une phase posée sur un DOSSIER vaut pour TOUS ses jours dus.
//
//  Mesuré : « Archivieren » sur un dossier de cinq jours n'écrivait que le
//  premier jour pflichtig ; le toast disait « Phase gesetzt », le dossier
//  (qui agrège ses jours) restait « akzeptiert ». Désormais la phase part sur
//  chaque jour pflichtig (le premier d'abord : s'il est refusé, RIEN n'est
//  écrit, comme avant) ; un refus en cours de route dit combien de jours ont
//  été posés. Le retour (« zurücknehmen ») défait les mêmes jours — chaque
//  jour se défait seul, aucune donnée n'est supprimée.
// ============================================================
import { dossierDarfRaus } from "./dossier.js";

export function phaseZielTage(dossier, ziel, filter = null) {
  const tage = (dossier && Array.isArray(dossier.tage) ? dossier.tage : []);
  const pflichtig = tage.filter((t) => t && t.pflichtig);
  const basis = pflichtig.length ? pflichtig : (ziel ? [ziel] : []);
  const geordnet = ziel ? [ziel, ...basis.filter((t) => t !== ziel && t.key !== ziel.key)] : basis;
  return typeof filter === "function" ? geordnet.filter(filter) : geordnet;
}

export async function phaseAufAlleTage(dossier, ziel, schreibe, filter = null) {
  const tage = phaseZielTage(dossier, ziel, filter);
  let gesetzt = 0;
  for (const t of tage) {
    try { await schreibe(t); gesetzt += 1; }
    catch (e) {
      if (!gesetzt) throw e;
      throw new Error(`${gesetzt} von ${tage.length} Tagen geändert — ${String((e && e.message) || e)}`, { cause: e });
    }
  }
  return { gesetzt, gesamt: tage.length };
}

/** 12.11.2026 · lot ln-dossier-props — la serrure du mois, vue AVANT le clic : `pruefen(key)` (async) rend la
 *  phrase de la porte ou "". On interroge EXACTEMENT les jours que la pose écrirait (`phaseZielTage`) : un seul
 *  jour d'un mois clos suffit, sinon `phaseAufAlleTage` écrirait les premiers et buterait au milieu. Sans
 *  fonction, ou sur une panne, "" : rien n'est bloqué ici, la porte serveur refuse toujours au clic. */
export async function monatSperreFuerDossier(dossier, pruefen) {
  if (!dossier || !Array.isArray(dossier.tage) || typeof pruefen !== "function") return "";
  const ziel = dossier.tage.find((t) => t && t.pflichtig) || dossier.tage[0];
  if (!ziel) return "";
  for (const t of phaseZielTage(dossier, ziel)) {
    let satz;
    try { satz = await pruefen(t.key); } catch { satz = ""; }
    if (satz) return String(satz);
  }
  return "";
}

/** La phrase d'un refus de décision, ou la chaîne vide. Jamais un booléen nu :
 *  c'est le texte qui part dans le `title` du bouton. */
export function entscheidungSperre({ dossier, darfSchreiben, ungelesen, monatZu, monatSatz = "" }) {
  if (!dossier) return "Kein Dossier gewählt — es gibt nichts zu entscheiden.";
  if (!darfSchreiben) return "Für Leistungsnachweise besteht kein Schreibrecht in diesem Profil.";
  if (monatZu) return "Dieser Monat ist geschlossen — an diesem Nachweis ändert sich nichts mehr.";
  if (monatSatz) return monatSatz;   // 12.11 ln-dossier-props : la phrase de la porte, pour les jours de CE dossier
  if (ungelesen > 0) return "Erst alle Dateien öffnen — ein empfangenes Foto ist nicht geprüft.";
  const raus = dossierDarfRaus(dossier);
  if (!raus.darf) return raus.grund;
  return "";
}
