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
import { DROLE_IC } from "../../lib/roles.js";
import { escapeVerlaesst, fokusAuf } from "./tasten.js";
const STAND_WORT = { offen: "Neu", gesehen: "Gesehen", wiederholt: "Wiederholt" };   const fokusBeimOeffnen = (el) => { fokusAuf(el); };   // le ✕ prend le focus à l'ouverture (tasten.js)

// 02.10.2026 · Wortlaut 373 — « trop monotone ». Chaque module a son signe,
// et les cartes alternent cinq teintes de la maison : une page de quinze
// cartes ne se lit plus comme une seule bande grise.
const MODUL_IC = Object.freeze({
  Wochenplan: "🗓", Plan: "🗓", Planungsassistent: "🧭", Heute: "☀️", Profil: "👤",
  Stunden: "⏱", Anträge: "📝", Material: "📦", Checkliste: "✅", Unterkunft: "🏠",
  Wirtschaft: "📊", Abweichungen: "⚠️", Audit: "🔎", "QM-Freigabe": "🏷", Cockpit: "💼",
  Kompass: "🧭", Berichte: "📣", Lohn: "💶", Monat: "📅", Akte: "🗂", Nachweise: "🪪",
  Fuhrpark: "🚐", Kraftstoff: "⛽", Fahrgemeinschaft: "🚗", Leistungsnachweis: "🧾",
  Postfach: "📥", Projekte: "📐", Machbarkeit: "🧩", Datencenter: "🗄", Verlauf: "🕘",
  Konten: "🔑", Aufgaben: "📌", Kontrolle: "🔍", Statistik: "📈",
});
const TOENE = Object.freeze(["blau", "gold", "gruen", "rot", "grau"]);
const zeichenVon = (k) => (k && (k.ic || MODUL_IC[k.modul])) || "📘";

/** L anneau d avancement : un cercle, son trait, et le pourcentage au centre. */
function Ring({ anteil }) {
  const r = 22, u = 2 * Math.PI * r;
  return (
    <span className="tut-ring" aria-hidden="true">
      <svg viewBox="0 0 56 56" width="56" height="56" focusable="false">
        <circle className="tut-ring-spur" cx="28" cy="28" r={r} />
        <circle className="tut-ring-wert" cx="28" cy="28" r={r}
          strokeDasharray={u} strokeDashoffset={u - (u * Math.max(0, Math.min(100, anteil))) / 100} />
      </svg>
      <b>{anteil}%</b>
    </span>);
}

/**
 *  T46 · PHASE 2 — L'ANNEAU PAR MODULE. La page n'avait qu'un anneau, global.
 *  `ringe` vient de `phase2.js` : ÉTEINT, il est vide et cette rangée ne rend
 *  rien du tout — la page reste celle d'aujourd'hui, au caractère près.
 *  Un module dont le progrès ne se lit pas sur cet appareil le DIT, au lieu de
 *  montrer un anneau à zéro.
 */
export function ModulRingReihe({ ringe = [] }) {
  const liste = Array.isArray(ringe) ? ringe.filter(Boolean) : [];
  if (!liste.length) return null;
  return (
    <section className="tut-gruppe" data-anker="tutorial.modul-ringe">
      <h3 className="tut-zwischen">{tt("Dein Stand je Modul")}</h3>
      <div className="tut-kap-liste">
        {liste.map((r) => (
          <div className="tut-stand" key={r.modul} data-anker="tutorial.modul-ring" data-modul={r.modul}>
            {r.gemessen ? <Ring anteil={r.anteil} /> : null}
            <span className="tut-kap-modul">{tt(r.modul)}</span>
            <span className="tut-chip">
              {r.gemessen ? `${r.gesehen} / ${r.von} ${tt("Kapitel gesehen")}`
                : tt("Dein Fortschritt lässt sich auf diesem Gerät nicht lesen.")}
            </span>
          </div>))}
      </div>
    </section>);
}

export default function TutorialStart({ profil = "", profilText, kapitel, weitere = [], fortschritt, ringe = [], sicht = null, uebung = false, onKapitel, onSchliessen, onBeenden }) {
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
      <button key={k.id + extra} type="button"
        className={"tut-kap tut-ton-" + TOENE[((rang || 1) - 1) % TOENE.length] + (extra ? " tut-kap-hier" : "")}
        data-anker={extra ? "tutorial.kapitel-hier" : "tutorial.kapitel"} data-kapitel={k.id} onClick={() => onKapitel(k)}>
        <span className="tut-kap-ic" aria-hidden="true">
          <span className="tut-kap-zeichen">{zeichenVon(k)}</span>
          <span className="tut-kap-rang">{rang == null ? "★" : rang}</span>
        </span>
        <span className="tut-kap-text">
          {k.modul ? <span className="tut-kap-modul">{tt(k.modul)}</span> : null}
          <span className="tut-kap-kopf">
            <b className="tut-kap-t">{tt(k.titel)}</b>
            {s ? <span className={"tut-pille tut-pille-" + s}>{tt(STAND_WORT[s])}</span> : null}
          </span>
          <span className="tut-kap-wozu">{tt(k.wozu)}</span>
          {k.merke && k.merke[0]
            ? <span className="tut-kap-lernt"><span className="tut-kap-lernt-w">{tt("Du lernst")}</span> {tt(k.merke[0])}</span> : null}
          <span className="tut-kap-fuss">
            <span className="tut-chip">⏱ {k.minuten} {tt("Min.")}</span>
            <span className="tut-chip">{(k.schritte || []).length} {tt("Schritte")}</span>
          </span>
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
    <div className="tut-blatt rf-verwaltung-tutorial" data-anker="tutorial.start" role="dialog" aria-modal="true" aria-label={tt("Tutorial")}
      onKeyDown={(e) => { if (escapeVerlaesst(e) && typeof onSchliessen === "function") { e.preventDefault(); onSchliessen(); } }}>
      <header className="tut-blatt-kopf">
        <div className="tut-blatt-zeile">
          <h2 className="tut-blatt-t">{tt("Tutorial")}</h2>
          <button type="button" className="tut-zu" data-anker="tutorial.start-schliessen" aria-label={tt("Schließen")} title={tt("Schließen")} ref={fokusBeimOeffnen} onClick={onSchliessen}>✕</button>
        </div>
        <div className="tut-held">
          <span className="tut-medaille" aria-hidden="true">{DROLE_IC[profil] || "🧑‍🔧"}</span>
          <div className="tut-held-text">
            <p className="tut-leitsatz" data-anker="tutorial.leitsatz">{tt("Dein Profil in fünf Minuten")}</p>
            {profilText ? <p className="tut-profil" data-anker="tutorial.profil">{tt(profilText.name)}</p> : null}
          </div>
          {alle.length && stand.gemessen ? <Ring anteil={anteil} /> : null}
        </div>
        {alle.length && stand.gemessen ? (
          <div className="tut-balken" aria-hidden="true"><span style={{ width: anteil + "%" }} /></div>) : null}
      </header>
      <div className="tut-blatt-koerper">
        {zeilen.length ? (
          <ul className="tut-beruf tut-beruf-karten" data-anker="tutorial.beruf">
            {zeilen.map((z, i) => <li key={z}><span className="tut-beruf-n" aria-hidden="true">{i + 1}</span><span>{tt(z)}</span></li>)}
          </ul>) : null}
        {alle.length && stand.gemessen && stand.gesehen >= stand.von ? (
          <p className="tut-gratulation" data-anker="tutorial.alle-gesehen">🏅 {tt("Alle Kapitel gesehen. Du kennst dein Profil.")}</p>) : null}
        <p className="tut-hinweis" data-anker="tutorial.uebungssatz">
          {tt("Jedes Kapitel läuft im Übungsmodus mit Beispieldaten. Nichts wird gespeichert, niemand bekommt eine Meldung.")}
        </p>
        {alle.length ? (
          <p className="tut-fortschritt" data-anker="tutorial.fortschritt">
            {stand.gemessen ? `${stand.gesehen} / ${stand.von} ${tt("Kapitel gesehen")}`
              : tt("Dein Fortschritt lässt sich auf diesem Gerät nicht lesen.")}
          </p>) : null}
        <ModulRingReihe ringe={ringe} />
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
