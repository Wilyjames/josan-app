// ZWILLING-LOHN 1224 (Z4) — L'ÉTAPE « AUSZAHLUNG » : l'Administrator dit que le salaire est parti, pour toutes les personnes freigegeben ou pour quelques-unes, avec le jour. Il peut le reprendre, avec une raison.
//  Aucun virement ne part d'ici. Les autres lisent où ça en est. Les montants : seulement pour qui les lit déjà (kette.js).
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";
import { auszahlungBestaetigen, auszahlungZuruecknehmen, darfAuszahlung } from "../../lohn/auszahlung1224.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { ZnKnopf } from "../kern/Karten.jsx";
import "./lohnStunden.css";

const deTag = (t) => String(t || "").split("-").reverse().join("."), mz = (n) => `${n} ${tt(n === 1 ? "Person" : "Personen")}`;
function Haken({ l, wahl, setWahl, sperre, rechts }) {
  const um = (id, ja) => { const n = new Set(wahl); if (ja) n.add(id); else n.delete(id); setWahl(n); };
  return <ul className="abn-std-liste">{l.map((x) => <li key={x.id}><label><input type="checkbox" checked={wahl.has(x.id)} disabled={sperre} onChange={(e) => um(x.id, e.target.checked)} /><span>{x.name}<small>{rechts(x)}</small></span></label></li>)}</ul>;
}

export default function LohnAuszahlung({ s, monat, profil, neu, heute = berlinTag(new Date()), bestaetigen = auszahlungBestaetigen, zuruecknehmen = auszahlungZuruecknehmen }) {
  const [auf, setAuf] = useState(""), [wahl, setWahl] = useState(() => new Set()), [am, setAm] = useState(""), [grund, setGrund] = useState(""), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null), imFlug = useRef(false);
  const frei = s.bereite || [], bezahlt = s.bezahlt || [], tage = [...new Set(bezahlt.map((x) => x.am))].sort();
  const darf = darfAuszahlung(profil), offenJetzt = auf === "ja" ? frei : auf === "nein" ? bezahlt : [], gewaehlt = offenJetzt.filter((x) => wahl.has(x.id));
  const oeffnen = (was) => { setAuf(was); setWahl(new Set()); setMeldung(null); setGrund(""); setAm(""); };
  const fehlt = !gewaehlt.length ? "Bitte Personen wählen." : auf === "ja" ? (!am ? "Bitte den Tag der Zahlung eintragen." : am > heute ? "Der Tag liegt in der Zukunft." : am < `${monat}-01` ? "Der Tag liegt vor dem Monat." : "") : grund.trim().length < 3 ? "Bitte den Grund sagen." : "";
  const los = async () => {
    if (imFlug.current || fehlt) return; imFlug.current = true; setLaeuft(true); setMeldung(null); const personen = gewaehlt.map((x) => x.id), ja = auf === "ja";
    let r; try { r = await (ja ? bestaetigen({ monat, personen, am }) : zuruecknehmen({ monat, personen, grund: grund.trim() })); } catch { r = { fehler: "Nicht gespeichert. Bitte noch einmal versuchen." }; }
    imFlug.current = false; setLaeuft(false);
    if (r.fehler) { setMeldung({ fehler: true, text: r.fehler }); return; }
    setAuf(""); setWahl(new Set()); setMeldung({ text: ja ? `${mz(r.neu)} ${tt("als bezahlt bestätigt")}.${r.schon ? ` ${mz(r.schon)} ${tt("schon vorher")}.` : ""}` : `${tt("Bei")} ${mz(r.zurueck)} ${tt("zurückgenommen")}.` }); if (neu) neu();
  };
  return <div className="abn-std abn-lohn-aus" data-anker="abn.lohn-auszahlung">
    {bezahlt.length ? <p className="abn-satz">{mz(bezahlt.length)} {tt("bezahlt")}: {tage.map(deTag).join(", ")}. <span className="abn-klein">{tt("Bestätigt von")} {[...new Set(bezahlt.map((x) => x.von))].join(", ")}</span></p> : null}
    {meldung ? <p className="abn-meldung" data-fehler={meldung.fehler || undefined} role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</p> : null}
    {!darf ? (frei.length ? <p className="abn-klein">{tt("Das bestätigt die Administration.")}</p> : null)
      : !auf ? <div className="abn-reihe">{frei.length ? <ZnKnopf haupt data-geste="lohn-auszahlung-auf" onClick={() => { oeffnen("ja"); setWahl(new Set(frei.map((x) => x.id))); }}>{tt("Zahlung bestätigen")}</ZnKnopf> : null}{bezahlt.length ? <ZnKnopf data-geste="lohn-auszahlung-zurueck-auf" onClick={() => oeffnen("nein")}>{tt("Bestätigung zurücknehmen")}</ZnKnopf> : null}</div>
      : <div className="abn-std-tun">
        <p className="abn-klein">{tt(auf === "ja" ? "Nur bestätigen, was überwiesen ist. Von hier geht kein Geld raus." : "Wen betrifft es?")}</p>
        <Haken l={offenJetzt} wahl={wahl} setWahl={setWahl} sperre={laeuft} rechts={(x) => (auf === "ja" ? (x.auszahlung != null ? euro(x.auszahlung) : tt("freigegeben")) : `${tt("bezahlt am")} ${deTag(x.am)}`)} />
        {auf === "ja" ? <label className="abn-klein">{tt("Bezahlt am")}<DatumFeld className="abn-feld" min={`${monat}-01`} max={heute} value={am} disabled={laeuft} onChange={(e) => setAm(e.target.value)} /></label>
          : <label className="abn-klein">{tt("Grund")}<textarea className="abn-feld" rows={2} maxLength={300} value={grund} disabled={laeuft} onChange={(e) => setGrund(e.target.value)} /></label>}
        {fehlt ? <p className="abn-klein">{tt(fehlt)}</p> : null}
        <div className="abn-reihe"><ZnKnopf haupt data-geste="lohn-auszahlung-los" disabled={!!fehlt || laeuft} onClick={los}>{laeuft ? tt("Wird gespeichert …") : auf === "ja" ? `${mz(gewaehlt.length)} ${tt("als bezahlt bestätigen")}` : `${tt("Bei")} ${mz(gewaehlt.length)} ${tt("zurücknehmen")}`}</ZnKnopf><ZnKnopf disabled={laeuft} onClick={() => oeffnen("")}>{tt("Abbrechen")}</ZnKnopf></div>
      </div>}
  </div>;
}
