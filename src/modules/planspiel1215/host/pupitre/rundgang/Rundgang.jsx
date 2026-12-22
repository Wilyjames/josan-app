// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221) — « Rundgang der Prüfungen » sous le Steuerpult (concept §3.3, §3.4,
//  §18.1–18.5, §20.1–20.7). EN LECTURE, sur une COPIE : rien n'est lu dans la base, rien n'est écrit ni envoyé.
//   · « Nachspielen » recalcule MAINTENANT E1–E6 et H2 (et les cas R qu'ils ouvrent) par la règle commune V2 sur les données
//     fictives du banc (nachspielen.js) : valeur obtenue, valeur attendue, date simulée ; la comparaison est faite par le code.
//   · « Prüflauf » = le dernier lauf de recette réel, tel que src/modules/v2/recette/geprueft.gen.js l'a enregistré
//     (fassung, date, UTC n/n, Berlin n/n) ; absent → « nicht geprüft ». Rien n'est re-daté ni deviné.
//   · §20 : le relevé des références (referenzen20.gen.json, généré par scripts/planspiel-rundgang-1221/referenzen-gen.mjs).
//  Profil : Geschäftsführung et Administrator ; tout autre profil : rien.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../../i18n.js";
import { rundgangLaufAn, lauf1222, zahlen1222 } from "./recette1222.js";   // recette 60, D17
import { FAELLE_DE } from "./faelleDe.js";
import { NACHSPIEL, MIT_NACHSPIEL, nachspielen as nachspielenAus } from "./nachspielen.js";
import REF from "./referenzen20.gen.json";
import STAND from "./rundgang.gen.json";

// R33 / V2_HOSTS (ordre n°146) : aucun import de la V2. Le catalogue de recette (v2/recette/katalog.js), le dernier lauf par cas
//  et les essais rejoués par la règle V2 arrivent par rundgang.gen.json, écrit par scripts/planspiel-rundgang-1221/rundgang-gen.mjs ;
//  le banc rundgang-recette-1221 exige l'égalité avec la V2 vivante (--pruefen 0).
const { SECHS_VERSUCHE, HISTORISCH, FAELLE, LIEFERUNG } = STAND.katalog;
const geprueft = (id) => STAND.geprueft[id] || null;
const nachspielen = (id) => nachspielenAus(id, STAND);
export const RUNDGANG_STAND = STAND.datum;

export const RUNDGANG_SICHT = Object.freeze(["chefin", "master"]);
const REITER = [["versuche", "Sechs Versuche"], ["historisch", "Zwei alte Fälle"], ["faelle", "60 Fälle"], ["lieferung", "Nachweise je Lieferung"], ["verweise", "Verweise"]];
const ABSCHNITTE = [["18.1", "Rechnungen und Ressourcen"], ["18.2", "Entscheidungen und Gleichzeitigkeit"], ["18.3", "Bedienung, Tempo und Rechte"], ["18.4", "Fälle vom 15.12."]];
const SEKTION_DE = {
  "20.1": "Arbeitsstand, auf dem das Konzept beruht", "20.2": "Zustand, Kette und Steuerung", "20.3": "Simulation, Ressourcen, Prognose und Selbstständigkeit",
  "20.4": "Verbindungen zwischen den Fachbereichen", "20.5": "Arbeiten vom 14.12. in der Zusammenführung vom 15.12.", "20.6": "Verweise für die sechs Versuche und die Selbstständigkeit",
};
const PROTOKOLL_DE = ["geprüfte Fassung", "Profil ohne Namen", "Schalter", "simuliertes Datum", "Zeitzone", "Datensatz", "erwartet", "erhalten", "Vorbehalte"];
const LAUF_RE = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}) UTC/;

/** fix:rundgang_prueflauf_1222 AN : le lauf du 22.12 (app et Stadt) pour les cas R ; sinon le lauf d'hier. */
const laufVon = (id) => (rundgangLaufAn() && lauf1222(id)) || laufText(id);

/** Le dernier lauf de recette enregistré pour un cas, en mots ; absent ou illisible → « nicht geprüft ». */
export function laufText(id, lesen = geprueft) {
  let g = null; try { g = lesen(id); } catch { g = null; }
  const m = g && typeof g.datum === "string" ? LAUF_RE.exec(g.datum) : null;
  if (!g || !m) return { text: tt("Prüflauf: nicht geprüft"), gruen: null };
  const erg = g.ergebnis === "vert" ? "grün" : g.ergebnis === "rouge" ? "rot" : "nicht geprüft";
  return { text: `${tt("Prüflauf vom")} ${m[3]}.${m[2]}.${m[1]}, ${m[4]}:${m[5]} UTC · ${tt("Fassung")} ${g.rev} · UTC ${g.utc} · Berlin ${g.berlin} · ${tt(erg)}`, gruen: g.ergebnis === "vert" };
}

function Ergebnis({ r }) {
  if (!r) return null;
  if (r.fehler) return <p className="pp-hinweis pp-warn" data-nachspiel-fehler="">{tt("Nachspielen: nicht gelesen (Rechnung abgebrochen).")}</p>;
  return (
    <div data-nachspiel={r.id} data-gleich={r.gleich ? "ja" : "nein"}>
      <p className="pp-hinweis">{`${tt("Simuliertes Datum")}: ${r.datum} · ${tt("auf einer Kopie, erfundene Daten")} · ${tt("gerechnet von der V2-Regel am")} ${RUNDGANG_STAND}`}</p>
      <ul className="pp-schritte">
        {r.werte.map((w) => (
          <li key={w.was} data-wert-gleich={w.gleich ? "ja" : "nein"}>
            <b>{tt(w.was)}</b><br />
            {`${tt("erwartet")}: ${w.erwartet} · ${tt("erhalten")}: ${w.erhalten} · `}<span className={w.gleich ? "pp-ok" : "pp-warn"}>{tt(w.gleich ? "wie erwartet" : "anders als erwartet")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fall({ f, ergebnisse, spielen, mitKnopf = true }) {
  const [titel, erwartet] = FAELLE_DE[f.id] || [f.titel, f.erwartet];
  const lauf = laufVon(f.id);
  const via = NACHSPIEL[f.id] ? f.id : MIT_NACHSPIEL[f.id] || null;
  return (
    <li className="pp-zeile" data-fall={f.id}>
      <div className="pp-kopf"><b>{`${f.id} · ${tt(titel)}`}</b></div>
      <div className="pp-meta"><span><b>{tt("Erwartet")}:</b> {tt(erwartet)}</span></div>
      <div className="pp-meta"><span data-lauf={lauf.gruen == null ? "" : lauf.gruen ? "gruen" : "nein"}>{lauf.text}</span></div>
      {lauf.grund ? <p className="pp-hinweis" data-lauf-grund="">{tt(lauf.grund)}</p> : null}
      {via && mitKnopf ? <button type="button" className="pp-mehr" data-geste="rundgang-nachspielen" data-mit={via} onClick={() => spielen(via)}>{via === f.id ? tt("Nachgespielt zeigen") : `${tt("Nachgespielt zeigen mit")} ${via}`}</button> : null}
      {!via ? <p className="pp-hinweis">{f.id === "H1" ? tt("Hier nicht nachgespielt: die Ruhezeit-Regel rechnet der Personal-Motor; es gilt der Prüflauf.") : tt("Hier nicht nachgespielt: es gilt der Prüflauf.")}</p> : null}
      {via ? <Ergebnis r={ergebnisse[via]} /> : null}
    </li>
  );
}

export default function Rundgang({ profil = null, start = "versuche", abschnittStart = "18.1" }) {
  const [reiter, setReiter] = useState(start);
  const [abschnitt, setAbschnitt] = useState(abschnittStart);
  const [ergebnisse, setErgebnisse] = useState({});
  if (!RUNDGANG_SICHT.includes(profil)) return null;
  const spielen = (id) => setErgebnisse((e) => ({ ...e, [id]: nachspielen(id) }));
  const alle = () => setErgebnisse((e) => ({ ...e, ...Object.fromEntries(SECHS_VERSUCHE.map((v) => [v.id, nachspielen(v.id)])) }));
  const gruen = (ids) => ids.filter((id) => laufVon(id).gruen === true).length;
  return (
    <div className="pp-rundgang" data-anker="planspiel-rundgang-recette" style={{ marginTop: "1rem", paddingTop: ".75rem", borderTop: "1px solid #1C3345" }}>
      <h3>{tt("Rundgang der Prüfungen")}</h3>
      <p className="pp-unter">{tt("Die Prüffälle des Konzepts auf einer Kopie mit erfundenen Daten: sehen, was die Regel beim Nachspielen ergibt und was der letzte Prüflauf ergeben hat. Nichts wird gelesen, geschrieben oder gesendet.")}</p>
      <div className="pp-reiter" role="group" aria-label={tt("Rundgang der Prüfungen")}>
        {REITER.map(([k, n]) => <button key={k} type="button" aria-pressed={reiter === k} data-rundgang-reiter={k} onClick={() => setReiter(k)}>{tt(n)}</button>)}
      </div>

      {reiter === "versuche" ? (
        <div data-rundgang-teil="versuche">
          <p className="pp-unter">{tt("Sechs Versuche, die zeigen, wo die alte Rechnung falsch zählte (Konzept 3.3).")}</p>
          <button type="button" className="pp-mehr" data-geste="rundgang-alle-nachspielen" onClick={alle}>{tt("Alle sechs nachgespielt zeigen")}</button>
          <ol className="pp-liste">{SECHS_VERSUCHE.map((f) => <Fall key={f.id} f={f} ergebnisse={ergebnisse} spielen={spielen} />)}</ol>
        </div>
      ) : null}

      {reiter === "historisch" ? (
        <div data-rundgang-teil="historisch">
          <p className="pp-unter">{tt("Zwei alte Fälle, nachgespielt (Konzept 3.4).")}</p>
          <ol className="pp-liste">{HISTORISCH.map((f) => <Fall key={f.id} f={f} ergebnisse={ergebnisse} spielen={spielen} />)}</ol>
        </div>
      ) : null}

      {reiter === "faelle" ? (
        <div data-rundgang-teil="faelle">
          {rundgangLaufAn() ? <p className="pp-unter" data-rundgang-zahlen="">{zahlen1222()}</p> : null}
          <div className="pp-filter" role="group" aria-label={tt("Abschnitt")}>
            {ABSCHNITTE.map(([k, n]) => <button key={k} type="button" aria-pressed={abschnitt === k} data-abschnitt={k} onClick={() => setAbschnitt(k)}>{`${k} · ${tt(n)}`}</button>)}
          </div>
          <ol className="pp-liste">{FAELLE.filter((f) => f.abschnitt === abschnitt).map((f) => <Fall key={f.id} f={f} ergebnisse={ergebnisse} spielen={spielen} />)}</ol>
        </div>
      ) : null}

      {reiter === "lieferung" ? (
        <div data-rundgang-teil="lieferung">
          <p className="pp-unter">{tt("Für jede Lieferung: welche Fälle sie belegen muss und welche Nachweise aufbewahrt werden (Konzept 18.5).")}</p>
          <ol className="pp-liste">
            {Object.entries(LIEFERUNG).map(([los, l]) => (
              <li key={los} className="pp-zeile" data-lieferung={los}>
                <div className="pp-kopf"><b>{`${tt("Lieferung")} ${los}`}</b><span className="pp-meta">{`${gruen(l.ids)} ${tt("von")} ${l.ids.length} ${tt("Fällen im letzten Prüflauf grün")}`}</span></div>
                <div className="pp-meta"><span><b>{tt("Fälle")}:</b> {l.ids.join(", ")}</span></div>
                <div className="pp-meta"><span><b>{tt("Nachweise")}:</b> {l.belege.map((b) => tt(b)).join(", ")}</span></div>
              </li>
            ))}
          </ol>
          <p className="pp-hinweis">{`${tt("Jeder Bericht nennt")}: ${PROTOKOLL_DE.map((x) => tt(x)).join(", ")}.`}</p>
        </div>
      ) : null}

      {reiter === "verweise" ? (
        <div data-rundgang-teil="verweise">
          <p className="pp-unter">{`${tt("Die Verweise des Konzepts auf Code und Dokumente, heute nachgesehen")} (${tt("Stand")} ${REF.datum}).`}</p>
          <ol className="pp-liste">
            {Object.entries(REF.sektionen).map(([s, x]) => (
              <li key={s} className="pp-zeile" data-sektion={s}>
                <div className="pp-kopf"><b>{`${s} · ${tt(SEKTION_DE[s] || s)}`}</b></div>
                <div className="pp-meta"><span>{`${x.gesamt} ${tt("Verweise")} · ${Object.entries(x.status).map(([k, n]) => `${n} ${tt(k)}`).join(" · ")}`}</span></div>
                {x.abweichend.length ? <div className="pp-meta"><span className="pp-warn">{`${tt("Abweichend")}: ${x.abweichend.map((a) => `${a.id} (${tt(a.status)})`).join(", ")}`}</span></div> : null}
              </li>
            ))}
            <li className="pp-zeile" data-sektion="20.7">
              <div className="pp-kopf"><b>{`20.7 · ${tt("Reichweite und Grenzen")}`}</b></div>
              <div className="pp-meta"><span>{tt("Diese Liste zeigt nur, dass Datei und Auszug vorhanden sind. Sie zeigt nicht, dass ein Schalter an ist, dass eine Migration in einer Datenbank angewendet ist oder dass eine Geste ihr Ergebnis bringt.")}</span></div>
              <div className="pp-meta"><span>{tt("Die sechs Versuche und die zwei alten Fälle stehen oben nachgespielt; jede Fassung rechnet sie mit der V2-Regel neu und vergleicht.")}</span></div>
            </li>
          </ol>
        </div>
      ) : null}
    </div>
  );
}
