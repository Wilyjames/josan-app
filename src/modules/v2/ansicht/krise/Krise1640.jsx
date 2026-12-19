// ============================================================
//  V2 · KRISE COMPLÈTE · Krise1640.jsx (plan 1217, V2-TERRAIN LOT 4 / Lot D-1, concept 9.6 et 10.3) — l'écran de 16:40 :
//  « A und B bleiben geschützt … », P1 revu (48 Std., 480 €, +160 €, +15 €), la Freigabe dépassée, Schon erreicht / Offen /
//  Rückzug jetzt, le double coût (depuis la première décision ET encore évitable, selon les frais de sortie) et les quatre
//  commandes. Chaque commande se prépare SUR LA COPIE : rien n'est réservé, demandé ni envoyé (bandeau « Simulation »).
//  Clé concept:v2_krise_voll_1218 : `kriseVollDazu(el)` rend `el` LUI-MÊME quand elle est AUS.
// ============================================================
import { useMemo, useState } from "react";
import { tt as ttRoh } from "../../../../i18n.js"; import { euroAn, euroText, euroSigniert, euroImText } from "../euro1219.js"; const tt = (s, ...r) => euroImText(ttRoh(s, ...r));   /* fix:n91_euro_1219 : AUS = ttRoh à l'octet */
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { OPTIONEN } from "../kriseWelt.js";
import { bild1640, STORNO } from "./uebung.js"; import { titelInWorten } from "./sprache.js";   /* fenêtre C lot LANGUE : le titre en mots (clé de l'écran) */
import { kriseVollAn } from "./schalter.js"; import { kriseEchtDazu } from "../kriseEcht/kriseEchtHost.jsx";   /* K-KRISE-ECHT : concept:v2_krise_echt_1219 (AUS : l'élément lui-même, rien chargé) */
import { V2K_CSS, V2K_ZEIT_CSS } from "./stil.js";
import { KriseChronik } from "./KriseChronik.jsx";
import { KriseBelastung } from "./KriseBelastung.jsx"; import { Krise1640OhneGeld } from "../zwilling/kriseFinition.jsx"; import { bild1640Finition, betragVerborgen } from "../zwilling/kriseFinition.js";   /* fenêtre P lot P-B (AUS : à l'octet) */

const NAME = Object.fromEntries(OPTIONEN.map((o) => [o.id, o.text]));
const name = (id) => NAME[id] || id;
const eur = (n) => (n == null ? null : euroAn() ? euroText(n) : `${Number(n).toLocaleString("de-DE")} €`);   /* fix:n91_euro_1219 : AN « 480,00 € », AUS comme avant */
const signiert = (n) => (n == null ? null : euroAn() ? euroSigniert(n) : `${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleString("de-DE")} €`);
const Ng = () => <span className="v2e-ng">{tt("nicht gemessen")}</span>;
const Wert = ({ n, s = false }) => (n == null ? <Ng /> : <b>{s ? signiert(n) : eur(n)}</b>);

export const BEFEHLE = Object.freeze([
  { id: "kosten", text: "Kosten prüfen" },
  { id: "freigabe", text: "Freigabe anfragen" },
  { id: "p2", text: "P2 neu prüfen" },
  { id: "rueckzug", text: "Rückzug vorbereiten" },
]);

function Befehl({ id, d }) {
  const b = d.bild;
  if (id === "kosten") return (
    <div className="v2e-stapel" data-befehl="kosten">
      {d.dossier.posten.map((p) => {
        const neu = p.id === d.angebot.option ? d.angebot.jetzt : p.betrag;
        return <div key={p.id} className="v2e-vgl-zeile"><span>{tt(name(p.id))}</span><span><b>{eur(neu)}</b>{neu !== p.betrag ? <> · {tt("vorher")} {eur(p.betrag)} ({signiert(neu - p.betrag)})</> : null}</span></div>;
      })}
      <div className="v2e-vgl-zeile"><span>{tt("Ohne C (P0)")}</span><b>{eur(d.dossier.referenz.reduce((n, p) => n + p.betrag, 0))}</b></div>
      <p className="v2e-leise">{tt("Storno des Mietwagens: beim Vermieter prüfen. Bis dahin bleibt der Rückzug „ab“ dem Betrag ohne C.")}</p>
    </div>
  );
  if (id === "freigabe") return (
    <div className="v2e-stapel" data-befehl="freigabe">
      <p>{tt(`Freigabe bisher ${eur(b.mandat.betrag)} · neuer Plan ${eur(d.p1.kosten)} · ${eur(b.mandat.um)} darüber.`)}</p>
      <p className="v2e-leise">{tt(`Was schon erreicht ist, bleibt: ${b.bereitsErhalten.map(name).join(", ")}. Die ${eur(d.p1.kosten)} sind eine geänderte Prognose, keine Rechnung.`)}</p>
      <p className="v2e-leise" role="status" data-kopie-geste="">{tt("Auf der Kopie vorbereitet: keine Anfrage wird gesendet, niemand wird benachrichtigt.")}</p>
    </div>
  );
  if (id === "p2") return d.p2 ? (
    <div className="v2e-stapel" data-befehl="p2">
      <div className="v2e-vgl-zeile"><span>{tt("P2 · C annehmen, andere Verstärkung")}</span><b>{eur(d.p2.kosten)}</b></div>
      <div className="v2e-vgl-zeile"><span>{tt("gegenüber P1 neu")}</span><b>{signiert(d.p2.kosten - d.p1.kosten)}</b></div>
      <p className="v2e-leise">{tt(`Mit ${d.p2.optionen.map(name).join(", ")}, bei unveränderten Angeboten — nur, wenn der Wechsel der Verstärkung ohne Kosten möglich bleibt.`)}</p>
    </div>
  ) : <p className="v2e-leise" data-befehl="p2">{tt("P2 ist mit den verfügbaren Optionen nicht anwendbar.")}</p>;
  return (
    <div className="v2e-stapel" data-befehl="rueckzug">
      <p>{tt(`Bleiben: ${d.rueckzug.erhalten.join(" und ")}. Frei für andere Aufgaben: ${d.rueckzug.freigegeben.filter((x) => !x.startsWith("bett:")).join(", ")}.`)}</p>
      {d.rueckzug.bereitsAusgegeben.map((a) => <p key={a.ressourceId} className="v2e-leise">{tt(a.text)}</p>)}
      <p className="v2e-leise" role="status" data-kopie-geste="">{tt("Auf der Kopie vorbereitet: nichts wird storniert, niemand wird benachrichtigt.")}</p>
    </div>
  );
}

export function Krise1640({ start = "unbekannt" } = {}) {
  const [hyp, setHyp] = useState(start);
  const [befehl, setBefehl] = useState(null);
  const d = useMemo(() => bild1640Finition(titelInWorten(bild1640({ hypothese: hyp }))), [hyp]);
  if (!d) return null;
  const b = d.bild;
  const v = d.varianten.find((x) => x.id === d.hypothese);
  return (
    <section className="v2e" aria-label={tt("Entscheidung um 16:40")} data-anker="v2.krise.1640">
      <V2Stil /><style>{V2K_CSS + V2K_ZEIT_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt(`Szenarien · auf einer Kopie · ${d.zeit}`)}</p>
        <h2 data-titel="">{tt(b.titel)}</h2>
        <p className="v2e-kopie" role="note">{tt("Simulation · keine Änderungen am Einsatzplan")}</p>
        <p className="v2e-leise" data-preisquelle="">{tt(d.preisquelle)}</p>
      </div>
      <div className="v2e-karte" data-anker="v2.krise.1640.plan">
        <h3>{tt("P1 neu")}</h3>
        <div className="v2e-vgl-zeile"><span>{tt("Std. möglich, wenn bestätigt")}</span><b>{tt(`${Math.round(d.p1.stunden / 60)} Std.`)}</b></div>
        <div className="v2e-vgl-zeile"><span>{tt("Modellierte Mehrkosten")}</span><Wert n={d.p1.kosten} /></div>
        <div className="v2e-vgl-zeile"><span>{tt("gegenüber dem Plan ohne C")}</span><Wert n={d.p1.gegenOhneC} s /></div>
        <div className="v2e-vgl-zeile"><span>{tt("gegenüber der ersten Entscheidung")}</span><Wert n={d.p1.erhoehung} s /></div>
        <p className="v2e-leise">{tt(`Bett C: ${eur(d.angebot.jetzt)} statt ${eur(d.angebot.vorher)} (${signiert(d.angebot.plus)}).`)}{b.mandat && b.mandat.neueFreigabeNoetig ? <> <b>{tt(`Freigabe ${eur(b.mandat.betrag)} um ${eur(b.mandat.um)} überschritten: vor jedem weiteren Schritt neu freigeben.`)}</b></> : null}</p>
      </div>
      <div className="v2k-drei">
        <div className="v2e-karte" data-spalte="erreicht"><h3>{tt("Schon erreicht")}</h3><ul>{b.bereitsErhalten.map((id) => <li key={id}>{tt(name(id))}</li>)}</ul></div>
        <div className="v2e-karte" data-spalte="offen"><h3>{tt("Offen")}</h3><ul>{b.zuTun.map((id) => <li key={id}>{tt(name(id))}</li>)}{b.mandat && b.mandat.neueFreigabeNoetig ? <li>{tt("neue Freigabe")}</li> : null}</ul></div>
        <div className="v2e-karte" data-spalte="rueckzug"><h3>{tt("Rückzug jetzt")}</h3><p>{tt(b.rueckzugJetzt.text)}</p></div>
      </div>
      <div className="v2e-karte" data-anker="v2.krise.1640.doppelt">
        <h3>{tt("Was kostet es, was ist noch vermeidbar?")}</h3>
        <div className="v2e-wahl" role="group" aria-label={tt("Storno des Mietwagens")}>
          {Object.entries(STORNO).map(([k, s]) => <button key={k} type="button" aria-pressed={d.hypothese === k} data-storno={k} onClick={() => setHyp(k)}>{tt(s.text)}</button>)}
        </div>
        <div className="v2e-vgl-zeile"><span>{tt("Seit der ersten Entscheidung (P1 gegen den Plan ohne C)")}</span><Wert n={d.p1.gegenOhneC} s /></div>
        <div className="v2e-vgl-zeile"><span>{tt("Rückzug jetzt (A + B)")}</span><Wert n={v.rueckzug} /></div>
        <div className="v2e-vgl-zeile"><span>{tt("Jetzt noch vermeidbar")}</span><Wert n={v.vermeidbar} /></div>
      </div>
      <div className="v2e-karte v2e-neu" data-anker="v2.krise.1640.befehle">
        <NeuMarke />
        <h3>{tt("Befehle")}</h3>
        <div className="v2e-reihe">
          {BEFEHLE.map((x) => <button key={x.id} type="button" className="v2e-knopf" aria-expanded={befehl === x.id} data-geste={`v2-krise-${x.id}`} onClick={() => setBefehl(befehl === x.id ? null : x.id)}>{tt(x.text)}</button>)}
        </div>
        {befehl ? <div className="v2k-befehl"><Befehl id={befehl} d={d} /></div> : null}
      </div>
      <KriseChronik start={6} />
      <KriseBelastung />
    </section>
  );
}

/** Le relais de l'écran Krise : clé AUS → `el` lui-même ; AN → l'écran de 16:40 sous la copie d'aujourd'hui. */
export function kriseVollDazu(el) {
  if (!kriseVollAn()) return kriseEchtDazu(el);   /* K-KRISE-ECHT : le dossier réel, indépendant de l'exercice (qui reste éteint) */
  return kriseEchtDazu(<>{el}{betragVerborgen() ? <Krise1640OhneGeld /> : <Krise1640 />}</>);   /* RECETTE 19.12 (b) : sans € hors profil Geld dès fix:v2_geld_sicht_1218 */
}
