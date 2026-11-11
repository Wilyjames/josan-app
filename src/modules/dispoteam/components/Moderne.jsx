// ============================================================
//  06.11.2026 · DISPO-TEAM — die Bausteine der modernen Nachricht (Teil 4) :
//  Haken mit Quittung, Reaktionen, Emoji-Wähler, Status-Wähler, Zitat.
// ============================================================
import { memo, useMemo, useRef, useState } from "react";
import { useLangDruck } from "../hooks.js";
import { tt } from "../../../i18n.js";
import DtIcon from "./DtIcon.jsx";
import { EMOJI_GRUPPEN, emojiSuche, emojisDerGruppe, zuletztLesen, zuletztMerken } from "../emojiTabelle.js";
import { hakenStand, quittungText, reaktionenListe, REAKTIONEN_SCHNELL, STATUS_SCHNELL, STATUS_DAUER, STATUS_MAX, statusZeile, zitatName } from "../modern.js";

const HAKEN_WORT = { wartet: "Wird gesendet", fehler: "Nicht gesendet", gesendet: "Gesendet", zugestellt: "Zugestellt", gelesen: "Gelesen" };

/** 4.1 · Der Haken einer MEINER Nachrichten ; Hover oder Appui long : die Quittung. */
export function Haken({ m, kollege, lokal = null, onNochmal, stand: standVorgabe = null, info: infoVorgabe = null }) {
  const [offen, setOffen] = useState(false);
  // 06.11 · Gruppe : Stand und « Gelesen von … » kommen von außen (gruppeHaken / gruppeInfo).
  const stand = lokal === "wartet" || lokal === "fehler" ? lokal : standVorgabe || hakenStand(m, kollege, lokal);
  const lang = useRef(false); const druck = useLangDruck(() => { lang.current = true; setOffen(true); });   // 11.11 (Audit B7) : ein langer Druck öffnet — der Klick danach schließt nicht wieder
  if (stand === "fehler") return (
    <span className="dt-haken dt-haken-fehler" data-haken="fehler">
      <DtIcon name="warn" groesse={14} /><button type="button" className="dt-nochmal" onClick={onNochmal}>{tt("erneut senden")}</button>
    </span>
  );
  const info = stand === "wartet" ? tt("In der Warteschlange") : infoVorgabe != null ? infoVorgabe : quittungText(m, kollege);
  return (
    <span className={"dt-haken dt-haken-" + stand} data-haken={stand} title={info} role="img" aria-label={tt(HAKEN_WORT[stand]) + (info ? " — " + info : "")}
      tabIndex={0} {...druck} onClick={() => { if (lang.current) { lang.current = false; return; } setOffen((x) => !x); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOffen((x) => !x); } }}>
      <DtIcon name={stand === "wartet" ? "uhr" : stand === "gesendet" ? "haken" : "haken2"} groesse={stand === "wartet" ? 12 : 16} />
      {offen && <span className="dt-quittung-info" role="status">{info}</span>}
    </span>
  );
}

/** 4.4 · Die Reaktionen unter der Blase : Zahl, meine hervorgehoben ; ein Klick schaltet. */
export function Reaktionen({ m, ich, onReagieren }) {
  const l = reaktionenListe(m, ich);
  if (!l.length) return null;
  return (
    <div className="dt-reaktionen" data-anker={"dispoteam.reaktionen." + m.id}>
      {l.map((r) => <button key={r.emoji} type="button" className={"dt-reaktion" + (r.mein ? " an" : "")} aria-pressed={r.mein}
        aria-label={r.emoji + " " + r.zahl} onClick={() => onReagieren(m, r.emoji)}><span className="dt-emo">{r.emoji}</span>{r.zahl > 1 && <b>{r.zahl}</b>}</button>)}
    </div>
  );
}

/** 4.4 · Die Schnellwahl (Hover / Appui long) : 👍 ❤️ 😂 😮 😢 🙏 und « + ». */
export function ReaktionsLeiste({ onWahl, onMehr, onAntworten }) {
  return (
    <div className="dt-reakt-leiste" role="toolbar" aria-label={tt("Reagieren")} data-anker="dispoteam.reagieren">
      {REAKTIONEN_SCHNELL.map((e) => <button key={e} type="button" className="dt-reakt-k" onClick={() => onWahl(e)} aria-label={tt("Reagieren mit") + " " + e}>{e}</button>)}
      <button type="button" className="dt-reakt-k dt-reakt-mehr" onClick={onMehr} aria-label={tt("Weitere Emojis")}><DtIcon name="plus" groesse={16} /></button>
      {onAntworten && <button type="button" className="dt-reakt-k dt-reakt-mehr" onClick={onAntworten} aria-label={tt("Antworten")} title={tt("Antworten")}><DtIcon name="antworten" groesse={16} /></button>}
    </div>
  );
}

/** 4.4 · Der Emoji-Wähler : Gruppen, Suche (deutsche Wörter), « Zuletzt » dieses Geräts. */
function EmojiWahlRoh({ onWahl = () => {}, onZu, anker = "dispoteam.emojis" }) {
  const [zuletzt, setZuletzt] = useState(() => zuletztLesen());
  const [gruppe, setGruppe] = useState(() => (zuletztLesen().length ? "zuletzt" : "smileys"));
  const [q, setQ] = useState("");
  const zeichen = useMemo(() => (q.trim() ? emojiSuche(q, 64).map((x) => x.e)
    : gruppe === "zuletzt" ? zuletzt : emojisDerGruppe(gruppe).map((x) => x.e)), [q, gruppe, zuletzt]);
  const wahl = (e) => { setZuletzt(zuletztMerken(e, zuletzt)); onWahl(e); };
  return (
    <div className="dt-emoji-wahl" role="dialog" aria-label={tt("Emoji wählen")} data-anker={anker}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onZu && onZu(); } }}>
      <input type="search" className="inp dt-emoji-suche" value={q} autoFocus placeholder={tt("Emoji suchen (z. B. daumen, baustelle, kaffee)")}
        aria-label={tt("Emoji suchen")} onChange={(e) => setQ(e.target.value)} />
      {!q.trim() && <div className="dt-emoji-gruppen" role="tablist">
        <button type="button" role="tab" aria-selected={gruppe === "zuletzt"} className={"dt-emoji-tab" + (gruppe === "zuletzt" ? " an" : "")} title={tt("Zuletzt")} aria-label={tt("Zuletzt")} onClick={() => setGruppe("zuletzt")}><DtIcon name="uhr" groesse={16} /></button>
        {EMOJI_GRUPPEN.map((g) => <button key={g.id} type="button" role="tab" aria-selected={gruppe === g.id} title={tt(g.wort)} aria-label={tt(g.wort)}
          className={"dt-emoji-tab" + (gruppe === g.id ? " an" : "")} onClick={() => setGruppe(g.id)}>{g.zeichen}</button>)}
      </div>}
      <div className="dt-emoji-gitter" role="listbox" aria-label={tt("Emojis")}>
        {zeichen.map((e) => <button key={e} type="button" role="option" aria-selected="false" className="dt-emoji" onClick={() => wahl(e)}>{e}</button>)}
        {!zeichen.length && <p className="dt-keine">{q.trim() ? tt("Kein Emoji gefunden") : tt("Noch keine benutzt")}</p>}
      </div>
    </div>
  );
}
export const EmojiWahl = memo(EmojiWahlRoh);

/** 4.3 · Mein Status : Text (80), ein Emoji, eine Dauer ; die schnellen Status. */
export function StatusWahl({ jetzig, onSpeichern, onZu }) {
  const [text, setText] = useState((jetzig && jetzig.text) || "");
  const [emoji, setEmoji] = useState((jetzig && jetzig.emoji) || "");
  const [dauer, setDauer] = useState(jetzig && !jetzig.bis ? "offen" : "heute");   // 11.11 (Audit B6) : ein Status « bis ich es ändere » läuft nach einer Korrektur nicht plötzlich um 23:59 ab
  const [wahl, setWahl] = useState(false);
  return (
    <div className="dt-status-wahl" role="dialog" aria-label={tt("Mein Status")} data-anker="dispoteam.status.wahl"
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onZu(); } }}>
      <b className="dt-status-t">{tt("Mein Status")}</b>
      <div className="dt-status-schnell">{STATUS_SCHNELL.map((s) => <button key={s.text} type="button" className={"dt-art" + (text === s.text ? " an" : "")}
        onClick={() => { setText(tt(s.text)); setEmoji(s.emoji); }}><span className="dt-emo">{s.emoji}</span>{tt(s.text)}</button>)}</div>
      <div className="dt-status-zeile">
        <button type="button" className="dt-status-emoji" aria-label={tt("Emoji wählen")} onClick={() => setWahl((x) => !x)}>{emoji || <DtIcon name="smiley" groesse={18} />}</button>
        <input className="inp" maxLength={STATUS_MAX} value={text} onChange={(e) => setText(e.target.value)} placeholder={tt("Was machst du gerade?")} aria-label={tt("Status")} />
        <span className="dt-status-zahl">{text.length}/{STATUS_MAX}</span>
      </div>
      {wahl && <EmojiWahl onWahl={(e) => { setEmoji(e); setWahl(false); }} onZu={() => setWahl(false)} anker="dispoteam.status.emojis" />}
      <div className="dt-fuer" role="radiogroup" aria-label={tt("Dauer")}>{STATUS_DAUER.map((d) => <button key={d.id} type="button" role="radio" aria-checked={dauer === d.id}
        className={"dt-art" + (dauer === d.id ? " an" : "")} onClick={() => setDauer(d.id)}>{tt(d.wort)}</button>)}</div>
      <div className="dt-status-knoepfe">
        {jetzig && <button type="button" className="dt-art" onClick={() => onSpeichern(null)}>{tt("Status löschen")}</button>}
        <button type="button" className="dt-art" onClick={onZu}>{tt("Abbrechen")}</button>
        <button type="button" className="dt-senden" disabled={!text.trim() && !emoji} onClick={() => onSpeichern({ text, emoji, dauer })}>{tt("Speichern")}</button>
      </div>
    </div>
  );
}

/** 4.3 · Die Zeile eines Status (Liste, Kopf). */
export function StatusText({ status, klasse = "" }) {
  if (!status) return null;
  return <span className={"dt-status " + klasse} title={statusZeile(status)} data-anker="dispoteam.status">{statusZeile(status)}</span>;
}

/** 4.5 · Das Zitat in der Blase — klickbar : rollt zum Original. */
export function ZitatKarte({ z, onZiel, ich = null, weg = false }) {   // rev B5 : weg = das Original wurde zurückgenommen — sein Text wird nicht mehr gezeigt
  if (!z) return null;
  return (
    <button type="button" className="dt-zitat" onClick={() => onZiel(z.id)} data-anker={"dispoteam.zitat." + z.id}>
      <b>{zitatName(z, ich) || tt("Nachricht")}</b><span>{weg || z.weg ? <i>{tt("Nachricht zurückgenommen")}</i> : z.text}</span>
    </button>
  );
}

/** Der Emoji-Wähler ist der Baustein, der allein steht (Audit : ein Schirm je Datei). */
export default EmojiWahlRoh;
