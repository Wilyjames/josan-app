// ============================================================
//  N4 (13.12.2026) — DatumZeitFeld : LE « datetime-local » DE LA MAISON.
//
//  Un <input type="datetime-local"> est peint par le navigateur, dans la
//  langue de l'appareil (« mm/dd/yyyy, --:-- --»), comme le champ de date
//  que DatumFeld couvre déjà (audits app-A et app-B du 13.12, MOYEN/BAS).
//  Ce composant garde EXACTEMENT le contrat de l'ancien champ :
//    · `value`  = « JJJJ-MM-TTTHH:MM » (ou vide) ;
//    · `onChange(e)` avec `e.target.value` dans la même forme ;
//    · `min` / `max` dans la même forme (la partie date borne le jour) ;
//  mais il montre DEUX champs de la maison : DatumFeld (« Fr., 04.09.2026 »)
//  et ZeitFeld (« 14:30 Uhr »). `id`, `ref`, `aria-invalid` et `autoFocus`
//  vont au champ de date (le premier qu'on remplit).
//  Tant qu'une moitié manque, la valeur rendue reste vide : l'appelant voit
//  « pas encore de date », comme avec le champ natif incomplet — et la
//  moitié manquante se colore en erreur.
//  Mise en page (N4 premium) : grille de deux colonnes égales, plafonnée à 34rem —
//  jamais étirée sur un écran de 2560 px, empilée pleine largeur à 390.
// ============================================================
import { useState } from "react";
import DatumFeld from "./DatumFeld.jsx";
import ZeitFeld from "./ZeitFeld.jsx";
import { tt } from "../i18n.js";

function teilen(wert) {
  const m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/.exec(String(wert || ""));
  return m ? { datum: m[1], zeit: m[2] || "" } : { datum: "", zeit: "" };
}

export default function DatumZeitFeld({ value, onChange, min, max, disabled, className, style, id, ref,
  "aria-invalid": ungueltig, "aria-label": label, autoFocus, zeitLabel, feldKlasse = "inp", ...rest }) {
  const v = teilen(value);
  // Une moitié saisie sans l'autre ne fait pas encore une valeur : on la garde ici.
  const [halb, setHalb] = useState({ datum: "", zeit: "" });
  const datum = v.datum || halb.datum, zeit = v.zeit || halb.zeit;
  const melden = (d, z) => {
    setHalb(d && z ? { datum: "", zeit: "" } : { datum: d, zeit: z });   // complète : la valeur la porte (un formulaire vidé repart vide)
    const wert = d && z ? `${d}T${z}` : "";
    if (onChange) onChange({ target: { value: wert }, currentTarget: { value: wert } });
  };
  // Une moitié seule se voit : l'autre champ passe à l'état d'erreur (rien n'est deviné à la place de la personne).
  const ohneZeit = !!datum && !zeit, ohneDatum = !datum && !!zeit;
  const minD = teilen(min).datum || undefined, maxD = teilen(max).datum || undefined;
  return (
    <span className={["datum-zeit-feld", className].filter(Boolean).join(" ")} {...rest}
      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr))", gap: "var(--sp-2, 8px)", alignItems: "center", minWidth: 0, maxWidth: "min(100%, 34rem)", ...(style || {}) }}>
      <DatumFeld className={feldKlasse} id={id} ref={ref} value={datum} min={minD} max={maxD} disabled={disabled} autoFocus={autoFocus}
        aria-invalid={ungueltig || ohneDatum || undefined} aria-label={label} style={{ width: "100%", minWidth: 0 }}
        onChange={(e) => melden(e.target.value, zeit)} />
      <ZeitFeld className={feldKlasse} value={zeit} disabled={disabled} aria-invalid={ungueltig} fehler={ohneZeit} aria-label={zeitLabel || tt("Uhrzeit")} max={maxD && datum === maxD ? teilen(max).zeit || undefined : undefined} min={minD && datum === minD ? teilen(min).zeit || undefined : undefined}   /* N2 (fusion 13.12) : l'heure bornée le jour de la borne, comme le natif */
        style={{ width: "100%", minWidth: 0 }}
        onChange={(e) => melden(datum, e.target.value)} />
    </span>
  );
}
