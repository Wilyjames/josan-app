// ============================================================
//  V2 · EN-TÊTE DE LA LAGE, détails 10.2 (audit QUELLEN, lot L1) — trois compléments montés par ansicht/lage/V2LageVoll.jsx
//  (lignes existantes complétées) : la semaine et le dernier jour clos, la ligne Ausführung / Nachweise / Freigabe,
//  le compteur « Quellen prüfen » (au toucher : le premier Einsatz concerné est choisi). Clé AUS → null (octet).
// ============================================================
import { tt } from "../../../../i18n.js";
import { wocheText, folgeText, quellenPruefen } from "./modell.js";
import { lageKopfDetailsAn } from "./schalter.js";

export function wocheDazu(jetzt, { an = lageKopfDetailsAn } = {}) {
  if (!an()) return null;
  return <span data-v2-lage-woche="">{tt(wocheText(jetzt))}</span>;
}

export function folgeDazu(glieder, { an = lageKopfDetailsAn } = {}) {
  if (!an()) return null;
  return <span style={{ display: "block" }} data-v2-lage-folge="">{tt(folgeText(glieder))}</span>;   // dans le <p> de la ligne « davon fällig »
}

export function quellenPruefenDazu(verdikte, onWahl = null, { an = lageKopfDetailsAn, gelesen = true } = {}) {   // R2 (QUELLEN ④, 19.12) : gelesen=false → « nicht gelesen », jamais « · 0 »
  if (!an()) return null;
  // audit « nicht gelesen ≠ 0 » (18.12) : la Lage non lue n'a pas « 0 » source à vérifier — elle n'est pas lue
  if (!gelesen) return <span className="v2e-leise" data-v2-lage-quellen-pruefen="nicht-gelesen">{`${tt("Quellen prüfen")} · ${tt("nicht gelesen")}`}</span>;
  const q = quellenPruefen(verdikte);
  const text = `${tt("Quellen prüfen")} · ${gelesen ? q.anzahl : tt("nicht gelesen")}`;
  return q.anzahl && onWahl
    ? <button type="button" className="v2e-knopf" data-klein="" data-geste="v2l-quellen-pruefen" data-v2-lage-quellen-pruefen={q.anzahl} onClick={() => onWahl(q.ids[0])}>{text}</button>
    : <span className="v2e-leise" data-v2-lage-quellen-pruefen={q.anzahl}>{text}</span>;
}
