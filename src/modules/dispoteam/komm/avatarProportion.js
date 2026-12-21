// ============================================================
//  HOTFIX 19.11 (propriétaire, capture du chat de groupe à ~835 px : « hotfix ..css à corriger », précisé : les photos
//  de profil des bulles sont déformées). Clé NEUVE, ÉTEINTE : `ui:chat_avatar_proportion_1119`.
//  Cause (mesurée au navigateur, ?dev=dispo&welt=komm, fil « Ganzes Team ») : dans un groupe, le rond de l'expéditeur
//  est un BOUTON (`button.av.xs.km-sender-av`, KommTeam.jsx, il ouvre le profil). La règle globale des cibles 44
//  (styles.js : `:is(button,…):not(td *){min-height:44px}`) lui donne 44 de haut pour 28 de large : 28 × 44, un ovale ;
//  la photo (background-size: cover) remplit cet ovale. Au toucher (390), `.shell .main :is(button,…)` ajoute
//  min-width 44 : 44 × 44 dans une colonne `.gav` de 28, le rond passe sous la bulle.
//   AUS (absente, autre valeur, carte illisible) : aucun attribut, le rendu d'aujourd'hui à l'octet.
//   AN : la racine #komm-maquette reçoit `data-av-proportion` ; avatarProportion.css rend au bouton son cercle
//        (28 × 28, min-width/min-height 0) et garde la cible de 44 par un ::after centré.
//  Fiche : docs/schalter/ui-chat-avatar-proportion-1119.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const CHAT_AVATAR_PROPORTION_SCHALTER = "ui:chat_avatar_proportion_1119";

let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). Un lecteur en échec = AUS. */
export function chatAvatarProportionAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(CHAT_AVATAR_PROPORTION_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function chatAvatarProportionSetzen(an) { forciert = an == null ? null : !!an; }

/** Les attributs de la racine de Team : {} sous AUS (rien n'est posé). */
export function chatAvatarProportionAttribute() {
  return chatAvatarProportionAn() ? { "data-av-proportion": "" } : {};
}
