// A2-TERRAIN · 23.12.2026 — INFO-STANDARD : la situation en une phrase, puis les causes (lageZuerst.js). Classes existantes.
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";

const GRUPPE = { jetzt: "Passiert gerade", heute: "Heute noch zu retten", woche: "Diese Woche", spaeter: "Später" };

export default function LageZuerst({ lage, darf = false, busy = false, onListe, onAlle, onPraesenz }) {
  if (!lage) return null;
  const tu = (f) => (f.tun.art === "alle" ? onAlle(f) : f.tun.art === "praesenz" ? onPraesenz(f) : onListe(f));
  return (
    <section className="sec" data-anker="df.lage-zuerst">
      <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span><span className="sec-t">{tt("WAS JETZT ZÄHLT")}</span></div>
      <div className="sec-b">
        <p data-testid="df-lage-satz"><b>{tt(lage.satz)}</b></p>
        {lage.faelle.slice(0, 5).map((f, i) => (
          <div key={f.id} className={"kf-item " + (f.gruppe === "jetzt" ? "rot" : "orange")} data-anker="df.lage-fall" data-fall={f.id}>
            {i === 0 || lage.faelle[i - 1].gruppe !== f.gruppe ? <div className="kf-item-z"><span className="fns">{tt(GRUPPE[f.gruppe])}</span></div> : null}
            <div className="kf-item-h"><b className="kf-item-t">{tt(f.was)}</b></div>
            <div className="kf-item-g">{f.wen} · {tt(f.seit)}</div>
            <div className="kf-item-g">{tt("Wenn niemand handelt")}: {tt(f.folge)}.</div>
            <details className="kf-item-g"><summary>{tt("Warum, wer ist dran, woher")}</summary>
              <div>{tt("Warum")}: {tt(f.warum)}.</div><div>{tt("Dran")}: {tt(f.tun.dran)}.</div><div>{tt("Woher")}: {tt(f.woher)}.</div></details>
            <div className="kf-lt-akt no-print">
              {(darf || f.tun.art === "liste") && <button type="button" className={i === 0 ? "bst-ok" : "btn-ghost sm"} disabled={busy} data-anker="df.lage-tun" onClick={() => tu(f)}>{tt(f.tun.text)}</button>}
              {f.eintraege.length > 0 && f.tun.art !== "liste" && <button type="button" className="btn-ghost sm" data-anker="df.lage-liste" onClick={() => onListe(f)}>{tt("Liste zeigen")} ({f.anzahl})</button>}
            </div>
          </div>))}
      </div>
    </section>);
}
