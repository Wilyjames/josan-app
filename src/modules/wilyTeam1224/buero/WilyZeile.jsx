// « FRAG WILY » IM TEAM DES BÜROS · SA LIGNE, la première des Chats : une ligne comme les autres (classes de KommTeam), sa sphère à la place d'une photo.
//  Elle n'entre dans aucun compteur et suit la recherche. La clé éteinte, ou un profil sans Wily : rien.
import { useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { wilyBueroAn } from "../schalter.js";
import { letzteAntwort } from "../vorschau.js";
import { verlaufAbo, verlaufStand } from "../../../lib/assistent/gedaechtnis.js";
import { heimNehmen, platzAbo, platzGeben, wilyDa } from "./platz.js";
import rund from "../bilder/wily-rund.webp";
import "./zeile.css";

export const WILY_ID = "wily";
export const useWilyDa = () => useSyncExternalStore(platzAbo, wilyDa, () => false) && wilyBueroAn();
/** Aus der Stadt zurück : Team steht wieder auf « Frag Wily ». */
export const useWilyHeim = (da, oeffnen) => { useEffect(() => { if (da && heimNehmen()) oeffnen(WILY_ID); });  };
const WORTE = "frag wily assistent cockpit digitaler zwilling";
export const wilyPasst = (suche) => { const q = String(suche || "").trim().toLowerCase(); return !q || WORTE.includes(q); };

export function WilyZeile({ offen = false, onOeffnen }) {
  useSyncExternalStore(verlaufAbo, verlaufStand, verlaufStand);
  const l = letzteAntwort();
  return (
    <button type="button" className="row km-wily" aria-current={offen ? "true" : "false"} data-anker="team.zeile.wily" onClick={onOeffnen}>
      <span className="av km-wily-av" aria-hidden="true"><img src={rund} alt="" /></span>
      <span className="body"><span className="l"><span className="nm">{tt("Frag Wily")}</span></span><span className="l"><span className="pv">{(l && l.text) || tt("Dein Assistent aus dem Cockpit")}</span></span></span>
    </button>
  );
}
/** La place de la conversation : l'élément, prêté tant qu'elle est ouverte. */
export function WilyPlatz({ onZurueck }) {
  return <section className="km-postfach-voll km-wily-platz" data-anker="team.wily" aria-label={tt("Frag Wily")} ref={(el) => { platzGeben(el, onZurueck); return () => platzGeben(null); }} />;
}
