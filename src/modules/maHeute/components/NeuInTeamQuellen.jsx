// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — « NEU IN TEAM » MÊLÉ (maquette v22).
//
//  Trois sources, LUES SEULEMENT, chacune par la porte qui en garde les droits :
//   · Disposition : ses propres messages (l'hôte, `msgs` filtré par maId) ;
//   · Baustellen : les fils de SES Schichten seulement (useMaBaustellen — ses
//     Kästen, rien d'autre), lus par chatRepository.nachrichten sous la clé du
//     cache de l'écran Team (chatQK) ; aucun `alsGelesen` ;
//   · Abteilungen : chatRepository.meineAbteilungsFaeden (ses fils, côté porte).
//  Le compte « ungelesen » est le même que la pastille Team.
// ============================================================
import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { useMaBaustellen, useSchichtUnread, useMeineAbteilungsFaeden } from "../../chat/hooks.js";
import { chatRepository, chatQK } from "../../chat/repository.js";
import { neuInTeamGemischt, teamUngelesenSumme } from "../logic.js"; import { useTeamRest } from "../teamRest.js"; import { usePrivatFaeden } from "../../chat/privatFaeden.js";
import { NeuInTeam } from "./HeuteKarten.jsx"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js";

const MAX_FAEDEN = 6;

export default function NeuInTeamQuellen({ data, name, me, msgs = [], dispoUngelesen = 0, onTeam, nurLesen = false }) {
  const michId = (me && me.id) || null;
  const baustellen = useMaBaustellen(data, name);
  const offen = useMemo(() => (baustellen || []).filter((b) => !b.archiviert).slice(0, MAX_FAEDEN), [baustellen]);
  const qs = useQueries({ queries: offen.map((b) => ({ queryKey: chatQK(b.id), queryFn: () => chatRepository.nachrichten(b.id) })) });
  const unread = useSchichtUnread((baustellen || []).map((b) => b.id), michId);   // H5 : TOUS ses fils, la clé même de la pastille Team (un cache, un compte)
  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !!nurLesen }).liste;   // nuit 1121 : 0 sous AUS
  const liste = neuInTeamGemischt({ dispoMsgs: msgs, maId: michId || "", michId, name, abteilungen: abt, privat,
    baustellen: offen.map((b, i) => ({ konvId: b.id, baustelle: b.baustelle, messages: (qs[i] && qs[i].data) || [] })) });
  return <NeuInTeam eintraege={liste} ungelesen={teamUngelesenSumme({ dispo: dispoUngelesen, schichten: unread, privat, abteilungen: abt, rest })} onTeam={onTeam} {...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;
}
