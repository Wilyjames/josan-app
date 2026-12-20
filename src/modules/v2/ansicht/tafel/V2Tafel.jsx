// ============================================================
//  V2 · ÉCRANS · tafel/V2Tafel.jsx (compte 2, fenêtre C2-ECRAN-TAFEL, lot 24, 19.12.2026) — le TABLEAU DE BORD aux
//  dénominateurs explicites (concept 6.4) et la qualité de chaque valeur sur les deux axes (concept 6.2), sous la Lage.
//   ① les huit indicateurs, dans l'ordre du concept : nom, « Zähler von Nenner · Quote », définition, limite ; une source
//     non lue → « nicht gelesen », jamais 0 ;
//   ② les pourcentages ENSEMBLE, la Dokumentdeckung comprise (6.4 « présenter cette part avec les autres pourcentages ») ;
//   ③ « Wie belastbar ist jeder Wert? » : nature, fraîcheur, porte ou non une décision actuelle, et pourquoi (6.2) ;
//   ④ les sources et leur état ; les seuils posés (aktuell bis 5 Min., veraltet ab 60 Min.).
//  Clés concept:v2_ecran_tafel_1219 ET concept:v2_chiffres_1219 (monté par tafelHost.jsx, depuis V2LageKopf.jsx).
//  Données : datenWahl (concept:v2_echte_daten_1217) — copie de référence 17.2 ou `v2Lage` réel APRÈS le filtre des droits
//  (lageTor.js). Lecture seule : rien n'est écrit, envoyé ni affecté. Aucun nom, aucune ville, aucun montant de paie.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js"; import { datumAnzeige } from "../datumAnzeige.js";   /* I146c : fix:datum_anzeige_1219 (AUS : valeur telle quelle, à l'octet) */
import { V2Stil, NeuMarke, KopieBand } from "../Teile.jsx";
import { datenWahl, v2EchteDatenAn } from "../../anschluss/schalter.js"; import { ohneKopieAn } from "../ohnekopie/schalter.js";   /* C2-SANS-KOPIE (I159) : fix:v2_sans_kopie_1219 + echte_daten AN → lecture cassée = rien lu, jamais la copie ; AUS : à l'octet */
import { v2LageFuerLeser } from "../../anschluss/lageTor.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { useAppStand, heuteIso } from "../../anschluss/QuellenBand.jsx";
import { appStandZeiten } from "../../anschluss/appStand.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../lage/kopie.js";
import { tafelBild, lageGelesenAm } from "./tafelWelt.js";
import { v2Wahrheit06An } from "../../modell/wahrheit06Schalter.js";
import { v2Audit54An } from "../../modell/audit54Tor.js";   /* C2-SEUL-A06-6 : concept:v2_audit54_1219 AUS = écran identique */
import { V2T_CSS } from "./stil.js";
import { tafelQuellenFrischeAn } from "./schalter.js";
import { distinktKlickAn } from "../tafelZusatz/distinktKlick.js";   /* K-CONCEPT-TAFEL T2 : concept:v2_distinkt_klick_1220 AUS = écran identique */
import { reserveSollAn, rahmenTafel } from "../tafelZusatz/rahmenTafel.js";   /* K-CONCEPT-TAFEL T3 : concept:v2_reserve_soll_1220 AUS = rien calculé, écran identique */   /* C2 I148l : fix:v2_tafel_quellen_frische_1219 AUS = écran identique */

const JA = <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const NEIN = <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 4.8v3.6M8 10.8v.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;

function Zeile({ z }) {
  return (
    <li className="v2t-zeile" data-v2t-kz={z.key} data-zustand={z.zustand}>
      <span className="v2e-leise">{tt(z.name)}</span>
      <b>{tt(z.satz)}</b>
      {z.zaehler !== "—" || z.nenner !== "—" ? <span className="v2t-bruch"><span>{tt("Zähler")}: {tt(z.zaehler)}</span><span>{tt("Nenner")}: {tt(z.nenner)}</span></span> : null}
      {z.faellig ? <span className="v2t-bruch" data-v2t-faellig="">{tt("davon fällig")}: {tt(z.faellig)}</span> : null}
      {z.teilteams ? <span className="v2t-bruch"><span>{tt("Teilteams")}: {tt(z.teilteams)}</span><span>{tt("Quelle unbekannt")}: {tt(z.quelleUnbekannt)}</span></span> : null}
      {z.nichtFaellig ? <span className="v2t-bruch">{tt(z.nichtFaellig)}</span> : null}
      {z.zweiPopulationen ? <span className="v2t-bruch" data-v2t-populationen="">{tt(z.zweiPopulationen)}</span> : null}
      <small>{tt(z.definition)}</small>
      <small>{tt(z.grenze)}</small>
    </li>
  );
}

/** K-CONCEPT-TAFEL T2 (concept 6.7 l.460) : heures menacées distinctes ; au clic, chaque service voit SES Einsätze, avec les
 *  MÊMES libellés que l'autre service (aucun id, aucune Baustelle). Rendu seulement si `bild.distinkt` existe (clé AN). */
function DistinktTeil({ d }) {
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

/** K-CONCEPT-TAFEL T3 (concept 8.2 ④ ⑥, 8.3) : réserve, charge induite, effet d'une acquisition, sur les variantes du plan
 *  réel. Rendu seulement si `bild.rahmen` existe (clé AN). Aucun nom, aucun montant. */
function RahmenTeil({ r }) {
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

/** La vue (pure pour les tests : tout arrive par props). */
export function TafelAnsicht({ bild }) {
  const b = bild;
  return (
    <section className="v2e v2t" aria-label={tt("Kennzahlen mit Nennern")} data-anker="v2.lage.tafel">
      <V2Stil /><style>{V2T_CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Kennzahlen · Zähler und Nenner")}</p>
        <p className="v2e-leise" data-v2t-stand="">{tt("Stand")}: {tt(datumAnzeige(b.stand))} · {tt("Umfang")}: {tt(b.umfang)}</p>
        {b.kopie ? <KopieBand /> : null}
        <details data-v2t-detail="">{/* C2-MAQUETTE : Lage = une phrase, une valeur, une action ; le détail REPLIÉ sous le chiffre */}
        <summary>{tt("Alle acht Kennzahlen mit Zähler und Nenner")}</summary>

        <h3>{tt("Alle acht Kennzahlen")}</h3>
        <ul className="v2t-liste" data-v2t-alle="">{b.zeilen.map((z) => <Zeile key={z.key} z={z} />)}</ul>

        <h3>{tt("Prozentwerte zusammen")}</h3>
        <p className="v2e-leise">{tt("Die Dokumentdeckung steht immer neben den anderen Prozentwerten.")}</p>
        <ul className="v2t-liste" data-v2t-prozente="">{b.prozente.map((z) => (
          <li key={z.key} className="v2t-zeile" data-v2t-prozent={z.key} data-zustand={z.zustand}><span className="v2e-leise">{tt(z.name)}</span><b>{tt(z.quote)}</b><small>{tt(z.zaehler)} {tt("von")} {tt(z.nenner)}</small></li>))}</ul>
        {b.gleicherUmfang ? <p className="v2e-leise" data-v2t-umfang={b.gleicherUmfang.vergleichbar ? "gleich" : "nicht"}>{tt(b.gleicherUmfang.text)}</p> : null}

        {b.distinkt ? <DistinktTeil d={b.distinkt} /> : null}
        {b.rahmen ? <RahmenTeil r={b.rahmen} /> : null}

        <h3>{tt("Wie belastbar ist jeder Wert?")}</h3>
        <div data-v2t-achsen="">{b.achsen.map((a) => (
          <div key={a.key} className="v2t-achse" data-v2t-achse={a.key} data-traegt={a.traegt ? "ja" : "nein"}>
            <span><b>{tt(a.name)}</b> · {tt(a.text)}</span>
            <span className="v2t-urteil">{a.traegt ? JA : NEIN}{tt(a.traegt ? "trägt eine Entscheidung" : "trägt keine Entscheidung")}</span>
            {a.grund ? <small>{tt(a.grund)}</small> : null}
          </div>))}</div>
        <p className="v2e-leise" data-v2t-tragfaehig={b.tragfaehig.traegt ? "ja" : "nein"}>{tt(b.tragfaehig.traegt ? "Alle Prozentwerte tragen eine aktuelle Entscheidung." : "Nicht alle Prozentwerte tragen eine aktuelle Entscheidung.")}</p>

        <h3>{tt("Quellen")}</h3>
        <div className="v2e-quellen" data-v2t-quellen="">{b.quellen.length ? b.quellen.map((q) => <span key={q.k} className="v2e-chip" data-gelesen={q.frische === "frisch" ? "ja" : "nein"}>{tt(q.k)}: {tt(q.text)}</span>) : <span className="v2e-leise">{tt("nicht gelesen")}</span>}</div>
        <p className="v2e-leise" data-v2t-schwellen="">{tt("aktuell bis")} {b.schwellen.frischMin} {tt("Min.")} · {tt("veraltet ab")} {b.schwellen.veraltetMin} {tt("Min.")} · {tt("ein veralteter Wert bleibt Geschichte und trägt keine aktuelle Entscheidung")}</p>
        </details>
      </div>
    </section>
  );
}

/** Monté par tafelHost.jsx (clés AN). La source : la même que la Lage (copie 17.2 ou réel filtré par les droits). */
export function V2Tafel() {
  const stand = useAppStand();
  const an = v2EchteDatenAn();
  const leser = useLeser();
  // C2-RELECTURE-ECRANS : l'horloge avance (une minute) et l'heure de lecture vient du relais — une valeur lue il y a
  // plus de 60 Min. devient « veraltet » et ne porte plus de décision (6.2). Copie : instant fixe, aucune minuterie.
  const [uhr, setUhr] = useState(() => Math.floor(Date.now() / 60000));
  useEffect(() => {
    if (!an) return undefined;
    const t = setInterval(() => setUhr(Math.floor(Date.now() / 60000)), 60000);
    return () => clearInterval(t);
  }, [an]);
  const basis = useMemo(() => datenWahl({
    an: () => an,
    fiktiv: () => (an && ohneKopieAn() ? { verdikte: [], kopie: false, stand: null, quellen: {}, gelesenAm: null } : { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} }),
    echt: () => { const l = v2LageFuerLeser(stand, { heute: heuteIso(), leser });
      return { verdikte: l.verdikte, kopie: false, stand: l.kopf ? l.kopf.datum : null, quellen: l.quellen || {}, gelesenAm: lageGelesenAm(appStandZeiten()), zeiten: appStandZeiten() }; },
  }).daten || { verdikte: [], kopie: false, stand: null, quellen: {}, gelesenAm: null }, [an, stand, leser]);   /* I160b : echte_daten AN non lue → datenWahl rend null (HOTFIX7 2f742e3f78) : Tafel vide « nicht gelesen », jamais la copie ni un plantage ; AUS : la copie, inchangée */
  const quelle = useMemo(() => (basis && !basis.kopie ? { ...basis, jetzt: uhr } : basis), [basis, uhr]);
  const luecke = v2Wahrheit06An();
  const umfang54 = v2Audit54An();
  const quellenFrische = tafelQuellenFrischeAn();
  const klick = distinktKlickAn();
  const bild = useMemo(() => tafelBild(quelle, { ...(umfang54 ? { luecke, umfang54 } : { luecke }), ...(quellenFrische ? { quellenFrische } : {}), ...(klick ? { klick } : {}) }), [quelle, luecke, umfang54, quellenFrische, klick]);
  const rahmenAn = reserveSollAn();
  const darfPlan = !!(leser && leser.darf && leser.darf.plan === true);
  const rahmen = useMemo(() => (rahmenAn && darfPlan ? rahmenTafel(an ? stand : null, { heute: heuteIso() }) : null), [rahmenAn, darfPlan, an, stand]);
  return <TafelAnsicht bild={rahmen ? { ...bild, rahmen } : bild} />;
}
