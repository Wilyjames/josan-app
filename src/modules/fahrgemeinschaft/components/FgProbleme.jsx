// ============================================================
//  VUE ③ — PROBLEME (Konzept 07.08 §19.3) : conducteur absent, véhicule
//  indisponible, capacité, adresse incorrecte, refus, passager sans
//  solution — chaque cas ouvert jusqu'à une DÉCISION humaine, tracée.
// ============================================================
import { tt } from "../../../i18n.js";
import { fgProblemRepository } from "../repository.js";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";

const TYP_WORT = {
  fahrer_ausgefallen: "Fahrer ausgefallen", fahrzeug_problem: "Fahrzeug-Problem",
  passagier_offen: "Passagier ohne Lösung", adresse_pruefen: "Adresse prüfen",
  sonstiges: "Sonstiges",
};

export default function FgProbleme({ probleme = [], fahrgemeinschaften = [], toast, akteur }) {
  const offen = probleme.filter((p) => p.status === "offen");
  const geklaert = probleme.filter((p) => p.status !== "offen");
  const fgVon = (id) => fahrgemeinschaften.find((f) => f.id === id);

  const klaeren = async (p) => {
    const a = await frage({ titel: tt("Wie wurde es gelöst? (bleibt im Verlauf)"),
      eingabe: { label: tt("Lösung"), pflicht: true }, okLabel: tt("Geklärt") });
    if (!a || !a.ok) return;
    const grund = a.text;
    try {
      await fgProblemRepository.geklaert(p.id, akteur, grund || null);
      toast && toast(tt("Geklärt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">⚠</span>
        <span className="sec-t">{tt("PROBLEME")} ({offen.length} {tt("offen")})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder Fall bleibt offen, bis ein Mensch entscheidet — nichts löst sich von selbst auf. Die Klärung wandert in den Verlauf.")}</div>
        {offen.map((p) => {
          const fg = fgVon(p.fgId);
          return (
            <div key={p.id} className="drow">
              <span className="wchip red">{tt(TYP_WORT[p.typ] || p.typ)}</span>
              <span className="grow">{p.text}
                {fg ? <span className="fns"> · {fg.baustelle} {tt("am")} {fg.datum}</span> : null}</span>
              <button className="linkbtn no-print" onClick={() => klaeren(p)}>✓ {tt("klären")}</button>
            </div>);
        })}
        {!offen.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Kein offenes Problem.")}</div>}
        {geklaert.length > 0 && <>
          <div className="ln-panel-t" style={{ marginTop: 12 }}>{tt("Geklärt")} ({geklaert.length})</div>
          {geklaert.slice(-8).reverse().map((p) => (
            <div key={p.id} className="drow" style={{ opacity: 0.6 }}>
              <span className="wchip green">✓</span>
              <span className="grow">{p.text}</span>
            </div>))}
        </>}
      </div>
    </section>
  );
}
