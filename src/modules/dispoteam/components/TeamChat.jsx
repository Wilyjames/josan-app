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
import { tt } from "../../../i18n.js";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, em } from "../logic.js";
import TeamPushHinweis from "./TeamPushHinweis.jsx";
//  07.11.2026 · étape 5 : les groupes (team_gruppen, 20261108203200) — la bande au-dessus de la messagerie ; le serveur juge.
const TeamGruppen = lazy(() => import("../../chat/components/TeamGruppen.jsx"));
//  Comme dans DispoTeamKopf : la messagerie se charge à l'ouverture de l'onglet, pas avec App.jsx.
const DispoTeamPanel = lazy(() => import("./DispoTeamPanel.jsx"));
//  07.11.2026 · le fil « Alle Mitarbeiter » (lot team-alle-offen de B.k2, 4c90148c5) monté côté Disposition :
//  le même composant que chez le Mitarbeiter, le serveur juge (team_alle_mitglied). Aucune diffusion.
//  nurLesen : la vue Dispo ne se rend que sans viewAsMa (App.jsx:3284) ; le montage le passe quand même
//  explicitement (remarque C.aud-droits ur7u : le défaut false du composant ne doit pas décider seul).
const AlleMitarbeiterKanal = lazy(() => import("../../chat/components/AlleMitarbeiterKanal.jsx"));

export default function TeamChat({ nurLesen = false, account, drole, dispoProfiles, dispoMsgs, onListe, toast, go, data = null, setDispoProfiles = null, start = "" }) {
  const email = em(account && account.email);
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // jamais l'adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  const praesenz = useDispoPraesenz();
  return (
    <div className="dt-tab-rahmen">
    {/* 08.11.2026 · KOMM K1 (C.rel-k4) : Team = le chat seul, sur toute la page — rien au-dessus. Le bandeau
        des notifications et les Gruppen entrent dans la colonne de la liste (seiteKopf / seiteFuss). */}
    <Suspense fallback={<section className="dt-panel dt-tab" aria-label={tt("Team")} aria-busy="true" data-anker="team.chat.laedt" />}>
    <DispoTeamPanel modus="tab" ich={ich} dispoProfiles={dispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} start={start}
      onListe={onListe} toast={toast} go={go} data={data} setDispoProfiles={setDispoProfiles}
      seiteKopf={<TeamPushHinweis toast={toast} />}
      seiteFuss={<Suspense fallback={null}><TeamGruppen tt={tt} toast={toast} nurLesen={!!nurLesen} /></Suspense>} />
    </Suspense>
    <Suspense fallback={null}>
    <AlleMitarbeiterKanal tt={tt} nurLesen={!!nurLesen} toast={toast} />
    </Suspense>
    </div>
  );
}
