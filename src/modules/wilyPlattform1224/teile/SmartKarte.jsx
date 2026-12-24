// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — UNE PROPOSITION DE SMART, CALME. Une ligne : le chiffre fort, la phrase, UN bouton
//  plein, « Ansehen ». Ouverte, elle montre la pièce qui fait le travail (`children`), sous un trait fin, sans cadre de plus.
//  Fermée, la pièce n'est pas montée : rien ne se calcule pour rien. `onOffen(neu)` reçoit l'état voulu.
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import Zeichen from "./Zeichen.jsx";
import "../stil/grund.css";
import "../stil/karten.css";

export default function SmartKarte({ zahl = null, satz, zeile = "", tat = "", onTat = null, offen = false, onOffen = null, children = null }) {
  const id = useId(), mitZahl = zahl != null && zahl !== "";
  return (
    <section className="wpl-smart" data-offen={offen ? "" : undefined} aria-labelledby={id}>
      <div className="wpl-smart-kopf">
        {mitZahl ? <b className="wpl-smart-zahl">{zahl}</b> : <span className="wpl-smart-zeichen" aria-hidden="true"><Zeichen name="funke" /></span>}
        <div className="wpl-smart-wort">
          <h3 className="wpl-smart-satz" id={id}>{satz}</h3>
          {zeile ? <p className="wpl-smart-zeile">{zeile}</p> : null}
        </div>
        <div className="wpl-smart-taten">
          {onOffen ? <button type="button" className="wpl-knopf" aria-expanded={!!offen} onClick={() => onOffen(!offen)}>{tt(offen ? "Schließen" : "Ansehen")}</button> : null}
          {tat && onTat ? <button type="button" className="wpl-knopf wpl-knopf-voll" onClick={() => onTat()}>{tat}</button> : null}
        </div>
      </div>
      {offen && children ? <div className="wpl-smart-innen">{children}</div> : null}
    </section>
  );
}
