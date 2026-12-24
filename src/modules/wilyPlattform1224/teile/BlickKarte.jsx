// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — UNE CARTE DE « HEUTE IM BLICK ». Elle ne compte rien : elle montre.
//   · le haut de la carte est UN bouton : il ouvre ce que le nombre compte (`onOeffnen`) ;
//   · le bas est la ligne de Smart, un second bouton (`onSmart`) ; sans elle, le bas dit « Ansehen » et appartient au premier ;
//   · sans geste (`onOeffnen` ou `onSmart` manque), sa place n'est pas un bouton : le même dessin, sans promesse ;
//   · `bild` : le nom d'une illustration (bilder.js) ; `null` : aucune ;
//   · `offen` (vrai ou faux) : la carte ouvre une pièce sous sa rangée — elle dit si c'est ouvert, et son pied dit « Schließen » ;
//   · pas lu (`stand` « ungelesen » ou « laedt ») : aucun nombre, jamais un 0 — la phrase dit pourquoi.
// ============================================================
import { tt } from "../../../i18n.js";
import Zeichen from "./Zeichen.jsx";
import { bildVon } from "./bilder.js";
import "../stil/grund.css";
import "../stil/karten.css";

/** « Wily: Erinnerung senden » → ["Wily", "Erinnerung senden"] ; sans nom devant, c'est Smart qui parle. */
function werSagt(smart) {
  const m = /^(Wily|Smart)\s*[:·]\s*(.+)$/s.exec(String(smart));
  return m ? [m[1], m[2]] : ["Smart", String(smart)];
}

export default function BlickKarte({ ueber, zahl = null, wort = "", zeile = "", smart = null, onSmart = null, onOeffnen = null, bild = "", stand = "gelesen", offen = undefined }) {
  const gelesen = stand === "gelesen", mitZahl = gelesen && zahl != null && zahl !== "";
  const [wer, was] = smart ? werSagt(smart) : [];
  const Tor = onOeffnen ? "button" : "div", Fuss = onSmart ? "button" : "div";
  return (
    <article className="wpl-karte" data-stand={stand} data-smart={smart ? "" : undefined} data-still={onOeffnen || onSmart ? undefined : ""} data-offen={offen ? "" : undefined}>
      <Tor className="wpl-karte-tor" {...(onOeffnen ? { type: "button", "aria-expanded": offen, onClick: () => onOeffnen() } : null)}>
        <span className="wpl-karte-ueber">{ueber}</span>
        {bild === null ? null : <img className="wpl-karte-bild" src={bildVon(bild)} alt="" width="96" height="75" loading="lazy" decoding="async" />}
        {mitZahl || (gelesen && wort) ? <span className="wpl-karte-zahl">{mitZahl ? <b>{zahl}</b> : null} <span>{wort}</span></span> : null}
        {stand === "laedt" ? <i className="wpl-karte-laedt" aria-hidden="true" /> : null}
        {zeile ? <span className="wpl-karte-zeile">{zeile}</span> : null}
        {!smart && onOeffnen ? <span className="wpl-karte-fuss">{tt(offen ? "Schließen" : "Ansehen")}<Zeichen name="chevron" /></span> : null}
      </Tor>
      {smart ? (
        <Fuss className="wpl-karte-smart" {...(onSmart ? { type: "button", onClick: () => onSmart() } : null)}>
          <Zeichen name="funke" /><span><b>{wer}</b> · {was}</span>{onSmart ? <Zeichen name="chevron" /> : null}
        </Fuss>
      ) : null}
    </article>
  );
}
