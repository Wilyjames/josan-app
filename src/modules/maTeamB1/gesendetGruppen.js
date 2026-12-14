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
import { schalterAn } from "../../lib/schalterKarte.js";
import { wasPassiertJetzt } from "./wasPassiertJetzt.js";

//  La teinte de l'avatar d'Abteilung : un JETON MA par destinataire (B1-r2, rejet C.rel-k4 M2 : plus de
//  teinte inventée ; team-abteilungen.css retiré), indexé par le libellé que donne antragZiel.
const JETON = Object.freeze({
  // B1-r6 (A cpl2, coque b5874232f3) : les cinq Abteilungen de team.png lisent les jetons --mx-team-abt-{kr,qu,ei,ma,ve}-fg (clair ET sombre, ≥ 4,5:1 avec leur -bg) ;
  // le fond est le teinté de --c que pose la palette (.mx-cav.t, 14 %), à ≤ 7 niveaux du -bg de l'image : pas de règle de plus (borne « < 80 règles »).
  Verwaltung: "--mx-team-abt-ve-fg", Lohnbuchhaltung: "--st-warn", Einsatzleitung: "--mx-team-abt-ei-fg", "LN-Management": "--mx-avatar-neu",
  Kraftstoff: "--mx-team-abt-kr-fg", Materialwirtschaft: "--mx-team-abt-ma-fg", Qualitätsstelle: "--mx-team-abt-qu-fg", Fuhrpark: "--mx-avatar-see", Disposition: "--st-ok",
});
export const gruppenFarbe = (label) => `var(${JETON[label] || "--tx-muted"})`;
// Le vrai fond de l'avatar (-bg de l'image) ; sans jeton -bg (LN, Lohn, Fuhrpark, Disposition) : rien, la règle .mx-cav.t teinte --c à 14 %.
const BG = Object.freeze({
  Verwaltung: "var(--mx-team-abt-ve-bg)", Einsatzleitung: "var(--mx-team-abt-ei-bg)", Kraftstoff: "var(--mx-team-abt-kr-bg)",
  Materialwirtschaft: "var(--mx-team-abt-ma-bg)", Qualitätsstelle: "var(--mx-team-abt-qu-bg)",
});
export const gruppenBg = (label) => BG[label];
export const gruppenKurz = (label) => String(label || "").slice(0, 2).toUpperCase();

/** Les envois du Mitarbeiter, groupés par destinataire, dans l'ordre de
 *  gesendetAnsicht (le plus récent d'abord ; un groupe prend la place de son
 *  premier envoi). `an` = « An <destinataire> », vide si inconnu. */
/** ma:zwilling_einfach_1213 (même clé que « Dein Stand », docs/schalter/ma-zwilling-einfach-1213.md) ; AUS : la carte d'hier, octet pour octet. */
const weiterAn = () => { try { return schalterAn("ma:zwilling_einfach_1213") === true; } catch { return false; } };
export function gesendetGruppen(antraege, istEigener) {
  const typOf = new Map((antraege || []).filter(Boolean).map((a) => [a.id, a.typ]));
  const roh = weiterAn() ? new Map((antraege || []).filter(Boolean).map((a) => [a.id, a])) : null;   // J2 13.12 (Z1) : « was passiert jetzt », clé allumée seulement
  const gruppen = [];
  for (const k of gesendetAnsicht(antraege, istEigener)) {
    const ziel = antragZiel(typOf.get(k.id)).kommtAn || "";
    let g = gruppen.find((x) => x.label === ziel);
    if (!g) { g = { label: ziel, kurz: gruppenKurz(ziel), farbe: gruppenFarbe(ziel), bg: gruppenBg(ziel), eintraege: [] }; gruppen.push(g); }
    const weiter = roh ? wasPassiertJetzt(roh.get(k.id)) : null;
    g.eintraege.push({ ...k, an: ziel ? `An ${ziel}` : "", ...(weiter ? { weiter } : {}) });
  }
  return gruppen;
}

export const gesendetZahl = (gruppen) => (gruppen || []).reduce((n, g) => n + g.eintraege.length, 0);
