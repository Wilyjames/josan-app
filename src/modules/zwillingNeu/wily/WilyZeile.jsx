// ZWILLING NEU · LA LIGNE « WILY FRAGEN » d'une page du Zwilling (JUMEAU-2, 24.12.2026 ; voir ./wily.js). Fermée, elle tient en une ligne (calme) ;
// ouverte : un champ, « An Wily », « Sprechen », et trois phrases de la page. Rendu seulement ; rien n'est lu ni écrit ici.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { sacheZeigen, vorschlaegeFuer, zuWily } from "./wily.js";
import "./wily.css";

export default function WilyZeile({ seite = "mein", vorn = null, offen = false, oeffnen = zuWily, kachel = false /* « Mein digitaler Zwilling » : une tuile fermée parmi les autres */ }) {
  const [text, setText] = useState(""), [nein, setNein] = useState(false);
  const los = (t) => { sacheZeigen(vorn); setNein(oeffnen(t) !== true); };
  return (
    <details className={kachel ? "zn-mehr zn-zu zw-wily" : "zw-wily"} data-anker="zn.wily" data-seite={seite} open={offen || undefined}>
      <summary><i className={kachel ? "zn-symbol" : "zw-wily-bild"} aria-hidden="true"><LinienIcon name="stern" size={18} /></i><span>{tt("Wily fragen")}</span><small>{tt("Frage oder Auftrag, geschrieben oder gesprochen")}</small></summary>
      <div><form className="zw-wily-form" onSubmit={(e) => { e.preventDefault(); los(text); }}>
        <label className="zw-wily-feld"><span>{tt("Deine Frage oder dein Auftrag an Wily")}</span>
          <input type="text" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder={tt("Zum Beispiel: Wer fehlt morgen?")} data-anker="zn.wily.feld" /></label>
        <div className="zw-wily-reihe">
          <button type="submit" className="zw-wily-knopf" data-wily="los" data-geste="zn-wily-fragen" disabled={!text.trim()}>{tt("An Wily")}</button>
          <button type="button" className="zw-wily-knopf" data-geste="zn-wily-sprechen" onClick={() => los("")}>{tt("Sprechen")}</button>
        </div>
      </form>
      <ul className="zw-wily-liste" aria-label={tt("Fragen zu dieser Seite")}>
        {vorschlaegeFuer(seite, vorn).map((v) => <li key={v}><button type="button" className="zw-wily-frage" data-geste="zn-wily-vorschlag" onClick={() => los(v)}>{tt(v)}</button></li>)}
      </ul>
      <p className="zw-wily-hin">{tt("Wily öffnet sich mit deinem Satz. Du liest ihn dort und schickst ihn ab. Nichts wird von hier aus ausgeführt.")}</p>
      {nein ? <p className="zw-wily-hin" role="alert">{tt("Wily ließ sich gerade nicht öffnen. Nichts wurde gesendet.")}</p> : null}</div>
    </details>
  );
}
