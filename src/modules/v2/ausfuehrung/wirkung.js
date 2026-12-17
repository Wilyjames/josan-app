// ============================================================
//  V2 · AUSFÜHRUNG (T-A, 16.12.2026, vague 2) · wirkung.js — DISTINGUER UNE ACTION D'UN RÉSULTAT (concept 14.7, 12.3 ; R20, R21, R56, R57, R58, R59).
//  Quatre états qu'aucun écran ne doit confondre (12.3) : demandé · attesté par le module · réponse reçue · résultat vérifié.
//  Un clic sans exécution ne reçoit aucun gain ; une nouvelle relance augmente les TENTATIVES, pas le nombre de dossiers.
//  Cas du tableau 14.7, chacun avec sa preuve supplémentaire :
//   · relance du planning   → dernière relance datée, réponse reçue ou attendue, prochaine échéance (autopilot planung) ;
//   · échange de vacation   → « akzeptiert · einzutragen » jusqu'à la relecture du plan (autopilotPlanung/tauschAuto.js:21-34) ;
//   · covoiturage           → analyse nicht gestartet / Vorschlag / Besatzung bestätigt / gefahren ; tout changement d'équipe,
//                             conducteur, véhicule, horaires ou places invalide (autopilotRessourcen/planer.js:31-51, haende.js:12-30) ;
//   · Lexoffice             → autorisation humaine du transfert ; aucune transmission depuis une simulation (tore.js).
//  PUR : aucun import de l'app.
// ============================================================

const txt = (v) => (v == null ? "" : String(v)).trim();
export const NIVEAUX = Object.freeze(["keine_ausfuehrung", "angefragt", "attestiert", "antwort", "ergebnis_geprueft"]);
export const NIVEAU_TEXT = Object.freeze({
  keine_ausfuehrung: "Keine Ausführung belegt", angefragt: "Angefragt", attestiert: "Vom Modul bestätigt",
  antwort: "Antwort erhalten", ergebnis_geprueft: "Ergebnis geprüft",
});

/**
 * Le niveau de preuve d'une opération. `relesen` vient de la relecture métier (jamais du clic) :
 *   { antwort: bool, ergebnis: true|false|null, zeit }.
 * Un gain n'est rendu qu'au niveau « ergebnis_geprueft » ; avant, il vaut null (« nicht gemessen »).
 */
export function aktionUndErgebnis(op, relesen = {}) {
  if (!op || !op.antworten || !op.antworten.some((a) => a.status === "gesendet" || a.status === "bestaetigt"))
    return { niveau: "keine_ausfuehrung", text: NIVEAU_TEXT.keine_ausfuehrung, gewinn: null };
  if (op.status !== "bestaetigt") return { niveau: "angefragt", text: NIVEAU_TEXT.angefragt, gewinn: null };
  if (!relesen.antwort) return { niveau: "attestiert", text: NIVEAU_TEXT.attestiert, gewinn: null };
  if (relesen.ergebnis !== true) return { niveau: "antwort", text: NIVEAU_TEXT.antwort, gewinn: null };
  return { niveau: "ergebnis_geprueft", text: NIVEAU_TEXT.ergebnis_geprueft, gewinn: relesen.gewinn ?? null };
}

/**
 * Le tableau de suivi (14.7, exemple fictif 12 / 10 / 9 / 6 / 4) : dénombrements par DOSSIER distinct, tentatives à part.
 * eintraege: [{ dossier, op (opération du dossier), relesen }]
 */
export function verfolgung(eintraege = []) {
  const dossiers = new Map();
  let versuche = 0;
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e || !txt(e.dossier)) continue;
    const n = aktionUndErgebnis(e.op, e.relesen);
    versuche += e.op ? e.op.antworten.filter((a) => a.status === "gesendet").length : 0;
    const alt = dossiers.get(txt(e.dossier));
    const rang = NIVEAUX.indexOf(n.niveau);
    if (!alt || rang > alt.rang) dossiers.set(txt(e.dossier), { rang, niveau: n.niveau, geschlossen: !!(e.relesen && e.relesen.geschlossen && rang === 4) });
  }
  const l = [...dossiers.values()];
  const ab = (r) => l.filter((x) => x.rang >= r).length;
  return { dossiers: l.length, angefragt: ab(1), attestiert: ab(2), mitAntwort: ab(3), geschlossenMitBeleg: l.filter((x) => x.geschlossen).length, versuche };
}

/** Échange de vacation (R57) : accepté n'est pas inscrit ; un plan changé avant l'inscription impose une nouvelle vérification. */
export function tauschStand({ akzeptiert = false, imPlan = false, planVersionBeiAnnahme = null, planVersionJetzt = null } = {}) {
  if (!akzeptiert) return { stand: "offen", text: "Noch nicht genehmigt.", abschluss: false };
  if (imPlan) return { stand: "eingetragen", text: "Im Plan eingetragen.", abschluss: true };
  if (planVersionBeiAnnahme != null && planVersionJetzt != null && txt(planVersionBeiAnnahme) !== txt(planVersionJetzt))
    return { stand: "neu_pruefen", text: "Akzeptiert · einzutragen. Der Plan hat sich geändert: beide Schichten neu prüfen.", abschluss: false };
  return { stand: "akzeptiert_einzutragen", text: "Akzeptiert · einzutragen.", abschluss: false };
}

const FG_BASIS = ["team", "fahrer", "fahrzeug", "zeiten", "plaetze"];
/**
 * Covoiturage (R58) : la dernière analyse et son déclencheur ; un changement de base invalide, même site et même date ;
 * une proposition n'est jamais une confirmation.
 */
export function fgStand({ analyse = null, basisJetzt = null, bestaetigt = false, gefahren = false } = {}) {
  if (!analyse) return { stand: "analyse_nicht_gestartet", text: "Analyse nicht gestartet.", bestaetigt: false };
  const geaendert = basisJetzt ? FG_BASIS.filter((k) => JSON.stringify(analyse.basis && analyse.basis[k]) !== JSON.stringify(basisJetzt[k])) : [];
  const zuletzt = { zeit: analyse.zeit ?? null, ausloeser: txt(analyse.ausloeser) || "unbekannt" };
  if (geaendert.length) return { stand: "neu_berechnen", text: `Neu berechnen: ${geaendert.join(", ")} geändert.`, geaendert, zuletzt, bestaetigt: false };
  if (gefahren && bestaetigt) return { stand: "gefahren", text: "Fahrt durchgeführt.", zuletzt, bestaetigt: true };
  if (bestaetigt) return { stand: "besatzung_bestaetigt", text: "Besatzung bestätigt.", zuletzt, bestaetigt: true };
  return { stand: "vorschlag", text: "Vorschlag berechnet, nichts bestätigt.", zuletzt, bestaetigt: false };
}
