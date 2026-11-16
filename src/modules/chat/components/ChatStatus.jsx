// ============================================================
//  07.11.2026 · B.ma2 · t-1 — LE STATUT À L'ÉCRAN (chat du Mitarbeiter).
//  · MeinStatus : une ligne sobre en tête du chat (style v22, cartes .csk) —
//    « Mein Status » et la puce ; « Ändern » ouvre le petit éditeur en place :
//    six propositions, la liste d'emojis, 60 signes, « nur heute ».
//  · StatusPuce : la puce à côté du nom dans une bulle.
//  · useFadenStatus : les statuts des auteurs d'un fil (lu au montage, puis
//    chaque minute). L'écran ne décide aucun droit : le serveur juge.
//  La maquette v22 ne montre pas cette fonction : écran sobre proposé (RENDU).
// ============================================================
import { useState, useEffect } from "react";
import { STATUS_EMOJIS, STATUS_MAX, STATUS_VORSCHLAEGE, statusLabel, statusNormal,
  statusAktiv, heuteBis, statusRepository } from "../status.js";

/** La puce à côté d'un nom (rien si pas de statut). */
export function StatusPuce({ status, tt = (s) => s }) {
  const l = statusLabel(status);
  if (!l) return null;
  return <span className="cst-puce" title={tt("Status") + ": " + l} data-anker="ma-chat.status.puce">{l}</span>;
}

/** « Mein Status » en tête du chat. */
export default function MeinStatus({ tt = (s) => s, nurLesen = false, repo = statusRepository, anfang, startOffen = false }) {
  const [mein, setMein] = useState(anfang === undefined ? null : anfang);
  const [geladen, setGeladen] = useState(anfang !== undefined);
  const [offen, setOffen] = useState(!!startOffen);   // startOffen : la sonde responsive ouvre l'éditeur
  const [emoji, setEmoji] = useState(() => (startOffen && anfang ? anfang.emoji : null));
  const [text, setText] = useState(() => (startOffen && anfang ? anfang.text || "" : ""));
  const [heute, setHeute] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  useEffect(() => {
    // 08.11.2026 · MJ-V1 (C.rel-dt is3x) : dans la vue empruntée (viewAs, nurLesen), le statut lu
    // serait celui du COMPTE CONNECTÉ, pas du profil vu — on ne le demande pas au serveur.
    if (anfang !== undefined || nurLesen) return undefined;
    let aus = false;
    repo.meiner().then((s) => { if (!aus) { setMein(s || null); setGeladen(true); } }, () => { if (!aus) setGeladen(false); });
    return () => { aus = true; };
  }, [repo, anfang, nurLesen]);
  if (nurLesen) return null;   // MJ-V1 : pas de « Mein Status » d'un autre compte dans la vue empruntée
  if (!geladen) return null;   // pas un compte Mitarbeiter (ou serveur muet) : l'écran ne devine pas
  const aktiv = statusAktiv(mein);
  const oeffnen = () => {
    setEmoji((mein && mein.emoji) || null); setText((mein && mein.text) || ""); setHeute(!!(mein && mein.bis)); setFehler(""); setOffen(true);
  };
  const speichern = async (wert) => {
    setBusy(true); setFehler("");
    try {
      const n = statusNormal(wert);
      const r = await repo.setzen({ ...n, bis: wert.heute ? heuteBis() : null });
      setMein(r && (r.emoji || r.text) ? r : null);
      setOffen(false);
    } catch (e) {
      setFehler(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.") : tt("Das hat nicht geklappt — bitte erneut versuchen."));
    }
    setBusy(false);
  };
  const rest = STATUS_MAX - String(text || "").length;
  return (
    <section className="cst-karte" aria-label={tt("Mein Status")} data-anker="ma-chat.status">
      <div className="cst-kopf">
        <b>{tt("Mein Status")}</b>
        {aktiv ? <span className="cst-puce cst-gross">{statusLabel(mein)}</span>
          : <span className="fns">{tt("Kein Status — deine Kolleg:innen sehen ihn neben deinem Namen.")}</span>}
        {aktiv && mein.bis && <span className="fns">{tt("bis heute Abend")}</span>}
        {!nurLesen && !offen && (
          <button type="button" className="btn-ghost sm cst-aendern" data-anker="ma-chat.status.aendern" onClick={oeffnen}>
            {aktiv ? tt("Ändern") : tt("Status setzen")}</button>
        )}
      </div>
      {offen && !nurLesen && (
        <div className="cst-form">
          <div className="cst-vorschlaege" role="group" aria-label={tt("Vorschläge")}>
            {STATUS_VORSCHLAEGE.map((v) => (
              <button key={v.text} type="button" className="cst-chip" disabled={busy}
                onClick={() => { setEmoji(v.emoji); setText(v.text); }}>{v.emoji} {tt(v.text)}</button>
            ))}
          </div>
          <div className="cst-emojis" role="radiogroup" aria-label={tt("Emoji")}>
            {STATUS_EMOJIS.map((e) => (
              <button key={e} type="button" role="radio" aria-checked={emoji === e} className={"cst-emoji" + (emoji === e ? " an" : "")}
                onClick={() => setEmoji(emoji === e ? null : e)}>{e}</button>
            ))}
          </div>
          <label className="cst-label">
            <span>{tt("Text")} <small className="fns">({rest})</small></span>
            <input className="inp" maxLength={STATUS_MAX} value={text} data-anker="ma-chat.status.text"
              placeholder={tt("z. B. Ab 14 Uhr erreichbar")} onChange={(e) => setText(e.target.value)} />
          </label>
          <label className="cst-heute"><input type="checkbox" checked={heute} onChange={(e) => setHeute(e.target.checked)} /> {tt("Nur für heute")}</label>
          {fehler && <div className="chat-note" role="alert">{fehler}</div>}
          <div className="cst-knoepfe">
            {aktiv && <button type="button" className="linkbtn" disabled={busy} data-anker="ma-chat.status.entfernen"
              onClick={() => speichern({ emoji: null, text: "", heute: false })}>{tt("Status entfernen")}</button>}
            <span className="grow" />
            <button type="button" className="linkbtn" disabled={busy} onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim sm" data-anker="ma-chat.status.speichern" disabled={busy || (!emoji && !String(text).trim())}
              onClick={() => speichern({ emoji, text, heute })}>{busy ? "…" : tt("Speichern")}</button>
          </div>
        </div>
      )}
    </section>
  );
}
