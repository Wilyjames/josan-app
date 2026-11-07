// ============================================================
//  07.11.2026 · TEAM — l'onglet « Team » de Kommunikation (demande de Wilfrid,
//  prototype B.design v6). Il remplace le Showroom le jour où A donne le jeton
//  App.jsx (DEMANDE dans docs/AUTOPILOT/VT2609/LAUF-4/TEAM-CHAT-ECARTS.md).
//
//  Phase 1 = l'interface SEULE, sur le back-end qui existe : c'est la messagerie
//  Dispo-Team (DispoTeamPanel, modus="tab") en pleine page, à deux colonnes —
//  chats à gauche (« Ganzes Team » = le fil gruppe:dispo, puis les Direktnachrichten),
//  conversation à droite. Mêmes dépôts, mêmes RPC, mêmes droits que Dispo-Team :
//  rien de neuf au serveur, aucune règle d'accès touchée.
//
//  La présence, la distribution (« zugestellt ») et le fil de groupe sont tenus
//  par DispoTeamKopf, monté pour toute la Disposition : cet onglet les LIT.
//  Pas d'invite push ici (retrait de Wilfrid, banc push-einladung-team-m1).
// ============================================================
import { useMemo } from "react";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, em } from "../logic.js";
import DispoTeamPanel from "./DispoTeamPanel.jsx";

export default function TeamChat({ account, drole, dispoProfiles, dispoMsgs, onListe, toast, go, data = null, setDispoProfiles = null, start = "" }) {
  const email = em(account && account.email);
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // jamais l'adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  const praesenz = useDispoPraesenz();
  return (
    <DispoTeamPanel modus="tab" ich={ich} dispoProfiles={dispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} start={start}
      onListe={onListe} toast={toast} go={go} data={data} setDispoProfiles={setDispoProfiles} />
  );
}
