// ============================================================
//  AUDIT DU DOMAINE · 11.11.2026 (lot mod-fahrgemeinschaft) — LES AIDES DES
//  CORRECTIFS DU JOUR. Fichier neuf, à dessein : `repository.js`, `logic.js`
//  et les deux écrans sont cités par numéro de ligne dans des dizaines de
//  bancs ; les portes appellent ces aides en fin de ligne, rien ne bouge.
//
//  PUR : ni magasin, ni horloge, ni réseau. Aucune donnée personnelle.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { gleichePerson } from "./logic.js";

/** ① « EINSTEIGEN » SANS PERSONNE ASSEYAIT UN FANTÔME. L'écran ouvre la liste
 *  sur « — Mitarbeiter — » ; un clic sur « Einsteigen » sans choix écrivait
 *  `{ maId: null, name: "" }` : une place mangée par personne, une ligne
 *  « eingestiegen » sans nom au Verlauf. Lève. */
export const FG_WER_FEHLT = "Bitte zuerst einen Mitarbeiter wählen.";
export function werPruefen(maId, name) {
  if (!clean(maId) && !clean(name)) throw new Error(FG_WER_FEHLT);
}

/** ② §12 — « le dossier ne transporte AUCUNE adresse privée ». `bestaetigen`
 *  retire `start` du conducteur et des passagers ; le REFUS, lui, rangeait la
 *  proposition telle quelle dans le même magasin, et « Ablehnung aufheben » la
 *  remettait « Bestätigt » avec les adresses. Même coupe, une seule fonction. */
const ohneStart = (p) => {
  if (!p || typeof p !== "object") return p;
  const { start, ...rest } = p; void start;
  return rest;
};
export function ohnePrivatadressen(fg) {
  if (!fg || typeof fg !== "object") return fg;
  return { ...fg,
    ...(fg.fahrer ? { fahrer: ohneStart(fg.fahrer) } : {}),
    ...(Array.isArray(fg.mitfahrer) ? { mitfahrer: fg.mitfahrer.map(ohneStart) } : {}) };
}

/** ③ §4 — une proposition faite de Schichten non confirmées est une
 *  SIMULATION : `bestaetigen` la refuse. La refuser puis lever le refus la
 *  confirmait quand même. Le drapeau d'une pièce refusée ne se rafraîchit
 *  jamais : le chemin juste est l'analyse fraîche. Lève. */
export const FG_SIMULATION_NICHT_AUFHEBBAR = "Enthält unbestätigte Schichten (Simulation) — "
  + "die Ablehnung wird nicht aufgehoben. Analyse aktualisieren und den neuen Vorschlag bestätigen (§4).";
export function simulationPruefen(fg) {
  if (fg && fg.simulation) throw new Error(FG_SIMULATION_NICHT_AUFHEBBAR);
}

/** ④ Le MÊME équipage : même conducteur, mêmes passagers, sans ordre. */
export function gleicheBesatzung(a, b) {
  if (!a || !b || !gleichePerson(a.fahrer, b.fahrer)) return false;
  const ma = (a.mitfahrer || []).filter(Boolean), mb = (b.mitfahrer || []).filter(Boolean);
  return ma.length === mb.length && ma.every((m) => mb.some((n) => gleichePerson(m, n)));
}

/** ④ L'IDEMPOTENCE D'UNE DÉCISION SE JUGE SUR LA FILE, PAS SUR L'ID SEUL.
 *  L'id d'un Vorschlag ne dit que jour + Baustelle + conducteur : après un
 *  refus, la même analyse le repropose SOUS LE MÊME ID. « Déjà décidé » rendait
 *  alors la vieille pièce sans retirer la proposition : le bouton ne faisait
 *  plus rien, pour toujours, sous un toast de succès.
 *    « rejeu »   : la proposition n'est plus dans la file (double clic) — on
 *                  rend la pièce posée, rien ne s'écrit.
 *    « reste »   : elle y est encore, même équipage (et même motif pour un
 *                  refus) — la décision vaut, la file est nettoyée.
 *    « neu »     : elle y est de nouveau avec autre chose — c'est un acte neuf.
 *  @param schon   la pièce déjà posée pour cet id (ou null)
 *  @param offen   la file des Vorschläge (liste)
 *  @param daten   la proposition qu'on décide
 *  @param grund   le motif (refus), ou null (confirmation) */
export function entscheidungsRejeu(schon, offen, daten, grund = null) {
  if (!schon) return "neu";
  const inFile = (offen || []).some((v) => v && daten && v.id === daten.id);
  if (!inFile) return "rejeu";
  // rev 11.11.2026 · F2 TRANCHÉ : le même équipage refusé une seconde fois, même
  // sous un AUTRE motif, reste UNE pièce « Abgelehnt » ; le motif neuf va au
  // Verlauf (`rejeuErledigt`). `grund` reste dans la signature (appelants).
  void grund;
  return gleicheBesatzung(schon, daten) ? "reste" : "neu";
}

/** ⑤ « ICH KOMME » NE SE DIT QUE POUR SOI, DANS SA VOITURE (jumelle de
 *  BUGS-947 S133-5, `mitfahrtAbsagen`). */
export function fgIstDabei(fg, { maId = null, name = "" } = {}) {
  return [fg && fg.fahrer, ...((fg && fg.mitfahrer) || [])].some((p) => p
    && ((maId && p.maId && p.maId === maId) || (clean(name) && gleicherName(p.name, name))));
}
export const FG_NICHT_DABEI = "Diese Person fährt in dieser Fahrgemeinschaft nicht mit.";

/** ⑥ UN GESTE À LA FOIS (double tap). L'écran crée UNE serrure
 *  (`useState(() => einmalSperre())`) ; `einmal(clef, fn)` joue `fn`, sauf si
 *  le même geste court encore : alors il ne fait rien. */
export function einmalSperre() {
  const laeuft = new Set();
  return async (clef, fn) => {
    if (laeuft.has(clef)) return undefined;
    laeuft.add(clef);
    try { return await fn(); } finally { laeuft.delete(clef); }
  };
}

/** ⑦ Le panneau « Nicht vorgeschlagen — und warum » appartient à UNE analyse :
 *  celle de ce jour et de cette Baustelle (jumelle de BUGS-947 S132-1). */
export const analyseMarke = (datum, baustelle) => `${datum || ""}|${clean(baustelle).toLowerCase()}`;
export function analyseGiltFuer(letzte, datum, baustelle) {
  return !!letzte && letzte.fuer === analyseMarke(datum, baustelle);
}

/** ⑧ rev 11.11.2026 · D1 — LA DATE D'UNE CLOCHE SE LIT EN ALLEMAND. Les textes
 *  disaient « am 2026-09-07 ». « 07.09.2026 » ; une valeur qui n'est pas un
 *  jour ISO (donnée ancienne, vide) reste telle quelle. Seulement là où la clé
 *  de la cloche ne dépend pas du texte : un texte de CAS (`melden`) se
 *  dédoublonne par son texte et garde l'ISO, sinon un cas ouvert doublerait. */
export function tagDe(iso) {
  const m = String(iso == null ? "" : iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : (iso == null ? "" : String(iso));
}

/** 26.12.2026 (Z3) : une ligne vide ou un Mitfahrer vide dans la liste gardée faisait tomber la page entière. Une liste sans défaut revient telle quelle (même objet). */
export function ganzeZeilen(l) {
  if (!Array.isArray(l)) return [];
  const krank = (x) => !x || typeof x !== "object" || (x.mitfahrer != null && (!Array.isArray(x.mitfahrer) || x.mitfahrer.some((m) => !m)));
  return l.some(krank) ? l.filter((x) => x && typeof x === "object").map((x) => (krank(x) ? { ...x, mitfahrer: Array.isArray(x.mitfahrer) ? x.mitfahrer.filter(Boolean) : [] } : x)) : l;
}
