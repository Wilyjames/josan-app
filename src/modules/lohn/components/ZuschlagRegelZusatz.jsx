// ============================================================
//  30.10.2026 · K1-LOHN-ZUSCHLAG — DIE ZUSÄTZE DER TABELLE « ZUSCHLAG-REGELN »
//  (legacy/App.jsx#ZuschlagConfig, Inhaber-Auftrag 20:30Z mit Foto 1, #43 6532799236).
//
//  · ZuschlagEinheitWahl : je Regel « % vom Grundlohn » oder « € pro Stunde »
//    (« le lohnmanager peut lui-même entrer les taux en euro de tous les
//    zuschläge », QCM B1.2). Rechnung : lib/lohn.js#zuschlagEuro.
//  · UezSchwelle : die Art « Überstunden (nach X h/Tag) » trägt ihre Schwelle
//    (Standard 8 h, je Einsatz : QCM B1.1 a « par mission », B1.4 a « 8 h pour tous »).
//  · UezHinweis : eine ÜZ-Regel, die als Wochentag Mo–So angelegt ist, zahlt auf
//    JEDE Stunde. Rot markiert, mit dem Knopf « In ÜZ nach 8 h umwandeln » : neue
//    Version ab Datum, nichts gelöscht (../zuschlagSaetze.js#uezNach8hUmwandeln).
//
//  Eigene Datei, damit App.jsx zeilenneutral bleibt und LohnBereich.jsx
//  (K1-B1-DELTA, K1-QCM-R1B) unberührt.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { referenzStundenVon } from "../../../lib/lohn.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { geschlosseneMonate } from "../../abschluss/logic.js";
import { EINHEIT_EUR, EINHEIT_PROZ, UEZ_FALSCH, UEZ_UMWANDELN, uezFalschAngelegt, uezAbloesung, uezVorschlagAb, uezUmwandelnEintragen, datumDe } from "../zuschlagSaetze.js"; import { zsSperre } from "./zuschlagSaetzeSchirm.js";   // 11.11 · revue lohn2 Z-5

/** % oder €/h — schreibt nur `einheit` ; der Satz selbst steht im Feld daneben. */
export function ZuschlagEinheitWahl({ r, onEinheit }) {
  const wert = r && r.einheit === EINHEIT_EUR ? EINHEIT_EUR : EINHEIT_PROZ;
  return (
    <JosanWahl className="inp cell" value={wert} aria-label={tt("Einheit: % vom Grundlohn oder € pro Stunde")} title={tt(wert === EINHEIT_EUR ? "€ pro Stunde" : "% vom Grundlohn")} data-testid="zr-einheit"
      onChange={(e) => onEinheit(e.target.value === EINHEIT_EUR ? EINHEIT_EUR : EINHEIT_PROZ)}>
      <option value={EINHEIT_PROZ}>%</option>
      <option value={EINHEIT_EUR}>€/h</option>
    </JosanWahl>
  );
}

/** « nach [8] h/Tag » für die Art Überstunden. */
export function UezSchwelle({ r, onReferenz }) {
  return (
    <label className="fns" data-testid="zr-uez-schwelle">{tt("nach")}{" "}
      <ZahlFeld className="inp cell w-menge num" punktIstDezimal
        aria-label={tt("Schwelle in Stunden pro Tag")} placeholder="8"
        value={r && r.referenzStunden != null && r.referenzStunden !== "" ? r.referenzStunden : referenzStundenVon(r)}
        onChange={(e) => onReferenz(e.target.value === "" ? "" : +e.target.value)} />{" "}{tt("h/Tag")}
    </label>
  );
}

/** Rot markiert + Knopf, nur für eine ÜZ-Regel, die als Wochentag über alle 7 Tage angelegt ist. */
export function UezHinweis({ sd, regeln, i, drole, setStammdaten, journal = null }) {
  const falsch = uezFalschAngelegt(regeln, i);
  const [offen, setOffen] = useState(false);
  const [geschlossen, setGeschlossen] = useState(null);   // Z-5 : null = pas encore lus, "fehler" = lecture tombée
  const [ab, setAb] = useState("");
  const [fehler, setFehler] = useState(""); const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    if (!falsch) return undefined;
    let aus = false;
    Promise.resolve(abschlussRepository.list()).then((alle) => { if (!aus) setGeschlossen(geschlosseneMonate(alle)); }).catch(() => { if (!aus) setGeschlossen("fehler"); });
    return () => { aus = true; };
  }, [falsch]);
  if (!falsch) {
    const neu = uezAbloesung(regeln, i);   // die alte Version bleibt in der Historie — sie rechnet nur noch VOR dem Datum
    return neu ? <div className="fns zr-uez"><span className="wchip slate">{tt("abgelöst ab")} {datumDe(neu.gueltigAb)} · {tt("ÜZ nach")} {String(referenzStundenVon(neu)).replace(".", ",")} h</span></div> : null;
  }
  const vorschlag = uezVorschlagAb(heuteIso(), Array.isArray(geschlossen) ? geschlossen : []); const sperre = zsSperre({ gewaehlt: true, lesbar: true, geschlossen, laeuft });
  const umwandeln = async () => { if (sperre) return;
    setFehler(""); setLaeuft(true);
    try {
      await uezUmwandelnEintragen({ sd, i, drole, gueltigAb: ab || vorschlag, geschlossen, schreiben: setStammdaten, journal });
      setOffen(false);
    } catch (e) { setFehler(klartextBreit(String((e && e.message) || e))); } finally { setLaeuft(false); }
  };
  return (
    <div className="fns zr-uez" data-testid="uez-falsch">
      <span className="wchip red" role="status">{tt(UEZ_FALSCH)}</span>{" "}
      {!offen && <button type="button" className="btn-ghost sm" data-testid="uez-umwandeln" onClick={() => setOffen(true)}>{tt(UEZ_UMWANDELN)}</button>}
      {offen && <span className="fns">
        <DatumFeld className="inp cell" value={ab || vorschlag} aria-label={tt("gültig ab")} onChange={(e) => setAb(clean(e.target.value))} />{" "}
        <button type="button" className="btn-ghost sm" data-testid="uez-umwandeln-ok" onClick={umwandeln} disabled={!!sperre} title={sperre ? tt(sperre) : ""}>{tt("Ab diesem Datum umwandeln")}</button>
      </span>}
      {fehler && <div className="hint rot" role="alert">{tt(fehler)}</div>}{/* M9 (30.11) : hint rot, l'erreur de la maison (hier : hint err, sans règle) */}
    </div>
  );
}
