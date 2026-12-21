// ============================================================
//  I154p · fix:v2_daumen_ziel_1219 — la feuille des cibles « au doigt », ajoutée À LA SUITE de V2E_CSS par V2Stil (Teile.jsx,
//  ligne existante complétée : patch C1 docs/plan-1217/compte2/besoins/I154p/). Clé AUS → "" : V2Stil rend exactement la
//  feuille d'hier (V2E_CSS, ou V2E_CSS + V2E_ECHT_CSS), à l'octet.
//  WCAG 2.5.5 : ≥ 2.75rem (44 CSS-px) au téléphone (≤ 37.5em ou pointeur grossier) ; au bureau à la souris, rien ne change.
//  « :root .v2e » passe devant les feuilles des écrans posées après V2Stil (.v2l-seg button, .v2e-vd, button[szenario] …).
//  Ce sont les deux règles de C2-ZUGANG F12 (d5ad28b54b) et C2-LANGSAM F17 (ed9d8ce895), sorties de V2E_CSS par C1 9f027c75d4
//  parce qu'elles n'avaient pas de clé ; elles reviennent ici, sous clé.
// ============================================================
import { daumenZielAn } from "./schalter.js";

export const DAUMEN_CSS = `
@media (max-width:37.5em),(pointer:coarse){:root .v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}}
@media (pointer:coarse){:root .v2e :is(.v2e-knopf[data-klein],button.v2e-vd,.v2e-wahl button,.v2k-zeit button){min-height:2.75rem}}`;

/** Ce que V2Stil ajoute à sa feuille : DAUMEN_CSS clé AN, "" clé AUS (à l'octet). */
export const daumenCss = (karte = undefined) => (daumenZielAn(karte) ? DAUMEN_CSS : "");
