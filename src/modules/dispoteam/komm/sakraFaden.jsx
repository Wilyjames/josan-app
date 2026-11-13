// ============================================================
//  13.11.2026 · HOTFIX (propriétaire : « le Sakra-Kanal doit aller également sur Team ») — le Sakra-Kanal, un fil du
//  Team du BUREAU (KommTeam), lu et écrit avec les mêmes hooks que LN-Management (useSakraKanal, kanalSichtFuerLeser)
//  et ouvert dans le même sous-écran que le Team MA (MaTeamUnterSchirm art="sakra").
//  Droits : ceux qui existent. Le fil se montre aux rôles du domaine « sakra » (roles.js SCHREIB_BEREICHE, la matrice
//  serveur 20261016090000 : state:sakrakanal → sakra), réglables par stammdaten.schreibrechte. Rien de neuf au serveur.
//  viewAs (nurLesen) : la ligne ne se monte pas et le hook non plus (règle du Team MA).
// ============================================================
import { useEffect, useMemo } from "react";
import { darfSchreiben } from "../../../lib/roles.js";
import { useSakraKanal } from "../../ln/hooks.js";

/** Le fil Sakra est-il dans le Team de ce profil bureau ? */
export function sakraImTeam({ drole = "", schreibRechte = null, nurLesen = false } = {}) {
  return !nurLesen && !!drole && darfSchreiben("sakra", drole, schreibRechte || null);
}

/** L'identité du bureau dans le canal — la même que LN-Management (LnManagementView : { name, drole }). */
export function sakraMichBuero(ich) {
  return { name: (ich && ich.name) || "", drole: (ich && ich.drole) || "" };
}

/** Monté seulement quand le fil est permis : rend au Team le dernier état du canal pour la ligne de la liste. */
export function SakraZeilenQuelle({ ich, onStand }) {
  const name = (ich && ich.name) || ""; const drole = (ich && ich.drole) || "";
  const mich = useMemo(() => sakraMichBuero({ name, drole }), [name, drole]);
  const k = useSakraKanal(null, mich);
  const ungelesen = k.bilanz ? k.bilanz.ungelesen : 0;
  useEffect(() => { onStand({ nachrichten: k.nachrichten, ungelesen, michId: k.michId }); }, [k.nachrichten, ungelesen, k.michId, onStand]);
  useEffect(() => () => onStand(null), [onStand]);
  return null;
}
