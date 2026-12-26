// « Das hat Wily nicht verstanden » (A5, 24.12.2026) : la liste de l'Administration, à côté du Wörterbuch. Un clic « Das heißt … », et toute la firme en profite.
//  Clé josan:wily_lernt_1224 éteinte : null. Aucun nom : [Person], [Baustelle], [Zeit] tiennent la place. La cible n'est prise que si Wily la comprend.
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { SMART_KATALOG } from "../../../lib/smart/katalog.js";
import { lesbar, ausLesbar, zielPasst, beispielSatz, lernKern } from "../../../lib/assistent/wilyLernt1224.js";
import { lerntAn, lerntListe, lerntSetzen, trainierenAn } from "./speicher.js"; import { faul } from "../../../components/FaulerBildschirm.jsx"; import { wilySteht } from "../../../lib/nachDerLage.js";
import "./lernt.css";

const GRUND = { name: "Bitte ohne Namen: schreib [Person].", gesundheit: "Etwas über die Gesundheit merkt sich Wily nicht.", zahl: "Bitte ohne Zahl: schreib [Zahl] oder [Zeit].", platz: "Das nennt etwas, das im Satz nicht vorkommt.", gleich: "Das ist derselbe Satz.", form: "Bitte einen ganzen Satz.", weg: "Der Satz steht nicht mehr in der Liste." };
const wer = (l) => (l || []).map((p) => (p === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[p] || p)).join(", ");
const mal = (n) => (n === 1 ? "1-mal gefragt" : `${n}-mal gefragt`);

async function echtVersteht(satz, { drole, welt }) {
  const [{ frageStellen }, { bueroBefehl }, { katalogOrdre }] = await Promise.all([import("../../../lib/assistent/faktenraum.js"), import("../handelnBuero.js"), import("../../../lib/assistent/katalogOrdre1224.js")]);
  const k = { drole, person: { name: "" } }, e = frageStellen(satz, k, welt || {}); return !!(e && e.erkannt) || !!katalogOrdre(satz) || !!bueroBefehl(satz, { welt: welt || {}, kontext: k, jetzt: new Date() });
}

const Trainieren = faul(() => wilySteht().then(() => import("./WilyTrainieren1225.jsx")));   // 26.12 (A5) : sein Code zieht fast jeden Schirm des Büros nach (5 MB) ; unter « Start » holte er sie vor Wilys Feld
/** ZWILLING-SMART-4 25.12 : Schlüssel josan:wily_trainieren_1225 an, dann steht hier « Wily trainieren » ; aus : die Liste von gestern. */
export default function WilyLerntWahl(p) { return trainierenAn() ? <Trainieren {...p} /> : <WilyLerntSchirm {...p} />; }
export function WilyLerntSchirm({ drole, welt = null, lesen = lerntListe, setzen = lerntSetzen, versteht = echtVersteht, an = lerntAn }) {
  const [liste, setListe] = useState(undefined), [feld, setFeld] = useState({}), [offen, setOffen] = useState(null), [meldung, setMeldung] = useState({}), [alle, setAlle] = useState(false), aktiv = an();
  const laden = useCallback(() => { lesen().then((l) => setListe(Array.isArray(l) ? l : null), () => setListe(null)); }, [lesen]);
  useEffect(() => { if (aktiv) laden(); }, [aktiv, laden]);
  const saetze = useMemo(() => [...new Set(SMART_KATALOG.map((e) => e.satz))].sort((a, b) => a.localeCompare(b, "de")), []);
  if (!aktiv) return null;
  const auf = (liste || []).filter((e) => e.stand === "offen"), da = (liste || []).filter((e) => e.stand === "gelernt"), sag = (kern, text) => setMeldung((m) => ({ ...m, [kern]: text })), zeigt = alle ? auf : auf.slice(0, 10);
  const merken = async (e, roh) => {
    const ziel = ausLesbar(roh); if (!ziel) return sag(e.kern, "Bitte einen ganzen Satz."); if (lernKern(ziel) === e.kern) return sag(e.kern, GRUND.gleich); if (!zielPasst(e.satz, ziel)) return sag(e.kern, GRUND.platz);
    sag(e.kern, "Wily prüft …"); let gut; try { const sd = (welt && welt.data && welt.data.stammdaten) || {}, p = ((sd.mitarbeiter || [])[0] || {}).name; gut = await versteht(beispielSatz(ziel, p ? { person: p } : {}), { drole, welt }); } catch { gut = false; }
    if (!gut) return sag(e.kern, "Diesen Satz versteht Wily selbst nicht. Nimm einen aus der Liste oder sag es anders.");
    try { const r = await setzen(e.kern, ziel, "gelernt"); if (r && r.ok) { setOffen(null); sag(e.kern, ""); laden(); } else sag(e.kern, GRUND[r && r.grund] || "Das wurde nicht gespeichert."); } catch { sag(e.kern, "Das wurde nicht gespeichert. Versuch es gleich noch einmal."); }
    return undefined;
  };
  const stellen = async (e, stand) => { try { const r = await setzen(e.kern, null, stand); if (r && r.ok) laden(); else sag(e.kern, GRUND[r && r.grund] || "Das wurde nicht gespeichert."); } catch { sag(e.kern, "Das wurde nicht gespeichert. Versuch es gleich noch einmal."); } };
  return (
    <section className="wb card wlt" data-anker="wily-lernt">
      <h3 className="wb-t">{tt("Das hat Wily nicht verstanden")}</h3>
      <p className="wb-hinweis">{tt("Sag Wily, was gemeint war. Danach verstehen es alle in der Firma.")}</p>
      {liste === undefined ? <p className="wb-leer">{tt("Wird gelesen …")}</p> : liste === null ? <p className="wb-leer" data-anker="wily-lernt.ungelesen">{tt("Die Liste ist gerade nicht gelesen.")} <button type="button" className="btn-ghost" onClick={laden}>{tt("Noch einmal")}</button></p>
        : !auf.length ? <p className="wb-leer" data-anker="wily-lernt.leer">{tt("Gerade ist kein Satz offen.")}</p>
          : <ul className="wlt-liste">{zeigt.map((e) => {
            const wert = feld[e.kern] ?? (e.vorschlag ? lesbar(e.vorschlag) : ""), auf1 = offen === e.kern;
            return (
              <li key={e.kern} className="wlt-zeile" data-anker="wily-lernt.zeile">
                <div className="wlt-kopf"><span className="wb-wort">„{lesbar(e.satz)}“</span><span className="wb-her">{mal(e.anzahl)} · {wer(e.profile)} · {tt("zuletzt")} {anzeigeTag(String(e.zuletzt || ""))}</span></div>
                {e.vorschlag && !auf1 ? <p className="wlt-vor">{tt("Wily vermutet")}: „{lesbar(e.vorschlag)}“{e.vorschlag_n > 1 ? ` (${e.vorschlag_n}-mal bestätigt)` : ""}</p> : null}
                {auf1 ? <form className="wlt-form" onSubmit={(ev) => { ev.preventDefault(); merken(e, wert); }}>
                  <label className="wlt-feld"><span>{tt("Das heißt …")}</span><input className="inp" list="wily-lernt-saetze" autoFocus data-anker="wily-lernt.heisst" value={wert} maxLength={160} placeholder={tt("Frage oder Auftrag, wie Wily ihn kennt")} onChange={(ev) => setFeld((f) => ({ ...f, [e.kern]: ev.target.value }))} /></label>
                  <button type="submit" className="btn-prim" data-anker="wily-lernt.merken" disabled={!wert.trim()}>{tt("Merken")}</button><button type="button" className="btn-ghost" onClick={() => setOffen(null)}>{tt("Abbrechen")}</button></form>
                  : <div className="wlt-akt">{e.vorschlag ? <button type="button" className="btn-prim" data-anker="wily-lernt.stimmt" onClick={() => merken(e, lesbar(e.vorschlag))}>{tt("Stimmt")}</button> : null}
                    <button type="button" className={e.vorschlag ? "btn-ghost" : "btn-prim"} data-anker="wily-lernt.oeffnen" onClick={() => { setOffen(e.kern); sag(e.kern, ""); }}>{tt("Das heißt …")}</button><button type="button" className="btn-ghost" data-anker="wily-lernt.weg" onClick={() => stellen(e, "weg")}>{tt("Weg damit")}</button></div>}
                {meldung[e.kern] ? <p className="wlt-meldung" role="status">{tt(meldung[e.kern])}</p> : null}
              </li>); })}</ul>}
      {auf.length > zeigt.length ? <button type="button" className="btn-ghost" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({auf.length})</button> : null}
      {da.length ? <details className="wlt-da"><summary>{tt("Gelernt")} ({da.length})</summary><ul className="wlt-liste">{da.map((e) => (
        <li key={e.kern} className="wlt-zeile"><div className="wlt-kopf"><span className="wb-wort">„{lesbar(e.satz)}“</span><span className="wb-bed">{tt("heißt")} „{lesbar(e.heisst)}“</span></div><div className="wlt-akt"><button type="button" className="btn-ghost" data-anker="wily-lernt.zurueck" onClick={() => stellen(e, "offen")}>{tt("Rückgängig")}</button></div>{meldung[e.kern] ? <p className="wlt-meldung" role="status">{tt(meldung[e.kern])}</p> : null}</li>))}</ul></details> : null}
      <datalist id="wily-lernt-saetze">{saetze.map((s) => <option key={s} value={s} />)}</datalist>
    </section>
  );
}
