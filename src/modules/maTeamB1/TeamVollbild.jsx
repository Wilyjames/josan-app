// ============================================================
//  MA-13 · 09.11.2026 — TEAM MA EN PLEIN ÉCRAN, AU BUREAU (ordre de le propriétaire : « il faut également
//  le vollbild modus… en vollbild ça doit être très très classe »). Le pendant, côté Mitarbeiter,
//  de KommVollbild du Team Dispo — sans en recopier une ligne : les besoins diffèrent.
//
//  · DÉCIDÉ (différence assumée avec la Dispo, qui entre en plein écran SANS clic) : chez le
//    Mitarbeiter, Team n'est qu'un onglet parmi six et la barre latérale EST sa navigation. Un
//    plein écran d'office l'enfermerait au premier clic sur « Team ». Donc : un geste, « ⤢ Vollbild »,
//    dans l'en-tête de la liste ET dans celui du fil ouvert ; le choix tient pour la session de
//    l'onglet (sessionStorage), donc revenir sur Team pendant la session le retrouve en plein écran.
//  · Dedans : la barre latérale, l'en-tête de page MA et la barre d'onglets du téléphone s'effacent
//    (<html data-ma-team-voll>, règles dans le GÉNÉRATEUR palette-zu-modul.cjs). Liste + fil prennent
//    toute la fenêtre. La sortie est TOUJOURS visible : « ⤡ Zurück » à la même place, et Échap —
//    sauf si une feuille, un menu ou une fenêtre est ouvert : Échap le ferme d'abord. Jamais d'impasse.
//  · Téléphone et tablette étroite (< 1024 px, la borne de la liste-volet de B1) : le composant ne rend
//    RIEN et ne pose AUCUN attribut. Aucune régression possible.
// ============================================================
import I from "./Ikon.jsx";

const VOLL = "M3 9V3h6v2H5v4H3Zm12-6h6v6h-2V5h-4V3ZM5 15v4h4v2H3v-6h2Zm14 0h2v6h-6v-2h4v-4Z";
const ZU = "M9 3v2H5v4H3V3h6Zm12 0v6h-2V5h-4V3h6ZM3 15h2v4h4v2H3v-6Zm18 0v6h-6v-2h4v-4h2Z";

/** Le geste, à poser dans un en-tête. `an` / `setzen` viennent de useTeamVollbild (useTeamVollbild.js) (un seul état par écran). */
export default function TeamVollbildKnopf({ an = false, bureau = false, setzen = () => {}, tt = (s) => s, stelle = "liste" }) {
  if (!bureau) return null;
  return (
    <button type="button" className="mx-team-voll" data-stelle={stelle} data-anker={an ? "ma-team-b1.vollbild.zurueck" : "ma-team-b1.vollbild.an"}
      aria-pressed={an ? "true" : "false"} onClick={() => setzen(!an)}
      aria-label={an ? tt("Vollbild verlassen") : tt("Team im Vollbild")}
      title={an ? tt("Vollbild verlassen · Esc") : tt("Team im Vollbild")}>
      <I d={an ? ZU : VOLL} /><span>{tt(an ? "Zurück" : "Vollbild")}</span>
    </button>
  );
}
