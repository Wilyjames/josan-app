// NUIT 30.11 · L3 vague 2 (C12) — le Zahlungseingang d'une Rechnung confirmée, dans RechnungAbgleich,
// sous rechnung:bezahlt_1130 (AUS : rien). Une seule vérité : la Zuordnung (rechnungBezahlt.js) ; le LV-Tracker la lit.
import { useState } from "react";
import { tt } from "../../../i18n.js"; import DatumFeld from "../../../components/DatumFeld.jsx";   // agenten-datumfeld ③ : plus d'input de date nu
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { rechnungRepository } from "../rechnungRepository.js";
import { rechnungBezahltAn, bezahltTag } from "../rechnungBezahlt.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx";

const de = (iso) => (iso ? iso.split("-").reverse().join(".") : "");

export default function ZahlungseingangFeld({ e, toast, darfSchreiben = true }) {
  const z = (e && e.zrec) || null;
  const nr = String((z && z.nr) || (e && e.rechnr) || "").trim();
  const [datum, setDatum] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  if (!rechnungBezahltAn() || !z || !z.bestaetigt || !nr) return null;
  const bezahlt = bezahltTag(z.bezahltAm);
  const setzen = async (wert) => {
    if (laeuft) return; setLaeuft(true);
    try {
      await rechnungRepository.bezahltSetzen({ nr, datum: wert, akteur: akteurPerson(verlaufAkteur()) || "", baustelle: (e && e.title) || "" });
      toast && toast(wert ? `${tt("Zahlungseingang erfasst")} · ${nr} · ${de(wert)}` : `${tt("Zahlungseingang zurückgenommen")} · ${nr}`);
      setDatum("");
    } catch (err) { toast && toast(tt(String((err && err.message) || err)), "err"); }
    finally { setLaeuft(false); }
  };
  if (bezahlt) return <span className="wchip green" data-anker="rechnung-bezahlt">{tt("bezahlt")} {de(bezahlt)} <WartetAufNetz schluessel="state:rechnungzuordnung" id={e.key} klasse="wchip amber" wort="noch nicht beim Server" />
    {darfSchreiben && <button type="button" className="linkbtn no-print" data-a="bezahltZurueck" aria-label={tt("Zurücksetzen")} disabled={laeuft} onClick={() => setzen("")}>↩</button>}</span>;
  if (!darfSchreiben) return <span className="wchip amber" data-anker="rechnung-offen">{tt("nicht bezahlt")}</span>;
  return <span className="no-print" data-anker="rechnung-zahlungseingang" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
    <DatumFeld className="inp" aria-label={tt("Zahlungseingang")} value={datum} onChange={(ev) => setDatum(ev.target.value)} />
    <button type="button" className="btn-mini green" data-a="bezahltSetzen" disabled={laeuft || !bezahltTag(datum)} title={!bezahltTag(datum) ? tt("Bitte zuerst ein gültiges Datum wählen") : undefined} onClick={() => setzen(datum)}>💶 {tt("Zahlungseingang")}</button>
  </span>;
}
