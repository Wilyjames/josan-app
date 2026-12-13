// ============================================================
//  fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) — le montage de
//  TeamFahrzeuge pour la vue « fzteam » du Teamleiter, LECTURE SEULE.
//  En équipe : la RPC `team_fahrzeuge_lesen` (le serveur calcule l'équipe de
//  la semaine et ne rend qu'elle) ; jamais `useFuhrpark`, que le Teamleiter
//  n'a pas le droit de lire. Hors serveur (démo, poste seul) : le Fuhrpark local
//  et teamDerWoche, comme le serveur le calcule.
//  La vue n'existe que sous read_from["fuhrpark:team_sicht"]="ein" (lib/roles.js).
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { useFuhrpark } from "../hooks.js";
import { eigeneAkte } from "../../../lib/profil-laden.js";
import { teamDerWoche } from "../teamDerWoche.js";
import { teamFahrzeugeLesen } from "../teamFahrzeugeLesen.js";
import { istTeamModus } from "../../../lib/storage.js";
import TeamFahrzeuge from "./TeamFahrzeuge.jsx";
import { tt } from "../../../i18n.js";

function AusDemServer({ data, account, now }) {
  const q = useQuery({ queryKey: ["fuhrpark", "team"], queryFn: () => teamFahrzeugeLesen() });
  if (q.isSuccess && q.data === null) return <VorOrt data={data} account={account} now={now} />;   // équipe sans serveur (démo, autre magasin)
  // N4 (13.12, app-B MOYEN) : (a) plus le message technique brut (`q.error.message`) — la phrase de la maison
  // et « Erneut laden » (la cause reste dans la console de la requête) ; (b) pendant le chargement, « Wird geladen … », jamais une
  // équipe vide peinte comme « aucun véhicule ».
  // N4 premium (13.12) : l'état de la maison (`.empty` : icône, titre, motif sous --lese, geste), centré à toute largeur.
  if (q.isError) return (
    <div className="empty lese-fehler" role="alert" data-anker="team-fahrzeuge-fehler">
      <span className="empty-ic" aria-hidden="true">🚐</span>
      <b>{tt("Fahrzeuge des Teams nicht geladen")}</b>
      <span className="empty-grund">{tt("Die Liste konnte nicht gelesen werden — sie ist also nicht unbedingt leer.")}</span>
      <button type="button" className="btn-ghost sm" style={{ marginTop: "var(--sp-3)" }} onClick={() => q.refetch()}>{tt("Erneut laden")}</button>
    </div>);
  if (q.isPending || !q.data) return (
    <div className="empty" role="status" data-anker="team-fahrzeuge-laedt">
      <span className="empty-ic" aria-hidden="true">🚐</span>
      <b>{tt("Wird geladen …")}</b>
      <span className="empty-grund">{tt("Die Fahrzeuge des Teams dieser Woche werden gelesen.")}</span>
    </div>);
  const d = q.data;
  return <TeamFahrzeuge fp={d.fp} team={d.team} now={now} grund={d.grund || null} woche={d.woche || null} />;   // hotfix 19.11 : le motif d'un écran vide (lu seulement sous ui:fzteam_leer_klartext_1119)
}

function VorOrt({ data, account, now }) {
  const fp = useFuhrpark();
  const ich = eigeneAkte({ mitarbeiterId: account?.mitarbeiter_id ?? null, email: account?.email || "", mitarbeiter: data?.stammdaten?.mitarbeiter || [] });
  const team = teamDerWoche({ weeks: data?.weeks || [], ich, jetzt: now });
  return <TeamFahrzeuge fp={fp} team={team} now={now} grund={ich ? null : "keine_akte"} />;   // hotfix 19.11 : sans akte, le dire ; sinon « kein weiterer Mitarbeiter mit Ihnen » (woche jamais passé ici)
}

export default function TeamFahrzeugeAnsicht({ data, account = null, now = new Date() }) {
  return istTeamModus() ? <AusDemServer data={data} account={account} now={now} /> : <VorOrt data={data} account={account} now={now} />;
}
