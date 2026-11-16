// ============================================================
//  entwurfWache — AUDIT-BUSINESS 2026-10-30 · 14-H2.
//
//  CE QUI ÉTAIT MESURÉ (docs/AUDIT-BUSINESS-2026-10-30/14-checkliste-
//  baustellenkontrolle.md, H2) : les notes, les forces, les remarques et les
//  défauts de la Baustellenkontrolle ne vivaient que dans l'état local de
//  `KontrolleErfassung`. Un tap sur le voile, la ✕, ou une pièce relue
//  (nachführung live, enregistrement d'un autre) remettait TOUT à zéro, sans
//  une question. Au téléphone, le pouce sur la Baustelle, c'est probable.
//
//  DEUX FILETS, ICI SEULEMENT :
//  · le brouillon par document, dans `sessionStorage` (ce tab, cette
//    session) — il survit à la fermeture du panneau et au rechargement ;
//  · le registre des saisies non enregistrées, que la fermeture du panneau
//    (`PhaseCSchirme#zu`) consulte avant de fermer : une question, pas un
//    verrou.
//
//  `sessionStorage` peut manquer ou jeter (navigation privée, quota) : chaque
//  accès est gardé, et le pire cas redevient l'ancien comportement.
// ============================================================
import { frage } from "./frage.js";
import { tt } from "../i18n.js";

const PRAEFIX = "josan:entwurf:";
const offen = new Set();

const speicher = () => {
  try { return typeof sessionStorage !== "undefined" ? sessionStorage : null; } catch { return null; }
};

/** Le brouillon rangé pour `schluessel`, ou `null`. */
export function entwurfLesen(schluessel) {
  const s = speicher();
  if (!s || !schluessel) return null;
  try { const t = s.getItem(PRAEFIX + schluessel); return t ? JSON.parse(t) : null; } catch { return null; }
}

/** Range `wert` comme brouillon, et marque la saisie comme non enregistrée. */
export function entwurfSchreiben(schluessel, wert) {
  if (!schluessel) return;
  offen.add(schluessel);
  const s = speicher();
  if (!s) return;
  try { s.setItem(PRAEFIX + schluessel, JSON.stringify(wert)); } catch { /* quota : le registre suffit */ }
}

/** Plus rien à garder : enregistré, ou revenu à l'état enregistré. */
export function entwurfLoeschen(schluessel) {
  if (!schluessel) return;
  offen.delete(schluessel);
  const s = speicher();
  if (!s) return;
  try { s.removeItem(PRAEFIX + schluessel); } catch { /* rien */ }
}

/** Le composant se démonte : la saisie n'est plus à l'écran, le brouillon reste. */
export function entwurfAbmelden(schluessel) { offen.delete(schluessel); }

export const offeneEntwuerfe = () => offen.size;

/** Avant de fermer : `true` si rien n'est en cours, sinon la question. */
export async function vorDemSchliessen() {
  if (!offen.size) return true;
  return frage({
    titel: tt("Erfassung nicht gespeichert"),
    text: tt("Die Eingaben sind noch nicht gespeichert. Sie bleiben als Entwurf in diesem Tab, bis du speicherst."),
    okLabel: tt("Trotzdem schließen"), gefahr: false,   // P098-5 : la phrase dit « bleiben als Entwurf » — pas de corbeille rouge
    abbrechenLabel: tt("Weiter erfassen"),
  });
}
