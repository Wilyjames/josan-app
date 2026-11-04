// ============================================================
//  30.10.2026 · K3-ZUSCHLAG-SAETZE — DER SCHIRM DES LOHNMANAGERS : ZUSCHLÄGE,
//  ÜZ MIT TAGESREFERENZ UND VERPFLEGUNG « AB DATUM », MIT HISTORIE.
//  (Inhaber Nr. 9, Koordinator #20 6521778616 / 6521783276 ; Logik und Tür :
//  ../zuschlagSaetze.js)
//
//  Ohne das Recht `lohn.zuschlaege_bearbeiten` : nur lesen — Übersicht und
//  Historie ohne Eingabe (Rechte-Regel 6491613069 ②, K3-PRÜFER-G 6522716428) ;
//  der Server (trg_12) verweigert ohnehin.
// ============================================================
import { useEffect, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { geschlosseneMonate } from "../../abschluss/logic.js";
import { darfZuschlaegeBearbeiten, ZS_NUR_LESEN, saetzeUebersicht, eingabePruefen, zuschlagSatzEintragen, nochNichtInKraft, datumDe,
  ART_UEZ, ART_VMA, EINHEIT_PROZ, EINHEIT_EUR } from "../zuschlagSaetze.js";

const komma = (x) => (x == null || Number.isNaN(x) ? "—" : String(x).replace(".", ","));

export default function ZuschlagSaetze({ sd, setStammdaten, drole, journal = null, toast = null, geschlossen: geschlossenProp = null }) {
  const darf = darfZuschlaegeBearbeiten(drole);
  const heute = heuteIso();
  const [wahl, setWahl] = useState("");
  const [wert, setWert] = useState("");
  const [referenz, setReferenz] = useState("");
  const [einheit, setEinheit] = useState(EINHEIT_PROZ);   // K1-LOHN-ZUSCHLAG : % vom Grundlohn oder € pro Stunde (Inhaber 30.10. 20:30Z)
  const [ab, setAb] = useState(heute);
  const [fehler, setFehler] = useState([]);
  const [geschlossenGeladen, setGeschlossen] = useState([]);
  useEffect(() => {
    if (!darf || geschlossenProp) return undefined;
    let aus = false;
    Promise.resolve(abschlussRepository.list()).then((alle) => { if (!aus) setGeschlossen(geschlosseneMonate(alle)); }).catch(() => {});
    return () => { aus = true; };
  }, [darf, geschlossenProp]);
  const geschlossen = geschlossenProp || geschlossenGeladen;
  const zeilen = saetzeUebersicht(sd, heute);
  const gewaehlt = zeilen.find((z) => `${z.art}|${z.name}` === wahl) || null;
  const mitEinheit = !!gewaehlt && gewaehlt.art !== ART_VMA;
  const eingabe = gewaehlt ? { art: gewaehlt.art, name: gewaehlt.name, wert, gueltigAb: ab, ...(mitEinheit && einheit === EINHEIT_EUR ? { einheit: EINHEIT_EUR } : {}),
    ...(gewaehlt.art === ART_UEZ ? { referenz } : {}), ...(gewaehlt.art === ART_VMA ? { schwelle: referenz } : {}) } : { art: "" };
  const uebernehmen = async () => {
    const f = eingabePruefen(eingabe, { sd, geschlossen });
    setFehler(f);
    if (f.length) return;
    try {
      await zuschlagSatzEintragen({ sd, eingabe, drole, geschlossen, schreiben: setStammdaten, journal });
      setWert(""); setReferenz("");
      toast && toast(tt("Satz gespeichert"));
    } catch (e) {
      setFehler([String((e && e.message) || e)]);
    }
  };
  return (
    <section className="sec" data-testid="zuschlag-saetze">
      <div className="sec-h"><span className="sec-n">%</span>
        <span className="sec-t">{tt("ZUSCHLAGSSÄTZE AB DATUM — NACHT · SONNTAG · FEIERTAG · ÜZ · VERPFLEGUNG")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder Zuschlag in % vom Stundensatz (Grundlohn + Funktionszusatz) oder in € pro Stunde. Ein neuer Satz gilt ab seinem Datum. Abrechnungen davor bleiben unverändert ; ein geschlossener Monat wird nie geändert. ÜZ = Netto-Stunden EINES Einsatzes über der Tagesreferenz (Standard 8 h) ; zwei Einsätze am selben Tag werden nicht zusammengezählt (Inhaber-Entscheid : je Einsatz). Die Tagesreferenz gilt für alle, auch in Teilzeit. Kein Samstagszuschlag.")}</div>
        {!darf && <div className="hint" data-testid="zs-nur-lesen">{tt(ZS_NUR_LESEN)}</div>}
        {darf && <div className="kf-lt-akt no-print">
          <JosanWahl className="inp w-text" value={wahl} aria-label={tt("Art")} data-testid="zs-art"
            onChange={(e) => { setWahl(e.target.value); setFehler([]); }}>
            <option value="">{tt("— Art wählen —")}</option>
            {zeilen.filter((z) => !z.gesperrt).map((z) => <option key={`${z.art}|${z.name}`} value={`${z.art}|${z.name}`}>{z.name}</option>)}
          </JosanWahl>
          <label className="fns">{tt("Satz")}{" "}
            <input className="inp w-menge" type="number" step={gewaehlt && (gewaehlt.art === ART_VMA || einheit === EINHEIT_EUR) ? "0.01" : "0.1"} min="0" inputMode="decimal"
              value={wert} aria-label={tt("Satz")} data-testid="zs-wert" onChange={(e) => setWert(e.target.value)} />
            {" "}{gewaehlt && !mitEinheit ? gewaehlt.einheit : ""}
          </label>
          {mitEinheit && (
            <JosanWahl className="inp" value={einheit} aria-label={tt("Einheit")} data-testid="zs-einheit" onChange={(e) => setEinheit(e.target.value === EINHEIT_EUR ? EINHEIT_EUR : EINHEIT_PROZ)}>
              <option value={EINHEIT_PROZ}>{tt("% vom Stundensatz (Grundlohn + Funktionszusatz)")}</option>
              <option value={EINHEIT_EUR}>{tt("€ pro Stunde")}</option>
            </JosanWahl>)}
          {gewaehlt && gewaehlt.art === ART_UEZ && (
            <label className="fns">{tt("Tagesreferenz")}{" "}
              <input className="inp w-menge" type="number" step="0.25" min="0" inputMode="decimal" placeholder="8"
                value={referenz} aria-label={tt("Tagesreferenz")} data-testid="zs-referenz" onChange={(e) => setReferenz(e.target.value)} /> h
            </label>)}
          {gewaehlt && gewaehlt.art === ART_VMA && (
            <label className="fns">{tt("Schwelle")}{" "}
              <input className="inp w-menge" type="number" step="0.5" min="0" inputMode="decimal" placeholder={komma(gewaehlt.schwelle)}
                value={referenz} aria-label={tt("Schwelle")} onChange={(e) => setReferenz(e.target.value)} /> h
            </label>)}
          <label className="fns">{tt("gültig ab")}{" "}
            <DatumFeld className="inp w-datum" value={ab} onChange={(e) => setAb(clean(e.target.value))} />
          </label>
          <button className="btn sm" data-testid="zs-uebernehmen" onClick={uebernehmen} disabled={!gewaehlt} title={!gewaehlt ? tt("Zuerst eine Zuschlagsart wählen") : ""}>{tt("Übernehmen")}</button>
        </div>}
        {fehler.length > 0 && <div className="hint err" role="alert" data-testid="zs-fehler">{fehler.map((f) => tt(f)).join(" · ")}</div>}
        <div className="table-scroll"><table className="tbl tbl-karten">
          <thead><tr><th>{tt("Art")}</th><th className="r">{tt("Heute")}</th><th>{tt("Verlauf (gültig ab)")}</th></tr></thead>
          <tbody>{zeilen.map((z) => (
            <tr key={`${z.art}|${z.name}`}>
              <td className="b" data-lbl={tt("Art")}>{z.name}</td>
              <td className="r mono" data-lbl={tt("Heute")}>{z.jetzt == null ? tt("kein Satz") : `${komma(z.jetzt)} ${z.einheit}`}
                {z.art === ART_UEZ && z.referenz != null ? ` · ${komma(z.referenz)} h/${tt("Tag")}` : ""}
                {z.art === ART_VMA ? ` · ${tt("ab")} ${komma(z.schwelle)} h` : ""}</td>
              <td data-lbl={tt("Verlauf (gültig ab)")}>{z.versionen.length ? z.versionen.map((v) => (
                <span key={v.ab || "immer"} className={`wchip${v.aktiv ? "" : " grau"}`}>
                  {komma(v.wert)} {v.einheit || z.einheit}{v.referenz != null ? ` / ${komma(v.referenz)} h` : ""} {v.ab ? `${tt("ab")} ${datumDe(v.ab)}` : tt("seit jeher")}
                  {!v.aktiv ? ` (${tt("aus")})` : ""}{nochNichtInKraft(v.ab, heute) ? ` · ${tt("noch nicht in Kraft")}` : ""}</span>
              )) : <span className="fns">—</span>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </section>
  );
}
