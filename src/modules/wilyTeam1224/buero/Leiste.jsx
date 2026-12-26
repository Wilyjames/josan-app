// « FRAG WILY » IM TEAM DES BÜROS · DIE REITER (26.12.2026, ordre du Chef : « tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team » ; clé team:wily_alles_1226).
//  Les mêmes que ceux de l'écran « Wily » (wilyPlattform1224/reiter.js) : le chat les montre lui-même (AssistentFrage, `mitReitern`), personne ne quitte Team.
//  « Smart », « Aufträge » et « Digitaler Zwilling » sont sur la table de travail, à côté ou sous l'accueil : pas une deuxième fois ici.
import { REITER } from "../../wilyPlattform1224/reiter.js";
import { tt } from "../../../i18n.js";

const HIER = ["heute", "gespraech", "verlauf", "favoriten"], WORT = Object.fromEntries(REITER.map((r) => [r.id, r.label]));
export const TEAM_REITER = Object.freeze(["start", "gespraech", ...HIER.filter((x) => x !== "gespraech")]);
const wort = (id, breit) => (id === "start" ? (breit ? "Beispiele" : "Übersicht") : WORT[id]);

export default function Leiste({ reiter, wechsle, breit = false }) {
  return <nav className="wtb-reiter" aria-label={tt("Wily")}>{TEAM_REITER.map((id) => (
    <button key={id} type="button" className="wtb-ort" data-anker={id === "start" ? "team.wily.start" : `team.wily.reiter-${id}`} aria-pressed={reiter === id} onClick={() => wechsle(id)}>{tt(wort(id, breit))}</button>))}</nav>;
}
