// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 — la VUE du lieu « Gedächtnis » (clé planspiel:v2_gedaechtnis_ort_1221 AN seulement ;
//  AUS : ce morceau n'est jamais chargé). La vue d'hier du lieu (ansichtFuer("zwilling"), telle quelle, dessin compris), puis le
//  bloc V2 (v2/ansicht/planspiel1221/GedaechtnisV2.jsx : la Zwilling-Steuerung, hôte de l'Ergebniskontrolle, et l'écran Nutzen).
// ============================================================
import InnenAnsicht from "../lesen/innen/ansicht/InnenAnsicht.jsx";
import { GedaechtnisV2 } from "../../v2/ansicht/planspiel1221/GedaechtnisV2.jsx";
import { V2Steuerung } from "../../v2/ansicht/zwilling/V2Zwilling.jsx";   // l'hôte UNIQUE de l'Ergebniskontrolle (banc ergebnis-1218), passé au bloc : le bloc V2 reste sans paie (banc v2 keine-paie)

export { GedaechtnisV2 };
export { TEXT } from "../../v2/ansicht/planspiel1221/GedaechtnisV2.jsx";
export const SPRUNG = "V2: Ergebnis · Nutzen ↓";
export const BLOCK_ID = "pg-v2-gedaechtnis";

/** La vue montée par la couche : `Basis` = la vue d'hier du lieu (ansichtFuer("zwilling") : le dessin ou la liste, telle quelle),
 *  puis le bloc V2 dessous ; dans la barre du haut (le même emplacement que « Einstellen »), un bouton qui y mène. Sans Basis :
 *  la vue générique des intérieurs. Une enveloppe par Basis (React ne remonte pas la vue). */
const HUELLEN = new WeakMap();
export function mitBasis(Basis) {
  const B = typeof Basis === "function" ? Basis : InnenAnsicht;
  if (HUELLEN.has(B)) return HUELLEN.get(B);
  function GedaechtnisOrtAnsicht(p) {
    const v = p && p.innen && p.innen.v2Gedaechtnis && typeof p.innen.v2Gedaechtnis === "object" ? p.innen.v2Gedaechtnis : {};
    const springen = () => { try { const el = typeof document !== "undefined" ? document.getElementById(BLOCK_ID) : null; if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start" }); } catch { /* rien */ } };
    const aktionen = <>{p && p.aktionen}<button type="button" className="pli-kn" data-geste="planspiel-gedaechtnis-v2" onClick={springen}>{SPRUNG}</button></>;
    return <><B {...p} aktionen={aktionen} /><div id={BLOCK_ID}><GedaechtnisV2 profil={v.profil || null} Ergebnis={V2Steuerung} /></div></>;
  }
  HUELLEN.set(B, GedaechtnisOrtAnsicht);
  return GedaechtnisOrtAnsicht;
}
export default mitBasis(null);
