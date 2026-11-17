// ============================================================
//  16.11.2026 · PROJEKTIERUNG · L'INTERRUPTEUR DE LA KI-HILFE
//
//  Réglage de la maison `haus.ki = { an: false }` — éteint par défaut, et
//  absent vaut éteint. L'allumer demande d'avoir lu la phrase de protection
//  des données (une case à cocher) ; l'éteindre ne demande rien.
//  `onSpeichern({ an })` écrit le réglage (rend false si refusé). Rien
//  d'autre ne change ici : sans fournisseur branché, allumer ne fait partir
//  aucun octet (kiHilfe.js).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { KI_DATENSCHUTZ_SATZ } from "../kiHilfe.js";

export function KiHilfeEinstellung({ haus, darfAendern, onSpeichern, toast }) {
  const an = Boolean(haus && haus.ki && haus.ki.an === true);
  const [gelesen, setGelesen] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const gesperrt = !darfAendern || !onSpeichern || speichert;

  async function setzen(neu) {
    setSpeichert(true);
    try {
      const r = await onSpeichern({ an: neu });
      if (r === false && toast) toast(tt("Die Einstellung wurde nicht gespeichert."));
      else setGelesen(false);
    } finally { setSpeichert(false); }
  }

  return (
    <section className="sec" data-anker="projektierung-ki-hilfe">
      <div className="sec-h"><span className="sec-n">🤖</span><span className="sec-t">{tt("KI-HILFE BEIM LESEN (OPTION)")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Der Sicherungsplan wird ohne KI gelesen, regelbasiert und nachprüfbar. Die KI-Hilfe ist eine Option: Sie schlägt für unsicher oder nicht gelesene Angaben einen Wert vor; übernommen wird nur, was jemand einzeln bestätigt.")}</div>
        <div className="hint">{tt(KI_DATENSCHUTZ_SATZ)}</div>
        <div className="kpis"><div className="kpi"><div className="kv">{an ? tt("an") : tt("aus")}</div><div className="kl">{tt("KI-Hilfe")}</div></div></div>
        {!an && <label className="fns no-print"><input type="checkbox" checked={gelesen} disabled={gesperrt} onChange={(e) => setGelesen(e.target.checked)} />{" "}{tt("Ich habe den Hinweis zum Datenschutz gelesen.")}</label>}
        <div className="no-print">
          {an
            ? <button className="btn-ghost" disabled={gesperrt} title={gesperrt ? (speichert ? tt("Die Einstellung wird gerade gespeichert.") : tt("Dieses Profil darf die KI-Hilfe nicht ändern.")) : ""} onClick={() => setzen(false)}>{tt("KI-Hilfe ausschalten")}</button>
            : <button className="btn-prim" disabled={gesperrt || !gelesen} title={gesperrt ? (speichert ? tt("Die Einstellung wird gerade gespeichert.") : tt("Dieses Profil darf die KI-Hilfe nicht ändern.")) : !gelesen ? tt("Zuerst den Hinweis zum Datenschutz bestätigen.") : ""} onClick={() => setzen(true)}>{tt("KI-Hilfe einschalten")}</button>}
        </div>
        {!darfAendern && <div className="fns">{tt("Nur mit Schreibrecht für die Rechenregeln des Hauses änderbar.")}</div>}
      </div>
    </section>
  );
}

export default KiHilfeEinstellung;
