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
import { lazy, Suspense, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, em } from "../logic.js";
import TeamPushHinweis from "./TeamPushHinweis.jsx";
import { TEAM_RAIL } from "../teamRail.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
//  07.11.2026 · étape 5 : les groupes (team_gruppen, 20261108203200) — la bande au-dessus de la messagerie ; le serveur juge.
const TeamGruppen = lazy(() => import("../../chat/components/TeamGruppen.jsx"));
//  Comme dans DispoTeamKopf : la messagerie se charge à l'ouverture de l'onglet, pas avec App.jsx.
const DispoTeamPanel = lazy(() => import("./DispoTeamPanel.jsx"));
//  07.11.2026 · le fil « Alle Mitarbeiter » (lot team-alle-offen de B.k2, 4c90148c5) monté côté Disposition :
//  le même composant que chez le Mitarbeiter, le serveur juge (team_alle_mitglied). Aucune diffusion.
//  nurLesen : la vue Dispo ne se rend que sans viewAsMa (App.jsx:3284) ; le montage le passe quand même
//  explicitement (remarque C.aud-droits ur7u : le défaut false du composant ne doit pas décider seul).
const AlleMitarbeiterKanal = lazy(() => import("../../chat/components/AlleMitarbeiterKanal.jsx"));
//  08.11.2026 · KOMM-2 (a) — le rail de Team (teamRail.js). Le rail vit dans Team : aucune ligne d'App.jsx.
const DispoAnforderungen = lazy(() => import("../../anforderungen/components/DispoAnforderungen.jsx"));
//  KOMM-2 tête 2 : « Aufgaben » = la liste du module Aufgaben (useMeineTodos), porteur = l'adresse (comme App.jsx `todos`).
const TeamAufgaben = lazy(() => import("../../todo/components/TeamAufgaben.jsx"));

export default function TeamChat({ nurLesen = false, account, drole, dispoProfiles, dispoMsgs, onListe, toast, go, data = null, setDispoProfiles = null, start = "" }) {
  const email = em(account && account.email);
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // jamais l'adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  const praesenz = useDispoPraesenz();
  const [rail, setRail] = useState("chats");
  // Le module Aufgaben nomme le porteur par l'adresse en minuscules (App.jsx, vue `todos` : kontoId = emLow(email)).
  const aufgabenIch = useMemo(() => ({ kontoId: email, drole: drole || "", name: ichName }), [email, drole, ichName]);
  const darfTodos = ((DISPO_ALLOW[drole] || [])).includes("todos");
  const mitarbeiter = (data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter)) ? data.stammdaten.mitarbeiter : [];
  return (
    <div className="dt-tab-rahmen">
    {/* 08.11.2026 · KOMM K1 (C.rel-k4) : Team = le chat seul, sur toute la page — rien au-dessus. Le rail,
        le bandeau des notifications et les Gruppen entrent dans la colonne de la liste (seiteKopf / seiteFuss) ;
        un panneau du rail (Anforderungen …) prend la place de la liste (seiteInhalt), le chat ouvert reste monté. */}
    <Suspense fallback={<section className="dt-panel dt-tab" aria-label={tt("Team")} aria-busy="true" data-anker="team.chat.laedt" />}>
    <DispoTeamPanel modus="tab" ich={ich} dispoProfiles={dispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} start={start}
      onListe={onListe} toast={toast} go={go} data={data} setDispoProfiles={setDispoProfiles}
      seiteKopf={<>
        <nav className="dt-rail" aria-label={tt("Team")} data-anker="team.rail">
          {TEAM_RAIL.map((r) => <button key={r.k} type="button" className="dt-rail-k" aria-pressed={rail === r.k} onClick={() => setRail(r.k)} data-anker={"team.rail." + r.k}>{tt(r.label)}</button>)}
        </nav>
        <TeamPushHinweis toast={toast} /></>}
      seiteInhalt={rail === "anforderungen" ? <Suspense fallback={<section className="dt-anforderungen" aria-busy="true" />}>
        <DispoAnforderungen toast={toast} nurLesen={!!nurLesen} mitarbeiter={mitarbeiter} /></Suspense>
        : rail === "aufgaben" ? <Suspense fallback={<section className="dt-anforderungen" aria-busy="true" />}>
        <TeamAufgaben ich={aufgabenIch} toast={toast} go={go} darfModul={darfTodos} nurLesen={!!nurLesen} /></Suspense> : null}
      seiteFuss={rail === "chats" ? <Suspense fallback={null}><TeamGruppen tt={tt} toast={toast} nurLesen={!!nurLesen} /></Suspense> : null} />
    </Suspense>
    <Suspense fallback={null}>
    <AlleMitarbeiterKanal tt={tt} nurLesen={!!nurLesen} toast={toast} />
    </Suspense>
    </div>
  );
}
