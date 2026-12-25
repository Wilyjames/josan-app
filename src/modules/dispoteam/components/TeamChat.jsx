// ============================================================
//  07.11.2026 · TEAM — l'onglet « Team » de Kommunikation (demande de Proprietaire,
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
//  (règle de Proprietaire, 07.11), sans « Später » enregistré, aucune clé écrite.
// ============================================================
import { useMemo, useState } from "react";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, dtAusstehendNehmen, em } from "../logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import KommTeam from "../komm/KommTeam.jsx";
import { kommWelt } from "../../../lib/demo/kommWelt.js"; import { eigeneAkte } from "../../../lib/profil-laden.js";
//  08.11.2026 · KOMM-10 D7 (MJ2, A 13:12Z) : la conversion brute de la maquette (dossier komm/roh, `?komm=roh`) est retirée —
//  l'écran Team est KommTeam ; plus aucun fichier roh/ sous src/.
//  (Lignes gardées en nombre : les registres LAUF 4 citent ce fichier à la ligne.)
//  08.11.2026 · KOMM-DESIGN (ordre de Proprietaire) : l'écran Team EST la maquette (coord/uebergabe,
//  maquettes/kommunikation/p/10-Team.html → team-app.html), transposée telle quelle dans
//  komm/KommTeam.jsx et branchée sur les mêmes données que ci-dessus (Dispo-Team, Ganzes Team,
//  Alle Mitarbeiter, Aufgaben, Anforderungen ; Anträge/Mitteilungen ouvrent leurs écrans).
//  L'ancien « Showroom » (sa clé de stockage) n'y est plus qu'en lecture : « Archiv Showroom » (décision #48).

export default function TeamChat({ nurLesen = false, faden = "", account, drole: droleKonto, dispoProfiles, setDispoProfiles = null, dispoMsgs, onListe, toast, go, data = null, showroom = null, glockeWer = null, antraege = null, week = null, ziel = null, postIch = null, anfr = null, anfrAuf = 0, msgs = null, setMsgs = null, themen = undefined, ansichten = null, lnState = null, brettProps = null, fokusKonvId = null, onFokusVerbraucht = null }) {
  const email = em(account && account.email);
  // 08.11 KOMM-DESIGN-6 (décision de A) : dans le monde komm (DEV, ?welt=komm), le dev est « Geschäftsführung » dans Team ; ailleurs, le profil réel.
  const welt = kommWelt();
  const drole = (welt && welt.rolle) || droleKonto;
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // jamais l'adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  const praesenz = useDispoPraesenz(); useState(() => { if (faden) dtAusstehendNehmen(); return 0; });   // 25.12 : der Faden, den die Stadt verlangt, geht vor ; eine alte, nie abgeholte Glocke öffnet hier keinen anderen
  // Le module Aufgaben nomme le porteur par l'adresse en minuscules (App.jsx, vue `todos` : kontoId = emLow(email)).
  const aufgabenIch = useMemo(() => ({ kontoId: email, drole: drole || "", name: ichName }), [email, drole, ichName]);
  const darfTodos = ((DISPO_ALLOW[drole] || [])).includes("todos");
  const mitarbeiter = (data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter)) ? data.stammdaten.mitarbeiter : []; const ichAkte = useMemo(() => eigeneAkte({ mitarbeiterId: account && account.mitarbeiter_id, email, mitarbeiter: data && data.stammdaten ? data.stammdaten.mitarbeiter : null }), [account, email, data]);   // 12.11 Anträge « eigene » : ma fiche
  return (
    <KommTeam faden={faden} start={faden} ich={ich} nurLesen={!!nurLesen} dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} onListe={onListe}
      toast={toast} go={go} data={data} showroom={showroom} darfTodos={darfTodos} aufgabenIch={aufgabenIch} mitarbeiter={mitarbeiter} glockeWer={glockeWer} antraege={antraege} ichAkte={ichAkte} week={week} ziel={ziel} postIch={postIch} anfr={anfr} anfrAuf={anfrAuf} msgs={msgs} setMsgs={setMsgs} themen={themen} ansichten={ansichten} lnState={lnState} brettProps={brettProps} fokusKonvId={fokusKonvId} onFokusVerbraucht={onFokusVerbraucht} />
  );
}
