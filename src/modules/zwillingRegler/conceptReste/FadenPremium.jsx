// ============================================================
//  AUTO-TERRAIN · concept #88 « Fil de l'objet » dans le rendu PREMIUM (14.12.2026, clé concept:faden_premium_1214).
//  Le fil (faden.js, kit zcr- de BandReste : FadenKnoepfe + ObjektFadenPanel) n'était rendu que par BandReste et
//  PremiumDrill. En prod, premium_ueberall remplace BandReste par BandPremium, et leitstand_voll remplace PremiumDrill
//  par le Leitstand : le fil était donc CACHÉ (audit AUTO-GELD, bus 01b309345a, ligne #88).
//  Ici, le MÊME kit, sans rien reprogrammer :
//   · BandFaden : sous un fait de la bande premium (« mehr »), les boutons Schicht / Person / Projekt — avec les données
//     que la bande lit déjà (useBandReste : plan, file du serveur), aucune lecture neuve ;
//   · ProjektFaden : dans le Leitstand premium, sous « Verlust je Projekt », un bouton « Faden: Projekt ». Les lectures
//     (même cache partagé que la bande) ne commencent qu'au clic : rien n'est lu tant que le fil n'est pas ouvert.
//  Paie et santé restent dehors (faden.js : jamais sur un écran de paie, aucun fait protégé). AUS : rien n'est monté,
//  les écrans d'aujourd'hui au caractère près.
// ============================================================
import { useState } from "react";
import { schalterAn } from "../../../data/backendFlag.js";
import { berlinTag } from "../../../lib/dates.js";
import { ZCR_CSS, FadenKnoepfe } from "./BandReste.jsx";
import { useConceptPlan, useServerFakten } from "./laden.js";

export const FADEN_PREMIUM_SCHALTER = "concept:faden_premium_1214";
export function fadenPremiumAn() {
  try { return schalterAn(FADEN_PREMIUM_SCHALTER) === true; } catch { return false; }
}

/** Le fil dans le rendu premium : dans le Leitstand, sa ligne sous « Verlust je Projekt » prend toute la largeur, sans texte
 *  tronqué, et un fil OUVERT empile les trois colonnes (projet / profil / cause) ; dans la bande, il a sa propre ligne sous
 *  « Warum? » ; sur un écran étroit, les chiffres du fil passent à la ligne au lieu d'être coupés. */
const FP_CSS = ".zcr-premium{min-width:0}.zls-spalte li:has(>.zcr-premium){display:block}.zls-spalte li:has(>.zcr-premium) span{overflow:visible;white-space:normal}"
  + ".zls-drei.zls-drei:has(.zfp-offen){grid-template-columns:minmax(0,1fr)}"
  + ".zp-raster.zp-raster[data-drei]:has(.zfp-offen){grid-template-columns:minmax(0,1fr)}.zp-raster.zp-raster[data-drei]:has(.zfp-offen)>:where(.zp-abschnitt,.zp-karte){grid-column:auto}"
  + ".zp-chips>.zcr-premium{flex:1 1 100%}.zcr-premium .zcr-zahlen{grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr))}";
const liste = (x, k) => (x && Array.isArray(x[k]) ? x[k] : null);

/** Bande premium : le fil sous un fait. `reste` = { an, plan, fakten } de useBandReste (déjà lu par la bande). */
export function BandFaden({ e, schutz = null, reste = null, faelle = null, go = null, jetzt = null }) {
  if (!fadenPremiumAn() || !e || !reste || !reste.an || schutz === "lohn") return null;
  const heute = berlinTag(jetzt ? new Date(jetzt) : new Date());
  return (
    <div className="zcr-premium" data-anker="zwilling.faden-premium" data-ort="band">
      <style>{ZCR_CSS + FP_CSS}</style>
      <FadenKnoepfe e={e} schutz={schutz} schichten={liste(reste.plan, "schichten")} faelle={faelle} fakten={liste(reste.fakten, "fakten")} heute={heute} go={go} />
    </div>
  );
}

/** Leitstand premium : « Faden: Projekt » sous une ligne de « Verlust je Projekt ». Lecture au premier clic seulement. */
export function ProjektFaden({ projekt, faelle = null, heute = "", onGehZu = null }) {
  const [auf, setAuf] = useState(false);
  const name = String(projekt == null ? "" : projekt).trim();
  if (!fadenPremiumAn() || !name) return null;
  if (auf) return <ProjektFadenOffen projekt={name} faelle={faelle} heute={heute} onGehZu={onGehZu} />;
  //  Fermé : le bouton du kit tel quel (FadenKnoepfe sans données : aucune lecture) ; le premier clic ouvre le fil avec ses lectures.
  return (
    <div className="zcr-premium" data-anker="zwilling.faden-premium" data-ort="leitstand" onClickCapture={() => setAuf(true)}>
      <style>{ZCR_CSS + FP_CSS}</style>
      <FadenKnoepfe e={{ baustelle: name }} />
    </div>
  );
}

function ProjektFadenOffen({ projekt, faelle, heute, onGehZu }) {
  const plan = useConceptPlan(true);
  const fakten = useServerFakten(true);
  const go = typeof onGehZu === "function" ? (view, o) => onGehZu({ view, anker: (o && o.anker) || null }) : null;
  return (
    <div className="zcr-premium zfp-offen" data-anker="zwilling.faden-premium" data-ort="leitstand">
      <style>{ZCR_CSS + FP_CSS}</style>
      <FadenKnoepfe e={{ baustelle: projekt }} schichten={liste(plan, "schichten")} faelle={Array.isArray(faelle) ? faelle : null}
        fakten={liste(fakten, "fakten")} heute={heute || berlinTag(new Date())} go={go} offenStart="projekt" />
    </div>
  );
}
