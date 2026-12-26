// ============================================================
//  V2 · ÉCRANS · ergebnis/V2Ergebniskontrolle.jsx (fenêtre V2, R9.3, 18.12.2026) — « Ergebniskontrolle » (concept 15.1, 15.2).
//  Trois questions, en lecture seule, sur COPIE (données inventées) tant que les lecteurs réels n'existent pas :
//   ① Nach der Entscheidung : l'échelle des six niveaux de preuve (gedaechtnis/beweis.js) et la bilan « 47 Std. besser ·
//      28 Std. offen » SANS attribution ;
//   ② Wochenkette : ancienne et nouvelle méthode (gedaechtnis/wochenLauf.js), « Vorschlag prüfen », responsable prévenu
//      seulement si une décision ouverte s'en sert ; « +1 Woche Versatz » annoncé avant, rendu à part ;
//   ③ Lektion Nachtabfahrten (gedaechtnis/lektionPruefung.js) : par type de site et transport, contrôle de charge, règle
//      « jamais de groupe de comparaison artificiel ».
//  Clé concept:v2_ergebnis_1218 (AUS) par l'hôte ./ergebnisHost.jsx. Aucun geste réel : rien n'est adopté ici.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { stundenText } from "../../kern/zeit.js";
import { V2Stil, NeuMarke, KopieBand } from "../Teile.jsx";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { ERGEBNIS_CSS } from "./stil.js";
import { ergebnisInhalt } from "./beispiel.js";
import { ERGEBNIS_ANKER, v2ErgebnisEchtAn, klartextAn } from "./schalter.js"; import { verlagertDazu } from "./VerlagertKarte1222.jsx";
import { ergebnisEchtInhalt, ergebnisLesen } from "./echt.js";
import { dossierLesen, messungenLesen } from "../../dossier/speicher.js";

import { appSupabase } from "../../kern/appTor.js";

/** A8 (clé concept:v2_ergebnis_echt_1219) : le client serveur de l'app par la porte commune (A61 : aucun import de
 *  src/supabase.js, qui atteint la paie) ; porte vide → « nicht gelesen ». */
async function echtesRpc(name, args) {
  try {
    const supabase = appSupabase();
    if (!supabase) return { fehler: true, code: "ohne_client" };
    const { data, error } = await supabase.rpc(name, args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
const standardLesen = () => ergebnisLesen({ rpc: echtesRpc, dossierLesen, messungenLesen });

const NG = "nicht gemessen";
const Haken = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Warn = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5l6 11H2z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M8 7v3M8 12v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
const Regel = () => <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M8 7.2v4M8 5v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
const prozent = (teil, ganz) => `${Math.max(0, Math.min(100, (teil / ganz) * 100))}%`;

function Beweis({ beweis, stufen }) {
  if (!beweis) {
    return (
      <div className="v2e-karte" data-block="beweis" data-nicht-gelesen="">
        <h3>{tt("Nach der Entscheidung")}</h3>
        <p className="v2e-leise">{tt("Entscheidungsdossiers nicht gelesen – keine Aussage über eine Wirkung.")}</p>
      </div>
    );
  }
  const b = beweis.bilanz;
  const g = beweis.stufen.antwort_beobachtet.minuten, n = beweis.stufen.nebenbei_veraendert.minuten;
  return (
    <div className="v2e-karte" data-block="beweis">
      <p className="v2e-ueber">{tt("Beweisstufen")}</p>
      <h3>{tt("Nach der Entscheidung")}</h3>
      <ol className="v2e-eg-leiter" aria-label={tt("Sechs Beweisstufen")}>
        {stufen.map((s, i) => {
          const st = beweis.stufen[s.code];
          const ja = !!(st && st.erreicht);
          const wert = st && st.anzeige ? tt(st.anzeige) : st && Number.isFinite(st.minuten) && st.minuten > 0 ? stundenText(st.minuten) : ja ? tt("erreicht") : tt("offen");   // A8 : `anzeige` seulement sur les dossiers réels
          return (
            <li key={s.code} className="v2e-eg-stufe" data-stufe={s.code} data-erreicht={ja ? "ja" : "nein"}>
              <span className="v2e-eg-punkt" aria-hidden="true">{ja ? <Haken /> : i + 1}</span>
              <span>{tt(s.text)}</span>
              <span className="v2e-eg-wert">{wert}</span>
            </li>
          );
        })}
      </ol>
      {b ? (
        <div className="v2e-stapel" data-bilanz="" style={{ gap: ".5rem" }}>
          <div className="v2e-eg-balken" role="img" aria-label={tt(b.text)}>
            <span data-teil="gezielt" style={{ width: prozent(g, b.offenVorher) }} />
            <span data-teil="nebenbei" style={{ width: prozent(n, b.offenVorher) }} />
            <span data-teil="offen" style={{ width: prozent(b.rest, b.offenVorher) }} />
          </div>
          <ul className="v2e-eg-legende">
            <li><i style={{ background: "var(--akzent)" }} />{tt("nach dem Nachfassen bestätigt")} · {stundenText(g)}</li>
            <li><i style={{ background: "color-mix(in oklab,var(--akzent) 45%,var(--flaeche))" }} />{tt("außerhalb des Eingriffs")} · {stundenText(n)}</li>
            <li><i />{tt("weiter offen")} · {stundenText(b.rest)}</li>
          </ul>
          <p className="v2e-leise">{tt("Gemessen, nicht zugeschrieben: kein Gewinn wird dem Nachfassen allein angerechnet.")}</p>
        </div>
      ) : null}
    </div>
  );
}

function Kette({ kette, versatz }) {
  if (!kette.gelesen) {
    return (
      <div className="v2e-karte" data-block="kette" data-nicht-gelesen="">
        <h3>{tt("Wochenkette: frühere Aussagen prüfen")}</h3>
        <p className="v2e-leise">{tt(kette.text)}</p>
      </div>
    );
  }
  return (
    <div className="v2e-karte" data-block="kette">
      <p className="v2e-ueber">{tt("Wochenkette")} · {kette.version.wochen} {tt("Wochen")}</p>
      <h3>{tt("Frühere Aussagen prüfen")}</h3>
      <p className="v2e-leise">{klartextAn() ? tt("Methode: gleiche Kalenderwochen werden paarweise verglichen, unvollständige Paare zählen nicht · früher: ohne Datum verglichen") : <>{tt("Methode")}: {kette.version.methode} · {tt("früher")}: {kette.version.methodeAlt}</>}</p>
      <ul className="v2e-eg-liste" data-zu-pruefen="">
        {kette.zuPruefen.length ? kette.zuPruefen.map((z) => <li key={z.nr} data-glied={z.nr}><Warn />{tt(z.text)}</li>)
          : <li><Haken />{tt("Keine frühere Aussage widerspricht der ausgerichteten Methode")}</li>}
      </ul>
      {kette.signale.length ? (
        <ul className="v2e-eg-liste" data-signale="">
          {kette.signale.map((s) => <li key={s.entscheidung}><Regel /><span>{tt(s.text)} · {tt("an")}: {tt(s.an)}</span></li>)}
        </ul>
      ) : null}
      {versatz ? (
        <div className="v2e-eg-annahme" data-versatz="">
          <p>{tt(versatz.angekuendigt)}</p>
          <p className="v2e-leise">{versatz.ergebnis.gemessen
            ? `${tt("Ergebnis mit Versatz")}: ${versatz.ergebnis.wirkt.filter((w) => w.r != null).map((w) => `${tt("Glied")} ${w.nr} · r = ${String(w.r).replace(".", ",")} · ${w.n} ${tt("Wochen")}`).join(" · ") || tt("kein Zusammenhang über der Schwelle")}`
            : `${tt("Ergebnis mit Versatz")}: ${tt("nicht messbar")}`}</p>
        </div>
      ) : null}
    </div>
  );
}

/** Combien de trajets écartés, raison par raison (constat ABNAHME 22.12 : la raison seule ne disait pas le nombre). */
const gruendeGezaehlt = (l) => { const n = new Map(); for (const x of l) n.set(x.grund, (n.get(x.grund) || 0) + 1); return [...n].map(([g, z]) => `${z} ${tt(g)}`); };

function Lektion({ lektion, last, regel }) {
  return (
    <div className="v2e-karte v2e-eg-breit" data-block="lektion" {...(!lektion.gelesen ? { "data-nicht-gelesen": "" } : {})}>
      <p className="v2e-ueber">{tt("Lektion")}</p>
      <h3>{tt(lektion.frage)}</h3>
      {!lektion.gelesen || !lektion.gruppen.length ? <p className="v2e-leise">{tt(lektion.text)}</p> : (
        <div className="v2e-eg-vergleich" data-gruppen="">
          {lektion.gruppen.map((g) => (
            <div key={g.gruppe} className="v2e-stapel" data-gruppe={g.gruppe} style={{ gap: ".375rem" }}>
              <p className="v2e-zahl">{tt(g.gruppe)}</p>
              {[["frueh", tt("früh bestätigt")], ["spaet", tt("spät bestätigt")]].map(([k, wort]) => {
                const l = g[k];
                return (
                  <div key={k} className="v2e-eg-zeile" data-teil={k}>
                    <span>{wort}</span>
                    <div className="v2e-eg-balken" aria-hidden="true">{l.auswertbar ? <span data-teil="gezielt" style={{ width: prozent(l.guenstig, l.auswertbar) }} /> : null}</div>
                    <span className="v2e-eg-wert">{l.auswertbar ? `${l.guenstig} ${tt("von")} ${l.auswertbar} ${tt("ohne Umplanung")}` : NG}</span>
                  </div>
                );
              })}
              {[...g.frueh.ausgeschlossen, ...g.spaet.ausgeschlossen].length || g.ohneBestaetigung.length ? (
                <p className="v2e-leise">{tt("Nicht gezählt")}: {gruendeGezaehlt([...g.frueh.ausgeschlossen, ...g.spaet.ausgeschlossen]).concat(g.ohneBestaetigung.length ? [`${g.ohneBestaetigung.length} ${tt("ohne Bestätigungszeit")}`] : []).join(" · ")}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}
      {lektion.gruppen.length && Array.isArray(lektion.zusatz) ? <p className="v2e-leise" data-zusatz="">{lektion.zusatz.map((z) => tt(z)).join(" · ")}</p> : null}
      <p className="v2e-eg-regel" data-last={last.zustand}>{last.zustand === "vergleichbar" ? <Haken /> : <Warn />}{tt(last.text)}</p>
      <p className="v2e-eg-regel" data-regel=""><Regel />{tt(regel)}</p>
      <p className="v2e-eg-regel"><Regel />{tt("Zusammenhang, kein Beleg für eine Wirkung · ein Mensch entscheidet, nichts wird automatisch übernommen.")}</p>
    </div>
  );
}

export function V2Ergebniskontrolle({ onGehZu = null, lesen = standardLesen, anfang = null } = {}) {   // A8 : `anfang` = ce qui est déjà lu (bancs)
  const echt = v2EchteDatenAn();
  const mitEcht = echt && v2ErgebnisEchtAn();   // A8 : AUS → rien n'est lu, l'écran d'avant
  const [gelesen, setGelesen] = useState(anfang); const tabRunde = useTabellenRunde(/^zwilling_(entscheidung|kette_woche$)/);
  useEffect(() => {
    if (!mitEcht) return undefined;
    let weg = false;
    Promise.resolve().then(lesen).then((g) => { if (!weg) setGelesen(g); }, () => { if (!weg) setGelesen({}); });
    return () => { weg = true; };
  }, [mitEcht, tabRunde]);   // eslint-disable-line react-hooks/exhaustive-deps
  const d = useMemo(() => (mitEcht && gelesen ? ergebnisEchtInhalt(gelesen) : ergebnisInhalt({ echt })), [echt, mitEcht, gelesen]);
  const b = d.beweis && d.beweis.bilanz;
  return (
    <section className="v2e" aria-label={tt("Ergebniskontrolle")} data-anker={ERGEBNIS_ANKER}>
      <V2Stil />
      <style>{ERGEBNIS_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div className="v2e-eg-held">
          <div className="v2e-stapel" style={{ gap: ".375rem" }}>
            <p className="v2e-ueber">{tt("Zwilling-Steuerung · Ergebniskontrolle")}</p>
            <h2>{tt("Was hat eine Entscheidung bewirkt – und was nicht?")}</h2>
            <p className="v2e-satz" data-v2-satz="" {...(b ? {} : { "data-ton": "ungemessen" })}>
              {b ? `${stundenText(b.verbessert)} ${tt("besser")} · ${stundenText(b.rest)} ${tt("offen")}` : NG}
            </p>
          </div>
          <div className="v2e-stapel" style={{ gap: ".5rem" }}>
            <p className="v2e-leise">{tt("Gemessen wird, was sich verändert hat. Zugeschrieben wird nur mit einer Methode, und übernommen wird nur durch einen Menschen.")}</p>
            <div className="v2e-reihe">
              <button type="button" className="v2e-knopf" data-geste="v2-ergebnis-wochenplan" disabled={typeof onGehZu !== "function"}
                title={typeof onGehZu === "function" ? undefined : tt("Nur in der App verfügbar")}
                onClick={() => onGehZu && onGehZu({ view: "plan", anker: null })}>{tt("Im Wochenplan ansehen")}</button>
            </div>
          </div>
        </div>
      </div>
      <KopieBand />
      <div className="v2e-eg-gitter">
        <Beweis beweis={d.beweis} stufen={d.stufen} />
        <Kette kette={d.kette} versatz={d.versatz} />
        <Lektion lektion={d.lektion} last={d.last} regel={d.regel} />{verlagertDazu(gelesen ? gelesen.dossiers : null)}{/* concept 1.3 (concept:v2_verlagert_echt_1222 ; AUS : null) */}
      </div>
    </section>
  );
}
