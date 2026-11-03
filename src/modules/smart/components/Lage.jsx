// ============================================================
//  SMART v2 · LOT B · 07.10.2026 — L'ÉCRAN « LAGE » DE CHAQUE PROFIL.
//  (Concept version 2, §2.3 ; clause 384 réponses 1 et 2 ; clause 385.)
//
//  LE RENDU, ET RIEN D'AUTRE, de ce que `lib/smart/lage.js` a rangé : la
//  salutation et le poste de l'assistant (lesart.js, les mêmes que l'écran de
//  l'assistant), le Kompass (le composant qui existe, posé ici et plus sur
//  l'écran de métier), les quatre horizons, les sept dimensions avec leur
//  compte ou le mot de ce qui leur manque, et le livre des ordres de Josan.
//
//  UN GESTE SANS PORTE N'EST PAS RENDU ; AUCUN NOMBRE DANS UNE PHRASE ; UN
//  COMPTE ABSENT N'EST PAS ZÉRO. Les trois règles de la maison, encore.
//
//  r363.8 · 01.11.2026 — DIE STARTSEITE WIRD WARM (K1-BAU-START). Inhaber,
//  01.11. über Deploy : « L'accueil dans l'application doit être chaleureux.
//  Ça doit être une page très belle, très très rafraîchissante, qui donne
//  envie. Ça, c'est trop morose. » Oben steht jetzt die Begrüßung (Tageszeit,
//  Vorname, Datum) auf einer ruhigen warmen Fläche, darunter die Kacheln mit
//  dem, was der Kompass schon zählt (je Regel, ein Tipp führt dorthin, wo man
//  handelt), dann die drei dringendsten Aufgaben ; der volle Kompass mit
//  ALLEN Knöpfen (Öffnen, Vertagen …) liegt unverändert in « Alle Aufgaben »
//  zum Aufklappen. Nichts entfernt, keine neue Zahl erfunden : jede Zahl ist
//  eine Länge, die lageFuer schon geliefert hat. Josan steht nicht mehr am
//  Seitenanfang (Wortlaut 556) : sein Zeichen und sein Posten stehen bei
//  « Deine Aufträge an Josan ».
// ============================================================
import { useState } from "react";
import { startKennzahlen, startKachelnOhne, startDringend, startTageszeit, startDatum, startStand } from "../../../lib/smart/startseite.js";
import { tt } from "../../../i18n.js";
import Kompass from "../../../components/Kompass.jsx";
import { berufFuer, grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { HORIZONTE, HORIZONT, HORIZONT_WORT } from "../../../lib/smart/lage.js";
import { auftraegeLage } from "../../../lib/assistent/auftraege.js";
import AuftraegeListe from "../../assistent/components/AuftraegeListe.jsx";
import { JosanMarke, JosanSatz } from "./JosanBand.jsx";
// 07.10.2026 · lot I (fenêtre « Tâches manquantes ») — LA HERKUNFT : chaque
// compte de la Lage dit d'où il vient. Rien n'est recalculé : herkunftVon LIT
// ce que lageFuer a laissé (zahl, grund, règles lues et muettes).
import Herkunft from "./Herkunft.jsx"; import LageZiele from "./LageZiele.jsx";   // Hotfix 02.11. : die Ziele der Abteilung auf dem Empfang
import { herkunftVon } from "../../../lib/smart/herkunft.js"; import PushEinladung from "../../notifications/components/PushEinladung.jsx";   // 03.11. : die Einladung zu den Benachrichtigungen

function Dimension({ d, lage, onGehZu }) {
  const gemessen = d.zahl !== null && d.zahl !== undefined;
  return (
    <li className={"lage-dim" + (gemessen ? "" : " lage-dim-stumm")} data-anker="lage.dimension"
      data-dimension={d.id} data-gemessen={gemessen ? "ja" : "nein"}>
      <div className="lage-dim-kopf">
        <span className="lage-dim-ic" aria-hidden="true">{d.ic}</span>
        <b className="lage-dim-wort">{tt(d.wort)}</b>
        {gemessen
          ? <span className="sm-chip lage-dim-zahl" data-anker="lage.dimension.zahl">{d.zahl}</span>
          : <span className="lage-dim-nicht" data-anker="lage.dimension.stumm" title={d.grund ? tt(d.grund) : ""}>{tt("nicht gemessen")}</span>}
        <Herkunft herkunft={herkunftVon("lage-dimension", { dimension: d.id, lage })} titel={tt(d.wort)} />
      </div>
      <p className="lage-dim-satz">{tt(d.satz)}</p>
      {!gemessen && d.grund ? <p className="lage-dim-grund">{tt(d.grund)}</p> : null}
      {onGehZu && d.ziel
        ? <button type="button" className="jd-g" data-anker="lage.dimension.oeffnen"
          onClick={() => onGehZu({ view: d.ziel, anker: null })}>{tt("Öffnen")}</button>
        : null}
    </li>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.lage        ce que `lageFuer` a rendu
 * @param {string}   p.drole       le profil
 * @param {string}   [p.name]      le nom de la personne (pour la salutation)
 * @param {Date|string} [p.jetzt]
 * @param {Function} [p.onGehZu]   ({view, anker}) => void
 * @param {Function} [p.onSpaeter] (satz) => void
 * @param {Function} [p.onVertagen] (aufgabe) => void — pour le Kompass
 * @param {Function} [p.onAuftragAnnehmen] / [p.onAuftragVerwerfen]
 * @param {Function} [p.onDossier]  (satz) => void — la page du dossier (lot F)
 * @param {object}   [p.bilanz]     Wortlaut 455 lot C : « Was hat Josan verhindert ? »,
 *                                  rendu par l'hôte pour les profils qui le lisent
 * @param {object}   [p.dossiers]   Wortlaut 454 : ce que `dossierListe` rend (ses `zahlen`)
 * @param {Function} [p.onDossiers] (stapel) => void — la liste des dossiers
 */
export default function Lage({
  lage, drole, name = "", jetzt = undefined,
  onGehZu = null, onSpaeter = null, onVertagen = null,
  onAuftragAnnehmen = null, onAuftragVerwerfen = null, onDossier = null, bilanz = null,
  dossiers = null, onDossiers = null,
}) {
  const [horizont, setHorizont] = useState(HORIZONT.HEUTE);
  const [alleAuf, setAlleAuf] = useState(false);
  const l = lage || null;
  if (!l) return null;
  const vn = vorname(name);
  const saetze = l.horizonte[horizont] || [];
  const zeit = jetzt ? new Date(jetzt) : new Date();
  const k = l.kompass || null;
  // Hotfix 02.11. (Inhaber) : oben die Zahlen, die für DIESES Profil zählen
  // (Schwerpunkt des Kompass) ; die Kacheln tragen den Rest, ohne Doppel.
  const kennzahlen = startKennzahlen(k, drole);
  const kacheln = startKachelnOhne(k, kennzahlen);
  const dringend = startDringend(k);
  const offen = k && k.gelesen ? k.aufgaben.length : null;
  const geh = onGehZu ? (a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null }) : null;
  return (
    <section className="lage start-seite" data-anker="lage.schirm">
      <header className="lage-kopf start-held" data-anker="lage.kopf">
        <div className="lage-kopf-text start-held-text">
          <p className="start-datum" data-anker="start.datum"><span aria-hidden="true">{startTageszeit(zeit)}</span> {startDatum(zeit)}</p>
          <h2 className="lage-gruss" data-anker="start.gruss">{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2>
          <p className="start-satz">{tt("Schön, dass du da bist. Hier ist dein Überblick.")}</p>
          <p className="start-stand" data-anker="start.stand"><span className="start-stand-punkt" aria-hidden="true" />{tt("Aktualisiert")} {startStand(zeit)}</p>
        </div>
        {l.gelesen ? (
          <div className="start-kopf-zahlen">
            {kennzahlen.length ? (
              <ul className="start-kennzahlen" data-anker="start.kennzahlen" aria-label={tt("Wichtig für dich")}>
                {kennzahlen.map((ka) => {
                  const inhalt = (<>
                    <b className="start-kennzahl-n">{ka.zahl}</b>
                    <span className="start-kennzahl-w"><span aria-hidden="true">{ka.ic || "•"}</span> {tt(ka.text)}</span>
                  </>);
                  const cls = "start-kennzahl start-kennzahl-" + (ka.schwere || "info");
                  return (<li key={ka.regel} className="start-kennzahl-li">
                    {geh
                      ? <button type="button" className={cls} data-anker="start.kennzahl" data-regel={ka.regel} onClick={() => geh(ka.erste)}>{inhalt}</button>
                      : <div className={cls} data-anker="start.kennzahl" data-regel={ka.regel}>{inhalt}</div>}
                  </li>);
                })}
              </ul>
            ) : null}
            <ul className={"start-zahlen" + (kennzahlen.length ? "" : " start-zahlen-gross")} data-anker="start.zahlen" aria-label={tt("Überblick")}>
              {offen !== null ? <li className="start-zahl"><b className="start-zahl-n">{offen}</b><span className="start-zahl-w">{tt("Offen gesamt")}</span></li> : null}
              <li className="start-zahl"><b className="start-zahl-n">{l.horizontZahlen[HORIZONT.HEUTE]}</b><span className="start-zahl-w">{tt("Fällig bis heute")}</span></li>
              <li className="start-zahl"><b className="start-zahl-n">{l.horizontZahlen[HORIZONT.WOCHE]}</b><span className="start-zahl-w">{tt("Fällig in 6 Tagen")}</span></li>
            </ul>
          </div>
        ) : null}
      </header>
      <PushEinladung />

      {kacheln.length ? (
        <section className="start-kacheln" data-anker="start.kacheln" aria-label={tt("Das Wichtigste")}>
          {kacheln.map((ka) => {
            const inhalt = (<>
              <span className="start-kachel-ic" aria-hidden="true">{ka.ic || "•"}</span>
              <b className="start-kachel-n">{ka.zahl}</b>
              <span className="start-kachel-w">{tt(ka.text)}</span>
            </>);
            return geh
              ? <button key={ka.regel} type="button" className={"start-kachel start-kachel-" + (ka.schwere || "info")} data-anker="start.kachel" data-regel={ka.regel}
                onClick={() => geh(ka.erste)}>{inhalt}<span className="start-kachel-pfeil" aria-hidden="true">→</span></button>
              : <div key={ka.regel} className={"start-kachel start-kachel-" + (ka.schwere || "info")} data-anker="start.kachel" data-regel={ka.regel}>{inhalt}</div>;
          })}
        </section>
      ) : null}

      <section className="start-aufgaben" data-anker="start.aufgaben" aria-label={tt("Deine Aufgaben")}>
        <h3 className="start-aufgaben-kopf">
          <span>{tt("Deine Aufgaben")}</span>
          {offen !== null ? <span className="sm-chip" data-anker="start.aufgaben.zahl">{offen}</span> : null}
        </h3>
        {dringend.length ? (
          <ul className="start-dringend-liste" aria-label={tt("Am dringendsten")}>
            {dringend.map((a) => (
              <li key={a.id} className={"start-dringend start-dringend-" + (a.schwere || "info")} data-anker="start.dringend" data-entscheidung={a.id}>
                <span className="start-dringend-ic" aria-hidden="true">{a.ic || "•"}</span>
                <span className="start-dringend-text">
                  <b>{tt(a.text)}</b>
                  {a.namen ? <span className="start-dringend-namen">{a.namen}</span> : null}
                </span>
                {geh ? <button type="button" className="jd-g start-dringend-knopf" data-anker="start.dringend.oeffnen" data-entscheidung={a.id}
                  onClick={() => geh(a)}>{tt("Öffnen")}</button> : null}
              </li>))}
          </ul>
        ) : null}
        {/* LE KOMPASS ENTIER, INCHANGÉ, REPLIÉ : toutes ses tâches et tous ses
            gestes (Öffnen, Vertagen, Mit Grund ablehnen) restent dans le DOM,
            un toucher les déplie. Rien n'est retiré, la liste n'est plus le
            premier mur de la page. */}
        <details className="start-alle" data-anker="start.alle" open={alleAuf}
          onToggle={(e) => setAlleAuf(!!(e && e.currentTarget && e.currentTarget.open))}>
          <summary className="start-alle-knopf" data-anker="start.alle.oeffnen">
            <span>{tt(alleAuf ? "Aufgaben einklappen" : "Alle Aufgaben")}</span>
            {offen !== null ? <span className="sm-chip">{offen}</span> : null}
          </summary>
          <div data-anker="lage.kompass">
            <Kompass kompass={l.kompass} titel="Kompass" onGehZu={onGehZu ? (v, anker) => onGehZu({ view: v, anker: anker || null }) : null}
              onVertagen={onVertagen} />
          </div>
        </details>
      </section>

      <section className="lage-horizonte" data-anker="lage.horizonte" aria-label={tt("Vorschau")}>
        <div className="lage-tabs" role="tablist">
          {HORIZONTE.map((h) => (
            <button key={h} type="button" role="tab" aria-selected={horizont === h}
              className={"lage-tab" + (horizont === h ? " lage-tab-an" : "")}
              data-anker="lage.horizont" data-horizont={h}
              onClick={() => setHorizont(h)}>
              <span>{tt(HORIZONT_WORT[h])}</span>
              {l.gelesen ? <span className="sm-chip">{l.horizontZahlen[h]}</span> : null}
            </button>
          ))}
        </div>
        {!l.gelesen
          ? <p className="jd-leer" data-anker="lage.nicht-gelesen">{tt("Die Warteschlange wurde nicht gelesen.")}</p>
          : saetze.length
            ? <ul className="jd-liste lage-liste">
              {saetze.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />)}
            </ul>
            : <p className="jd-leer" data-anker="lage.horizont.leer">{tt("Für diesen Horizont steht nichts an.")}</p>}
      </section>

      {/* Wortlaut 454 — LES DOSSIERS DE LA PERSONNE : trois piles, un geste
          chacune. Le registre non lu se dit, il ne compte pas zéro. */}
      {typeof onDossiers === "function" && (
        <section className="lage-dossiers" data-anker="lage.dossiers" aria-label={tt("Deine Dossiers")}>
          <h3 className="lage-h">{tt("Deine Dossiers")}</h3>
          {dossiers && dossiers.gelesen ? (
            <div className="lage-dossiers-reihe">
              {[["offen", "Offen"], ["aufgeschoben", "Aufgeschoben"], ["erledigt", "Erledigt"]].map(([k, w]) => (
                <button key={k} type="button" className="lage-dossier-knopf" data-anker="lage.dossiers.oeffnen" data-stapel={k}
                  onClick={() => onDossiers(k)}>
                  <span className="lage-dossier-zahl">{dossiers.zahlen[k]}</span>
                  <span className="lage-dossier-wort">{tt(w)}</span>
                  {k === "offen" && dossiers.zahlen.loesungFestgestellt > 0
                    && <span className="sm-chip">{dossiers.zahlen.loesungFestgestellt} {tt("zu bestätigen")}</span>}
                </button>
              ))}
            </div>
          ) : <p className="jd-leer">{tt("Die Dossiers wurden noch nicht gelesen.")}</p>}
        </section>
      )}

      <section className="lage-dimensionen" data-anker="lage.dimensionen" aria-label={tt("Die sieben Dimensionen")}>
        <h3 className="lage-h">{tt("Die sieben Dimensionen")}</h3>
        <ul className="lage-dim-liste">
          {l.dimensionen.map((d) => <Dimension key={d.id} d={d} lage={l} onGehZu={onGehZu} />)}
        </ul>
      </section>

      {bilanz ? <section className="lage-bilanz" data-anker="lage.bilanz">{bilanz}</section> : null}

      <LageZiele drole={drole} onGehZu={onGehZu} />

      <section className="lage-auftraege" data-anker="lage.auftraege" aria-label={tt("Deine Aufträge an Josan")}>
        <h3 className="lage-h">{tt("Deine Aufträge an Josan")}</h3>
        <p className="lage-beruf start-josan" data-anker="lage.beruf"><JosanMarke /> <span>{tt(berufFuer(drole))}</span></p>
        <AuftraegeListe auftraege={l.auftraege.gelesen ? l.auftraege.liste : null}
          lage={l.auftraege.gelesen ? auftraegeLage(l.auftraege.liste, { jetzt: jetzt ? String(jetzt) : null }) : null}
          onAnnehmen={onAuftragAnnehmen} onVerwerfen={onAuftragVerwerfen} />
      </section>
    </section>
  );
}
