// ============================================================
//  06.11.2026 · DISPO-TEAM — DER FADEN DER GRUPPE « Dispo ».
//  Alle aus der Disposition lesen und schreiben : Text, Emojis, Reaktionen,
//  Antworten (Zitat), Sprachnachricht. Über jeder fremden Blase der Name ;
//  die Haken der Gruppe (alle zugestellt / alle gelesen) ; « Info » am Haken :
//  « Gelesen von … · Zugestellt an … ». « X schreibt… ». « Gruppe stummschalten »
//  nimmt den Push, nicht die Pastille. Kein Bearbeiten, kein Löschen.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import DtIcon from "./DtIcon.jsx";
import { EmojiWahl } from "./Moderne.jsx";
import AudioAufnahme from "../audio/AudioAufnahme.jsx";
import { audioSpeichern } from "../audio/audioSpeichern.js";
import { audioNachricht } from "../audio/vertrag.js";
import { dispoGruppeRepository, gruppeZuLesen, gruppeSchreibt, stabileId, GRUPPE_ID, GRUPPE_NAME, GRUPPE_ARTEN } from "../gruppe.js";
import { gruppeLaden, gruppeAnkuendigen, gruppeSetzen } from "../gruppeSpeicher.js";
import { schreibtMelden } from "../praesenzSpeicher.js";
import { useSchreibt, useSichtbar, useMinute, leisteTippen } from "../hooks.js";
import { mitTagen, zitatBauen, zitatName } from "../modern.js";
import { istVon, TEXT_MAX, TITEL_MAX } from "../logic.js";

// Im Composer der Gruppe : Nachricht, Empfehlung, Verweis — nie Aufgabe, Frage, Erinnerung
// (der Server lehnt sie ab, 20261106150100). Sprachnachricht über die Aufnahme.
const COMPOSER_ARTEN = [["nachricht", "nachricht", "Nachricht"], ["empfehlung", "empfehlung", "Empfehlung"], ["verweis", "verweis", "Verweis"]];

const neueId = () => "dg-" + (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 8));

export default function DispoGruppe({ ich = { email: "", kontoId: "" }, gruppe = { nachrichten: [], mitglieder: [], stumm: false }, onZurueck = () => {}, toast, Blase = null, audioAn = false, VerweisWahl = null, quellen = null, onVerweis = () => {} }) {
  const meinIch = useMemo(() => ({ email: ich.email, id: ich.kontoId, name: ich.name }), [ich.email, ich.kontoId, ich.name]);
  const jetzt = useMinute();
  const eintraege = useMemo(() => mitTagen(gruppe.nachrichten || [], jetzt), [gruppe.nachrichten, jetzt]);
  const [text, setText] = useState("");
  const [zitat, setZitat] = useState(null);
  const [art, setArt] = useState("nachricht");
  const [titel, setTitel] = useState("");
  const [verweis, setVerweis] = useState(null);
  const [emojiOffen, setEmojiOffen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [audioPhase, setAudioPhase] = useState("bereit");
  const nimmtAuf = ["startet", "nimmt-auf", "stoppt", "fertig"].includes(audioPhase);   // Phasen von AudioAufnahme (BRANCHEMENT.md:25)
  const endeRef = useRef(null);
  const sendeId = useRef({ id: null, schluessel: null });   // m4 : même brouillon, même id au nouvel essai
  const audioIds = useRef(new WeakMap());                    // m4 : même enregistrement, même id
  const fadenRef = useRef(null);
  const taRef = useRef(null);
  const signale = useSchreibt();
  const schreiben = gruppeSchreibt(signale, gruppe.mitglieder, meinIch);

  // Offen : alles gilt als gelesen — EINE Schreibung.
  // M1 : onglet caché → rien n'est lu ; au retour visible, lu à ce moment.
  const sichtbar = useSichtbar();
  const zuLesenAlle = useMemo(() => gruppeZuLesen(gruppe.nachrichten, meinIch).join(","), [gruppe.nachrichten, meinIch]);
  const zuLesen = sichtbar ? zuLesenAlle : "";
  useEffect(() => {
    if (!zuLesen) return;
    dispoGruppeRepository.vermerken(meinIch, zuLesen.split(","), true).then(() => { gruppeAnkuendigen(); return gruppeLaden(); }).catch((e) => console.warn("[dispoteam] Gruppe gelesen", e));
  }, [zuLesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const anzahl = (gruppe.nachrichten || []).length;
  const untenRef = useRef(true); const letzteMein = anzahl > 0 && istVon(gruppe.nachrichten[anzahl - 1], meinIch); useEffect(() => { if ((untenRef.current || letzteMein) && endeRef.current && endeRef.current.scrollIntoView) endeRef.current.scrollIntoView({ block: "end" }); }, [anzahl]);   // eslint-disable-line react-hooks/exhaustive-deps -- rev B13 : nur unten (oder nach meinem Senden) — wer oben liest, wird nicht weggerissen

  const nachSenden = async () => { gruppeAnkuendigen(); await gruppeLaden(); };
  const senden = async () => {
    const t = text.trim();
    if (busy) return;
    if (art === "nachricht" && !t) return;
    if (art === "empfehlung" && !titel.trim()) { toast && toast(tt("Titel der Empfehlung fehlt"), "warn"); return; }
    if (art === "verweis" && !verweis) { toast && toast(tt("Verweis wählen"), "warn"); return; }
    setBusy(true);
    try {
      const eingabe = { text: t, art, titel: art === "empfehlung" ? titel : "", verweis: art === "verweis" ? verweis : null, zitat };
      await dispoGruppeRepository.senden(meinIch, stabileId(sendeId.current, eingabe, neueId), eingabe);
      sendeId.current.id = null;
      setText(""); setZitat(null); setEmojiOffen(false); setTitel(""); setVerweis(null); setArt("nachricht");
      await nachSenden();
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gesendet"), "err"); }
    finally { setBusy(false); }
  };
  const audioSenden = async (aufnahme) => {
    const meta = await audioSpeichern(aufnahme.blob, aufnahme);
    const a = audioNachricht(meta);
    if (!audioIds.current.has(aufnahme)) audioIds.current.set(aufnahme, neueId());
    await dispoGruppeRepository.senden(meinIch, audioIds.current.get(aufnahme), { text: a.text, art: a.art, audio: a.audio, zitat });
    setZitat(null);
    await nachSenden();
  };
  const stumm = async () => {
    try { await dispoGruppeRepository.stumm(meinIch, !gruppe.stumm); gruppeSetzen({ ...gruppe, stumm: !gruppe.stumm }); toast && toast(tt(!gruppe.stumm ? "Gruppe stumm — keine Push-Meldungen" : "Push für die Gruppe wieder an")); }
    catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
  };
  const h = useMemo(() => ({
    onVorschau: () => {}, onAufgabe: () => {}, onBezug: () => {}, onAntwort: () => {}, onErledigt: () => {}, onAbsagen: () => {}, onVerweis, onNochmal: () => {},
    onReagieren: (m, emoji) => { dispoGruppeRepository.reagieren(meinIch, m.id, emoji, m).then(() => { gruppeAnkuendigen(); return gruppeLaden(); }).catch((e) => toast && toast(tt((e && e.message) || "Reaktion nicht gespeichert"), "err")); },
    onAntworten: (m) => { setZitat(zitatBauen(m)); if (taRef.current) taRef.current.focus(); },
    onZitat: (id) => {
      const el = fadenRef.current && fadenRef.current.querySelector("[data-msg-id=\"" + String(id).replace(/"/g, "") + "\"]");
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" });
    },
  }), [meinIch, toast, onVerweis]);
  const zahl = (gruppe.mitglieder || []).length;
  return (
    <section className="dt-gespraech dt-gruppe-faden" aria-label={tt("Gruppe") + " " + GRUPPE_NAME} data-anker="dispoteam.gruppe">
      <header className="dt-g-kopf">
        <button type="button" className="dt-zurueck" onClick={onZurueck} aria-label={tt("Zurück zum Team")}><DtIcon name="zurueck" groesse={20} /></button>
        <span className="dt-gruppe-ic" aria-hidden="true"><DtIcon name="team" groesse={24} /></span>
        <div className="dt-g-wer">
          <b className="dt-g-name">{GRUPPE_NAME}</b>
          <span className="dt-g-status" data-anker="dispoteam.gruppe.status">{schreiben.length
            ? <span className="dt-schreibt" data-anker="dispoteam.schreibt">{schreiben.join(", ")} {tt(schreiben.length > 1 ? "schreiben" : "schreibt")}<span className="dt-punkte" aria-hidden="true"><i /><i /><i /></span></span>
            : <>{zahl} {tt(zahl === 1 ? "Mitglied" : "Mitglieder")} · {tt("die ganze Disposition")}</>}</span>
        </div>
        <button type="button" className={"dt-art dt-stumm" + (gruppe.stumm ? " an" : "")} aria-pressed={!!gruppe.stumm} onClick={stumm} data-anker="dispoteam.gruppe.stumm"
          title={tt("Gruppe stummschalten : keine Push-Meldungen, die Zahl bleibt")}>{tt(gruppe.stumm ? "Stumm" : "Gruppe stummschalten")}</button>
      </header>
      <div className="dt-faden" aria-live="polite" ref={fadenRef} onScroll={(e) => { const f = e.currentTarget; untenRef.current = f.scrollHeight - f.scrollTop - f.clientHeight < 80; }} onPointerDownCapture={leisteTippen}>
        {!eintraege.length && <div className="dt-faden-leer"><b className="dt-leer-t">{tt("Die Gruppe der Disposition")}</b>
          <p>{tt("Alle aus der Disposition lesen hier mit und können schreiben.")}</p></div>}
        {Blase && eintraege.map(({ tag, m }) => [
          tag && <div key={"t:" + m.id} className="dt-tag" role="separator"><span>{tt(tag)}</span></div>,
          <Blase key={m.id} m={m} mein={istVon(m, meinIch)} kollege={null} art={GRUPPE_ARTEN.includes(m.art) ? m.art : "nachricht"} jetzt={jetzt} ich={meinIch} h={h}
            quellen={quellen} busy={busy} mitglieder={gruppe.mitglieder} />,
        ])}
        <div ref={endeRef} />
      </div>
      <div className="dt-composer">
        {!nimmtAuf && <div className="dt-arten" role="tablist" aria-label={tt("Art")} data-anker="dispoteam.arten">
          {COMPOSER_ARTEN.map(([a, ic, wort]) => <button key={a} type="button" role="tab" aria-selected={art === a} className={"dt-art" + (art === a ? " an" : "")}
            onClick={() => setArt(a)} data-anker={"dispoteam.art." + a}><DtIcon name={ic} groesse={15} />{tt(wort)}</button>)}
        </div>}
        {!nimmtAuf && art === "empfehlung" && <input className="inp dt-titel" maxLength={TITEL_MAX} placeholder={tt("Titel der Empfehlung")} value={titel} onChange={(e) => setTitel(e.target.value)} />}
        {!nimmtAuf && art === "verweis" && VerweisWahl && <VerweisWahl quellen={quellen} wert={verweis} onWahl={setVerweis} />}
        {zitat && <div className="dt-zitat-band" data-anker="dispoteam.zitat.band"><DtIcon name="antworten" groesse={16} />
          <span className="dt-zitat-band-t"><b>{tt("Antwort an")} {zitatName(zitat, meinIch)}</b><span>{zitat.text}</span></span>
          <button type="button" className="dt-datei-weg" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}>×</button></div>}
        {emojiOffen && <EmojiWahl onWahl={(e) => { const ta = taRef.current, a = ta && Number.isInteger(ta.selectionStart) ? ta.selectionStart : text.length, b = ta && Number.isInteger(ta.selectionEnd) ? ta.selectionEnd : text.length; setText(text.slice(0, a) + e + text.slice(b)); setEmojiOffen(false); }} onZu={() => setEmojiOffen(false)} />}
        <div className="dt-eingabe">
          {audioAn && <AudioAufnahme tt={tt} onAufnahme={audioSenden} onPhase={setAudioPhase} />}
          {!nimmtAuf && <button type="button" className="dt-klammer" aria-label={tt("Emoji")} data-anker="dispoteam.emoji" onClick={() => setEmojiOffen((x) => !x)}><DtIcon name="smiley" groesse={20} /></button>}
          {!nimmtAuf && <textarea ref={taRef} className="dt-ta" rows={1} maxLength={TEXT_MAX} value={text} placeholder={tt("Nachricht an die Gruppe Dispo …")}
            onChange={(e) => { setText(e.target.value); schreibtMelden(GRUPPE_ID); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); senden(); } }} />}
          {!nimmtAuf && <button type="button" className="dt-senden" disabled={busy} onClick={senden} data-anker="dispoteam.gruppe.senden" aria-label={tt("Senden")}>
            <DtIcon name="senden" groesse={18} /><span className="dt-senden-t">{busy ? "…" : tt("Senden")}</span></button>}
        </div>
      </div>
    </section>
  );
}
