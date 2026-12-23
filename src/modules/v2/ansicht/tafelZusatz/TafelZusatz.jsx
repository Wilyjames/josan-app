// ============================================================
//  V2 · ÉCRANS · tafelZusatz/TafelZusatz.jsx (compte 3, K-CONCEPT-TAFEL, 20.12.2026) — les ajouts du concept à la Tafel,
//  chacun derrière SA clé AUS, branchés dans tafel/V2Tafel.jsx par des lignes COMPLÉTÉES seulement (banc datum-anzeige-1219 :
//  aucune ligne ajoutée à l'hôte) :
//   · T2 concept:v2_distinkt_klick_1220 (concept 6.7 l.460) : heures menacées distinctes, et au clic les mêmes Einsätze
//     pour chaque service (distinktKlick.js) ;
//   · T3 concept:v2_reserve_soll_1220 (concept 8.2 ④ ⑥, 8.3) : réserve, charge induite, effet d'une acquisition sur le plan
//     réel (rahmenTafel.js) ; seulement avec le droit « plan » (sicht.js) ;
//   · T5 concept:v2_gewinn_marginal_1220 (concept 6.3, l.212, l.402, l.404-413) : gain marginal avec et sans chaque mesure,
//     pertes déplacées, lendemain, et gain combiné avec la dernière condition (gewinnTafel.js) ; droit « plan ».
//   · lot messwert-art concept:v2_messwert_art_1220 (concept 6.2, l.388-394) : la nature de chaque valeur — gemessen, geschätzt (≈,
//     Methode, Intervall), Prognose, simuliert, unbekannt (artTafel.js, messwertVoll62) ; données réelles seulement.
//  Données réelles seulement : sur la copie 17.2 (echte_daten AUS), rien n'est calculé ni rendu.
//  Toutes les clés AUS : `useTafelZusatz` rend null (bild inchangé) et `ZusatzTeile` rend null → écran identique à l'octet.
// ============================================================
import { useMemo } from "react"; import { useSpaeter } from "../../../../hooks/useSpaeter1223.js";   // perf:app_tempo_1223 : chaque gros calcul dans sa propre tâche (AUS : tout de suite)
import { tt } from "../../../../i18n.js";
import { distinktKlickAn, distinktKlick } from "./distinktKlick.js";
import { reserveSollAn, rahmenTafel } from "./rahmenTafel.js";
import { gewinnMarginalAn, gewinnTafel } from "./gewinnTafel.js";
import { heuteIso } from "../../anschluss/QuellenBand.jsx";
import { messwertArtAn, artTafel } from "./artTafel.js";
import { useLageFuerTafel } from "../tafelBestaetigung1221/relais.js";   // C2-NICHT-GELESEN P2 (fix:v2_tafel_bestaetigung_lage_1221 AUS : null)
import { bestaetigungTafelBild } from "../tafelBestaetigung1221/bestaetigungLage1221.js"; import { useVerlustQuelle, verlustTafelBild } from "../tafelVerlust1221/verlustQuelle1221.js"; import { useNachweisQuelle } from "../tafelNachweis1221/nachweisQuelle1221.js";   // C2-NICHT-GELESEN P8b (fix:v2_tafel_verlust_quelle_1221 AUS : la même source)

/** Le hook de l'hôte : les champs ajoutés à `bild`, ou null si aucune clé n'est AN. */
export function useTafelZusatz({ quelle, stand, an, leser }) {
  const klick = distinktKlickAn();
  const distinkt = useMemo(() => (klick && quelle && !quelle.kopie ? distinktKlick(quelle.verdikte) : null), [klick, quelle]);
  const darfPlan = !!(leser && leser.darf && leser.darf.plan === true);
  const rahmenAn = reserveSollAn(), standR = useSpaeter(stand, 0), standG = useSpaeter(stand, 1);
  const rahmen = useMemo(() => (rahmenAn && darfPlan && an ? rahmenTafel(standR, { heute: heuteIso() }) : null), [rahmenAn, darfPlan, an, standR]);
  const gewinnAn = gewinnMarginalAn();
  const gewinn = useMemo(() => (gewinnAn && darfPlan && an ? gewinnTafel(standG, { heute: heuteIso() }) : null), [gewinnAn, darfPlan, an, standG]);
  const art = messwertArtAn() && !!quelle && !quelle.kopie;
  const lageP2 = useLageFuerTafel();   // C2-NICHT-GELESEN P2 : « Bestätigung des Plans » lue sur les Schichten de la Lage (AUS : null)
  const quelleV = useNachweisQuelle(useVerlustQuelle(quelle, darfPlan, stand), darfPlan); const bestaetigung = useMemo(() => bestaetigungTafelBild(quelleV, lageP2) || verlustTafelBild(quelleV), [quelleV, lageP2]);   // recalculée dès que la Lage change
  const rest = distinkt || rahmen || gewinn || art ? { ...(distinkt ? { distinkt } : {}), ...(rahmen ? { rahmen } : {}), ...(gewinn ? { gewinn } : {}), ...(art ? { artAn: true } : {}) } : null;
  return bestaetigung ? { ...bestaetigung, ...(rest || {}) } : rest;
}

/** T2 (concept 6.7 l.460) : au clic, chaque service voit SES Einsätze, avec les MÊMES libellés que l'autre service. */
export function DistinktTeil({ d }) {
  return (
    <div data-v2t-distinkt={d.gelesen ? "gelesen" : "nicht"}>
      <h3>{tt("Bedrohte Stunden, jede nur einmal")}</h3>
      <p><b>{tt(d.text)}</b></p>
      {d.niveau ? <p className="v2e-leise">{tt(d.niveau)}</p> : null}
      {d.dienste.length ? <ul className="v2t-liste" data-v2t-dienste="">{d.dienste.map((x) => (
        <li key={x.dienst} className="v2t-zeile" data-v2t-dienst={x.dienst}>
          <details><summary>{tt(x.dienst)} · {tt(x.ursache)} · {tt(x.stunden)} · {x.einsaetze.length} {tt(x.einsaetze.length === 1 ? "Einsatz" : "Einsätze")}</summary>
            <ul className="v2t-bruch">{x.einsaetze.map((e) => <li key={e}>{tt(e)}</li>)}</ul></details>
        </li>))}</ul> : null}
      {d.gemeinsam.length ? <p className="v2e-leise" data-v2t-gemeinsam="">{tt("Dieselben Einsätze für mehrere Dienste")}: {d.gemeinsam.map((e) => tt(e)).join(" · ")}</p> : null}
      {d.nichtGeprueft.length ? <p className="v2e-leise" data-v2t-nicht-geprueft="">{tt("nicht geprüft")}: {d.nichtGeprueft.map((e) => tt(e)).join(", ")}</p> : null}
    </div>
  );
}

/** T3 (concept 8.2 ④ ⑥, 8.3) : réserve, charge induite, effet d'une acquisition. Aucun nom, aucun montant. */
export function RahmenTeil({ r }) {
  if (!r.gelesen) return <div data-v2t-rahmen="nicht"><h3>{tt("Reserve, Änderungslast, Anschaffung")}</h3><p className="v2e-leise">{tt(r.grund)}</p></div>;
  return (
    <div data-v2t-rahmen="gelesen">
      <h3>{tt("Reserve, Änderungslast, Anschaffung")}</h3>
      <p className="v2e-leise">{tt("Varianten des gelesenen Plans")}: {r.stand.kaesten} {tt(r.stand.kaesten === 1 ? "Einsatz" : "Einsätze")}, {r.stand.offen} {tt("offen")}</p>
      <p className="v2e-leise" data-v2t-vorgabe="">{tt(r.vorgabe)}</p>
      <ul className="v2t-liste" data-v2t-reserve="">{r.reserve.map((z) => <li key={z.titel} className="v2t-zeile" data-unter-soll={z.unterSoll ? "ja" : "nein"}><span>{tt(z.text)}</span></li>)}</ul>
      <p className="v2e-leise">{tt(r.reserveHinweis)}</p>
      <ul className="v2t-liste" data-v2t-last="">{r.last.map((z) => <li key={z.titel} className="v2t-zeile"><span>{tt(z.text)}</span></li>)}</ul>
      {r.erwerb.length ? <ul className="v2t-liste" data-v2t-erwerb="">{r.erwerb.map((z) => <li key={z.text} className="v2t-zeile"><span>{tt(z.text)}</span></li>)}</ul> : <p className="v2e-leise" data-v2t-erwerb="">{tt(r.erwerbText)}</p>}
    </div>
  );
}

/** T5 (concept 6.3) : gain marginal avec et sans chaque mesure (pertes déplacées, réserve, lendemain) et gain combiné avec la
 *  dernière condition à lever. Sites « Ort n » ; aucun nom, aucun montant. */
export function GewinnTeil({ g }) {
  if (!g.gelesen) return <div data-v2t-gewinn="nicht"><h3>{tt("Gewinn je Maßnahme, neu gerechnet")}</h3><p className="v2e-leise">{tt(g.grund)}</p></div>;
  return (
    <div data-v2t-gewinn="gelesen">
      <h3>{tt("Gewinn je Maßnahme, neu gerechnet")}</h3>
      <p className="v2e-leise">{tt(g.fenster)}</p>
      <p className="v2e-leise" data-v2t-ohne="">{tt(g.ohne)}</p>
      {g.massnahmen.length ? <ul className="v2t-liste" data-v2t-massnahmen="">{g.massnahmen.map((m) => (
        <li key={m.label} className="v2t-zeile" data-verworfen={m.verworfen ? "ja" : "nein"}><span>{tt(m.text)}</span>
          {m.verlagert.length ? <small>{tt("verlagerte Verluste")}: {m.verlagert.map((x) => tt(x)).join(", ")}</small> : null}</li>))}</ul> : null}
      <p data-v2t-kombi={g.kombi.empfehlung}><b>{tt(g.kombi.text)}</b></p>
      {g.kombi.letzte.length ? <ul className="v2t-bruch" data-v2t-letzte="">{g.kombi.letzte.map((x) => <li key={x}>{tt(x)}</li>)}</ul> : null}
    </div>
  );
}

/** Lot messwert-art (concept 6.2) : la nature de chaque valeur — Gemessen / Geschätzt ≈ / Prognose / Simuliert / Unbekannt — avec ce
 *  que la nature exige ; ce qui manque est dit (« nicht gelesen »), jamais 0. */
export function ArtTeil({ b }) {
  const a = artTafel(b);
  return (
    <div data-v2t-art="">
      <h3>{tt("Art jedes Werts")}</h3>
      {a.zeilen.length ? <ul className="v2t-liste" data-v2t-arten="">{a.zeilen.map((z) => (
        <li key={z.key} className="v2t-zeile" data-v2t-art-zeile={z.key} data-art={z.art}><span className="v2e-leise">{tt(z.name)}</span><b>{tt(z.wort)}</b><small>{tt(z.text)}</small></li>))}</ul> : <p className="v2e-leise">{tt("nicht gelesen")}</p>}
    </div>
  );
}

/** Rendu dans TafelAnsicht : rien si `bild` ne porte aucun champ ajouté (clés AUS). */
export function ZusatzTeile({ b }) {
  if (!b || (!b.distinkt && !b.rahmen && !b.gewinn && !b.artAn)) return null;
  return <>{b.distinkt ? <DistinktTeil d={b.distinkt} /> : null}{b.rahmen ? <RahmenTeil r={b.rahmen} /> : null}{b.gewinn ? <GewinnTeil g={b.gewinn} /> : null}{b.artAn ? <ArtTeil b={b} /> : null}</>;
}
