// ============================================================
//  V2 · AUSFÜHRUNG (T-A, 16.12.2026, vague 2) · ausfuehren.js — UN PASSAGE D'EXÉCUTION SOUS CONTRÔLE (concept 14.3, 14.4, 14.6 ; R16, R17, R18, R33).
//  Même forme que l'exécuteur existant des ressources (src/modules/autopilotRessourcen/ausfuehren.js:25-55) :
//   · chaque geste passe par une MAIN injectée = la porte du module (la même que le bouton, jamais une écriture à part) ;
//   · l'idempotence est celle de la porte : la clé de requête (clientRequestId) = `op.schluessel`, déterministe
//     (dossier/entscheidung.js operationsSchluessel, au format autopilotRessourcen/planer.js:13) ;
//   · une erreur sur un geste n'arrête pas les autres ; au plus MAX_GESTEN_PRO_LAUF gestes par passage ;
//   · clé AUS : rien n'est appelé (rend { lauf: "aus" }) — mais la VÉRIFICATION d'opérations déjà parties reste possible (R33).
//  En plus, pour la V2 :
//   · AVANT DE RÉPÉTER : une opération « gesendet » / « ohne_antwort » n'est JAMAIS renvoyée à l'aveugle. On demande d'abord
//     à la porte si l'opération existe (`nachsehen(schluessel)`) : « da » → confirmée sans second envoi ; « nicht_da » → renvoi
//     avec la MÊME clé ; « unbekannt » → reste à vérifier par un humain (14.3 : sans clé acceptée, l'incertitude va au métier) ;
//   · la porte rend « ok » | « belegt » (la ressource est tenue par une autre demande : conflit, R16) | « abgelehnt » |
//     « hinfaellig » ; une exception = réponse perdue (« ohne_antwort »), jamais un échec affirmé ;
//   · le contrôle d'admissibilité (tore.js) et la validation juste avant (vorpruefung.js) sont faits avant chaque envoi.
//  Aucune écriture propre : le dossier rendu est un NOUVEL objet ; l'appelant le garde où il veut (aucune table V2).
//  PUR quant aux imports (aucun réseau) : les effets passent tous par les fonctions injectées.
// ============================================================
import { antwortEmpfangen, naechsterSchritt, ausfuehrungsStand } from "../dossier/entscheidung.js";
import { torPruefen, MAX_GESTEN_PRO_LAUF } from "./tore.js"; import { einAusfuehrerAn, nurVernetzung } from "./einAusfuehrer.js";   /* K-R6 : concept:v2_ein_ausfuehrer_1219 (AUS : rien) */

const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * @param dossier  dossier de décision (dossier/entscheidung.js) en phase « in_ausfuehrung » / « teilweise » / « wiederaufnehmen »
 * @param deps {
 *   lage:       { karte, stufen, jetzt }               carte des clés et niveaux lus par l'app,
 *   haende:     { [geste]: async (auftrag) => "ok"|"belegt"|"abgelehnt"|"hinfaellig" }   les portes existantes,
 *   nachsehen:  async (schluessel) => "da"|"nicht_da"|"unbekannt"    relecture de la porte (l'opération existe-t-elle ?),
 *   pruefung:   rendu de vorpruefung.vorAnwendung (obligatoire : sans lui, rien ne part),
 *   rechte:     { [opId]: true|false },  freigaben: { [opId]: { ja, ankuendigung } },  max
 * }
 * @returns { lauf: "aus"|"an"|"gesperrt", dossier, protokoll: [{ op, stand, grund }], stand: ausfuehrungsStand }
 */
export async function ausfuehren(dossier, deps = {}) {
  const { lage = {}, haende = {}, nachsehen = null, pruefung = null, rechte = {}, freigaben = {} } = deps;
  const max = Math.max(0, Math.min(deps.max ?? MAX_GESTEN_PRO_LAUF, MAX_GESTEN_PRO_LAUF));
  let d = dossier;
  const protokoll = [];
  const melde = (op, stand, grund = "") => protokoll.push({ op: op.id, schluessel: op.schluessel, stand, grund });
  const v2An = !!(lage.karte && lage.karte["concept:v2_ausfuehrung_1216"] === "an");

  // ① Vérifier d'abord ce qui est déjà parti (permis même clé AUS : rien de NOUVEAU ne démarre, R33).
  for (const op of d.operationen) {
    if (naechsterSchritt(d, op.id) !== "erst_pruefen") continue;
    if (typeof nachsehen !== "function") { melde(op, "unklar", "Keine Prüfung möglich: Ergebnis beim Modul nachsehen."); continue; }
    let befund = "unbekannt";
    try { befund = await nachsehen(op.schluessel); } catch { befund = "unbekannt"; }
    if (befund === "da") { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "bestaetigt", antwortId: `${op.schluessel}#nachgesehen`, zeit: lage.jetzt ?? null, text: "Beim Modul vorhanden: kein zweites Senden." }).dossier; melde(op, "bestaetigt_nachgesehen"); }
    else if (befund === "nicht_da") melde(op, "nicht_vorhanden", "Beim Modul nicht vorhanden: darf mit demselben Schlüssel erneut gehen.");
    else melde(op, "unklar", "Ob die Operation angekommen ist, ist unklar: ein Mensch prüft beim Modul.");
  }
  if (!v2An) return { lauf: "aus", dossier: d, protokoll, stand: ausfuehrungsStand(d) }; if (einAusfuehrerAn(lage.karte)) return nurVernetzung(d, protokoll, ausfuehrungsStand(d));   /* K-R6 : un seul exécuteur (Vernetzung) */
  if (!pruefung || pruefung.sperre) return { lauf: "gesperrt", dossier: d, protokoll: [...protokoll, ...(pruefung && pruefung.sperre ? [{ op: null, stand: "gesperrt", grund: pruefung.sperre }] : [{ op: null, stand: "gesperrt", grund: "Keine Prüfung direkt vor der Ausführung." }])], stand: ausfuehrungsStand(d) };
  const nichtDa = new Set(protokoll.filter((p) => p.stand === "nicht_vorhanden").map((p) => p.op));
  const ungueltig = new Map((pruefung.ungueltig || []).map((u) => [u.op, u.grund]));

  // ② Envoyer ce qui est permis, dans l'ordre du dossier (préparatoire → réversible → accord → irréversible).
  let gesendet = 0;
  for (const op0 of dossier.operationen) {
    const op = d.operationen.find((x) => x.id === op0.id);
    if (["bestaetigt", "storniert", "abgelehnt"].includes(op.status)) continue;
    const schritt = naechsterSchritt(d, op.id);
    const wiederholung = schritt === "erst_pruefen" && nichtDa.has(op.id);
    if (schritt === "erst_pruefen" && !wiederholung) continue;
    if (schritt === "warten_auf_abhaengige") { melde(op, "wartet", "Wartet auf vorherige Schritte."); continue; }
    if (ungueltig.has(op.id)) { melde(op, "neu_freigeben", ungueltig.get(op.id)); continue; }
    if (!(pruefung.gueltig || []).includes(op.id)) { melde(op, "nicht_geprueft", "Nicht direkt vor der Ausführung geprüft."); continue; }
    const tor = torPruefen(op, lage, { recht: rechte[op.id], ...(freigaben[op.id] || {}) });
    if (tor.modus !== "allein") { melde(op, tor.modus, tor.grund); continue; }
    const hand = haende[op.geste];
    if (typeof hand !== "function") { melde(op, "ohne_hand", lage.karte && lage.karte["fix:v2_sprache_1219"] === "an" ? "Keine Schnittstelle des Moduls angeschlossen." : "Keine Tür des Moduls angeschlossen.");   /* fix:v2_sprache_1219 (E-L1 ; AUS : à l'octet) */ continue; }
    if (gesendet >= max) { melde(op, "naechster_lauf", "Höchstzahl je Lauf erreicht."); continue; }
    gesendet += 1;
    d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "gesendet", antwortId: `${op.schluessel}#${op.versuche + 1}`, zeit: lage.jetzt ?? null }).dossier;
    let aus;
    try { aus = await hand({ schluessel: op.schluessel, geste: op.geste, modul: op.modul, ziel: op.ziel, entscheidung: dossier.id }); }
    catch { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "ohne_antwort", zeit: lage.jetzt ?? null, text: "Antwort verloren: vor jedem neuen Senden beim Modul nachsehen." }).dossier; melde(op, "ohne_antwort"); continue; }
    if (aus === "ok") { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "bestaetigt", antwortId: `${op.schluessel}#ok`, zeit: lage.jetzt ?? null }).dossier; melde(op, "bestaetigt"); }
    else if (aus === "belegt") { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "abgelehnt", antwortId: `${op.schluessel}#belegt`, zeit: lage.jetzt ?? null, text: "KONFLIKT: Ressource schon belegt. Neu berechnen." }).dossier; melde(op, "konflikt", "Die Reservierung im Modul zählt: andere Lösung nötig."); }
    else if (aus === "hinfaellig") { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "storniert", antwortId: `${op.schluessel}#hinfaellig`, zeit: lage.jetzt ?? null, text: "Hinfällig: nicht mehr nötig." }).dossier; melde(op, "hinfaellig"); }
    else { d = antwortEmpfangen(d, { schluessel: op.schluessel, status: "abgelehnt", antwortId: `${op.schluessel}#${txt(aus) || "abgelehnt"}`, zeit: lage.jetzt ?? null, text: "Vom Modul abgelehnt." }).dossier; melde(op, "abgelehnt"); }
  }
  return { lauf: "an", dossier: d, protokoll, stand: ausfuehrungsStand(d) };
}

/** Une réponse donnée par un HUMAIN (tâche, fournisseur externe) pour une opération « mensch » : bestaetigt / abgelehnt. */
export function menschAntwort(dossier, opId, { status, wer = "", zeit = null, text = "" }) {
  const op = dossier.operationen.find((o) => o.id === opId);
  if (!op || !["bestaetigt", "abgelehnt"].includes(status)) return { dossier, neu: false };
  return antwortEmpfangen(dossier, { schluessel: op.schluessel, status, antwortId: `${op.schluessel}#mensch:${txt(wer)}:${status}`, zeit, text: txt(text) || (status === "bestaetigt" ? "Von einem Menschen bestätigt." : "Von einem Menschen abgelehnt.") });
}
