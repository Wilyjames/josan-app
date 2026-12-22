// PLANSPIEL · PLAN 1222 · ABLÄUFE — la ligne d'un Vorgang, la même en tête, sous la chaîne et dans la fiche.
import { PSD, stundenText } from "./haken.js";
import { Zeichen } from "../../design/Bauteile.jsx";
import "./ablaeufe.css";

/** La ligne d'un Vorgang : ses arrêts, le point là où il est. Le point ne glisse que si l'étape a vraiment changé (--ort change). */
export function Strecke({ punkt, neu }) {
  const n = punkt.schritte.length, ort = (i) => (n > 1 ? i / (n - 1) : 0), i = punkt.schritt.position - 1;
  return (
    <span className="pab-strecke" role="img" aria-label={`Schritt ${punkt.schritt.position} von ${n}: ${punkt.schritt.titel}`} style={{ "--ort": ort(i) }} data-neu={neu ? "" : undefined}>
      <span className="pab-gleis" aria-hidden="true"><i /></span>
      {punkt.schritte.map((s, j) => <span key={s.nr} className="pab-halt" aria-hidden="true" data-stand={s.stand === "erledigt" ? "fertig" : punkt.vergleich.uebersprungen.some((u) => u.nr === s.nr) ? "ausgelassen" : undefined} style={{ "--halt": ort(j) }} />)}
      <span className="pab-punkt" aria-hidden="true"><Zeichen zustand={PSD[punkt.zustand]} /></span>
    </span>
  );
}

/** Une ligne cliquable : le nom, où il en est, pourquoi il s'arrête, ses heures. */
export function Vorgang({ punkt, k, neu }) {
  const m = punkt.motive[0], std = stundenText(punkt.stunden.wert), aus = punkt.vergleich.uebersprungen;
  return (
    <li>
      <button type="button" className="pab-vorgang" data-zustand={punkt.zustand} aria-current={k.wahl === `vorgang.${punkt.id}` ? "true" : undefined} onClick={() => k.waehlen(`vorgang.${punkt.id}`)}>
        <span className="pab-name">{punkt.name}</span>
        <Strecke punkt={punkt} neu={neu} />
        <span className="pab-lage"><b>{punkt.schritt.titel}</b> bei {punkt.traeger.name}</span>
        <span className="pab-grund">{m ? `${m.titel}: ${m.text}` : punkt.frist.text}{aus.length ? `${m && /[.!?]$/.test(m.text) ? "" : "."} Schritt ${aus.map((u) => u.nr).join(", ")} wurde übersprungen.` : ""}</span>
        <span className="pab-std">{std && punkt.zustand !== "gruen" ? std : null}</span>
      </button>
    </li>
  );
}
