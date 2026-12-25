// 25.12.2026 — FONCTIONS-2 : der Knopf « Diktieren » neben dem Feld und die Zeile darüber (was gerade gehört wird, danach die Wörter zum Nachsehen). Die Arbeit macht useChatDiktat.js.
import { tt } from "../../../i18n.js";
import { imFeldMarkieren, stueckeVon } from "../../tagesbericht/diktatPruefen.js";
import "./chatDiktat.css";

/** Ein Mikrofon, das Zeilen schreibt : nicht zu verwechseln mit dem 🎤 der Sprachnachricht. */
const Zeichen = ({ hoert }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{hoert ? <rect x="6.5" y="6.5" width="11" height="11" rx="2" /> : <><rect x="4" y="3.5" width="5" height="9.5" rx="2.5" /><path d="M2 10.5a4.5 4.5 0 0 0 9 0M6.5 15v3.5M14 6h7.5M14 11h7.5M14 16h5" /></>}</svg>
);
export function ChatDiktatKnopf({ d = {}, klasse = "", mitWort = false, zu = false }) {
  if (!d.an) return null; const wort = tt(d.hoert ? "Diktat beenden" : "Diktieren");
  return (
    <button type="button" className={`chat-diktat-knopf ${klasse}`} data-anker="chat.diktat" aria-pressed={d.hoert} aria-label={wort} disabled={zu}
      title={d.hoert ? wort : tt("Diktieren: sprechen, der Text wird geschrieben")} onClick={d.hoert ? d.beenden : d.starten}><Zeichen hoert={d.hoert} />{mitWort ? <span>{wort}</span> : null}</button>
  );
}
export function ChatDiktatZeile({ d = {}, text = "" }) {
  if (!d.an) return null; const da = new Set(String(text).toLowerCase().match(/[\p{L}\p{N}-]+/gu) || []);
  const l = d.pruefen && !d.hoert ? stueckeVon(d.pruefen.text, d.pruefen.unsicher.filter((x) => String(x).toLowerCase().split(/\s+/).every((y) => da.has(y)))) : [], offen = l.some((x) => x.frag);   // berichtigt oder gesendet : nichts mehr zu prüfen
  if (!offen && !d.meldung && !d.vorlaeufig) return <div className="chat-diktat-zeile" role="status" data-leer="ja" />;
  return (
    <div className="chat-diktat-zeile" role="status" data-anker="chat.diktat.zeile">
      {d.meldung ? <span className="chat-diktat-meldung">{d.meldung}</span> : null}
      {d.vorlaeufig ? <span className="chat-diktat-vorlaeufig">{d.vorlaeufig}</span> : null}
      {offen ? <><span className="chat-diktat-meldung">{tt("Unterstrichene Wörter bitte prüfen")}:</span>
        <span className="chat-diktat-satz">{l.map((x) => (x.frag ? <button key={x.ab} type="button" onClick={() => imFeldMarkieren(d.feld(), d.pruefen.text, x.ab, x.t)}>{x.t}</button> : <span key={x.ab}>{x.t}</span>))}</span>
        <button type="button" className="chat-diktat-ok" onClick={d.geprueft}>{tt("Geprüft")}</button></> : null}
    </div>
  );
}
