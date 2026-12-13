// ============================================================
//  Z1 · RACCORDEMENT 3 — dans l'onglet « Vorschlag » du Planungsassistent (clé zwilling:raccord_36_1213 ; AUS : rien
//  rendu, l'onglet est celui d'hier) :
//   · LueckeStunden    — les postes que le brouillon laisse vides, chiffrés en heures (même mesure que l'aperçu
//                        d'impact de l'étape 5 : heures du plan, pause non déduite ; inconnu = « nicht im Plan ») ;
//   · VorschlagWirkung — sur chaque proposition, son rang par effet et sa raison en allemand, avec les quatre axes.
//  Rien n'est écrit : « Übernehmen » reste le bouton de la carte.
// ============================================================
import { tt } from "../../../i18n.js";
import { lueckeText } from "./klassement.js";
import { Achsen } from "./WirkungsRang.jsx";
import { Z36_CSS } from "./stil.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import { LehrenPremium, LueckePremium, VorschlagPremium, GerettetPremium, RadarPremium } from "../premium/R36Premium.jsx";   // Z1 D1 (13.12)

const Ikon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" />
  </svg>
);

/** L'écart de la semaine en heures. `luecke` : `lueckeInStunden(...)`. */
export function LueckeStunden({ luecke }) {
  if (!luecke) return null;
  if (premiumUeberallAn()) return <LueckePremium luecke={luecke} />;   // Z1 D1 : AUS → la suite, d'hier
  const ton = !luecke.posten ? "ok" : "rot";
  return (
    <section className="z36 z36-karte" data-anker="planung.zwilling-luecke" aria-label={tt("Lücke in Stunden")}>
      <style>{Z36_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke"><Ikon />{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Lücke in Stunden")}</h4>
        <span className="z36-pille" data-ton={ton}>
          {luecke.stunden != null ? `${String(luecke.stunden).replace(".", ",")} ${tt("Std.")}` : luecke.posten ? tt("Stunden nicht im Plan") : "0"}
        </span>
      </div>
      <p className="z36-satz">{tt(lueckeText(luecke))}</p>
      <p className="z36-fuss">{tt("Vorschläge unten nach Wirkung auf Unterkunft, Weg, Material und LV-Rahmen geordnet; offene Posten zuletzt.")}</p>
    </section>
  );
}

/** La ligne d'effet d'une proposition. `w` : une entrée de `vorschlaegeNachWirkung(...)`. */
export default function VorschlagWirkung({ w }) {
  if (!w) return null;
  if (premiumUeberallAn()) return <VorschlagPremium w={w} />;   // Z1 D1 : AUS → la suite, d'hier
  if (w.leer) {
    return (
      <div className="z36 z36-zeile" data-anker="planung.zwilling-wirkung" data-leer="1">
        <style>{Z36_CSS}</style>
        <span className="z36-pille" data-ton="rot">
          {w.offeneStunden != null ? `${String(w.offeneStunden).replace(".", ",")} ${tt("Std. ohne Besetzung")}` : tt("Stunden nicht im Plan")}
        </span>
      </div>
    );
  }
  return (
    <div className="z36" data-anker="planung.zwilling-wirkung">
      <style>{Z36_CSS}</style>
      <div className="z36-zeile">
        <span className="z36-pille" data-ton={w.rang === 1 ? "info" : "grau"}>{tt("Rang")} {w.rang}</span>
        <span className="z36-satz">{tt(w.grund)}</span>
      </div>
      <Achsen achsen={w.achsen} />
    </div>
  );
}
