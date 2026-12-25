// ============================================================
//  VUE ③ — PROBLEME (Konzept 07.08 §19.3) : conducteur absent, véhicule
//  indisponible, capacité, adresse incorrecte, refus, passager sans
//  solution — chaque cas ouvert jusqu'à une DÉCISION humaine, tracée.
// ============================================================
import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { Fragment, useState } from "react"; import { tt } from "../../../i18n.js"; import { nichtAllesGeladen, QUELLE, LUECKE_TEXT, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { fgProblemRepository, FAHRG_PROBLEM_KEY } from "../repository.js"; import { tagDe } from "../fgTueren1111.js";   // rev 11.11 : la date lue en allemand
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js"; import HierWennNah from "../../../components/loesen/HierWennNah.jsx";   // JUMEAU-2 25.12
// 04.09.2026, constructeur R6 — rouvrir un cas est une ÉCRITURE.
import { darfSchreiben } from "../../../lib/roles.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // n°606 d3-23 : clé fahrgemeinschaft:geklaert_id_1123

const TYP_WORT = {
  fahrer_ausgefallen: "Fahrer ausgefallen", fahrzeug_problem: "Fahrzeug-Problem",
  passagier_offen: "Passagier ohne Lösung", adresse_pruefen: "Adresse prüfen",
  sonstiges: "Sonstiges",
};

export default function FgProbleme({ kopf = null, probleme: alleP = [], fahrgemeinschaften = [], toast, akteur,
  drole = "einsatzleiter", schreibRechte = null }) {
  // BUGS-947 S131-5 / S131-7 : le droit se juge avec la SURCHARGE, comme chez
  // le parent. Sans `schreibRechte`, un droit retire dans les Stammdaten
  // laissait l ecran ouvrir et rouvrir des cas.
  const darfIchSchreiben = darfSchreiben("fahrgemeinschaft", drole, schreibRechte); let geklaertIdAn = false; try { geklaertIdAn = schalterAn("fahrgemeinschaft:geklaert_id_1123") === true; } catch { geklaertIdAn = false; }   // n°606 d3-23 : AUS = la ligne sans id, comme avant
  const wf = useWochenFilter(kopf), tagVon = (p) => { const f = fahrgemeinschaften.find((x) => x.id === p.fgId); return (f && f.datum) || p.ts || p.erstelltAm || ""; }, probleme = wf.nur(alleP, tagVon); const offen = alleP.filter((p) => p.status === "offen"), [hier, setHier] = useState([]);   // JUMEAU-2 25.12 : im Zwilling gelöst, bleibt die Zeile bis zum Verlassen stehen, mit « Rückgängig »
  const geklaert = probleme.filter((p) => p.status !== "offen"); const [alleGeklaert, setAlleGeklaert] = useState(false);   /* BA-05 · VT2609 AB2-6 : au-delà des 8 derniers, un cas clarifié reste réouvrable */
  const fgVon = (id) => fahrgemeinschaften.find((f) => f.id === id);

  const klaeren = async (p) => {
    const a = await frage({ gefahr: false, titel: tt("Wie wurde es gelöst? (bleibt im Verlauf)"),
      eingabe: { label: tt("Lösung"), pflicht: true }, okLabel: tt("Geklärt") });
    if (!a || !a.ok) return;
    const grund = a.text;
    try {
      await fgProblemRepository.geklaert(p.id, akteur, grund || null);
      toast && toast(tt("Geklärt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const wiederOeffnen = async (p) => {
    const a = await frage({ gefahr: false, titel: tt("Warum ist der Fall wieder offen? (Pflicht)"),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Wieder öffnen") });
    if (!a || !a.ok || !String(a.text).trim()) return;
    try {
      await fgProblemRepository.wiederOeffnen(p.id, a.text, akteur);
      toast && toast(tt("Wieder offen — die Zuständigen sind benachrichtigt"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span>
        <span className="sec-t">{tt("PROBLEME")} ({zahlOderStrich(offen.length, [FAHRG_PROBLEM_KEY])} {tt("offen")})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder Fall bleibt offen, bis ein Mensch entscheidet — nichts löst sich von selbst auf. Die Klärung wandert in den Verlauf.")}</div><KopfWocheZeile filter={wf} n={probleme.length} von={alleP.length} />
        {/* ============================================================
            04.09.2026, ronde « formatage » — LE CAS ET SA VIE SUR UNE SEULE
            LIGNE. Le jeton de type prenait la largeur de son mot
            (« Sonstiges » 70 px, « Passagier ohne Lösung » 160 px) : les
            textes ne commençaient jamais au même endroit, et l'œil
            redescendait la liste en zigzag. Le chantier et la date suivaient
            la phrase du cas dans le MÊME flux, séparés d'un simple « · » —
            sur un texte de trois lignes, le fait se perdait au milieu du
            récit. Colonne FIXE pour l'état, texte qui replie, méta sur SA
            sous-ligne grise, geste à droite.
            ============================================================ */}
        {probleme.filter((p) => p.status === "offen" || hier.includes(p.id)).map((p) => {
          const fg = fgVon(p.fgId);
          return (
            <Fragment key={p.id}><div className="drow" data-anker="einsatzleiter-fg-fahrer-fehlt" data-id={p.id}>
              <span className="w150 dchip"><span className="wchip red">{tt(TYP_WORT[p.typ] || p.typ)}</span></span>
              <span className="grow">{p.text}
                {fg ? <span className="fns drow-sub">🚗 {fg.baustelle} {tt("am")} {tagDe(fg.datum)}</span> : null}</span>
              {/* BUGS-947 S131-7 : « klären » n avait AUCUN controle de droit,
                  alors que « wieder öffnen » en avait un. Clarifier un cas est
                  une ecriture, et la porte `fgProblemRepository` la refuse deja
                  (torWache) : l ecran ne doit pas offrir un geste qui sera
                  refuse. */}
              {darfIchSchreiben && p.status === "offen" &&
                <button className="linkbtn no-print" data-anker="fg-problem-klaeren" data-id={p.id} onClick={() => klaeren(p)}>✓ {tt("klären")}</button>}
            </div>
            <HierWennNah ursache="fahrzeug" dinge={[{ id: `problem:${p.id}`, name: TYP_WORT[p.typ] || p.text, grund: p.text }]} titel={TYP_WORT[p.typ] || p.text} ort={fg ? fg.baustelle : ""} onErledigt={(r) => { if (r.getan.length) setHier((l) => [...new Set([...l, p.id])]); }} /></Fragment>);
        })}
        {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
        {!offen.length && !hier.length && <div className="empty fg-empty">
          {nichtAllesGeladen(QUELLE.fahrgemeinschaft) ? tt(LUECKE_TEXT) : <><span className="empty-ic" aria-hidden="true">✓</span>
          {tt("Kein offenes Problem.")}</>}</div>}
        {geklaert.length > 0 && <>
          <div className="ln-panel-t" style={{ marginTop: 12 }}>{tt("Geklärt")} ({geklaert.length})</div>
          {/* ============================================================
              04.09.2026, constructeur R6 — LA LISTE QUI N'AVAIT PAS UN SEUL
              BOUTON. L'écran promet, douze lignes plus haut : « Jeder Fall
              bleibt offen, bis ein Mensch entscheidet ». Un cas clarifié trop
              vite — ou qui revient — n'avait aucun chemin de retour (audit
              ENTSCHEIDUNGEN §6.1 : « Problem geklärt · IRRÉVERSIBLE »).
              ============================================================ */}
          {/* 04.09.2026 : l'opacité était posée à la main (0,6) alors que la
              maison a sa graphie nommée pour « rangé, encore lisible » —
              `.drow.dim`. Et le jeton ne portait qu'un « ✓ » de 12 px : la
              colonne d'état changeait de largeur d'une liste à l'autre. */}
          {geklaert.length > 8 && <button className="linkbtn no-print" data-anker="fg-problem-alle-geklaert" onClick={() => setAlleGeklaert((x) => !x)}>{alleGeklaert ? tt("nur die letzten 8 zeigen") : `${tt("alle geklärten Fälle zeigen")} (${geklaert.length})`}</button>}{(alleGeklaert ? geklaert : geklaert.slice(-8)).slice().reverse().map((p) => (
            <div key={p.id} className="drow dim" data-id={geklaertIdAn ? p.id : undefined}>
              <span className="w150 dchip"><span className="wchip green">✓ {tt("Geklärt")}</span></span>
              <span className="grow">{p.text}</span>
              {darfIchSchreiben &&
                <button className="linkbtn no-print" data-anker="fg-problem-wieder-oeffnen" data-id={p.id}
                  title={tt("Der Fall ist doch nicht erledigt — er kommt zurück in die Liste")}
                  onClick={() => wiederOeffnen(p)}>↺ {tt("wieder öffnen")}</button>}
            </div>))}
        </>}
      </div>
    </section>
  );
}
