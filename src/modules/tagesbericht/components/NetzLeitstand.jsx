// ============================================================
//  NETZ — « LEITSTAND DES NETZES » (concept Josan-Netz §9, Q-V ; M9 01.12, lot C ; clé client zwilling:leitstand_1201).
//  Une section de l'onglet Abläufe : le réseau vivant (vert / orange / rouge), les blocages à cinq niveaux (Schritt,
//  Ablauf, Funktion, Abteilung, Betrieb), les quatre motifs nommés, les mesures (90 jours) et le détail d'un Ablauf en un
//  clic (bouton tb-knopf, aria-expanded). Le SERVEUR filtre (netz_leitstand) : l'écran montre ce qu'il reçoit.
//  Une lecture refusée ou en erreur (55000 clé serveur éteinte, 42501, réseau) ne montre RIEN et n'écrit rien.
//  Textes en allemand, texte brut, aucun lien, aucun nom de personne. Styles : les classes des cartes Abläufe (la feuille
//  du module est gelée) et, en local, la couleur de la bordure (jetons --st-ok / --st-warn / --st-gefahr).
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { netzRepository as REPO } from "../netzVorschlaege.js";
import { leitstandSicht } from "../netzLeitstand.js"; import { leitstandTitel, leitstandVerteilung } from "../meineSchritteV2.js";   // REPRISE 15.12 hotfix:meine_schritte_v2_1215 (H3 ; AUS : « Abteilungen », rien de plus)
import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { duSatz } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */

/** N1 (13.12) : clé serveur éteinte (55000) ou pas le droit (42501) = rien à montrer ; toute autre panne (réseau,
 *  serveur) = « nicht gelesen », jamais un panneau qui disparaît en silence ni un réseau « vide ». */
export const leitstandStill = (r) => !!r && (r.code === "55000" || r.code === "42501");
const NICHT_GELESEN = "Der Leitstand konnte nicht gelesen werden — die Anzeige ist nicht aktuell.";

const RAND = Object.freeze({
  gruen: { borderInlineStartColor: "var(--st-ok)" },
  orange: { borderInlineStartColor: "var(--st-warn)" },
  rot: { borderInlineStartColor: "var(--st-gefahr)" },
});

/** @param {{ modelle?: object[], funktionen?: object[], repo?: object, start?: object | null }} props
 *  `start` : la réponse d'ouverture (bancs, rendu serveur) ; sans elle, lue au montage. */
export default function NetzLeitstand({ modelle = [], funktionen = [], repo = REPO, start = null } = {}) {
  const [roh, setRoh] = useState(() => (start && typeof start === "object" ? start : null));
  const [offen, setOffen] = useState(() => new Set());
  const [fehler, setFehler] = useState(false);
  const laden = useCallback(async () => {
    if (!repo || typeof repo.leitstand !== "function") return;
    const r = await Promise.resolve().then(() => repo.leitstand()).catch(() => ({ fehler: NICHT_GELESEN, code: null }));
    if (istFehler(r) || !r || typeof r !== "object") {
      if (leitstandStill(r)) { setRoh(null); setFehler(false); } else setFehler(true);   // panne : la dernière lecture reste, marquée « nicht gelesen »
      return;
    }
    setFehler(false); setRoh(r);
  }, [repo]);
  const tabRunde = useTabellenRunde(/^netz_|^tagesbericht_netz/); useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [laden, start, tabRunde]);

  const sicht = leitstandSicht(roh, { modelle, funktionen });
  if (!sicht) {
    if (!fehler) return null;
    return (
      <section className="tb-ablauf" aria-label={tt("Leitstand des Netzes")} data-anker="tagesbericht.netz.leitstand">
        <div className="tb-ablauf-kopf"><h3>{tt("Leitstand des Netzes")}</h3></div>
        <LeseFehlerHinweis fehler onErneut={laden} text={tt(NICHT_GELESEN)} className="tb-hinweis" />
      </section>);
  }
  const umschalten = (k) => setOffen((alt) => { const n = new Set(alt); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const zeile = (x) => <li key={x.key} className="tb-ablauf-schritt" style={RAND[x.farbe] || undefined} data-farbe={x.farbe || undefined}>{x.text}</li>;

  return (
    <section className="tb-ablauf" aria-label={tt("Leitstand des Netzes")} data-anker="tagesbericht.netz.leitstand">
      <div className="tb-ablauf-kopf"><h3>{tt("Leitstand des Netzes")}</h3>
        <button type="button" className="tb-knopf" onClick={laden}>{tt("Neu laden")}</button></div>
      <p className="tb-hinweis">{tt(sicht.profil)}{sicht.stichtag ? ` ${tt("Stand")}: ${sicht.stichtag}.` : ""}</p>
      {fehler ? <LeseFehlerHinweis fehler onErneut={laden} text={tt(NICHT_GELESEN)} className="tb-hinweis" /> : null}
      {!sicht.gelesen ? <p className="tb-fehler" role="alert">{tt("Abläufe oder Aufgaben konnten nicht gelesen werden — der Stand ist unvollständig.")}</p> : null}
      <p className="tb-hinweis" data-anker="tagesbericht.netz.leitstand.netz">{tt("Netz")}: {sicht.netz}</p>
      <p className="tb-hinweis" data-anker="tagesbericht.netz.leitstand.gruende">{tt("Gründe")}: {sicht.gruende}</p>
      <p className="tb-hinweis">{tt("Betrieb")}: {sicht.betrieb}</p>

      {sicht.abteilungen.length ? <><div className="tb-ablauf-name">{tt(leitstandTitel("Abteilungen"))}</div>
        <ul className="tb-ablauf-schritte">{sicht.abteilungen.map(zeile)}</ul></> : null}{leitstandVerteilung() ? <><div className="tb-ablauf-name">{tt("Schritte je Profil (Verteilung v2)")}</div><ul className="tb-ablauf-schritte" data-anker="tagesbericht.netz.leitstand.verteilung">{leitstandVerteilung().map(zeile)}</ul></> : null}
      {sicht.funktionen.length ? <><div className="tb-ablauf-name">{tt("Funktionen")}</div>
        <ul className="tb-ablauf-schritte">{sicht.funktionen.map(zeile)}</ul></> : null}
      {sicht.ablaeufe.length ? <><div className="tb-ablauf-name">{tt("Abläufe")}</div>
        <ul className="tb-ablauf-schritte">{sicht.ablaeufe.map((a) => (
          <li key={a.key} className="tb-ablauf-schritt" style={RAND[a.farbe]} data-farbe={a.farbe} data-ablauf={a.key}>
            <div className="tb-ablauf-titel">{a.text}{" "}
              <button type="button" className="tb-knopf" aria-expanded={offen.has(a.key)} onClick={() => umschalten(a.key)}>{tt("Details")}</button></div>
            {offen.has(a.key) ? (
              <ul className="tb-ablauf-schritte">
                {a.schritte.map((x) => <li key={x.key} className="tb-ablauf-name">{x.text}</li>)}
                {a.laeufe.map((l) => (
                  <li key={l.dossier} className="tb-ablauf-schritt" style={RAND[l.farbe]} data-farbe={l.farbe} data-dossier={l.dossier}>
                    {l.text} · {tt(l.grund)}{l.frist ? ` · ${tt("Frist")} ${l.frist}` : ""}</li>))}
              </ul>) : null}
          </li>))}</ul></> : <p className="tb-hinweis">{tt(duSatz("Kein Ablauf läuft in Ihrem Teil des Netzes."))}</p>}

      <div className="tb-ablauf-name">{tt("Kennzahlen")} ({sicht.fensterTage} {tt("Tage")})</div>
      <p className="tb-hinweis">{tt("In der Frist erledigt")}: {sicht.imSoll} · {tt("Vorschläge des Netzes")}: {sicht.signale}</p>
      {sicht.engpaesse.length ? <><div className="tb-ablauf-name">{tt("Engpässe")}</div>
        <ul className="tb-ablauf-schritte">{sicht.engpaesse.map((x) => <li key={x.key} className="tb-ablauf-schritt" style={RAND.rot}>{x.text}</li>)}</ul></> : null}
      {sicht.dauerFunktion.length ? <><div className="tb-ablauf-name">{tt("Dauer je Funktion")}</div>
        <ul className="tb-ablauf-schritte">{sicht.dauerFunktion.map((x) => <li key={x.key} className="tb-ablauf-schritt">{x.text}</li>)}</ul></> : null}
      {sicht.dauerSchritt.length ? <><div className="tb-ablauf-name">{tt("Dauer je Schritt")}</div>
        <ul className="tb-ablauf-schritte">{sicht.dauerSchritt.map((x) => <li key={x.key} className="tb-ablauf-schritt">{x.text}</li>)}</ul></> : null}
    </section>
  );
}
