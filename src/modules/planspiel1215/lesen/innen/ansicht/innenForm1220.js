// ============================================================
//  P-INNEN-FORM · 20.12.2026 — HOTFIX PROD (ordre COORD2 n°86/n°87, photo du Chef 06:19 : Stadt › Kraftstoff).
//  Clé fix:planspiel_innen_form_1220 (AUS). Trois corrections de FORME, aucune donnée nouvelle :
//   1. la barre « Zurück / Stadt › … / Einstellen / KW » n'est plus collante : elle défile avec la page et ne recouvre plus
//      l'en-tête du tableau (CSS ci-dessous, ajoutée en fin de feuille) ;
//   2. le libellé « system » s'écrit « Automatisch (System) » ;
//   3. aucun mot de code à l'écran : un id brut (snake_case, « a:b », camelCase) passe par label() au lieu d'être montré tel quel.
//  AUS (absente, illisible, autre que « an ») : innenCss() et tous les textes sont ceux d'hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const INNEN_FORM_1220_SCHALTER = "fix:planspiel_innen_form_1220";
export const innenForm1220An = () => { try { return schalterAn(INNEN_FORM_1220_SCHALTER) === true; } catch { return false; } };

export const INNEN_FORM_1220_CSS = `.pi-innen .pi-leiste{position:static}   /* P-INNEN-FORM 1220 : la barre défile avec la page (plus collante) — elle ne recouvre plus l'en-tête du tableau */
.pi-innen :is(details.pi-teil,.pi-kopf,.p3a-teil){scroll-margin-top:.5rem}
`;

/** Un mot de code : snake_case, « a:b », « a.b » ou camelCase, sans espace. « LN-Management » et « Kraftstoff » n'en sont pas. */
const CODE = /^(?:[a-z][a-z0-9]*(?:[_:.][A-Za-z0-9]+)+|[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+)$/;

/** PUR : « system » → « Automatisch (System) » ; un id brut → mots lisibles ; tout autre texte inchangé. */
export function anzeige1220(text) {
  if (typeof text !== "string") return text;
  const s = text.trim();
  if (s.toLowerCase() === "system") return "Automatisch (System)";
  if (!CODE.test(s)) return text;
  const w = s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_:.]+/g, " ").toLowerCase();
  return w[0].toUpperCase() + w.slice(1);
}

/** AUS : le texte tel quel. AN : anzeige1220. */
export const form1220 = (text) => (innenForm1220An() ? anzeige1220(text) : text);
