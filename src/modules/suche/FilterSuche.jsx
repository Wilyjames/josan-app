// ============================================================
//  09.11.2026 · SUCHE-MODULE — LE FILTRE D'UNE LISTE, AU DESSIN DE LA BARRE.
//
//  Décision de A (reprise des recherches existantes, choix « a ») : un écran
//  qui FILTRE sa liste garde son filtre — on tape, la liste se réduit, rien
//  ne se perd — mais le champ prend le dessin de la barre de recherche de la
//  maison (`.fsearch-bar`, styles.js : loupe, contour au focus, « × » pour
//  vider), le même que <ModulSuche>. Classes existantes seulement (banc
//  design.klassen-existieren) ; ModulSuche.jsx n'est pas touché.
// ============================================================
import { tt } from "../../i18n.js"; import { gemI } from "../gemeinsam/emojiGemeinsam.jsx";   // M12 lot 5 : ui:emoji_gemeinsam_1205 (AUS : la loupe d'hier)

export default function FilterSuche({ wert = "", setzen, platzhalter, label, inputClass, ...rest }) {
  const setze = (v) => { if (typeof setzen === "function") setzen(v); };
  return (
    <div className="fsearch-bar" role="search">
      <span className="fsearch-ic" aria-hidden="true">{gemI("🔍")}</span>
      <input type="text" inputMode="search" enterKeyHint="search" autoComplete="off" className={inputClass}
        aria-label={label || platzhalter} placeholder={platzhalter} value={wert}
        onChange={(e) => setze(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape" && wert) { e.preventDefault(); e.stopPropagation(); setze(""); } }} {...rest} />
      {wert
        ? <button type="button" className="fsearch-x" aria-label={tt("Suche leeren")} title={tt("Leeren")} onClick={(e) => { const feld = e.currentTarget.parentNode.querySelector("input"); setze(""); if (feld) feld.focus(); }}>×</button>
        : null}
    </div>
  );
}
