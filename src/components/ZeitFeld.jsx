// ============================================================
//  ZeitFeld — LE CHAMP D'HEURE DE LA MAISON (LAUF 4, KOMM-11).
//
//  Jumeau EXACT de DatumFeld.jsx, pour `<input type="time">`.
//  Chrome peint lui-même « --:-- » dans un champ d'heure vide, puis
//  « 14:30 » sec avec sa petite horloge système — invisible en sombre
//  (inventaire premium, ligne 2). Ni traduisible, ni stylable.
//
//  LE CORRECTIF NE REMPLACE PAS L'INPUT — IL LE COUVRE.
//  L'input natif reste ce qu'il était : même `value`, même `onChange(e)`
//  qui rend `e.target.value` en « HH:MM », même `min`/`max`/`step`,
//  même roue d'heure du téléphone, même clavier, même accessibilité.
//  Ses caractères sont rendus transparents, et un calque `aria-hidden`
//  peint ce que la palette veut lire :
//    · vide   → « Uhrzeit wählen », en italique ;
//    · rempli → « 14:30 Uhr », chiffres tabulaires.
//  Au FOCUS le calque s'efface et l'input redevient visible : la frappe
//  segment par segment n'est jamais masquée.
//  `fehler` (ou aria-invalid) pose l'état d'erreur ; `disabled` l'état
//  éteint. 44 px de haut, jetons de la maison, clair et sombre
//  (zeitFeld.css — styles.js est à longueur fixe).
// ============================================================
import { useState } from "react"; import LinienIcon from "../modules/gemeinsam/LinienIcon.jsx";
import { tt } from "../i18n.js";
import "./zeitFeld.css";

// « HH:MM » ou « HH:MM:SS » (step < 60) ; tout le reste retombe sur
// l'invitation, comme DatumFeld pour une date illisible.
function zeitAnzeige(wert) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?$/.exec(String(wert || "").trim());
  if (!m) return tt("Uhrzeit wählen");
  return `${m[1]}:${m[2]} ${tt("Uhr")}`;
}

export default function ZeitFeld({ value, onChange, className, style, disabled, fehler, leerText = "", ...rest }) {
  // Appelants non contrôlés (`defaultValue`) : on garde la dernière valeur VUE.
  const [gesehen, setGesehen] = useState(value != null ? value : (rest.defaultValue || ""));
  const [war, setWar] = useState(value != null); if (value != null && !war) setWar(true); const gezeigt = value != null ? String(value) : war ? "" : gesehen;   // mod-components 3 : un champ qui a été contrôlé le reste — `value` redevenu null/undefined (formulaire vidé, autre fiche) vide le champ au lieu de laisser la date d'avant
  const falsch = !!fehler || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

  const klassen = ["zeit-feld", className, gezeigt ? "" : "leer", disabled ? "aus" : "", falsch ? "fehler" : ""]
    .filter(Boolean).join(" ");

  const anzeige = !gezeigt && leerText ? leerText : zeitAnzeige(gezeigt);
  return (
    <span className={klassen} style={style} title={anzeige || undefined}>
      <input
        type="time"
        {...rest}
        {...(value != null ? { value } : war ? { value: "" } : {})}
        {...(falsch ? { "aria-invalid": true } : {})}
        disabled={disabled}
        onChange={(e) => { setGesehen(e.target.value); if (onChange) onChange(e); }}
      />
      <span className="zeit-anzeige" aria-hidden="true">{anzeige}</span>
      <span className="zeit-icon" aria-hidden="true"><LinienIcon name="clock" size={16} /></span>
    </span>
  );
}
