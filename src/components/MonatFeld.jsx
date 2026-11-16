// ============================================================
//  r363.6 · 31.10.2026 — K1-CSS-AUDIT-2 (O5) : DAS MONATSFELD DER MAISON.
//
//  Ein <input type="month"> malt der Browser selbst, in SEINER Sprache und
//  Schrift : im AZK stand « October 2026 », größer als jedes Feld daneben.
//  Wie DatumFeld (components/DatumFeld.jsx) ersetzt dieses Feld das native
//  Element NICHT, es deckt es zu : dasselbe input, derselbe `value`
//  (« 2026-10 »), dasselbe `onChange(e)`, dieselbe Monatswahl des Systems ;
//  nur seine Schrift ist durchsichtig, und darüber steht, aria-hidden, die
//  deutsche Anzeige « Oktober 2026 » (Sprache der App, activeLocale). Beim
//  Fokus tritt die Anzeige zurück und die Eingabe wird sichtbar : die
//  Tastatur-Eingabe Segment für Segment wird nie verdeckt.
//  Die Regeln stehen in styles/qualitaet.js (Q10), die Hülle trägt dieselben
//  Klassen wie DatumFeld (.datum-feld, .datum-anzeige, .datum-icon) und
//  dazu .monat-feld.
// ============================================================
import { useState } from "react"; import LinienIcon from "../modules/gemeinsam/LinienIcon.jsx";
import { tt, activeLocale } from "../i18n.js";

function monatAnzeige(wert) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(wert || "").trim());
  if (!m || Number(m[1]) < 1000 || Number(m[2]) < 1 || Number(m[2]) > 12) return tt("Monat wählen");
  const d = new Date(Number(m[1]), Number(m[2]) - 1, 1, 12);
  try {
    return d.toLocaleDateString(activeLocale(), { month: "long", year: "numeric" });
  } catch {
    return wert;
  }
}

export default function MonatFeld({ value, onChange, className, style, disabled, ...rest }) {
  const [gesehen, setGesehen] = useState(value != null ? value : (rest.defaultValue || ""));
  const [war, setWar] = useState(value != null); if (value != null && !war) setWar(true); const gezeigt = value != null ? String(value) : war ? "" : gesehen;   // mod-components 3 : un champ qui a été contrôlé le reste — `value` redevenu null/undefined (formulaire vidé, autre fiche) vide le champ au lieu de laisser la date d'avant
  const klassen = ["datum-feld", "monat-feld", className, gezeigt ? "" : "leer", disabled ? "aus" : ""]
    .filter(Boolean).join(" ");
  const anzeige = monatAnzeige(gezeigt);
  return (
    <span className={klassen} style={style} title={anzeige}>
      <input
        type="month"
        {...rest}
        {...(value != null ? { value } : war ? { value: "" } : {})}
        disabled={disabled}
        onClick={(e) => { try { if (!disabled && e.currentTarget.showPicker) e.currentTarget.showPicker(); } catch { /* Browser ohne showPicker : die Segmente bleiben */ } if (rest.onClick) rest.onClick(e); }}
        onChange={(e) => { setGesehen(e.target.value); if (onChange) onChange(e); }}
      />
      <span className="datum-anzeige" aria-hidden="true">{anzeige}</span>
      <span className="datum-icon" aria-hidden="true"><LinienIcon name="plan" size={16} /></span>
    </span>
  );
}
