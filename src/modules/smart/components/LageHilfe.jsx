// S5-LAGE · 23.12.2026 — « HILFT JOSAN ? » (V5 §12) : une phrase, quatre nombres, et dessous ce qui a été évité (le bilan de la semaine).
//  Fermé, le bloc ne lit rien. Aucun nom, aucun profil : le serveur ne garde que des comptes.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZnAbschnitt } from "../../zwillingNeu/kern/Karten.jsx";
import { useMessung } from "../useBandMessung.js";

const deTag = (iso) => String(iso).slice(0, 10).split("-").reverse().join(".");
export function HilfeZahlen({ m }) {
  if (m === undefined) return <p className="zn-satz" role="status">{tt("Wird gelesen …")}</p>;
  if (m === null) return <p className="zn-satz">{tt("nicht gelesen")}</p>;
  if (!m.gezeigt && !m.schirme) return <p className="zn-satz">{tt("Noch nichts gezählt.")}</p>;
  const zeilen = [["Gesehen", m.gezeigt], ["Geöffnet", m.geoeffnet], ["Danach erledigt", m.geloest], ["Auf später gelegt", m.spaeter]];
  return (<>
    {m.geholfenProzent === null ? null : <p className="lgn-smart" data-anker="lage.hilfe.zahl"><b>{m.geholfenProzent.toLocaleString("de-DE")} %</b> {tt("der Hinweise von Josan führten dazu, dass die Sache erledigt wurde.")}</p>}
    <p className="lgn-hilfe" data-anker="lage.hilfe.satz">{m.gezeigt ? <>{tt("Von")} <b>{m.gezeigt.toLocaleString("de-DE")}</b> {tt("Hinweisen wurden")} <b>{m.geloest.toLocaleString("de-DE")}</b> {tt("nach dem Öffnen erledigt.")}</> : tt("Noch kein Hinweis gesehen.")}</p>
    <dl className="lgn-zahlen">{zeilen.map(([w, n]) => <div key={w}><dt>{tt(w)}</dt><dd>{n.toLocaleString("de-DE")}</dd></div>)}</dl>
    {m.schirme ? <p className="zn-satz">{tt("Auf")} {m.still.toLocaleString("de-DE")} {tt("von")} {m.schirme.toLocaleString("de-DE")} {tt("geöffneten Seiten hatte Josan nichts zu sagen.")}</p> : null}
    <p className="zn-satz">{tt("Seit")} {deTag(m.seit)}. {tt("Gezählt wird ohne Namen und ohne Profil.")}</p>
  </>);
}
function Zahlen() { return <HilfeZahlen m={useMessung(true)} />; }

/** @param zahlen le droit de voir les comptes (Geschäftsführung, Administrator) ; @param bilanz () => « Was hat Josan verhindert? » ou null */
export default function LageHilfe({ zahlen = false, bilanz = null }) {
  const [auf, setAuf] = useState(false);
  if (!zahlen && !bilanz) return null;
  return (
    <ZnAbschnitt titel={tt("Hilft Josan?")} data-anker="lage.hilfe">
      <details className="lgn-falte" onToggle={(e) => setAuf(e.currentTarget.open)}><summary>{tt(zahlen ? "Zahlen zeigen" : "Was hat Josan verhindert?")}</summary>
        {auf ? <>{zahlen ? <Zahlen /> : null}{bilanz ? bilanz() : null}</> : null}
      </details>
    </ZnAbschnitt>
  );
}
