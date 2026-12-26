// ============================================================
//  Z1 · RACCORDEMENT 6 — le Radar dans la Lage, en une carte courte (clé zwilling:raccord_36_1213 ; AUS : la Lage rend
//  sa carte d'hier, rien d'autre). Les données sont celles que la Lage lit déjà (`useRadarLage`, droit
//  `sonder.smart_radar`) : aucune lecture de plus. Un profil sans le droit ne voit rien ; un Radar que le serveur ne
//  rend pas (interrupteur du Radar éteint, réseau) se dit « nicht gemessen », jamais 0 %.
// ============================================================
import { tt } from "../../../i18n.js";
import { radarKurz } from "./gedaechtnis.js"; import { tagWort } from "../../../lib/smart/verbundenEins.js";
import { Z36_CSS } from "./stil.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import { RadarPremium } from "../premium/R36Premium.jsx";   // Z1 D1 (13.12)

const TON = Object.freeze({ ok: "ok", luecken: "rot", leer: "grau", ungemessen: "grau" });

/** @param {{ r?: object, recht?: boolean, onGehZu?: Function }} p — `r` : `useRadarLage(drole)`. */
export default function RadarKurzKarte({ r = undefined, recht = false, onGehZu = null }) {
  const k = radarKurz(r, { recht });
  if (!k) return null;
  if (premiumUeberallAn()) return <RadarPremium k={k} onGehZu={onGehZu} />;   // Z1 D1 : AUS → la suite, d'hier
  return (
    <section className="z36 z36-karte sx-karte" data-anker="lage.radar-kurz" data-stand={k.stand} aria-label={tt("Compliance-Radar")}>
      <style>{Z36_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Radar")}</span>
        <h3 className="z36-t">{tt("Compliance-Radar")}</h3>
        <span className="z36-pille" data-ton={TON[k.stand]}>{tt(k.text)}</span>
      </div>
      {k.schwaechste ? (
        <div className="z36-zeile">
          <span className="z36-satz">{tt("Schwächste Baustelle")}: <b>{k.schwaechste.name}</b>{k.schwaechste.score != null ? ` · ${k.schwaechste.score} %` : ""}{k.schwaechste.am ? ` · ${tt("geprüft am")} ${tagWort(k.schwaechste.am, tt)}` : ""}</span>
          {typeof onGehZu === "function" ? (
            <button type="button" className="z36-btn" data-anker="lage.radar-kurz.oeffnen"
              onClick={() => onGehZu({ view: "projekte", anker: null, ...(k.schwaechste.akteVon ? { akteVon: k.schwaechste.akteVon } : {}) })}>{tt("Öffnen")}</button>
          ) : null}
        </div>
      ) : k.stand === "ungemessen" ? <p className="z36-fuss">{tt("Der Radar hat nicht geantwortet — nichts wird angenommen.")}</p> : null}
    </section>
  );
}
