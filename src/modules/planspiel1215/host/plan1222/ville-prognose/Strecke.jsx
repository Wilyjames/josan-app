// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LA VOIE DU TEMPS : six arrêts, de l'heure qui vient à 90 jours. C'est le curseur, sur la carte et dans le
//  bâtiment. Sur chaque arrêt, une colonne : ambre hachuré = erwartet, plein = heute schon offen. Flèches, Pos1, Ende : comme un curseur.
// ============================================================
import { useRef } from "react";
import { rund } from "./worte.js";
import { minutenText } from "./modell.js";

const KURZ = { stunde: "1 Std.", heute: "Heute", woche: "Woche", wochen: "Danach", "30t": "30 Tage", "90t": "90 Tage" };
const beschreibung = (h) => `${h.name}, ${h.text}: ${h.summe.wert == null ? "nicht geschätzt" : `${rund(h.summe.wert)} erwartet verloren`}${h.summe.sichtbar ? `, ${minutenText(h.summe.sichtbar)} schon offen` : ""}`;
export function Strecke({ tafel, wahl, onWahl, gross = false }) {
  const ref = useRef(null), H = tafel.horizonte;
  // chaque arrêt a sa propre échelle de temps : la hauteur compare la part des heures en jeu, pas des périodes différentes entre elles
  const max = Math.max(1, ...H.map((h) => Math.max(h.summe.wert || 0, h.summe.sichtbar)));   // garde:null-ok échelle du dessin
  const hoch = (m) => (m > 0 ? Math.max(3, Math.round(34 * Math.sqrt(m / max))) : 0);
  const taste = (e) => { const i = H.findIndex((h) => h.key === wahl), j = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: H.length - 1 }[e.key]; if (j == null) return; e.preventDefault(); e.stopPropagation(); const n = Math.max(0, Math.min(H.length - 1, j)); onWahl(H[n].key); const b = ref.current && ref.current.children[n]; if (b) b.focus(); };
  return (
    <div className="vpg-strecke" data-gross={gross ? "" : undefined} role="radiogroup" aria-label="Zeitraum der Vorschau" ref={ref} onKeyDown={taste}>
      {H.map((h) => { const a = hoch(h.summe.wert || 0), b = hoch(h.summe.sichtbar), an = h.key === wahl;   // garde:null-ok pas d'estimation : aucune colonne, le texte le dit
        return (
          <button key={h.key} type="button" role="radio" aria-checked={an} tabIndex={an ? 0 : -1} aria-label={beschreibung(h)} data-horizont={h.key} onClick={() => onWahl(h.key)}>
            <svg viewBox="0 0 48 52" aria-hidden="true" focusable="false"><path className="vpg-gleis" d="M0 46H48" />
              {a ? <rect className="vpg-erwartet" x="10" y={42 - a} width="13" height={a} rx="2" /> : null}{b ? <rect className="vpg-offen" x="25" y={42 - b} width="13" height={b} rx="2" /> : null}
              <circle className="vpg-halt" cx="24" cy="46" r="4.5" /></svg>
            <span>{gross ? h.name : KURZ[h.key]}</span>{gross ? <small>{h.summe.wert == null ? "nicht geschätzt" : rund(h.summe.wert)}</small> : null}
          </button>); })}
    </div>);
}
