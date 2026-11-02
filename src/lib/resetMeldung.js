// ============================================================
//  03.09.2026, agents (R26 · A7 « la panne » / A13 « la trace ») —
//  CE QUE LE TOAST DU WERKSRESET DIT DE SA SAUVEGARDE.
//
//  Ce qui est remplacé : `DiagnoseView.jsx` l.558,
//  `toast(tt("Werksreset ausgeführt ✓ — Backup:") + " " + r.backup)`.
//  `werksReset()` rend `{ backup: "backup:werksreset:latest" }` — le NOM
//  D'UNE CLÉ du magasin, constant, écrit avant même de savoir ce qui a été
//  photographié. La ligne annonçait donc toujours la même chose :
//   · quand `sicherungAblegen` a GARDÉ la photo d'avant (règle R26 ⒜ : une
//     photo du vide n'écrase pas une photo pleine), l'état d'aujourd'hui
//     n'est dans AUCUNE photo — le toast promettait quand même « Backup ».
//     Mesuré : deux Werksreset, la seconde entreprise (« pr2 ») n'est nulle
//     part, et l'écran affiche la même phrase que la première fois ;
//   · quand rien n'a pu être écrit sous cette clé, le toast annonçait un
//     backup vide — la clé existe, la photo pas.
//
//  LA RÈGLE ICI : le toast nomme la DATE de la photo qui fait foi, jamais la
//  clé technique. Une date d'hier saute aux yeux ; « backup:werksreset:latest »
//  ne dit rien à personne. Aucune phrase allemande NEUVE n'est introduite :
//  les deux clés employées sont déjà traduites dans les six langues
//  (`i18n.auto.js` : « Werksreset ausgeführt ✓ — Backup: », « Backup
//  fehlgeschlagen ») — la maison ne se met pas à parler allemand à cinq
//  personnes sur six pour dire une vérité.
//
//  Logique PURE, hors de l'écran (Wortlaut 44 : « logique pure testée séparée
//  des écrans ») — son banc : `src/lib/__tests__/
//  agenten-axe-r26-a7-werksreset-toast-sagt-die-photo.test.js`.
// ============================================================
import { tt } from "../i18n.js";
import { tsLabel } from "./format.js";

/** La ligne du toast après un Werksreset.
 *  @param photo  ce que porte réellement `backup:werksreset:latest` après le
 *                geste (l'objet photo, ou null/undefined si rien n'y est).
 *  @param seit   l'horodatage ISO pris JUSTE AVANT le geste : une photo plus
 *                ancienne est celle d'un état antérieur, gardée par la règle
 *                R26 ⒜ — l'état d'aujourd'hui n'est alors pas sauvegardé.
 *  @returns { text, art } — `art` vaut "err" quand la ligne est un
 *           avertissement, sinon undefined (toast normal).
 */
export function werksresetToastZeile(photo, seit) {
  const kopf = tt("Werksreset ausgeführt ✓ — Backup:");
  const am = photo && typeof photo === "object" && !Array.isArray(photo) ? photo.erstelltAm : null;
  // Pas de photo du tout, ou une photo sans date : la clé ne prouve rien.
  if (!am || Number.isNaN(new Date(am).getTime()))
    return { text: kopf + " ⚠ " + tt("Backup fehlgeschlagen"), art: "err" };
  // La photo est plus ancienne que le geste : c'est celle d'AVANT, gardée
  // parce qu'elle était plus pleine. L'état d'aujourd'hui n'y est pas.
  const veraltet = !!seit && new Date(am).getTime() < new Date(seit).getTime();
  return veraltet
    ? { text: kopf + " ⚠ " + tsLabel(am) + " (" + tt("Backup fehlgeschlagen") + ")", art: "err" }
    : { text: kopf + " " + tsLabel(am) };
}
