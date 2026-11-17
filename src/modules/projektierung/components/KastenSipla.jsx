// ============================================================
//  PROJEKTIERUNG · LE VERDICT DU SICHERUNGSPLAN, DANS LE WOCHENPLAN
//
//  Concept d'optimisation, Baustein 1 (17.11.2026). Deux lecteurs du verdict
//  partagé (abgleichStand.js), tous deux ÉTEINTS tant que la clé
//  `projektierung:kasten_sipla` l'est (ils rendent `null` avant tout hook) :
//
//    · `KastenSipla` (défaut) : sur le Kasten d'une Schicht qui cite un
//      Sicherungsplan projeté — une ligne de texte, pas de pastille, qui dit
//      si le personnel posé respecte le plan ; un clic ouvre la Projektierung
//      de ce plan ;
//    · `PlanSendenSipla` : dans la ligne « Plan senden » de la semaine — avant
//      l'envoi, la phrase dit combien de Schichten ne respectent pas le plan.
//
//  Rien n'est calculé ici : le raccord de la coque dépose le rendu.
// ============================================================
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { kastenSiplaAn, projektierungDarf } from "../schalter.js";
import { KASTEN_WORT, kastenStand, useAbgleichStand, wochenStand } from "../abgleichStand.js";
import { sprungAnfordern } from "../sprung.js";
import "../projektierung.css";

const darf = (drole) => kastenSiplaAn() && projektierungDarf(drole || (verlaufAkteur() || {}).drole);
const oeffnen = (s) => { if (s) sprungAnfordern({ id: s.dossierId || null, nummer: s.nummer || null }); };

function Marke({ schluessel }) {
  const k = kastenStand(useAbgleichStand(), schluessel);
  if (!k) return null;
  const erste = k.schichten.find((s) => s.stand === k.stand) || k.schichten[0];
  const grund = erste.saetze && erste.saetze.length ? erste.saetze.map((s) => tt(s)).join(" ") : "";
  return (
    <button type="button" className="pj-kasten-sipla no-print" data-anker="projektierung-kasten-sipla" data-stand={k.stand}
      title={[grund, tt("Projektierung dieses Sicherungsplans öffnen")].filter(Boolean).join(" — ")} onClick={() => oeffnen(erste)}>
      {tt(KASTEN_WORT[k.stand] || KASTEN_WORT.offen)}
    </button>
  );
}

/**
 * @param {object} p
 * @param {string} p.weekTag  la semaine du Wochenplan (`week.tag`)
 * @param {number} p.bi       le bloc (la Baustelle)
 * @param {number} p.d        le jour, 0 = lundi
 * @param {string} [p.drole]  le profil ; sinon celui de la session
 */
export default function KastenSipla({ weekTag, bi, d, drole = null }) {
  if (!darf(drole) || !weekTag || bi == null || d == null) return null;
  return <Marke schluessel={`${weekTag}|${bi}|${d}`} />;
}

function Satz({ weekTag }) {
  const w = wochenStand(useAbgleichStand(), weekTag);
  if (!w.abweichung) return null;
  return (
    <span className="pj-senden-sipla" data-anker="projektierung-plan-senden-sipla" data-abweichung={w.abweichung}>
      <span className="pj-senden-sipla-satz">{w.abweichung === 1
        ? tt("1 Schicht dieser Woche entspricht nicht dem Sicherungsplan.")
        : `${w.abweichung} ${tt("Schichten dieser Woche entsprechen nicht dem Sicherungsplan.")}`}{" "}{tt("Bitte vor dem Senden klären.")}</span>{" "}
      <button type="button" className="linkbtn" data-anker="projektierung-plan-senden-sipla-oeffnen" onClick={() => oeffnen(w.erste)}>{tt("Ansehen")}</button>
    </span>
  );
}

/**
 * @param {object} p
 * @param {string} p.weekTag  la semaine dont le plan part
 * @param {string} [p.drole]
 */
export function PlanSendenSipla({ weekTag, drole = null }) {
  if (!darf(drole) || !weekTag) return null;
  return <Satz weekTag={weekTag} />;
}
