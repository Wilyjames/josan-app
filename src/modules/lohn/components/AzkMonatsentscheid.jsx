// ============================================================
//  05.11.2026 · AZK-MONATSENTSCHEID — DER SCHIRM IM LOHN-MONAT.
//  Inhaber : « tu dois créer une fonctionnalité où le lohnmanager décide mois après mois » ·
//  « prend également en compte le azk abbau et aufbau, ils doivent pouvoir le décider ».
//  Je Mitarbeiter mit AZK-Bewegung : der Vorschlag der Regeln (① Aufbau im Folgemonat ausgezahlt,
//  ② Abbau nur unter dem Soll), die Wahl des Lohnmanagers, die Wirkung in Stunden und Euro und der
//  Saldo vorher → nachher. Regel : ../azkMonatsentscheidRegel.js · Porte : azkEinstellungenRepository
//  .entscheiden (Recht « lohn ») · Rechnung : ../azkAuszahlungMonat.js#azkEntscheidUebersicht.
//  Ohne Schreibrecht der Paie und in einem geschlossenen Monat : nur lesen.
// ============================================================
import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { ZAHL_UNLESBAR, zahlUnlesbar } from "./zahlLesbar.js";   // 11.11 · revue lohn2 Z-4
import { useQuery } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthLabel } from "../../../lib/dates.js";
import { geldLinie } from "../../../lib/lohn.js";
import { queryClient } from "../../../data/queryClient.js";
import { AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK, azkAuszahlungKetteLesen, azkEinstellungenLesen } from "../useAzkAuszahlung.js";
import { azkEinstellungenRepository } from "../azkEinstellungen.js";
import { azkEntscheidImLauf, azkEntscheidUebersicht } from "../azkAuszahlungMonat.js"; import { entscheidPlatz } from "../lohnGeteilt1223.js"; import { useInSchritten } from "../../statistik/geldGeteilt1223.js";
import { ENTSCHEID_TEXT, monatVerschieben, azkVorschlagText } from "../azkMonatsentscheidRegel.js";

const h = (x) => `${(Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE")} h`;
const plus = (x) => ((+x || 0) > 0 ? "+" : "") + euro(x);
const datum = (ts) => { const s = String(ts || ""); return s.length >= 10 ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; };
const wahlVon = (ent) => (!ent ? "" : typeof ent.wert === "number" ? "teil" : ent.wert);

/** Eine Wahl : Liste + (bei « teil ») Stunden + OK. `optionen` : [[wert, label]] ; der Vorschlag ist markiert. */
function Wahl({ id, ent, vorschlag, optionen, max, darf, onWahl, testid }) {
  const [teil, setTeil] = useState(null); const [lesbar, setLesbar] = useState({}); const unlesbar = zahlUnlesbar(lesbar);   // Z-4
  const aktuell = teil != null ? "teil" : (wahlVon(ent) || vorschlag);
  const teilWert = teil != null ? teil : (ent && typeof ent.wert === "number" ? String(ent.wert).replace(".", ",") : "");
  return (
    <div className="stk" style={{ gap: 4 }} data-testid={testid}>
      <JosanWahl className="inp w-text" value={aktuell} disabled={!darf} aria-label={tt("Entscheid")}
        onChange={(e) => { const v = e.target.value; if (v === "teil") setTeil(teilWert || ""); else { setTeil(null); setLesbar({}); onWahl(v); } }}>
        {optionen.map(([w, label]) => <option key={w} value={w}>{tt(label)}{w === vorschlag ? ` · ${tt("Vorschlag")}` : ""}</option>)}
        <option value="teil">{tt("Teilweise (Stunden)")}</option>
      </JosanWahl>
      {aktuell === "teil" && darf && <div className="kf-lt-akt" style={{ gap: 4 }}>
        <ZahlFeld className="inp w-menge" punktIstDezimal value={String(teilWert).replace(",", ".")}
          aria-label={tt("Stunden")} data-testid={`${testid}-h`} onGueltig={(g) => setLesbar({ h: g })} onChange={(e) => setTeil(e.target.value)} />
        <button className="btn sm" data-testid={`${testid}-ok`} disabled={teilWert === "" || !(+String(teilWert).replace(",", ".") >= 0)} title={teilWert === "" || !(+String(teilWert).replace(",", ".") >= 0) ? tt("Stunden eintragen (0 oder mehr)") : ""}
          onClick={() => { if (unlesbar) return; const n = Math.min(+max || 0, Math.max(0, +String(teilWert).replace(",", "."))); setTeil(null); onWahl(Math.round(n * 100) / 100); }} {...(unlesbar ? { disabled: true, title: tt(ZAHL_UNLESBAR) } : {})}>{tt("OK")}</button>
        <span className="fns">{tt("höchstens")} {h(max)}</span>
      </div>}
      {ent && ent.eintrag && <span className="fns" key={id}>{tt("Entscheid")}: {ent.eintrag.akteur || "—"} · {datum(ent.eintrag.ts)}
        {darf && <> · <button className="btn-ghost sm" title={tt("Zurück zum Vorschlag")} data-testid={`${testid}-vorschlag`} onClick={() => onWahl(null)}>↺ {tt("Vorschlag")}</button></>}</span>}
    </div>);
}

export default function AzkMonatsentscheid({ monat, sd, einsaetze, kategorienJeMaFuer, ist, befund = null, darf = false, monatZu = false, toast }) {
  const einstQ = useQuery({ queryKey: AZK_EINSTELLUNGEN_QK, queryFn: azkEinstellungenLesen });
  const ketteQ = useQuery({ queryKey: AZK_AUSZAHLUNG_KETTE_QK, queryFn: azkAuszahlungKetteLesen });
  const [gezeigt, setGezeigt] = useState(false), gelesen = einstQ.data !== undefined && ketteQ.data !== undefined, eingaben = [monat, sd, einsaetze, kategorienJeMaFuer, ist, befund, einstQ.data, ketteQ.data], frage = () => ({ monat, sd, einsaetze, kategorienJeMaFuer, ist, befund,
    azkEinstellungen: Array.isArray(einstQ.data) ? einstQ.data : [], azkKorrekturen: (ketteQ.data && ketteQ.data.azkKorrekturen) || [], merk: (ketteQ.data && ketteQ.data.merk) || {} }), da = useInSchritten(gelesen && !gezeigt, entscheidPlatz, eingaben, () => azkEntscheidImLauf(frage())), zeilen = useMemo(() => (gelesen && da ? entscheidPlatz(eingaben, () => azkEntscheidUebersicht(frage())) : []),   // 23.12 (C2) : la première fois en étapes ; après un Entscheid, tout de suite, comme avant
  [monat, sd, einsaetze, kategorienJeMaFuer, ist, befund, einstQ.data, ketteQ.data, gelesen, da]); if (gelesen && da && !gezeigt) setGezeigt(true); // eslint-disable-line react-hooks/exhaustive-deps
  if (!da) return <div className="hint no-print" role="status" aria-busy="true">{tt("Wird gerechnet …")}</div>; if (!zeilen.length) return null;
  const schreiben = darf && !monatZu;
  const vormonat = monatVerschieben(monat, -1), folgemonat = monatVerschieben(monat, 1);
  const speichern = async (z, wirkMonat, feld, wert) => {
    try {
      await azkEinstellungenRepository.entscheiden({ maId: z.maId, name: z.name, monat: wirkMonat, werte: { [feld]: wert } });
      toast && toast(tt("AZK-Entscheid gespeichert ✓"));
      queryClient.invalidateQueries({ queryKey: ["nachweis"] });
    } catch (e) { toast && toast(tt(e.message || "Fehler"), "err"); }
  };
  const AUF = [["auszahlen", ENTSCHEID_TEXT.auszahlen], ["vortragen", ENTSCHEID_TEXT.vortragen]];
  const AUF_JETZT = [["auszahlen", "Jetzt auszahlen (1008)"], ["vortragen", ENTSCHEID_TEXT.vortragen]];

  return (
    <section className="sec" data-testid="azk-monatsentscheid">
      <div className="sec-h"><span className="sec-n">{secIkone("⏱")}</span><span className="sec-t">{tt("AZK-Entscheid")} · {monthLabel(monat)}</span></div>
      <div className="sec-b">
        <div className="hint" data-testid="azk-entscheid-regel">{tt(azkVorschlagText(sd, monat))}</div>
        {monatZu && <div className="hint" data-testid="azk-entscheid-eingefroren">🔒 {tt("Monat geschlossen — der Entscheid ist mit dem Abschluss eingefroren. Monat wieder öffnen, um ihn zu ändern.")}</div>}
        {!darf && !monatZu && <div className="hint" data-testid="azk-entscheid-nur-lesen">{tt("Nur lesen — den AZK-Entscheid ändert nur, wer im Lohn schreiben darf.")}</div>}
        <div className="table-scroll"><table className="tbl" data-testid="azk-entscheid-tabelle"><thead><tr>
          <th>{tt("Mitarbeiter")}</th><th className="r">{tt("Soll / Ist")}</th>
          <th>{tt("Aufbau")} {monthLabel(vormonat)} → {tt("jetzt")}</th>
          <th>{tt("Abbau aus AZK-Konto")}</th>
          <th>{tt("Aufbau")} {monthLabel(monat)} → {monthLabel(folgemonat)}</th>
          <th className="r">{tt("Saldo vorher → nachher")}</th><th className="r">{tt("AZK-Geld")}</th>
        </tr></thead><tbody>
          {zeilen.map((z) => {
            const g = z.grundlohn;
            const abbauVorschlag = !z.abbauWartet && z.defizit > 0 && z.saldoVor > 0 ? "ausgleichen" : "vortragen";
            const abbauOpt = z.defizit > 0 ? [["ausgleichen", ENTSCHEID_TEXT.ausgleichen], ["vortragen", ENTSCHEID_TEXT.abbauVortragen]] : [["vortragen", ENTSCHEID_TEXT.abbauVortragen]];
            const anders = z.betrag !== z.betragVorschlag || z.neu !== z.neuVorschlag;
            return (
              <tr key={z.maId} data-testid={`azk-entscheid-${z.maId}`}>
                <td><b>{z.name}</b><br /><span className="fns">{tt("Grundlohn")} {euro(g)}/h</span></td>
                <td className="r tnum" data-lbl={tt("Soll / Ist")}>{h(z.soll)}<br /><span className={"fns" + (z.ist < z.soll ? " rot" : "")}>{h(z.ist)}</span></td>
                <td data-lbl={`${tt("Aufbau")} ${monthLabel(vormonat)} → ${tt("jetzt")}`}>{z.vormonatVerfuegbar > 0 || z.entscheidVormonat
                  ? <><Wahl id="v" testid={`azk-entscheid-${z.maId}-vormonat`} ent={z.entscheidVormonat} vorschlag={z.vormonatVorschlagH > 0 || z.vormonatVerfuegbar === 0 ? "auszahlen" : "vortragen"}
                      optionen={AUF_JETZT} max={z.vormonatVerfuegbar} darf={schreiben} onWahl={(w) => speichern(z, monat, "vormonatAufbau", w)} />
                    <span className="fns">{tt("verfügbar")} {h(z.vormonatVerfuegbar)} · {tt("Wirkung")}: <b className="tnum">{h(z.ausgezahlt)} · {plus(z.vormonatEuro)}</b></span></>
                  : <span className="fns">—</span>}</td>
                <td data-lbl={tt("Abbau aus AZK-Konto")}>{z.defizit > 0 || z.saldoVor > 0 || z.entscheidAbbau
                  ? <><Wahl id="a" testid={`azk-entscheid-${z.maId}-abbau`} ent={z.entscheidAbbau} vorschlag={abbauVorschlag}
                      optionen={abbauOpt} max={Math.max(0, z.saldoVor)} darf={schreiben} onWahl={(w) => speichern(z, monat, "abbau", w)} />
                    <span className="fns">{z.abbauWartet && z.defizit > 0 && !(z.abbau > 0) ? tt(z.abbauWartet === "nie" ? "Kein Vorschlag eingestellt. Der Abbau wird von Hand gewählt." : "Der Monat läuft noch. Der Vorschlag kommt am Monatsende.") : z.defizit > 0 ? `${tt("unter Soll")} ${h(z.defizit)} · ${tt("Vorschlag")} ${h(z.abbauVorschlag)}` : z.nichtGefuehrt ? tt("Monat ohne Erfassung — kein Abbau vorgeschlagen") : tt("Ist ≥ Soll — kein Abbau vorgeschlagen, Saldo wird vorgetragen")} · {tt("Wirkung")}: <b className="tnum">{h(z.abbau)} · {plus(z.abbauEuro)}</b></span></>
                  : <span className="fns">—</span>}</td>
                <td data-lbl={`${tt("Aufbau")} ${monthLabel(monat)} → ${monthLabel(folgemonat)}`}>{z.einbehalten > 0 || z.entscheidFolge
                  ? <><Wahl id="f" testid={`azk-entscheid-${z.maId}-aufbau`} ent={z.entscheidFolge} vorschlag={z.folgeVorschlag > 0 ? "auszahlen" : "vortragen"}
                      optionen={AUF} max={z.einbehalten} darf={schreiben} onWahl={(w) => speichern(z, folgemonat, "vormonatAufbau", w)} />
                    <span className="fns">{tt("Aufbau")} {h(z.aufbau)} · {tt("einbehalten")} {plus(-z.aufbauEuro)} · {monthLabel(folgemonat)}: <b className="tnum">{h(z.folgeStunden)} · {plus(geldLinie(z.folgeStunden * g))}</b></span></>
                  : <span className="fns">—</span>}</td>
                <td className="r tnum" data-lbl={tt("Saldo vorher → nachher")}>{h(z.saldoVor)} → <b>{h(z.neu)}</b>{anders && <><br /><span className="fns">{tt("Vorschlag")} {h(z.neuVorschlag)}</span></>}</td>
                <td className="r tnum" data-lbl={tt("AZK-Geld")}><b>{plus(z.betrag)}</b>{anders && <><br /><span className="fns">{tt("Vorschlag")} {plus(z.betragVorschlag)}</span></>}</td>
              </tr>);
          })}
        </tbody></table></div>
      </div>
    </section>
  );
}
