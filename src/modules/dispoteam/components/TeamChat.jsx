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
//  Pas l'invite push de l'accueil ici (banc push-einladung-team-m1) : le bandeau de Team est
//  TeamPushHinweis — visible seulement tant que les notifications sont désactivées
//  (règle de Wilfrid, 07.11), sans « Später » enregistré, aucune clé écrite.
// ============================================================
import { lazy, Suspense, useMemo } from "react";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, em } from "../logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import KommTeam from "../komm/KommTeam.jsx";
import { kommWelt } from "../../../lib/demo/kommWelt.js";
//  La conversion brute (scripts/maquette/team-app-jsx.mjs) : chargée seulement en dev, à la demande.
//  08.11 KOMM-DESIGN-3 : `import.meta.env.DEV` à la compilation — au build de prod le morceau n'existe pas (aucune donnée de maquette livrée).
const TeamAppRoh = import.meta.env.DEV ? lazy(() => import("../komm/roh/TeamAppRoh.jsx")) : null;
//  08.11.2026 · KOMM-DESIGN (ordre de Wilfrid) : l'écran Team EST la maquette (coord/uebergabe,
//  maquettes/kommunikation/p/10-Team.html → team-app.html), transposée telle quelle dans
//  komm/KommTeam.jsx et branchée sur les mêmes données que ci-dessus (Dispo-Team, Ganzes Team,
//  Alle Mitarbeiter, Aufgaben, Anforderungen ; Anträge/Mitteilungen ouvrent leurs écrans).
//  L'ancien « Showroom » (sa clé de stockage) n'y est plus qu'en lecture : « Archiv Showroom » (décision #48).

export default function TeamChat({ nurLesen = false, account, drole: droleKonto, dispoProfiles, setDispoProfiles = null, dispoMsgs, onListe, toast, go, data = null, showroom = null, glockeWer = null, antraege = null, week = null, ziel = null }) {
  const email = em(account && account.email);
  // 08.11 KOMM-DESIGN-6 (décision de A) : dans le monde komm (DEV, ?welt=komm), le dev est « Geschäftsführung » dans Team ; ailleurs, le profil réel.
  const welt = kommWelt();
  const drole = (welt && welt.rolle) || droleKonto;
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // jamais l'adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  const praesenz = useDispoPraesenz();
  // Le module Aufgaben nomme le porteur par l'adresse en minuscules (App.jsx, vue `todos` : kontoId = emLow(email)).
  const aufgabenIch = useMemo(() => ({ kontoId: email, drole: drole || "", name: ichName }), [email, drole, ichName]);
  const darfTodos = ((DISPO_ALLOW[drole] || [])).includes("todos");
  const mitarbeiter = (data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter)) ? data.stammdaten.mitarbeiter : [];
  // Dev seulement (`?dev=dispo&komm=roh`) : la conversion brute de la maquette, pour la comparer ; jamais au build.
  if (TeamAppRoh && typeof location !== "undefined" && location.search.includes("komm=roh")) return <Suspense fallback={null}><TeamAppRoh /></Suspense>;
  return (
    <KommTeam ich={ich} nurLesen={!!nurLesen} dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} onListe={onListe}
      toast={toast} go={go} data={data} showroom={showroom} darfTodos={darfTodos} aufgabenIch={aufgabenIch} mitarbeiter={mitarbeiter} glockeWer={glockeWer} antraege={antraege} week={week} ziel={ziel} />
  );
}
