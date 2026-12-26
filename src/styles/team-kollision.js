// 08.11.2026 · KOMM-DESIGN-2 — la palette Team n'a pas de préfixe de classes (ordre de Proprietaire : on garde celles de
// team-app). Le préfixe .teamapp empêche Team de déborder sur l'app, pas l'inverse : des règles globales de l'app
// (styles.js et ses feuilles : .av, .field, .card, .chip, .badge, .btn, .modal…) portent les mêmes noms.
// Cette remise à zéro, ajoutée en DERNIER à QUALITAET_CSS, ne touche que les éléments de Team qui portent ces noms :
// spécificité (0,1,0), elle bat la règle globale de même poids (placée avant elle), jamais une règle de la palette
// (.teamapp .x = 0,2,0 au moins). Liste relevée par recherche des sélecteurs globaux de même nom (08.11).
// Exclus après mesure : .badge et .c (les pastilles comptent sur leur règle globale de forme).
// 08.11 KOMM-DESIGN-4 : `all:revert` remettait box-sizing au content-box du navigateur ; la palette pose `.teamapp *{box-sizing:border-box}` (même poids, avant) → redit ici.
// Z3 25.12. : das Schwarze Brett ist eine Seite der App, die Team nur einrahmt (KommTeam.jsx, team.brett). Es behält sein eigenes Kleid : ohne das stand « Datum wählen » neben dem Feld, und die Knöpfe hatten keinen Rand.
// 26.12. : ein Zeit- oder Datumsfeld trägt `.inp` und verlor hier sein `position:relative` ; das unsichtbare Eingabefeld darin (`inset:0`) legte sich beim Antippen über den ganzen Schirm (Wily, « Neu anlegen »).
import { TEAM_SOMBRE_CSS } from "./team-sombre.js";   // 08.11 KOMM-DESIGN-4 : le sombre de Team, après tout le reste
const NAMEN = ["av", "b", "bar", "bl", "btn", "bub", "card", "cbar", "chev", "chip", "chk", "dl", "dot", "empty", "f2", "field",
  "grow", "inp", "k", "modal", "n", "no", "ok", "pf-foto", "r", "search", "seg", "seg2", "shell", "sm", "toast", "wm", "xs", "row"];
export const TEAM_KOLLISION_NAMEN = Object.freeze(NAMEN);
export const TEAM_KOLLISION_CSS = `
.teamapp :where(${NAMEN.map((n) => "." + n).join(",")}):where(:not(.zeit-feld, .datum-feld)):where(:not(.anschlaege, .anschlaege *)){all:revert;box-sizing:border-box}
` + TEAM_SOMBRE_CSS;
