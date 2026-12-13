// ============================================================
//  DatumZeitFeld — DATE ET HEURE, AVEC LES CHAMPS DE LA MAISON (N2 écrans, 13.12.2026).
//
//  Un <input type="datetime-local"> natif est peint par le navigateur dans la
//  langue de l'appareil (« mm/dd/yyyy, --:-- -- » sur un téléphone réglé en
//  anglais) : du texte non allemand qu'aucune feuille ne peut traduire. La
//  maison couvre déjà la date (DatumFeld) et l'heure (ZeitFeld) ; ce champ les
//  pose côte à côte et garde le CONTRAT du champ natif, pour que l'appelant ne
//  change pas d'une lettre :
//    · `value` = « YYYY-MM-DDTHH:MM » (ou "") ;
//    · `onChange(e)` avec `e.target.value` dans la même forme, "" tant que la
//      date OU l'heure manque (comme le natif tant qu'il est incomplet) ;
//    · `max` / `min` au même format : la date les reçoit, l'heure aussi le
//      jour même de la borne.
//  Une saisie à moitié faite (date choisie, heure pas encore) reste à l'écran :
//  l'état interne la garde, la valeur rendue au parent reste "".
//  Les deux moitiés portent `.inp` (le cadre de la maison est sur l'enveloppe, jamais sur l'input couvert).
// ============================================================
import { useState } from "react";
import DatumFeld from "./DatumFeld.jsx";
import ZeitFeld from "./ZeitFeld.jsx";
import { tt } from "../i18n.js";

const TEILE = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/;
function teile(v) { const m = TEILE.exec(String(v || "")); return m ? [m[1], m[2]] : ["", ""]; }

export default function DatumZeitFeld({ value, onChange, min, max, disabled, className, style, id, zeitLabel, ...rest }) {
  const [d, setD] = useState(() => teile(value)[0]);
  const [z, setZ] = useState(() => teile(value)[1]);
  const [gesehen, setGesehen] = useState(value);
  if (value !== gesehen) {
    // La valeur du parent a changé : complète → on la reprend ; vidée alors que la nôtre était complète → le formulaire
    // a été remis à zéro. Vidée pendant une saisie à moitié faite : on garde ce qui est à l'écran.
    setGesehen(value);
    const [vd, vz] = teile(value);
    if (vd) { setD(vd); setZ(vz); } else if (d && z) { setD(""); setZ(""); }
  }
  const melden = (nd, nz) => {
    const v = nd && nz ? `${nd}T${nz}` : "";
    setGesehen(v);
    if (onChange) onChange({ target: { value: v, id }, currentTarget: { value: v, id } });
  };
  const [maxD, maxZ] = teile(max); const [minD, minZ] = teile(min);
  return (
    <span className={["datum-zeit-feld", className].filter(Boolean).join(" ")} style={{ display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0, ...(style || {}) }}>
      <span style={{ flex: "1 1 150px", minWidth: 0 }}>
        <DatumFeld {...rest} id={id} className="inp" style={{ width: "100%" }} value={d} disabled={disabled} min={minD || undefined} max={maxD || undefined}
          onChange={(e) => { const nd = e.target.value; setD(nd); melden(nd, z); }} />
      </span>
      <span style={{ flex: "1 1 120px", minWidth: 0 }}>
        <ZeitFeld className="inp voll" value={z} disabled={disabled} aria-label={zeitLabel || tt("Uhrzeit")} aria-invalid={rest["aria-invalid"]}
          max={maxD && d === maxD ? maxZ : undefined} min={minD && d === minD ? minZ : undefined}
          data-anker={rest["data-anker"] ? rest["data-anker"] + "-zeit" : undefined}
          onChange={(e) => { const nz = e.target.value; setZ(nz); melden(d, nz); }} />
      </span>
    </span>
  );
}
