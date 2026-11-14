// ============================================================
//  LAUF 4 · P3 P92 (14.11.2026) · L'INTERRUPTEUR
//  `read_from["plan:kopie_nur_eigene"]` — LA COPIE ENVOYÉE NE SUIT QUE SON
//  DESTINATAIRE.
//
//  LA RÉSERVE : audit-plan-schicht:AUDIT-plan-schicht.md:136 (07.11.2026,
//  relecture du HOTFIX « Plan senden ») — « m2 : l'index 17 montre les
//  entrées des collègues (famille E1). »
//
//  CE QUE C'EST. Depuis le hotfix du 07.11, chaque jour de Kasten porte, en
//  dernière position de sa forme packée (woche.js:465), la carte `gesendet` :
//  `clé-de-nom → ce que CET homme a reçu pour cette Schicht`. Elle porte les
//  entrées de TOUS les hommes servis, et le monde rendu au Mitarbeiter
//  (`weltFuerMa`) la recopiait telle quelle — `tagAusKopie` fait `{ ...D }`,
//  et les jours inchangés n'étaient pas même touchés.
//
//  Rien ne s'affichait, et c'est ce qui rendait la chose durable : les
//  données partaient quand même sur l'appareil du Mitarbeiter, où n'importe
//  quel outil de développeur les lit — nom du collègue, fonction,
//  Zweitfunktion, voiture, jour par jour. Le hotfix avait pourtant écrit la
//  règle en toutes lettres (planKopie.js:13-15) : « Jamais la ligne d'un
//  collègue ». L'index 17 est l'endroit où elle n'a pas été tenue.
//
//  Comportement neuf, donc interrupteur, STANDARD AUS.
//  · AUS (défaut) : la charge utile d'avant, mot pour mot.
//  · EIN : dans le monde rendu au Mitarbeiter, `gesendet` ne garde que SA
//    clé ; si elle n'en porte pas, elle disparaît du jour. Sa propre copie,
//    elle, n'est pas touchée — les juges qui la lisent (`kopieVon`,
//    `hatKopieInWoche`, `zelleBestaetigbar`) continuent de le juger comme
//    avant. Seul ce qui appartient aux autres s'en va.
//  Retour : retirer la valeur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const KOPIE_NUR_EIGENE_SCHALTER = "plan:kopie_nur_eigene";

export function kopieNurEigeneAn() {
  try { return schalterAn(KOPIE_NUR_EIGENE_SCHALTER) === true; } catch { return false; }
}

/** Le jour `D` dont la carte `gesendet` ne garde que la clé `k`.
 *  Rend `D` lui-même quand il n'y a rien à retirer (aucune copie d'objet
 *  inutile : le monde du Mitarbeiter se compare par identité ailleurs). */
export function tagNurEigeneKopie(D, k) {
  const g = D && D.gesendet;
  if (!g || typeof g !== "object" || !k) return D;
  const cles = Object.keys(g);
  if (!cles.length || (cles.length === 1 && cles[0] === k)) return D;
  const T = { ...D };
  if (Object.prototype.hasOwnProperty.call(g, k)) T.gesendet = { [k]: g[k] };
  else delete T.gesendet;
  return T;
}
