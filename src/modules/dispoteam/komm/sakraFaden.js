// ============================================================
//  13.11.2026 · HOTFIX (propriétaire : « le Sakra-Kanal doit aller également sur Team ») — le Sakra-Kanal, un fil du
//  Team du BUREAU (KommTeam), lu et écrit avec les mêmes hooks que LN-Management (useSakraKanal, kanalSichtFuerLeser)
//  et ouvert dans le même sous-écran que le Team MA (MaTeamUnterSchirm art="sakra").
//  Droits : ceux qui existent. Le fil se montre aux rôles du domaine « sakra » (roles.js SCHREIB_BEREICHE, la matrice
//  serveur 20261016090000 : state:sakrakanal → sakra), réglables par stammdaten.schreibrechte. Rien de neuf au serveur.
//  viewAs (nurLesen) : la ligne ne se monte pas et le hook non plus (règle du Team MA).
// ============================================================
import { darfSchreiben } from "../../../lib/roles.js";

/** Le fil Sakra est-il dans le Team de ce profil bureau ? */
export function sakraImTeam({ drole = "", schreibRechte = null, nurLesen = false } = {}) {
  return !nurLesen && !!drole && darfSchreiben("sakra", drole, schreibRechte || null);
}

/** L'identité du bureau dans le canal — la même que LN-Management (LnManagementView : { name, drole }). */
export function sakraMichBuero(ich) {
  return { name: (ich && ich.name) || "", drole: (ich && ich.drole) || "" };
}
