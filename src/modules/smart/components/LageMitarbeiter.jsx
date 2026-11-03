// ============================================================
//  SMART v2 · LOT B — LA LAGE DU MITARBEITER, À L'ÉCRAN.
//  (Concept V2 §2.3 dernier alinéa : « la Sakra-Mappe en est la moitié, les
//  trois horizons et les sept comptes en sont l'autre moitié ».)
//
//  CE COMPOSANT NE CALCULE RIEN : `lib/smart/lageMitarbeiter.js` rend les
//  horizons et les comptes, et la TABLE des sept dimensions (mot, signe,
//  phrase) vient de l'hôte par la prop `dimensionen` — c'est la table unique
//  de `lib/smart/dimensionen.js`. Une dimension absente de la table s'écrit
//  par son identifiant, et ne s'invente pas de mot.
//
//  UN NOMBRE N'EST PAS DANS LA PHRASE : le mot se traduit, le nombre se pose
//  à côté. SIM5 T10 : un instrument SANS SOURCE MA ne se montre PAS ici.
//
//  ANCRES : lage-ma, lage-ma-stumm, lage-ma-horizont (data-horizont),
//  lage-ma-punkt, lage-ma-nachweis, lage-ma-dimension (data-dimension),
//  lage-ma-dimension-oeffnen.
//
//  r363.8 · 01.11.2026 — DIE STARTSEITE, WARM (K1-BAU-START ; Inhaber 01.11. :
//  « L'accueil dans l'application doit être chaleureux… qui donne envie »).
//  Über « Deine Lage » steht eine Begrüßung : Datum mit Tageszeit, « Schön,
//  dass du da bist » mit dem Vornamen, die nächste Schicht (ein Tipp öffnet
//  den Plan, wenn das Hôte `onPlan` gibt) und was heute offen ist. Nur was
//  `lageMitarbeiter` schon gelesen hat ; ohne Plan sagt die Kachel nichts
//  Erfundenes. Ancres : start.ma, start.ma.naechste, start.ma.heute.
// ============================================================
import { tt } from "../../../i18n.js"; import PushEinladung from "../../notifications/components/PushEinladung.jsx";   // 03.11. : die Einladung zu den Benachrichtigungen
import { LAGE_STAND, OHNE_QUELLE } from "../../../lib/smart/lageMitarbeiter.js";
import { vorname } from "../../../lib/assistent/lesart.js";
import { startTageszeit, startDatum, startNaechste, startMaKennzahlen, startStand, startKw } from "../../../lib/smart/startseite.js";

const MAX_PUNKTE = 3;

function Horizont({ h }) {
  const offen = h.stand === LAGE_STAND.OFFEN;
  return (
    <li className={"lma-h" + (offen ? " lma-h-offen" : "")} data-anker="lage-ma-horizont" data-horizont={h.id}>
      <span className="lma-h-t">{tt(h.wort)}</span>
      {h.stand === LAGE_STAND.NICHT_GELESEN
        ? <em className="lma-leer">{tt("nicht gemessen")}</em>
        : h.stand === LAGE_STAND.LEER
          ? <span className="lma-leer">{tt("Nichts offen")}</span>
          : <>
            <span className="lma-zahlen">
              <span><b>{h.schichten}</b> {tt(h.schichten === 1 ? "Schicht" : "Schichten")}</span>
              {h.kompass.gelesen || h.unbestaetigt
                ? <span data-anker="lage-ma-offen"><b>{h.offen ?? h.kompass.punkte.length}</b> {tt("offen")}</span>
                : null}
              {h.kompass.gelesen ? null : <em>{tt("Kompass")} · {tt("nicht gemessen")}</em>}
              {h.nachweise.gelesen
                ? (h.nachweise.liste.length
                  ? <span><b>{h.nachweise.liste.length}</b> {tt(h.nachweise.liste.length === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab")}</span>
                  : null)
                : <em>{tt("Vorschau")} · {tt("nicht gemessen")}</em>}
            </span>
            {h.kompass.punkte.length
              ? <ul className="lma-punkte">
                {h.kompass.punkte.slice(0, MAX_PUNKTE).map((p) => (
                  <li key={p.id} data-anker="lage-ma-punkt" data-regel={p.regel}>
                    <span aria-hidden="true">{p.ic || "•"}</span> {tt(p.text || "")}
                    {p.baustelle ? <span className="lma-ort">{" · "}{p.baustelle}</span> : null}
                  </li>))}
                {h.kompass.punkte.length > MAX_PUNKTE
                  ? <li className="lma-mehr">+{h.kompass.punkte.length - MAX_PUNKTE}</li> : null}
              </ul>
              : null}
            {h.nachweise.liste.length
              ? <ul className="lma-punkte">
                {h.nachweise.liste.slice(0, MAX_PUNKTE).map((d, i) => (
                  <li key={(d && d.id) || i} data-anker="lage-ma-nachweis">
                    <span aria-hidden="true">🔭</span> {tt((d && d.stueck && d.stueck.name) || "Nachweis")}
                    {d && d.stueck && d.stueck.gueltigBis
                      ? <span className="lma-ort">{" · "}{tt("gültig bis")} {d.stueck.gueltigBis}</span>
                      : <span className="lma-ort">{" · "}{tt("Datum unbekannt")}</span>}
                  </li>))}
              </ul>
              : null}
          </>}
    </li>
  );
}


/** r363.8 — die Begrüßung des Mitarbeiters über seiner Lage. */
function Begruessung({ lage, name, jetzt, onPlan }) {
  const zeit = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  const vn = vorname(name);
  const n = lage ? startNaechste(lage, zeit) : null;
  const h = lage && Array.isArray(lage.horizonte) ? lage.horizonte[0] : null;
  const planGelesen = !!(lage && lage.stand !== LAGE_STAND.NICHT_GELESEN);
  const kennzahlen = planGelesen ? startMaKennzahlen(lage) : [];
  const naechsteInhalt = n ? (<>
    <span className="start-kachel-w">{tt(n.heute ? "Heute im Einsatz" : "Nächste Schicht")}</span>
    <b className="start-naechste-ort">{n.baustelle || tt("Baustelle offen")}</b>
    <span className="start-naechste-zeit">{n.heute ? (n.uhrzeit || tt("Heute")) : `${n.wochentag}${n.uhrzeit ? ` · ${n.uhrzeit}` : ""}`}</span>
  </>) : (<>
    <span className="start-kachel-w">{tt("Nächste Schicht")}</span>
    <b className="start-naechste-ort">{tt("Keine Schicht geplant")}</b>
  </>);
  return (
    <section className="start-held start-held-ma" data-anker="start.ma">
      <div className="start-held-text">
        <p className="start-datum"><span aria-hidden="true">{startTageszeit(zeit)}</span> {startDatum(zeit)}{startKw(zeit) ? <> · <b className="start-kw" data-anker="start.ma.kw">{startKw(zeit)}</b></> : null}</p>
        <h2 className="lage-gruss">{tt("Schön, dass du da bist")}{vn ? `, ${vn}` : ""}</h2>
        <p className="start-stand" data-anker="start.ma.stand"><span className="start-stand-punkt" aria-hidden="true" />{tt("Aktualisiert")} {startStand(zeit)}</p>
      </div>
      {planGelesen ? (
        <div className="start-ma-reihe">
          {typeof onPlan === "function"
            ? <button type="button" className="start-kachel start-naechste" data-anker="start.ma.naechste" onClick={onPlan}>
              {naechsteInhalt}<span className="start-kachel-pfeil" aria-hidden="true">→</span></button>
            : <div className="start-kachel start-naechste" data-anker="start.ma.naechste">{naechsteInhalt}</div>}
          {h ? (
            <div className="start-kachel start-ma-heute" data-anker="start.ma.heute">
              <span className="start-kachel-w">{tt("Heute zu tun")}</span>
              {h.stand === LAGE_STAND.OFFEN && (h.offen || 0) > 0
                ? <><b className="start-kachel-n">{h.offen}</b><span className="start-naechste-zeit">{tt("offen")}</span></>
                : <b className="start-naechste-ort">{tt("Alles erledigt")}</b>}
            </div>
          ) : null}
        </div>
      ) : null}
      {/* Hotfix 02.11. (Inhaber) : die Zahlen, die für SEINE Arbeit zählen,
          groß — nur was lageMitarbeiter gelesen hat. */}
      {kennzahlen.length ? (
        <ul className="start-kennzahlen start-kennzahlen-ma" data-anker="start.ma.kennzahlen" aria-label={tt("Wichtig für dich")}>
          {kennzahlen.map((z) => (
            <li key={z.id} className="start-kennzahl-li">
              <div className={"start-kennzahl start-kennzahl-" + z.schwere} data-anker="start.ma.kennzahl" data-kennzahl={z.id}>
                <b className="start-kennzahl-n">{z.zahl}</b>
                <span className="start-kennzahl-w">{tt(z.wort)}</span>
              </div>
            </li>))}
        </ul>
      ) : null}
    </section>
  );
}

export default function LageMitarbeiter({ lage = null, dimensionen = [], onDimension = null, name = "", jetzt = null, onPlan = null }) {
  const gruss = <Begruessung lage={lage} name={name} jetzt={jetzt} onPlan={onPlan} />;
  if (!lage) {
    return (<>{gruss}<PushEinladung />
      <section className="lma card" data-anker="lage-ma">
        <h3 className="lma-t">{tt("Deine Lage")}</h3>
        <p className="lma-leer" data-anker="lage-ma-stumm">{tt("nicht gemessen")}</p>
      </section></>
    );
  }
  const tabelle = new Map((Array.isArray(dimensionen) ? dimensionen : []).map((d) => [d && d.id, d]));
  return (<>{gruss}<PushEinladung />
    <section className="lma card" data-anker="lage-ma">
      <h3 className="lma-t">{tt("Deine Lage")}</h3>
      <ul className="lma-horizonte">
        {lage.horizonte.map((h) => <Horizont key={h.id} h={h} />)}
      </ul>
      <ul className="lma-dimensionen" aria-label={tt("Deine Lage")}>
        {lage.dimensionen.filter((d) => d.gemessen || d.grund !== OHNE_QUELLE).map((d) => {
          const t = tabelle.get(d.id) || null;
          const wort = t && t.wort ? tt(t.wort) : d.id;
          const inhalt = (
            <>
              <span aria-hidden="true">{(t && t.ic) || "•"}</span>
              <span className="lma-d-w">{wort}</span>
              {d.gemessen ? <b className="lma-d-z">{d.anzahl}</b> : <em className="lma-d-n">{tt("nicht gemessen")}</em>}
            </>
          );
          return (
            <li key={d.id} className={"lma-d" + (d.gemessen ? "" : " lma-d-stumm")}
              data-anker="lage-ma-dimension" data-dimension={d.id}
              title={d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund || "")}>
              {typeof onDimension === "function" && d.gemessen
                ? <button type="button" className="lma-d-knopf" data-anker="lage-ma-dimension-oeffnen"
                  onClick={() => onDimension(d.id)}>{inhalt}</button>
                : inhalt}
            </li>
          );
        })}
      </ul>
      {/* POURQUOI UN COMPTE MANQUE, À VOIR ET NON SEULEMENT AU SURVOL : un
          `title` n'existe pas pour un doigt (décision 50). Une ligne par
          raison — SIM5 T10 : aucune pour ce qui n'a pas de source MA. */}
      {(() => {
        const je = new Map();
        for (const d of lage.dimensionen) {
          if (d.gemessen || d.grund === OHNE_QUELLE) continue;
          const t = tabelle.get(d.id);
          const liste = je.get(d.grund) || [];
          liste.push(t && t.wort ? tt(t.wort) : d.id);
          je.set(d.grund, liste);
        }
        return [...je.entries()].map(([grund, namen]) => (
          <p key={grund} className="lma-grund" data-anker="lage-ma-grund">
            {namen.join(", ")}{" · "}{tt(grund || "nicht gemessen")}
          </p>));
      })()}
    </section></>
  );
}
