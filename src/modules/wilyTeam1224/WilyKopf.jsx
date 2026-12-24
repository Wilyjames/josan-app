// « Frag Wily » · L'EN-TÊTE DU CHAT (.mx-ch-h, comme tous les fils de Team) : retour, la sphère, son nom, lire à voix haute.
//  Deux morceaux de sous-titre : quand la place manque, « aus dem Cockpit » passe à la ligne et ne se voit plus — jamais deux lignes, jamais « … ».
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import kugel from "../wilyPlattform1224/bilder/kugel.webp";
import { tt } from "../../i18n.js";

export default function WilyKopf({ onZurueck, onLesen = null, spricht = false }) {
  const wort = tt(spricht ? "Vorlesen beenden" : "Vorlesen");
  return (
    <header className="mx-ch-h wtm-kopf">
      <button type="button" className="wtm-glas" data-anker="ma-team.wily.zurueck" aria-label={tt("Zurück")} onClick={onZurueck}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12H4.5M11 5.5 4.5 12l6.5 6.5" /></svg>
      </button>
      <span className="wtm-kopf-kugel" aria-hidden="true"><img src={kugel} alt="" /></span>
      <span className="mx-tx wtm-kopf-t"><b>{tt("Frag Wily")}</b><small><span>{tt("Dein Assistent")}</span>{" "}<span>{tt("aus dem Cockpit")}</span></small></span>
      {onLesen ? (
        <button type="button" className="wtm-glas" data-anker="ma-team.wily.vorlesen" aria-pressed={spricht} aria-label={wort} title={wort} onClick={onLesen}>
          <LinienIcon name={spricht ? "stopp" : "lautsprecher"} size={20} />
        </button>
      ) : <span className="wtm-glas wtm-glas-leer" aria-hidden="true" />}
    </header>
  );
}
