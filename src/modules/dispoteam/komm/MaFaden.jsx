// ============================================================
//  09.11.2026 · KOMM-12 — le fil Dispo ↔ Mitarbeiter DANS Team (Wilfrid : « on doit pouvoir écrire à n'importe quel
//  Mitarbeiter », « l'ancien système de Nachrichten doit être retiré »). Même source et même envoi que l'ancien écran
//  MsgsView (App.jsx) : `msgs` de l'app, message { from:"dispo", topic, … }, cloche du Mitarbeiter (mitteilungNotif).
//  Les thèmes du profil (ROLE_TOPICS) bornent ce qu'on lit et ce qu'on écrit — aucun droit neuf. Balisage des fils Team
//  (.chead, #msgs, .m/.bub, .comp/.crow) : il prend le rendu premium de Team tel quel.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { TOPICS, msgTopic } from "../../../lib/roles.js";
import { clean, uid, formatTel } from "../../../lib/format.js";
import { anrufHref } from "../../../lib/kontakt.js";
import { mitteilungNotif } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { Ic } from "./kommTeile.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { avatarFarbe, initialen, uhr } from "./kommAnsicht.js";
import { erlaubteThemen, maFaden, maGelesen, maNachricht } from "./maFaeden.js";

export default function MaFaden({ ma, msgs = [], setMsgs = null, themen, von = "Disposition", nurLesen = false, onZurueck = () => {}, onAktionen = null }) {
  const erlaubt = erlaubteThemen(themen);
  const [topic, setTopic] = useState(erlaubt[0] || "allgemein");
  const [text, setText] = useState("");
  const box = useRef(null);
  const faden = useMemo(() => maFaden(msgs, ma.id, themen), [msgs, ma.id, themen]);
  // ouvrir le fil le lit (comme MsgsView) — jamais en Nur-Ansicht
  useEffect(() => { if (nurLesen || !setMsgs) return; const n = maGelesen(msgs, ma.id, themen); if (n !== msgs) setMsgs(n); }, [msgs, ma.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [faden.length, ma.id]);
  const kann = !nurLesen && !!setMsgs && erlaubt.length > 0;
  const senden = () => {
    const t = clean(text); if (!t || !kann) return;
    const m = maNachricht({ ma, text: t, topic, von, id: uid() });
    setMsgs([...(Array.isArray(msgs) ? msgs : []), m]);
    const n = mitteilungNotif(ma.id, { msgId: m.id, text: t, von, thema: TOPICS[topic] || "" });
    if (n) Promise.resolve().then(() => notificationsRepository.sendeAlle([n])).catch((e) => console.warn("[team] mitteilung", e));   // best-effort, comme MsgsView : un message écrit ne se dé-écrit pas
    setText("");
  };
  const tel = ma.tel ? anrufHref(ma.tel) : "";
  const grund = nurLesen ? tt("In der Ansicht nur lesen") : !erlaubt.length ? tt("Dein Profil schreibt Mitarbeitern zu keinem Thema") : "";
  return (
    <>
      <header className="chead" id="chead" style={{ "--c": avatarFarbe(ma.id) }} data-anker="team.ma.kopf">
        <button className="ib back" type="button" aria-label={tt("Zurück")} onClick={onZurueck}><Ic n="back" /></button>
        <span className="who"><span className="av sm" style={{ "--ab": avatarFarbe(ma.id) }}>{initialen(ma.name)}</span>
          <span className="km-min0"><b>{ma.name}</b><small>{[tt("Mitarbeiter"), ma.tel ? formatTel(ma.tel) : ""].filter(Boolean).join(" · ")}</small></span></span>
        {tel && <a className="ib" href={tel} aria-label={tt("Anrufen")} title={tt("Anrufen")} data-anker="team.ma.anrufen"><Ic n="phone" /></a>}
        {onAktionen && <button type="button" className="ib" aria-label={tt("Aktionen")} title={tt("Aktionen")} onClick={onAktionen} data-anker="team.ma.aktionen"><Ic n="dots" /></button>}
      </header>
      <div className="msgs" id="msgs" ref={box} aria-live="polite">
        <div className="sys"><Ic n="lock" />{tt("Nur dieser Mitarbeiter und die Disposition lesen mit — dein Name steht an der Nachricht.")}</div>
        {!faden.length && <div className="welcome km-willkommen"><span className="av lg" style={{ "--ab": avatarFarbe(ma.id) }}>{initialen(ma.name)}</span><b>{ma.name}</b><span>{tt("Noch keine Nachrichten — schreib die erste.")}</span></div>}
        {faden.map((m, i) => {
          const mein = m.from === "dispo", first = i === 0 || faden[i - 1].from !== m.from;
          return (
            <div key={m.id || i} className={"m " + (mein ? "me " : "") + (first ? "first" : "")} data-m={m.id}>
              <div className="bub">
                {(first || msgTopic(m) !== msgTopic(faden[i - 1])) && <div className="label km-ma-thema">{tt(TOPICS[msgTopic(m)] || "Allgemein")}{mein && m.von ? " · " + m.von : ""}</div>}
                <span className="txt">{m.text}</span>
                <span className="meta">{uhr(m.ts)}</span>
              </div>
            </div>);
        })}
      </div>
      {kann ? (
        <form className="comp" id="form" autoComplete="off" onSubmit={(e) => { e.preventDefault(); senden(); }} data-anker="team.ma.form">
          <div className="cbar mode km-ma-themen">
            <label className="sel"><Ic n="chats" /><JosanWahl aria-label={tt("Thema")} value={topic} onChange={(e) => setTopic(e.target.value)} data-anker="team.ma.thema">
              {erlaubt.map((t) => <option key={t} value={t}>{tt(TOPICS[t] || t)}</option>)}</JosanWahl></label>
          </div>
          <div className="crow" id="crow">
            <div className="field"><textarea id="text" rows={1} placeholder={tt("Nachricht an") + " " + ma.name} aria-label={tt("Nachricht")} value={text}
              onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); senden(); } }} data-anker="team.ma.text" /></div>
            <button type="submit" className="ib go" id="go" aria-label={tt("Senden")} disabled={!clean(text)} title={!clean(text) ? tt("Erst eine Nachricht eingeben") : ""} data-anker="team.ma.senden"><Ic n="send" /></button>
          </div>
        </form>
      ) : <form className="comp" id="form" onSubmit={(e) => e.preventDefault()}><div className="cbar lockbar"><Ic n="lock" />{grund}</div></form>}
    </>
  );
}
