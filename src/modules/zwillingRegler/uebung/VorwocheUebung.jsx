// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 82 : « Übung mit der Vorwoche ». La Vertretung répond à des questions
//  tirées de la chaîne MESURÉE de la semaine close, voit la réponse chiffrée, recommence quand elle veut. Rien
//  n'est écrit. Monté sous le curseur « Vorwoche » du Leitstand, clé zwilling:vorwoche_uebung_1213.
//  N2 · 13.12 (ligne 82, suite) : + les décisions réelles de la semaine close, lues dans le Verlauf (gestes reliés aux
//  objets), clé allumée seulement ; le module des questions et la lecture partent à la demande. Lecture tombée : les
//  questions de la chaîne seules, comme avant.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpUmschalter, ZpAktion, ZpMeldung, ZpLeer } from "../premium/Teile.jsx";
import { vorwocheUebung, uebungAuswerten, vorwocheMessen, vorwocheUebungAn } from "./vorwocheUebung.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js"; import SichtAnker from "../../../components/SichtAnker.jsx"; import { appTempoAn } from "../../../lib/appTempo1223.js";

/** Les questions des décisions de la semaine close (null tant que rien n'est lu). `lesen` : bancs et scènes. */
async function entscheidungenLaden(heute, lesen) {
  const fenster = zeitraumFenster("vorwoche", heute);
  const [{ vorwocheEntscheidungen, entscheidungsFragen }, liste] = await Promise.all([
    import("./vorwocheEntscheidungen.js"),
    (lesen || (async (d, sp) => (await import("../../../lib/verlauf.js")).verlaufListe(d, sp)))(null, { von: fenster.montag, bis: fenster.bis }),
  ]);
  return entscheidungsFragen(vorwocheEntscheidungen(liste, fenster));
}
export function useVorwocheEntscheidungen(heute, lesen = null) {
  const [fragen, setFragen] = useState(null);
  useEffect(() => {
    if (!heute) return undefined;
    let weg = false;
    entscheidungenLaden(heute, lesen).then((f) => { if (!weg) setFragen(f); }, () => { if (!weg) setFragen([]); });
    return () => { weg = true; };
  }, [heute, lesen]);
  return fragen;
}

/** Monté sous le Leitstand : `daten` (la lecture du Leitstand), `faelle`, `heute`. Clé éteinte ou rien lu : rien. */
export function VorwocheUebungTor({ daten, faelle = [], heute = "" }) {
  if (!vorwocheUebungAn() || !daten) return null;
  return <VorwocheMitEntscheidungen daten={daten} faelle={faelle} heute={heute} />;
}
function VorwocheMitEntscheidungen({ daten, faelle, heute }) {
  // C2-VITESSE 23.12 (perf:app_tempo_1223) : cette lecture est le journal ENTIER d'une semaine (jusqu'à 5000 lignes, page par page) ;
  // elle partait à chaque ouverture pour un exercice tout en bas de la Lage. AN : quand l'exercice approche de l'écran. AUS : au montage.
  const [spaeter] = useState(() => appTempoAn()); const [nah, setNah] = useState(!spaeter);
  const entscheidungen = useVorwocheEntscheidungen(nah ? heute : "");
  return <>{spaeter && !nah && <SichtAnker onSicht={() => setNah(true)} />}<VorwocheUebung r={vorwocheMessen(daten, faelle, heute)} entscheidungen={entscheidungen} /></>;
}

export default function VorwocheUebung({ r, entscheidungen = null }) {
  const u = useMemo(() => vorwocheUebung(r, entscheidungen), [r, entscheidungen]);
  const [antworten, setAntworten] = useState({});
  if (!u) {
    return <Zp anker="zwilling.vorwoche-uebung"><ZpKarte label={tt("Übung mit der Vorwoche")}>
      <ZpLeer ungemessen titel={tt("Keine Übung möglich")} text={tt("Die Vorwoche ist nicht gemessen — ohne gemessene Zahlen stellt die Übung keine Frage.")} />
    </ZpKarte></Zp>;
  }
  const bilanz = uebungAuswerten(u, antworten);
  return (
    <Zp anker="zwilling.vorwoche-uebung">
      <ZpKarte label={tt("Übung mit der Vorwoche")}>
        <ZpKopf marke={tt("Übung")} titel={tt("Übung mit der Vorwoche")} satz={tt("Die vergangene Woche, nachgespielt: antworten, dann die gemessene Zahl sehen. Eine Übung ändert nichts.")} />
        <ZpListe label={tt("Fragen")}>
          {u.fragen.map((f, i) => {
            const a = antworten[f.id];
            return <ZpZeile key={f.id} rang={i + 1} titel={tt(f.frage)} anker={"zwilling.vorwoche-uebung." + f.id}
              mehr={<>
                <ZpUmschalter label={tt(f.frage)} wert={a} optionen={f.optionen.map((o) => ({ key: o.key, label: tt(o.text) }))}
                  onWahl={(k) => { if (a == null) setAntworten((x) => ({ ...x, [f.id]: k })); }} />
                {a != null ? <ZpMeldung fehler={a !== f.richtig}>{(a === f.richtig ? "✓ " + tt("Richtig.") : "✗ " + tt("Gemessen war:")) + " " + f.erklaerung}</ZpMeldung> : null}
              </>} />;
          })}
        </ZpListe>
        <ZpMeldung>{bilanz.beantwortet < bilanz.von
          ? `${bilanz.beantwortet} ${tt("von")} ${bilanz.von} ${tt("beantwortet")}`
          : `${bilanz.richtig} ${tt("von")} ${bilanz.von} ${tt("richtig")}`}</ZpMeldung>
        {bilanz.beantwortet > 0 ? <ZpAktion art="sek" onClick={() => setAntworten({})} data-anker="zwilling.vorwoche-uebung.neu">{tt("Noch einmal üben")}</ZpAktion> : null}
      </ZpKarte>
    </Zp>
  );
}
