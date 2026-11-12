// ============================================================
//  TUTORIAL · L'INVITATION DE LA PREMIÈRE FOIS. (T46, phase 2, 12.11.2026 ;
//  concept Tutorial v1, 2.2 — « une seule fois par appareil ».)
//
//  LE CONSTAT. `lib/tutorial/welt.js` porte `schonAngeboten` et
//  `angebotenMerken` depuis le début, et les bancs du moteur les vérifient —
//  mais AUCUN écran ne les appelait : personne n'a jamais été invité. Ce
//  bandeau est l'écran qui manquait.
//
//  CE QU'IL NE FAIT PAS. Il ne s'impose pas : il ne recouvre rien, il ne prend
//  pas le focus, il se refuse d'un geste, et il ne revient jamais sur cet
//  appareil — qu'on l'accepte ou qu'on le refuse. Une invitation qui revient
//  est une brimade, pas une invitation.
//
//  Il ne vit que derrière l'interrupteur de la phase 2 (`phase2.js`), ÉTEINT :
//  sans lui, ce fichier ne rend rien et la page reste celle d'aujourd'hui.
// ============================================================
import { tt } from "../../i18n.js";

/**
 *  @param {object|null} stand ce que rend `einladungStand` : `null` → rien.
 *  @param {function} onJa  ouvrir le tutoriel (l'hôte décide de la suite).
 *  @param {function} onWeg ne plus proposer sur cet appareil.
 */
export default function TutorialEinladung({ stand, name = "", onJa, onWeg }) {
  if (!stand) return null;
  const minuten = Number(stand.minuten) || 0;
  return (
    <div className="tut-leiste no-print" data-anker="tutorial.einladung" role="status">
      <span className="tut-leiste-t">
        🎓 {name ? tt(name) + " · " : ""}
        {tt("Dein Profil in fünf Minuten")} — {stand.anzahl} {tt("Kapitel")}
        {minuten ? ", " + minuten + " " + tt("Min.") : ""}
      </span>
      <button type="button" className="tut-leiste-b" data-anker="tutorial.einladung-ja"
        onClick={() => { if (onWeg) onWeg(); if (onJa) onJa(); }}>{tt("Ansehen")}</button>
      <button type="button" className="tut-leiste-b" data-anker="tutorial.einladung-weg"
        onClick={() => { if (onWeg) onWeg(); }}>{tt("Nicht jetzt")}</button>
    </div>
  );
}
