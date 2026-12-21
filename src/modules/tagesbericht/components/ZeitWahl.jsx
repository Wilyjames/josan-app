// ============================================================
//  TAGESBERICHT · ZeitWahl — une heure « HH:MM » (lot A4, 24.11.2026, SUIVI 1065n).
//
//  Un seul champ texte, lié à une <datalist> du raster (zeitRaster() de logic.js : 05:00–23:00,
//  au quart d'heure) : la liste propose, la saisie libre reste permise (« 7:40 », « 1745 »).
//  La valeur tapée vit LOCALEMENT pendant la frappe ; elle n'est remontée (onChange) que RÉSOLUE :
//  une heure valide « HH:MM », ou null quand le champ est vidé. Une saisie illisible n'est jamais
//  remontée : le champ le dit (aria-invalid + message lié), la valeur d'avant reste la vérité.
//
//  Props : { id, label, wert:"HH:MM"|null, onChange(wert|null), nurLesen, fehler, beschrieben }
//  Aucune couleur ici : seulement les classes tb-* du contrat (§4).
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { zeitRaster } from "../logic.js";

/** « 9 », « 930 », « 9.30 », « 09:30 » → « 09:30 » ; vide → "" ; illisible → null. Pure. */
function zeitNormalisieren(eingabe) {
  const s = String(eingabe == null ? "" : eingabe).trim();
  if (!s) return "";
  let h, m;
  let t = /^(\d{1,2})[:.h](\d{2})$/.exec(s);
  if (t) { h = +t[1]; m = +t[2]; }
  else if ((t = /^(\d{1,2})$/.exec(s))) { h = +t[1]; m = 0; }
  else if ((t = /^(\d{1,2})(\d{2})$/.exec(s))) { h = +t[1]; m = +t[2]; }
  else return null;
  if (h > 23 || m > 59) return null;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

let RASTER = null;
function rasterLesen() {
  if (RASTER === null) { try { RASTER = zeitRaster() || []; } catch { return []; } }
  return RASTER;
}

export default function ZeitWahl({ id, label, wert = null, onChange, nurLesen = false, fehler = "", beschrieben = "" }) {
  const eigen = useId();
  const feldId = id || "tb-zeit-" + eigen;
  const listeId = feldId + "-raster";
  const fehlerId = feldId + "-fehler";
  const raster = rasterLesen();
  // Le texte tapé vit ici ; une valeur venue d'en haut (relecture, proposition reprise) le remplace,
  // au rendu même (pas d'effet : https://react.dev/learn/you-might-not-need-an-effect).
  const [lokal, setLokal] = useState({ wert, text: wert || "", falsch: false });
  let z = lokal;
  if (z.wert !== wert) { z = { wert, text: wert || "", falsch: false }; setLokal(z); }
  const text = z.text, falsch = z.falsch;
  const setText = (t) => setLokal((a) => ({ ...a, text: t }));
  const setFalsch = (f) => setLokal((a) => ({ ...a, falsch: f }));

  if (nurLesen) {
    return (
      <span className="tb-tag-zeit">
        <span className="tb-feld-label">{label}</span>{" "}
        <span className="tb-feld-text">{wert || "—"}</span>
      </span>
    );
  }

  const uebernehmen = (roh) => {
    const n = zeitNormalisieren(roh);
    if (n === null) { setFalsch(true); return; }
    setFalsch(false);
    setText(n);
    const neu = n === "" ? null : n;
    if (neu !== (wert || null) && typeof onChange === "function") onChange(neu);
  };

  const meldung = falsch ? tt("Uhrzeit als HH:MM, z. B. 08:15") : fehler;
  const beschreibung = [beschrieben, meldung ? fehlerId : ""].filter(Boolean).join(" ") || undefined;

  return (
    <span className="tb-tag-zeit">
      <label className="tb-feld-label" htmlFor={feldId}>{label}</label>{" "}
      <input
        id={feldId}
        className="tb-feld-text"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="HH:MM"
        maxLength={5}
        list={listeId}
        value={text}
        aria-invalid={meldung ? "true" : undefined}
        aria-describedby={beschreibung}
        onChange={(e) => {
          const v = e.target.value;
          setText(v);
          // Une heure complète et valide (choisie dans la liste ou tapée entière) est prise tout de suite.
          if (/^\d{2}:\d{2}$/.test(v) && zeitNormalisieren(v) === v) uebernehmen(v);
          else if (falsch) setFalsch(false);
        }}
        onBlur={(e) => uebernehmen(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); uebernehmen(e.currentTarget.value); } }}
      />
      <datalist id={listeId}>
        {raster.map((z) => <option key={z} value={z} />)}
      </datalist>
      {meldung ? <span id={fehlerId} className="tb-fehler" role="alert">{meldung}</span> : null}
    </span>
  );
}
