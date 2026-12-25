// « Frag Wily » · L'ACCUEIL : la sphère, « Hallo, <Vorname>. », une phrase, et quatre vraies questions à toucher. Il tient la place des messages
//  (.mx-msgs) tant que rien n'est demandé ; s'il manque de la hauteur, c'est lui qui défile, rien ne se coupe. Clavier ouvert : seules les questions restent.
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { tt } from "../../i18n.js";
import { KUGEL } from "./kugel.js";
import { WILY_BEISPIELE } from "./ersteFragen.js";

export const WER_ICH_BIN = "Ich bin Wily. Frag mich zu deiner Schicht, deinem Plan oder deinen Stunden.";

export default function WilyStart({ vorname = "", onFrage, wer = WER_ICH_BIN, fragen = WILY_BEISPIELE, children = null }) {
  return (
    <div className="mx-msgs wtm-start" data-anker="ma-team.wily.start">
      <div className="wtm-mitte">
        <span className="wtm-kugel" aria-hidden="true"><img src={KUGEL} alt="" /></span>
        <h2 className="wtm-gruss">{vorname ? <>{tt("Hallo")}, <em>{vorname}</em>.</> : `${tt("Hallo")}.`}</h2>
        <p className="wtm-wer">{tt(wer)}</p>
      </div>
      <section className="wtm-blatt" aria-label={tt("Zum Beispiel")}>
        <h3>{tt("Zum Beispiel")}</h3>
        {fragen.map((b) => (
          <button key={b.id} type="button" className="wtm-bsp" data-anker="ma-team.wily.beispiel" data-beispiel={b.id} onClick={() => onFrage(tt(b.satz))}>
            <LinienIcon name={b.icon} size={22} /><span>{tt(b.satz)}</span>
            <svg className="wtm-pfeil" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        ))}
        {children}
      </section>
    </div>
  );
}
