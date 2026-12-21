// ============================================================
//  L10 P-V2-ASSISTENT-STIMME · 21.12.2026 — la VUE du lieu « Stimme » (clé planspiel:v2_assistent_stimme_1221 AN seulement ; AUS :
//  jamais chargée). La vue d'hier du lieu (ansichtFuer("kommunikation"), telle quelle), puis le bloc « Josan-Assistent fragen »
//  (./assistentStimmeBlock1221.jsx — CORRECTIF K-PS-QUART2 : hors V2, aucun import de src/modules/v2) ; dans la barre du haut, un bouton qui y mène.
// ============================================================
import InnenAnsicht from "../lesen/innen/ansicht/InnenAnsicht.jsx";
import { AssistentBlock, BLOCK_ID } from "./assistentStimmeBlock1221.jsx";

export const SPRUNG = "Josan-Assistent ↓";

const HUELLEN = new WeakMap();
/** La vue montée par la couche : la vue d'hier du lieu, puis le bloc ; dans la barre du haut, un bouton qui y mène. */
export function mitBasis(Basis) {
  const B = typeof Basis === "function" ? Basis : InnenAnsicht;
  if (HUELLEN.has(B)) return HUELLEN.get(B);
  function AssistentStimmeAnsicht(p) {
    const springen = () => { try { const el = typeof document !== "undefined" ? document.getElementById(BLOCK_ID) : null; if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start" }); } catch { /* rien */ } };
    const aktionen = <>{p && p.aktionen}<button type="button" className="pli-kn" data-geste="planspiel-assistent-stimme" onClick={springen}>{SPRUNG}</button></>;
    const profil = p && p.innen && p.innen.v2Assistent && typeof p.innen.v2Assistent === "object" ? p.innen.v2Assistent.profil || null : null;
    return <><B {...p} aktionen={aktionen} /><AssistentBlock profil={profil} /></>;
  }
  HUELLEN.set(B, AssistentStimmeAnsicht);
  return AssistentStimmeAnsicht;
}
export default mitBasis(null);
