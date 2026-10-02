// ============================================================
//  TUTORIAL · LA PAGE D'ACCUEIL. (Wortlaut 346 et 347 ; concept, sections 2
//  et 3.1, lot B.)
//
//  « Dein Profil in fünf Minuten » : trois lignes qui disent le métier du
//  profil dans l'app, puis ses modules en cartes, dans l'ordre de sa journée.
//  Chaque carte dit à quoi sert le module, combien de temps dure le chapitre,
//  et où l'on en est (neu, gesehen, wiederholt).
//
//  Cette feuille ne joue rien : choisir une carte remet la main à l'hôte, qui
//  ouvre le monde d'exercice et lance le chapitre.
// ============================================================
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { kapitelStand, profilStand } from "../../lib/tutorial/lauf.js";

const STAND_WORT = { offen: "Neu", gesehen: "Gesehen", wiederholt: "Wiederholt" };

export default function TutorialStart({ profilText, kapitel, weitere = [], fortschritt, sicht = null, uebung = false, onKapitel, onSchliessen, onBeenden }) {
  const liste = Array.isArray(kapitel) ? kapitel : [];
  // Wortlaut 360 : l'Administrator et la Geschäftsführung voient les chapitres
  // de TOUS les profils (ils en ont tous les droits) ; le compte porte sur tout
  // ce que la page montre, jamais sur une liste vide.
  const gruppen = Array.isArray(weitere) ? weitere.filter((g) => g && g.kapitel && g.kapitel.length) : [];
  const alle = [...liste, ...gruppen.flatMap((g) => g.kapitel)];
  const stand = profilStand(fortschritt, alle);
  const hier = sicht ? liste.find((k) => k.sicht === sicht) || null : null;
  const zeilen = (profilText && profilText.zeilen) || [];

  const karte = (k, extra = "", rang = null) => {
    const s = kapitelStand(fortschritt, k.id);
    return (
      <button key={k.id + extra} type="button" className={"tut-kap" + (extra ? " tut-kap-hier" : "")}
        data-anker={extra ? "tutorial.kapitel-hier" : "tutorial.kapitel"} data-kapitel={k.id} onClick={() => onKapitel(k)}>
        <span className="tut-kap-rang" aria-hidden="true">{rang == null ? "★" : rang}</span>
        <span className="tut-kap-text">
          <span className="tut-kap-kopf">
            <b className="tut-kap-t">{tt(k.titel)}</b>
            {s ? <span className={"tut-pille tut-pille-" + s}>{tt(STAND_WORT[s])}</span> : null}
          </span>
          <span className="tut-kap-wozu">{tt(k.wozu)}</span>
          <span className="tut-kap-fuss">{k.minuten} {tt("Min.")} · {(k.schritte || []).length} {tt("Schritte")}</span>
        </span>
        <span className="tut-kap-pfeil" aria-hidden="true">›</span>
      </button>);
  };
  const anteil = stand.gemessen && stand.von ? Math.round((stand.gesehen / stand.von) * 100) : 0;

  // La feuille se pose sur le CORPS de la page : aucun ancêtre transformé ne
  // peut plus recadrer sa position fixe (c'est ce qui cachait son titre).
  // C est le défaut du n°301 : un ancêtre à `transform` ou à `backdrop-filter`
  // devient le cadre d un `position: fixed` (Wortlaut 360).
  return createPortal(
    <div className="tut-blatt" data-anker="tutorial.start" role="dialog" aria-modal="true" aria-label={tt("Tutorial")}>
      <header className="tut-blatt-kopf">
        <div className="tut-blatt-zeile">
          <h2 className="tut-blatt-t">{tt("Tutorial")}</h2>
          <button type="button" className="tut-zu" data-anker="tutorial.start-schliessen" aria-label={tt("Schließen")} title={tt("Schließen")}
            onClick={onSchliessen}>✕</button>
        </div>
        <p className="tut-leitsatz" data-anker="tutorial.leitsatz">{tt("Dein Profil in fünf Minuten")}</p>
        {profilText ? <p className="tut-profil" data-anker="tutorial.profil">{tt(profilText.name)}</p> : null}
        {alle.length && stand.gemessen ? (
          <div className="tut-balken" aria-hidden="true"><span style={{ width: anteil + "%" }} /></div>) : null}
      </header>
      <div className="tut-blatt-koerper">
        {zeilen.length ? <ul className="tut-beruf" data-anker="tutorial.beruf">{zeilen.map((z) => <li key={z}>{tt(z)}</li>)}</ul> : null}
        <p className="tut-hinweis" data-anker="tutorial.uebungssatz">
          {tt("Jedes Kapitel läuft im Übungsmodus mit Beispieldaten. Nichts wird gespeichert, niemand bekommt eine Meldung.")}
        </p>
        {alle.length ? (
          <p className="tut-fortschritt" data-anker="tutorial.fortschritt">
            {stand.gemessen ? `${stand.gesehen} / ${stand.von} ${tt("Kapitel gesehen")}`
              : tt("Dein Fortschritt lässt sich auf diesem Gerät nicht lesen.")}
          </p>) : null}
        {hier ? (
          <section className="tut-gruppe">
            <h3 className="tut-zwischen">{tt("Diese Seite erklären")}</h3>
            {karte(hier, "-hier")}
          </section>) : null}
        {liste.length || !gruppen.length ? (
          <section className="tut-gruppe">
            <h3 className="tut-zwischen">{tt("Deine Module")}</h3>
            {liste.length ? <div className="tut-kap-liste">{liste.map((k, i) => karte(k, "", i + 1))}</div>
              : <p className="tut-leer" data-anker="tutorial.leer">{tt("Für dieses Profil werden die Kapitel gerade geschrieben.")}</p>}
          </section>) : null}
        {gruppen.length ? <p className="tut-hinweis" data-anker="tutorial.alle-profile">{tt("Du siehst die Kapitel aller Profile. Jedes läuft in der Rolle seines Profils.")}</p> : null}
        {gruppen.map((g) => (
          <section className="tut-gruppe" key={g.profil} data-anker="tutorial.profil-gruppe" data-profil={g.profil}>
            <h3 className="tut-zwischen">{tt(g.name)}</h3>
            <div className="tut-kap-liste">{g.kapitel.map((k, i) => karte(k, "", i + 1))}</div>
          </section>))}
        {uebung ? (
          <div className="tut-akt">
            <button type="button" className="tut-btn" data-anker="tutorial.beenden" onClick={onBeenden}>{tt("Übungsmodus verlassen")}</button>
          </div>) : null}
      </div>
    </div>,
    document.body
  );
}
