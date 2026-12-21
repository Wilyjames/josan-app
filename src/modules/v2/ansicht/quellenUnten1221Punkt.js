// C2-QUELLEN-UNTEN (21.12.2026) — le point unique css:v2_quellen_unten_1221 (quellenUnten1221.jsx ; fiche docs/schalter/css-v2-quellen-unten-1221.md).
import { createElement } from "react";
import { quellenUntenAn } from "./quellenUnten1221Schalter.js";
import { QuellenUnten } from "./quellenUnten1221.jsx";

/** AUS → l'élément lui-même (à l'octet) ; AN → la petite ligne à sa place, le bandeau replié en fin de page. */
export const quellenUnten = (el) => (quellenUntenAn() ? createElement(QuellenUnten, { band: el }) : el);
