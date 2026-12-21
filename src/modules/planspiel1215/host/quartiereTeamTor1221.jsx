// ============================================================
//  L7 P-V2-QUARTIERE-TEAM · 21.12.2026 — la PORTE légère du bloc « Team, Posten, Ressourcen » sous « Quartiere »
//  (clé planspiel:v2_quartiere_team_1221, livrée AUS). Chargée avec la vue des Quartiere ; le calcul (./quartiereTeam1221.js,
//  importé par host/innenMotor.jsx) et la vue (./QuartiereTeamBlock1221.jsx) ne sont importés qu'à la demande, clé AN seulement.
//  CORRECTIF K-PS-QUART2 (21.12) : tous deux HORS de src/modules/v2 (garde zeit V2_HOSTS, liste inchangée) ; ce fichier n'importe pas la V2.
//   · quartiereTeamAn(an)  : seul « an » allume ; illisible = AUS ;
//   · TeamDazu             : sous la vue d'ensemble, le bloc chargé à la demande (rien tant qu'il n'est pas là) ;
//   · SprungKnopf          : dans la barre du haut, le bouton qui mène au bloc.
//  AUS : le modèle des Quartiere n'a pas de champ team1221 → montageAnsichten rend la vue d'hier, à l'octet.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const QUARTIERE_TEAM_SCHALTER = "planspiel:v2_quartiere_team_1221";
export const SPRUNG = "Team · Posten · Ressourcen ↓";
export const BLOCK_ID = "pq-team-1221";

export function quartiereTeamAn(an = schalterAn) {
  try { return an(QUARTIERE_TEAM_SCHALTER) === true; } catch { return false; }
}

export const BLOCK_LADEN = () => import("./QuartiereTeamBlock1221.jsx");

/** Le bloc, chargé à la première ouverture ; chargement tombé : une ligne le dit. */
export function TeamDazu({ team, laden = BLOCK_LADEN }) {
  const [B, setB] = useState(null);
  useEffect(() => {
    let weg = false;
    Promise.resolve().then(laden).then((m) => { if (!weg) setB(() => (m && m.QuartiereTeamBlock) || "fehler"); }, () => { if (!weg) setB("fehler"); });
    return () => { weg = true; };
  }, [laden]);
  if (B === "fehler") return <p className="pq-aus" role="status">Team, Posten, Ressourcen: nicht geladen.</p>;
  return typeof B === "function" ? <B team={team} /> : null;
}

export function SprungKnopf() {
  const springen = () => { try { const el = typeof document !== "undefined" ? document.getElementById(BLOCK_ID) : null; if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start" }); } catch { /* rien */ } };
  return <button type="button" className="pli-kn" data-geste="planspiel-quartiere-team" onClick={springen}>{SPRUNG}</button>;
}
