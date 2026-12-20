// ============================================================
//  HOTFIX 14.12 (ordre de la propriétaire : « ça doit rendu premium ») — L'ÉCRAN TANK DU MITARBEITER, AU TÉLÉPHONE.
//  Clé hotfix:tank_ma_premium_1214 (carte app_config.read_from) ; AUS (défaut) : aucun attribut posé, aucune règle neuve,
//  le balisage d'hier octet pour octet. AN : l'attribut racine data-tank-premium="1214" borne tank-premium-1214.css, et
//  TankMa change l'ORDRE (Konto et Anfragen d'abord), replie une carte VIDE en une ligne (rien n'est caché : le même
//  texte), raccourcit l'aide à une ligne, et le Verlauf vide n'est plus un lien. AFFICHAGE SEUL : aucun calcul, aucun
//  montant, aucune donnée touchés. Fiche : docs/schalter/hotfix-tank-ma-premium-1214.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import "./tank-premium-1214.css";

export const TANK_PREMIUM_SCHALTER = "hotfix:tank_ma_premium_1214";

/** Vrai seulement si la carte dit « an » ; un lecteur en échec = AUS. */
export function tankPremiumAn() {
  try { return schalterAn(TANK_PREMIUM_SCHALTER) === true; } catch { return false; }
}

/** L'attribut racine : `{}` sous AUS (balisage d'hier). */
export function tankPremiumAttr(an = tankPremiumAn()) {
  return an ? { "data-tank-premium": "1214" } : {};
}

/** L'aide de « Meine Anfragen », une ligne (AN), suivie du lien « Kraftstoff ». Corriger / zurückziehen reste dit par les
 *  boutons de la feuille de l'Anfrage (TankMaAktionen), là où le geste se fait. */
export const tankHilfe = () => "Neueste zuerst · Fragen im Chat ";

/** La phrase sous un solde POSITIF (AN) : hier « Kein offener Betrag. », faux dès que le solde dépasse zéro. Le signe seul
 *  décide (aucun calcul) ; le solde négatif et le zéro gardent leurs phrases d'hier. */
export const TANK_GUTHABEN_SATZ = "Guthaben zu deinen Gunsten. Fragen dazu im Chat Kraftstoff.";

/** Une carte vide repliée en une ligne discrète : le titre et le même texte qu'hier. */
export function TankLeerZeile({ titel, zusatz = null, text, anker = undefined }) {
  return (
    <p className="tkp-zeile" data-anker={anker}>
      <b>{titel}</b>{zusatz ? <small>{zusatz}</small> : null}<span>{text}</span>
    </p>
  );
}
