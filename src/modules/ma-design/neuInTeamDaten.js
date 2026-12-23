// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:06Z, inventaire MA 11ff5159df) — « NEU IN TEAM » pour la carte de la palette
//  (dk-heute.png, colonne de droite au bureau). Les MÊMES sources et les MÊMES portes que NeuInTeamQuellen.jsx
//  (Disposition : ses messages ; Baustellen : les fils de SES Schichten, sous la clé du cache Team ; Abteilungen :
//  ses fils), lues seulement — aucun `alsGelesen`. Rend les props de NeuInTeamKarte, ou null sans sources.
// ============================================================
import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { useMaBaustellen, useSchichtUnread, useMeineAbteilungsFaeden } from "../chat/hooks.js";
import { chatRepository, chatQK } from "../chat/repository.js";
import { neuInTeamGemischt, teamUngelesenSumme } from "../maHeute/logic.js"; import { useTeamRest } from "../maHeute/teamRest.js"; import { usePrivatFaeden } from "../chat/privatFaeden.js"; import { dossierAuditAn, dossierAuditGefallen } from "../../lib/dossierAudit1219.js";

const MAX_FAEDEN = 6;

export function useNeuInTeamDaten(q, name) {
  const data = q ? q.data : null;
  const me = q ? q.me : null;
  const michId = (me && me.id) || null;
  const baustellen = useMaBaustellen(data, name);
  const offen = useMemo(() => (baustellen || []).filter((b) => !b.archiviert).slice(0, MAX_FAEDEN), [baustellen]);
  const qs = useQueries({ queries: offen.map((b) => ({ queryKey: chatQK(b.id), queryFn: () => chatRepository.nachrichten(b.id) })) });
  const unread = useSchichtUnread((baustellen || []).map((b) => b.id), michId);   // A5 : TOUS ses fils, comme la pastille Team (H5) — avec six fils, la carte disait « alles gelesen » sous une pastille rouge
  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !q || !!q.nurLesen }).liste; const fadenFehler = dossierAuditGefallen(offen.map((b) => "chat:konv:" + b.id + "*"));   // nuit 1121 : 0 sous AUS · fix:dossier_audit_1219 : un fil tombé passe par sGet (repli { messages: [] }, jamais isError), le registre des Lesefehler le sait ; AUS : aucune clé suivie
  if (!q) return null;
  const eintraege = neuInTeamGemischt({ dispoMsgs: q.msgs || [], maId: michId || "", michId, name, abteilungen: abt, privat, jetzt: new Date(),
    baustellen: offen.map((b, i) => ({ konvId: b.id, baustelle: b.baustelle, messages: (qs[i] && qs[i].data) || [] })) });
  return { eintraege, ungelesen: teamUngelesenSumme({ dispo: q.teamUngelesen || 0, schichten: unread, privat, abteilungen: abt, rest }),
    ...(q.onTeamFaden ? { onFaden: (e) => { const z = (e && e.ziel) || {}; q.onTeamFaden(z.konvId ? { konvId: z.konvId, von: z.von } : { dispo: true }); } } : {}),   // A5 : « Im Team lesen » ouvre CE fil
    onTeam: q.onTab ? () => q.onTab("chat") : null, ...(dossierAuditAn() && (fadenFehler || qs.some((x) => x && x.isError)) ? { nichtGelesen: true } : {}) };   // fix:dossier_audit_1219 : un fil non lu ≠ « Noch keine Nachrichten »
}
