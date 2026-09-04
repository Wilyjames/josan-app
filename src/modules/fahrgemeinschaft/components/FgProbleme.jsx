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
// 04.09.2026, constructeur R6 — rouvrir un cas est une ÉCRITURE.
import { darfSchreiben } from "../../../lib/roles.js";

const TYP_WORT = {
  fahrer_ausgefallen: "Fahrer ausgefallen", fahrzeug_problem: "Fahrzeug-Problem",
  passagier_offen: "Passagier ohne Lösung", adresse_pruefen: "Adresse prüfen",
  sonstiges: "Sonstiges",
};

export default function FgProbleme({ probleme = [], fahrgemeinschaften = [], toast, akteur,
  drole = "einsatzleiter" }) {
  const darfIchSchreiben = darfSchreiben("fahrgemeinschaft", drole);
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

  const wiederOeffnen = async (p) => {
    const a = await frage({ titel: tt("Warum ist der Fall wieder offen? (Pflicht)"),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Wieder öffnen") });
    if (!a || !a.ok || !String(a.text).trim()) return;
    try {
      await fgProblemRepository.wiederOeffnen(p.id, a.text, akteur);
      toast && toast(tt("Wieder offen — die Zuständigen sind benachrichtigt"));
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
          {/* ============================================================
              04.09.2026, constructeur R6 — LA LISTE QUI N'AVAIT PAS UN SEUL
              BOUTON. L'écran promet, douze lignes plus haut : « Jeder Fall
              bleibt offen, bis ein Mensch entscheidet ». Un cas clarifié trop
              vite — ou qui revient — n'avait aucun chemin de retour (audit
              ENTSCHEIDUNGEN §6.1 : « Problem geklärt · IRRÉVERSIBLE »).
              ============================================================ */}
          {geklaert.slice(-8).reverse().map((p) => (
            <div key={p.id} className="drow" style={{ opacity: 0.6 }}>
              <span className="wchip green">✓</span>
              <span className="grow">{p.text}</span>
              {darfIchSchreiben &&
                <button className="linkbtn no-print"
                  title={tt("Der Fall ist doch nicht erledigt — er kommt zurück in die Liste")}
                  onClick={() => wiederOeffnen(p)}>↺ {tt("wieder öffnen")}</button>}
            </div>))}
        </>}
      </div>
    </section>
  );
}
