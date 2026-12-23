// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LES PASTILLES DE LA BARRE DU BAS (maquette v22).
//
//  · Plan : les Schichten de la semaine en cours qui attendent SA réponse
//    (même juge que le bouton « Wochenplan bestätigen » : wochenplanListe) ;
//  · Tank : les Tankbelege qui manquent (belegFehlt, logic.js) ;
//  · Team : les non-lus de TOUS ses fils — Disposition (compte de l'hôte),
//    chats de Baustelle (useSchichtUnread) et fils d'Abteilung.
//  Chaque pastille est un composant : ses hooks restent chez elle, la barre
//  de App.jsx ne gagne aucune ligne. Lire un compte ne marque rien comme lu.
//  B2 (08.11) : la classe vient de la navigation qui place la pastille
//  (contexte PastilleKlasseKontext, fourni par maTabbar/MaNav.jsx : « mx-bdg » /
//  « mx-bdg g ») ou de `klasse` ; sans l'un ni l'autre, « tab-badge » comme avant.
// ============================================================
import { useContext, useMemo } from "react";
import { useKraftstoff } from "../../kraftstoff/hooks.js";
import { useMaBaustellen, useSchichtUnread, useMeineAbteilungsFaeden } from "../../chat/hooks.js"; import { usePrivatFaeden } from "../../chat/privatFaeden.js";
import { useBestaetigung } from "../../bestaetigung/hooks.js"; import { maeClientAn } from "../../bestaetigung/maeClient.js"; import { naechsteVeroeffentlichteWoche } from "../planPastilleN1.js"; import { offeneAndereWochen } from "../../maDesign2/plan/andereWochen.js"; import { antwortenUngelesen } from "../../../lib/antwortenUngelesen.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // n°150
import { wochenplanListe } from "../../bestaetigung/wochenplanBestaetigen.js";
import { weekIndexForDate } from "../../../lib/woche.js";
import { tankUebersicht } from "../../kraftstoff/tankHeld.js";
import { teamUngelesenSumme } from "../logic.js"; import { useTagWechsel } from "../tagWechsel.js";
import { PastilleKlasseKontext } from "../../maTabbar/pastilleKontext.js"; import { useTeamRest } from "../teamRest.js";   // nuit 1121 : le reste de Team (0 sous AUS)

export function Pastille({ n, anker, klasse = null }) {
  const vomOrt = useContext(PastilleKlasseKontext);
  const z = Number(n) || 0;
  if (z <= 0) return null;
  return <i className={klasse || vomOrt || "tab-badge"} data-anker={anker}>{z > 99 ? "99+" : z}</i>;
}

export function TankPastille({ me }) {
  const kf = useKraftstoff(me);
  const n = useMemo(() => tankUebersicht({ anfragen: kf.anfragen }).fehlt.length, [kf.anfragen]);
  return <Pastille n={n} anker="ma-tab-tank-badge" />;
}

export function TeamPastille({ data, name, me, dispo = 0, nurLesen = false }) {
  const michId = (me && me.id) || null;
  const baustellen = useMaBaustellen(data, name);
  const konvIds = useMemo(() => (baustellen || []).map((s) => s.id), [baustellen]);
  const unread = useSchichtUnread(konvIds, michId);
  const abt = useMeineAbteilungsFaeden(name, michId, 0); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !!nurLesen });   // A5 : un message privé non lu compte aussi
  const rest = useTeamRest();
  return <Pastille n={teamUngelesenSumme({ dispo, schichten: unread, privat: privat.liste, abteilungen: abt, rest })} anker="ma-tab-chat-badge" />;
}

export function PlanPastille({ data, name, me = null, ausser = null, freigegeben = null }) {
  const tag = useTagWechsel(); const week = useMemo(() => {   // rev-maheute 7 (D2) : à minuit, la semaine en cours se relit
    const i = data && Array.isArray(data.weeks) ? weekIndexForDate(data, new Date()) : -1;
    return i >= 0 ? data.weeks[i] : null;
  }, [data, tag]);   // eslint-disable-line react-hooks/exhaustive-deps -- `tag` relit la semaine à minuit
  const maId = maeClientAn() ? ((me && me.id) || null) : null;   // n°150 (A) : le même juge que MaPlan.jsx:233 (mae:client)
  const best = useBestaetigung(week, name, { ausser, maId });
  const liste = wochenplanListe(week, name, best.statusMap, { ausser, conf2: best.conf2 });
  // une semaine pas encore publiée ne demande rien (MaPlan désarme alors ses boutons)
  const offen = week && typeof freigegeben === "function" && !freigegeben(week) || best.laedt ? 0 /* A1 23.12 : réponses pas encore lues ≠ « offen » */ : liste.faellige.length + liste.aktualisiert.length;
  // n°150 (B) : la semaine N+1 déjà publiée compte aussi (ma:plan_pastille_n1_1121, AUS → n1 = null, rien ne s'ajoute)
  const n1 = naechsteVeroeffentlichteWoche(data, new Date(), freigegeben);
  const best1 = useBestaetigung(n1, name, { ausser, maId });
  const liste1 = wochenplanListe(n1, name, best1.statusMap, { ausser, conf2: best1.conf2 });
  // MA-1 (23.12) : les semaines d'après aussi — le même compte que les lignes « KW n » du Plan et que Heute
  const rest = n1 && !best1.laedt ? offeneAndereWochen({ data, name, maId: (me && me.id) || "", wi: data.weeks.indexOf(week), ausser, freigegeben }).filter((w) => data.weeks[w.wi] !== n1).reduce((s, w) => s + w.n, 0) : 0;
  const c1 = useLeseFehler("state:conf"), c2 = useLeseFehler("state:conf2"); if ((c1 || c2) && antwortenUngelesen()) return null;   // MA-RECETTE D22 : réponses pas lues → aucun nombre inventé
  return <Pastille n={offen + rest + (best1.laedt ? 0 : liste1.faellige.length + liste1.aktualisiert.length)} anker="ma-tab-plan-badge" />;
}
