// ============================================================
//  08.11.2026 · LAUF 4 · B1 — Team MA · « Für dich · Gesendet » (EI-12).
//  BRANCHEMENT, pas de règle neuve : les cartes viennent de gesendetAnsicht
//  (chat/gesendetAnsicht.js, 3 étapes, le mot du serveur), le destinataire
//  de antragZiel(typ).kommtAn (antraege/logic.js, la même source que le
//  formulaire). Seul ajout : le regroupement par destinataire, que la
//  maquette montre (team.html#ma, en-tête « VE · Verwaltung »).
// ============================================================
import { gesendetAnsicht } from "../chat/gesendetAnsicht.js";
import { antragZiel } from "../antraege/logic.js";

//  La teinte de l'avatar d'Abteilung : un JETON MA par destinataire (B1-r2, rejet C.rel-k4 M2 : plus de
//  teinte inventée ; team-abteilungen.css retiré), indexé par le libellé que donne antragZiel.
const JETON = Object.freeze({
  Verwaltung: "--lila", Lohnbuchhaltung: "--st-warn", Einsatzleitung: "--st-info", "LN-Management": "--mx-gold-tief",
  Kraftstoff: "--st-gefahr", Materialwirtschaft: "--mx-nacht3", Qualitätsstelle: "--lila", Fuhrpark: "--tx-body", Disposition: "--st-ok",
});
export const gruppenFarbe = (label) => `var(${JETON[label] || "--tx-muted"})`;
export const gruppenKurz = (label) => String(label || "").slice(0, 2).toUpperCase();

/** Les envois du Mitarbeiter, groupés par destinataire, dans l'ordre de
 *  gesendetAnsicht (le plus récent d'abord ; un groupe prend la place de son
 *  premier envoi). `an` = « An <destinataire> », vide si inconnu. */
export function gesendetGruppen(antraege, istEigener) {
  const typOf = new Map((antraege || []).filter(Boolean).map((a) => [a.id, a.typ]));
  const gruppen = [];
  for (const k of gesendetAnsicht(antraege, istEigener)) {
    const ziel = antragZiel(typOf.get(k.id)).kommtAn || "";
    let g = gruppen.find((x) => x.label === ziel);
    if (!g) { g = { label: ziel, kurz: gruppenKurz(ziel), farbe: gruppenFarbe(ziel), eintraege: [] }; gruppen.push(g); }
    g.eintraege.push({ ...k, an: ziel ? `An ${ziel}` : "" });
  }
  return gruppen;
}

export const gesendetZahl = (gruppen) => (gruppen || []).reduce((n, g) => n + g.eintraege.length, 0);
