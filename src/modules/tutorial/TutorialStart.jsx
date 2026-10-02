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
import { tt } from "../../i18n.js";
import { kapitelStand, profilStand } from "../../lib/tutorial/lauf.js";

const STAND_WORT = { offen: "Neu", gesehen: "Gesehen", wiederholt: "Wiederholt" };

export default function TutorialStart({ profilText, kapitel, fortschritt, sicht = null, uebung = false, onKapitel, onSchliessen, onBeenden }) {
  const liste = Array.isArray(kapitel) ? kapitel : [];
  const stand = profilStand(fortschritt, liste);
  const hier = sicht ? liste.find((k) => k.sicht === sicht) || null : null;
  const zeilen = (profilText && profilText.zeilen) || [];

  const karte = (k, extra = "") => {
    const s = kapitelStand(fortschritt, k.id);
    return (
      <button key={k.id + extra} type="button" className={"tut-kap" + (extra ? " tut-kap-hier" : "")}
        data-anker={extra ? "tutorial.kapitel-hier" : "tutorial.kapitel"} data-kapitel={k.id} onClick={() => onKapitel(k)}>
        <span className="tut-kap-kopf">
          <b className="tut-kap-t">{tt(k.titel)}</b>
          {s ? <span className={"tut-pille tut-pille-" + s}>{tt(STAND_WORT[s])}</span> : null}
        </span>
        <span className="tut-kap-wozu">{tt(k.wozu)}</span>
        <span className="tut-kap-fuss">{k.minuten} {tt("Min.")} · {(k.schritte || []).length} {tt("Schritte")}</span>
      </button>);
  };

  return (
    <div className="tut-blatt" data-anker="tutorial.start" role="dialog" aria-modal="true" aria-label={tt("Tutorial")}>
      <header className="tut-blatt-kopf">
        <h2 className="tut-blatt-t">{tt("Dein Profil in fünf Minuten")}</h2>
        <button type="button" className="tut-btn" data-anker="tutorial.start-schliessen" onClick={onSchliessen}>{tt("Schließen")}</button>
      </header>
      <div className="tut-blatt-koerper">
        {profilText ? <p className="tut-profil" data-anker="tutorial.profil">{tt(profilText.name)}</p> : null}
        {zeilen.length ? <ul className="tut-liste tut-beruf" data-anker="tutorial.beruf">{zeilen.map((z) => <li key={z}>{tt(z)}</li>)}</ul> : null}
        <p className="tut-hinweis" data-anker="tutorial.uebungssatz">
          {tt("Jedes Kapitel läuft im Übungsmodus mit Beispieldaten. Nichts wird gespeichert, niemand bekommt eine Meldung.")}
        </p>
        <p className="tut-fortschritt" data-anker="tutorial.fortschritt">
          {stand.gemessen ? `${stand.gesehen} / ${stand.von} ${tt("Kapitel gesehen")}`
            : tt("Dein Fortschritt lässt sich auf diesem Gerät nicht lesen.")}
        </p>
        {hier ? (
          <section className="tut-gruppe">
            <h3 className="tut-zwischen">{tt("Diese Seite erklären")}</h3>
            {karte(hier, "-hier")}
          </section>) : null}
        <section className="tut-gruppe">
          <h3 className="tut-zwischen">{tt("Deine Module")}</h3>
          {liste.length ? <div className="tut-kap-liste">{liste.map((k) => karte(k))}</div>
            : <p className="tut-hinweis" data-anker="tutorial.leer">{tt("Für dieses Profil werden die Kapitel gerade geschrieben.")}</p>}
        </section>
        {uebung ? (
          <div className="tut-akt">
            <button type="button" className="tut-btn" data-anker="tutorial.beenden" onClick={onBeenden}>{tt("Übungsmodus verlassen")}</button>
          </div>) : null}
      </div>
    </div>
  );
}
