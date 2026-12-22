// ============================================================
//  css:v2_ma_karten_1222 (C2-CSS-RESSOURCEN P7, compte 2, 22.12.2026) — app MA (Mitarbeiter), revue écran par écran au style
//  V2 : dans une carte, le titre et le texte d'introduction commencent à la même marge que le contenu (comme .v2e-karte, où
//  tout part du même retrait). Relevé (vraie app, banc PGlite, données inventées, profil Mitarbeiter, 390) : Tank (« Mein
//  Kraftstoff-Konto », « Meine Anfragen », « Meine Woche · Kraftstoff »), Stunden (« Netto je Woche », « Verlauf », « Urlaub &
//  Stundenkonto »), Heute (« Diese Woche », « Für dich ») : en-tête de carte .mx-sec-h à 4 px du bord (padding 14|16 px 4 px),
//  contenu à 16 px ; texte d'introduction .mx-lead à 4 px. AN : en-tête et introduction à 1rem, comme le contenu.
//  Team : section « Abteilungen » pleine largeur (0 px) → marge 1rem comme les autres cartes ; salut coupé « Mor-gen » → coupure
//  entre les mots seulement.
//  STYLE SEULEMENT : aucune lecture, aucun texte, aucun nœud hors la <style>. Posée à la racine de l'app MA
//  (src/modules/ma-design/MaKopfTor.jsx, l'en-tête MA rendu dans <div className="maapp"> sur chaque onglet : une ligne complétée ;
//  legacy/App.jsx est épinglé par ses gardes, il n'est pas touché). Portée : .maapp seulement (jamais le bureau).
//  Racine triplée (.maapp.maapp.maapp) : passe devant les retouches d'origine (le 4 px vient de plusieurs feuilles).
//  Jetons et rem seulement ; aucune unité px hors 1px ; aucune liste déroulante.
//  AUS (clé absente ou ≠ « an ») : maKartenStil() → null ; la racine MA rend exactement l'arbre d'hier.
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MA_KARTEN = "css:v2_ma_karten_1222";
export const maKartenAn = () => { try { return schalterAn(MA_KARTEN) === true; } catch { return false; } };

const W = ".maapp.maapp.maapp";
export const MA_KARTEN_REGELN = Object.freeze([
  `${W} .mx-card>.mx-sec-h{padding-left:1rem;padding-right:1rem}`,
  `${W} .mx-card>.mx-lead{margin-left:1rem;margin-right:1rem}`,
  // Stunden : bloc « Bestätigte Bürotage » (.mx-q-buero, dans la carte Urlaub) : même retrait que ses lignes
  `${W} .mx-q-buero>.mx-sec-h{padding-left:1rem;padding-right:1rem}`,
  // Team : la section « Abteilungen » prenait toute la largeur (0 px de marge, les autres cartes 1rem) ; son titre au bord de page
  `${W} [data-anker="ma-team-b1.abteilungen"]{margin-left:1rem;margin-right:1rem}`,
  `${W} [data-anker="ma-team-b1.abteilungen"]>.mx-sec-h{padding-left:0;padding-right:0}`,
  // Team : le salut serré par « Antrag stellen » se coupait en plein mot (« Mor-gen ») : il passe à la ligne entre les mots
  `${W} .ef-ma-gruss-t{hyphens:manual}`,
]);
export const maKartenCss = () => MA_KARTEN_REGELN.join("\n");

/** La feuille, posée à la racine de l'app MA. AUS → null (aucun nœud). */
export function maKartenStil({ an = maKartenAn } = {}) {
  return an() ? <style data-ma-karten-1222="">{maKartenCss()}</style> : null;
}
