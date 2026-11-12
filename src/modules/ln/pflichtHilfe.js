// ============================================================
//  W2 · 26.10.2026 — LA VORBEREITUNG NE BLOQUE PLUS JAMAIS.
//
//  le propriétaire : « on doit pouvoir faire le vorbereitung et corriger les erreurs
//  dans la suite pendant le vorbereitung..il doit plus avoir de blocage » et
//  « on doit toujours pouvoir alles vorbereiten dans tous les cas ».
//
//  Une Pflichtangabe ouverte n'est plus une impasse : la Vorbereitung se
//  dépose avec ses points ouverts marqués, et CHAQUE point dit, en allemand,
//  où il se corrige (« So beheben Sie das: … »). Seul l'envoi au Sakra —
//  donc la signature — attend que la liste soit vide (`offenePflicht`).
//
//  Fonctions PURES : le rendu vit dans `components/PflichtOffen.jsx`, pour que
//  `LnwVorbereitung.jsx` (cité par numéro de ligne dans docs) ne bouge pas.
// ============================================================

export const PFLICHT_TEXT = Object.freeze({
  titel: "Pflichtangaben offen",
  trotzdem: "Die Vorbereitung kann trotzdem angelegt, geöffnet und korrigiert werden. An den Sakra gesendet (und damit unterschrieben) wird sie erst, wenn alle Pflichtangaben behoben sind.",
  uebernehmen: "Behobene Angaben übernehmen",
  aktualisieren: "Vorbereitung aktualisieren",
  neuHinweis: "Im Plan offen, in der abgelegten Vorbereitung noch nicht vermerkt",
  uebernommen: "Vorbereitung aktualisiert — die offenen Pflichtangaben entsprechen jetzt dem Plan",
  behobenHinweis: "An der Quelle bereits behoben, in der abgelegten Vorbereitung noch offen",
  schonGleich: "Diese Vorbereitung liegt bereits in diesem Stand vor.",
  laeuftSchon: "Die Vorbereitung wird gerade angelegt — bitte einen Moment warten.",
  angelegt: "Vorbereitung angelegt — sie ist kein angenommener Leistungsnachweis.",
  fehlgeschlagen: "Die Vorbereitung konnte nicht angelegt werden",
  // Quittance du LN-Manager (Inhaber : « Oui, avec motif »), dokument/quittung.js
  quittieren: "Als erledigt quittieren",
  quittierenTitel: "Pflichtangabe als erledigt quittieren",
  quittierenText: "Nur nach einer Korrektur von Hand (Vorbereitung öffnen). Die Quittung steht mit Ihrem Namen und Ihrer Begründung im Verlauf und lässt sich zurücknehmen. Die Quelle (Stammdaten, Wochenplan, Schicht) bleibt zu korrigieren.",
  begruendung: "Begründung (Pflicht)",
  quittiertListe: "Als erledigt quittiert",
  quittiertVon: "Quittiert von",
  quelleNoch: "Quelle noch korrigieren",
  zuruecknehmen: "Quittung zurücknehmen",
  zuruecknehmenTitel: "Quittung zurücknehmen",
  zuruecknehmenText: "Die Pflichtangabe ist danach wieder offen, und das Senden an den Sakra wartet wieder auf sie.",
  quittiert: "Pflichtangabe quittiert — sie steht im Verlauf",
  quittungZurueck: "Quittung zurückgenommen — die Pflichtangabe ist wieder offen",
});

import { lnwPlanErgaenzt } from "../../lib/lnwPlanEingaben.js";

const QUELLE_DANN = "Die Vorbereitung übernimmt die Angabe danach von selbst; ist sie schon angelegt, hier „Behobene Angaben übernehmen“ wählen.";
const VON_HAND = "Alternativ die Vorbereitung öffnen und die Angabe von Hand korrigieren.";

/** « So beheben Sie das: … » — la consigne d'UN point ouvert, selon son champ. */
export function pflichtAnleitung(o) {
  const feld = String((o && o.feld) || "");
  const label = String((o && o.label) || "");
  let was;
  if (feld.startsWith("funktion_")) {
    const code = feld.slice("funktion_".length) || "?";
    if (code === "?") return `So beheben Sie das: Der Funktion dieses Mitarbeiters fehlt ein Funktionscode des Katalogs. Im Wochenplan auf der Schicht eine Funktion mit Code wählen oder dem Mitarbeiter einen eigenen LN-Buchstaben geben. ${QUELLE_DANN}`;
    was = `In den Kundenstammdaten (Verwaltung → Kunden → Rollencodes) dem Funktionscode ${code} den Buchstaben aus der Legende des Musters zuordnen — oder dem Mitarbeiter auf der Schicht einen eigenen LN-Buchstaben geben. ${QUELLE_DANN}`;
  } else if (feld.startsWith("material_") && /meter/i.test(feld)) {
    const art = (label.match(/^Material\s+(\S+)/) || [])[1] || "FA";
    was = `Im Wochenplan beim Material ${art} dieser Baustelle die Meter eintragen oder von der Sakra auf der Schicht melden lassen. ${QUELLE_DANN} ${VON_HAND}`;
  } else if (feld.startsWith("material_")) {
    was = `Die Angabe zum Material im Wochenplan dieser Baustelle ergänzen. ${QUELLE_DANN} ${VON_HAND}`;
  } else if (feld.startsWith("zeit_")) {
    was = `Im Wochenplan für diese Schicht eine Uhrzeit eintragen oder die Ist-Zeit freigeben lassen. ${QUELLE_DANN} ${VON_HAND}`;
  } else if (feld.startsWith("ausfall_")) {
    was = `Die Ausfallschicht klären: die Ausfallregel in den Kundenstammdaten wählen oder die Schicht im Wochenplan anpassen. ${QUELLE_DANN}`;
  } else if (feld.startsWith("sakra")) {
    was = `Im Wochenplan für diesen Tag eine Sakra benennen. ${QUELLE_DANN}`;
  } else {
    was = `Die fehlende Angabe an ihrer Quelle (Wochenplan, Schicht oder Kundenstammdaten) ergänzen. ${QUELLE_DANN} ${VON_HAND}`;
  }
  return `So beheben Sie das: ${was}`;
}

/** Les points identiques (même libellé, même motif — « 14× Material FA »)
 *  se disent UNE fois, avec leur nombre. L'ordre d'arrivée est gardé. */
export function pflichtGruppen(liste) {
  const m = new Map();
  for (const o of Array.isArray(liste) ? liste : []) {
    if (!o) continue;
    const k = `${o.label}\u0000${o.grund || ""}`;
    const g = m.get(k);
    if (g) g.anzahl += 1;
    else m.set(k, { schluessel: k, feld: o.feld, label: o.label, grund: o.grund || "", anzahl: 1, anleitung: pflichtAnleitung(o) });
  }
  return [...m.values()];
}

const schluessel = (o) => `${o && o.feld}\u0000${o && o.label}`;

/** Ce que la pièce DÉPOSÉE porte, plus ce que le plan réclame et qu'elle
 *  ignore encore (un dépôt automatique du `planFolger`, composé sans le
 *  matériel, n'a pas les mètres de la FA) : rien d'ouvert ne se tait. */
export function pflichtVereinigt(abgelegt, vorschau) {
  const a = Array.isArray(abgelegt) ? abgelegt.filter(Boolean) : [];
  const da = new Set(a.map(schluessel));
  return [...a, ...(Array.isArray(vorschau) ? vorschau : []).filter((o) => o && !da.has(schluessel(o)))];
}

/** Combien de points de la pièce DÉPOSÉE la source a déjà levés : ceux que
 *  le brouillon recalculé du plan ne porte plus. */
export function behobeneAnzahl(abgelegt, vorschau) {
  const jetzt = new Set((Array.isArray(vorschau) ? vorschau : []).map((o) => `${o.feld}\u0000${o.label}`));
  return (Array.isArray(abgelegt) ? abgelegt : []).filter((o) => o && !jetzt.has(`${o.feld}\u0000${o.label}`)).length;
}

/** W2 · 26.10.2026 — les Pflichtangaben de la routine commune
 *  (`lnwPlanGrundlage().offen`, p. ex. « Sakra ») posées sur CHAQUE brouillon
 *  du résultat de `lnwVorbereiten`, comme le planFolger les pose : l'écran et
 *  la dérivation rangent ainsi la même fassung. */
export function lnwPlanErgaenztAlle(r, ergaenzen) {
  if (!r || !Array.isArray(r.vorbereitungen) || !Array.isArray(ergaenzen) || !ergaenzen.length) return r;
  return { ...r, vorbereitungen: r.vorbereitungen.map((v) => (v && v.entwurf ? { ...v, entwurf: lnwPlanErgaenzt(v.entwurf, ergaenzen) } : v)) };
}
