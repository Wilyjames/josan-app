// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 82 : « Übung mit der Vorwoche ». La Vertretung répond à des questions
//  tirées de la chaîne MESURÉE de la semaine close, voit la réponse chiffrée, recommence quand elle veut. Rien
//  n'est écrit. Monté sous le curseur « Vorwoche » du Leitstand, clé zwilling:vorwoche_uebung_1213.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpUmschalter, ZpAktion, ZpMeldung, ZpLeer } from "../premium/Teile.jsx";
import { vorwocheUebung, uebungAuswerten, vorwocheMessen, vorwocheUebungAn } from "./vorwocheUebung.js";

/** Monté sous le Leitstand : `daten` (la lecture du Leitstand), `faelle`, `heute`. Clé éteinte ou rien lu : rien. */
export function VorwocheUebungTor({ daten, faelle = [], heute = "" }) {
  if (!vorwocheUebungAn() || !daten) return null;
  return <VorwocheUebung r={vorwocheMessen(daten, faelle, heute)} />;
}

export default function VorwocheUebung({ r }) {
  const u = useMemo(() => vorwocheUebung(r), [r]);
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
