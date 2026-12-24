// A3-PERSONAL · 23.12.2026 — INFO-STANDARD : die Lage in einem Satz, dann höchstens fünf Ursachen, die dringendste zuerst.
// Gleiche Form und Klassen wie durchfuehrung/components/LageZuerst.jsx (A2). `knopf(fall, erster)` zeichnet DIE Geste.
import { tt } from "../../i18n.js";
import GanzUnten from "./GanzUnten.jsx"; import { faelleZahl } from "../../lib/entscheidungZeilen.js";   // Chef, 23.12, 23:05 : die Karte einer Klappe liegt ganz unten auf der Seite, zu

const GRUPPE = { jetzt: "Passiert gerade", heute: "Heute noch zu retten", woche: "Diese Woche", spaeter: "Später" };
const HOECHSTENS = 5;

function Fall({ f, kopf, erster, knopf }) {
  return (
    <div className={"kf-item " + (f.gruppe === "jetzt" ? "rot" : f.gruppe === "spaeter" ? "" : "orange")} data-anker="lage-fall" data-fall={f.id}>
      {kopf && <div className="kf-item-z"><span className="fns">{tt(GRUPPE[f.gruppe])}</span></div>}
      <div className="kf-item-h"><b className="kf-item-t">{f.was}</b></div>
      <div className="kf-item-g">{f.wen} · {f.seit}</div>
      <div className="kf-item-g">{tt("Wenn niemand handelt")}: {f.folge}.</div>
      <div className="kf-lt-akt no-print">{knopf(f, erster)}</div>
      {f.liste.length > 0 && <details className="kf-item-g" data-anker="lage-liste"><summary>{tt(f.listeText)} ({f.anzahl})</summary>
        {f.liste.map((z, i) => <div key={i} data-lage-zeile="">{z}</div>)}</details>}
      <details className="kf-item-g"><summary>{tt("Warum, wer ist dran, woher")}</summary>
        <div>{tt("Warum")}: {f.warum}.</div><div>{tt("Dran")}: {f.tun.dran}.</div><div>{tt("Woher")}: {f.woher}.</div></details>
    </div>);
}

export default function LageZuerst({ lage, knopf, anker = "lage-zuerst", verweis = null }) {
  if (!lage) return null;
  const vorn = lage.faelle.slice(0, HOECHSTENS), mehr = lage.faelle.slice(HOECHSTENS);
  const reihe = (l, ab) => l.map((f, i) => <Fall key={f.id} f={f} erster={ab + i === 0} knopf={knopf} kopf={i === 0 || l[i - 1].gruppe !== f.gruppe} />);
  return (
    <GanzUnten anker={anker} satz={lage.satz} zahl={lage.faelle.length} faelle={faelleZahl(lage.faelle)} zuerst={lage.faelle[0] && lage.faelle[0].was}>
        <p data-testid="lage-satz"><b>{lage.satz}</b></p>
        {reihe(vorn, 0)}
        {mehr.length > 0 && <details data-anker="lage-mehr"><summary>{tt("Weitere")} ({mehr.length})</summary>{reihe(mehr, HOECHSTENS)}</details>}
        {verweis}
    </GanzUnten>);
}
