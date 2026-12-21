// 21.11.2026 · nuit 1121 (M8.ma) — le compteur du « reste » de Team (teamRest.js), sans dessin. Monté par l'en-tête du
// MA SEULEMENT sous l'interrupteur. Les MÊMES portes que la liste de Team (maTeamB1/useTeamMaChats.js) :
//  · « Alle Mitarbeiter » et les Gruppen répondent pour auth.uid : en Nur-Ansicht (teamLeser) AUCUN appel ne part ;
//  · Sakra-Kanal : membre Sakra seulement ; Schwarzes Brett : le lecteur de la fiche.
// Lire un compte ne marque rien comme lu.
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { istSakra } from "../../ln/logic.js"; import { istSakraRolle } from "../../../lib/sakraMaId.js"; import { sakraAushangMaIdAn } from "../sakraAushangMaId.js";   // n°1038 : clé ma:sakra_aushang_maid_1122 (AUS = le nom)
import { useSakraKanal } from "../../ln/hooks.js";
import { useAnschlaege } from "../../anschlaege/hooks.js";
import { teamLeser } from "../../maTeamB1/teamLeser.js";
import { teamRestSumme, teamRestSetzen } from "../teamRest.js";

export const TEAM_REST_TAKT_MS = 120000;

export default function TeamRestZaehler({ data = null, name = "", meId = "", nurLesen = false }) {
  const les = useMemo(() => teamLeser(nurLesen), [nurLesen]);
  const an = !nurLesen && !!meId;
  // les clés de la liste de Team (marke 0) : un cache, et son retour à la liste (invalidateQueries) rafraîchit aussi ce compte
  const alle = useQuery({ queryKey: ["team-alle", "b1", 0, !!nurLesen], queryFn: les.alleLesen, enabled: an, refetchInterval: TEAM_REST_TAKT_MS, refetchIntervalInBackground: false });
  const gruppen = useQuery({ queryKey: ["team-gruppen-meine", "b1", 0, !!nurLesen], queryFn: les.gruppenMeine, enabled: an, refetchInterval: TEAM_REST_TAKT_MS, refetchIntervalInBackground: false });
  const sakraJa = useMemo(() => (sakraAushangMaIdAn() ? istSakraRolle(data, name, meId) : istSakra(data, name)), [data, name, meId]);
  const mich = useMemo(() => ({ id: meId || null, name: name || "" }), [meId, name]);
  const kanal = useSakraKanal(data, mich);
  const leser = useMemo(() => ({ istDispo: false, istSakra: sakraJa, id: meId || null, name: name || "" }), [sakraJa, meId, name]);
  const brett = useAnschlaege(leser);
  const rest = teamRestSumme({ alle: an ? alle.data : null, gruppen: an ? (gruppen.data && gruppen.data.gruppen) || [] : [],
    sakra: sakraJa ? { bilanz: kanal.bilanz } : null, brett: meId ? { ungelesen: brett.ungelesen } : null });
  useEffect(() => { teamRestSetzen(rest); }, [rest]);
  useEffect(() => () => { teamRestSetzen(0); }, []);
  return null;
}
