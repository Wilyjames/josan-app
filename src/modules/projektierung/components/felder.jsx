// ============================================================
//  PROJEKTIERUNG · LES CHAMPS DE SAISIE DE L'ÉCRAN
//
//  Une valeur ne part au dossier qu'à la sortie du champ (ou sur Entrée) :
//  chaque saisie y laisse une ligne au fil, et une valeur à moitié tapée
//  (« 2 » avant « 25 ») serait refusée par les bornes d'une règle.
//  `onWert` rend `false` quand le dossier refuse : le champ reprend alors la
//  valeur d'avant.
// ============================================================
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const zahlLesen = (text) => {
  const t = String(text ?? "").trim().replace(",", ".");
  return t === "" || !Number.isFinite(Number(t)) ? undefined : Number(t);
};
const zahlText = (v) => (v == null || v === "" ? "" : String(v).replace(".", ","));

export function ZahlFeld({ wert, onWert, anker, platzhalter, gesperrt }) {
  const start = zahlText(wert);
  return (
    <input key={start} className="inp num" inputMode="decimal" data-anker={anker} defaultValue={start} placeholder={platzhalter == null ? "" : String(platzhalter)} disabled={gesperrt}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      onBlur={(e) => {
        const roh = e.target.value.trim();
        const z = zahlLesen(roh);
        let ok = true;
        if (roh === "") { if (wert != null) ok = onWert(undefined); } else if (z === undefined) ok = false; else if (z !== wert) ok = onWert(z);
        if (ok === false) e.target.value = start;
      }} />
  );
}

export function TextFeld({ wert, onWert, anker, platzhalter, gesperrt }) {
  const start = wert == null ? "" : String(wert);
  return (
    <input key={start} className="inp" data-anker={anker} defaultValue={start} placeholder={platzhalter || ""} disabled={gesperrt}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      onBlur={(e) => { const neu = e.target.value.trim(); if (neu !== start && onWert(neu === "" ? undefined : neu) === false) e.target.value = start; }} />
  );
}

/** Oui / non / pas dit — pour ce que le plan laisse ouvert. */
export function JaNein({ wert, onWert, anker, gesperrt, worte }) {
  return (
    <JosanWahl className="inp" data-anker={anker} disabled={gesperrt} value={wert === true ? "ja" : wert === false ? "nein" : ""}
      onChange={(e) => onWert(e.target.value === "ja" ? true : e.target.value === "nein" ? false : undefined)}>
      <option value="">—</option><option value="ja">{worte[0]}</option><option value="nein">{worte[1]}</option>
    </JosanWahl>
  );
}

// L'audit de rendu de la maison (audit-schirm-rendu) peint le composant par défaut de chaque fichier d'écran.
export default TextFeld;
