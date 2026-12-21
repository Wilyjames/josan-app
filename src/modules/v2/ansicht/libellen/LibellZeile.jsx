// ============================================================
//  V2 · LIBELLÉS §10.2 · LibellZeile.jsx — la ligne commune « phrase · valeur · périmètre · action » que chaque écran V1
//  posera au-dessus de son contenu (concept 10.2). Clé concept:v2_libellen_1218 : `libellDazu(el, libell, …)` rend `el`
//  LUI-MÊME quand la clé est AUS (même objet). Aucun envoi : l'action appelle la geste existante que l'hôte passe.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { libellenAn } from "./schalter.js";

export function LibellZeile({ libell, onAktion = null, ort = "" }) {
  if (!libell) return null;
  return (
    <section className="v2e" aria-label={tt(libell.satz)} data-anker="v2.libell" data-ort={ort} data-ton={libell.ton}>
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div className="v2e-top">
          <div className="v2e-stapel" style={{ gap: ".25rem" }}>
            <p className="v2e-satz" style={{ fontSize: "var(--fs-xl)" }} {...(libell.ton === "ungemessen" ? { "data-ton": "ungemessen" } : {})}>{tt(libell.satz)}</p>
            {libell.zahl || libell.umfang ? <p className="v2e-leise">{[libell.zahl, libell.umfang].filter(Boolean).map((x) => tt(x)).join(" · ")}</p> : null}
          </div>
          {libell.aktion && onAktion ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-libell-aktion" onClick={onAktion}>{tt(libell.aktion)}</button></div> : null}
        </div>
      </div>
    </section>
  );
}

/** Le relais d'un hôte : clé AUS → `el` lui-même ; AN → la ligne au-dessus de `el`. */
export function libellDazu(el, libell, { onAktion = null, ort = "" } = {}) {
  if (!libellenAn() || !libell) return el;
  return <><LibellZeile libell={libell} onAktion={onAktion} ort={ort} />{el}</>;
}
