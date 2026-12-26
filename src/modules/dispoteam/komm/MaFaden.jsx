// ============================================================
//  09.11.2026 · KOMM-12 — le fil Dispo ↔ Mitarbeiter DANS Team (Proprietaire : « on doit pouvoir écrire à n'importe quel
//  Mitarbeiter », « l'ancien système de Nachrichten doit être retiré »). Même source et même envoi que l'ancien écran
//  MsgsView (App.jsx) : `msgs` de l'app, message { from:"dispo", topic, … }, cloche du Mitarbeiter (mitteilungNotif).
//  Les thèmes du profil (ROLE_TOPICS) bornent ce qu'on lit et ce qu'on écrit — aucun droit neuf. Balisage des fils Team
//  (.chead, #msgs, .m/.bub, .comp/.crow) : il prend le rendu premium de Team tel quel.
// ============================================================
import { maNachrichtWeg } from "../../notifications/maNachrichtGlocke.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { TOPICS, msgTopic } from "../../../lib/roles.js";
import { clean, uid, formatTel } from "../../../lib/format.js";
import { anrufHref } from "../../../lib/kontakt.js";
import { mitteilungNotif } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { Ic } from "./kommTeile.jsx"; import { WeiterNachricht } from "./WeiterTeam.jsx"; import { useSacheEntwurf, zeileFuer } from "./weiterTeamHaken.js";   // 26.12 zwilling:vier_apps_1226
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import PlanVorher from "../../mitteilungen/components/PlanVorher.jsx";
import { chatFrageStellen, kannWily } from "../../wilyChat1225/post.js"; import { JosanMarke } from "../../smart/components/JosanBand.jsx";   // team:wily_aus_chat_1225
import { avatarFarbe, initialen, uhr } from "./kommAnsicht.js";
import { erlaubteThemen, maAnhaengen, maFaden, maGelesen, maGelesenAuf, maNachricht } from "./maFaeden.js";
import { anhangFehlerText, fadenAnhangAblegen, fadenAnhangVon, fadenOrt, ohneDateiname, textFuerDatei } from "../../chat/teamAnhang1225.js"; import TeamAnhang from "../../chat/components/TeamAnhang.jsx";   // Z3 25.12. : photo et document, comme dans les groupes
import { useChatDiktat } from "../../chat/diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../../chat/diktat/ChatDiktat.jsx"; import { msgZitat, zitatLesen, zuZitat } from "../../chat/msgZitat.js"; import { quittungAuto } from "../../../lib/quittungAuto.js";   // 09.11 : répondre à un message précis · G4.8 : quittance refusée hors ligne sans boucle (komm:quittung_einmal_1130)

export default function MaFaden({ ma, msgs = [], setMsgs = null, themen, von = "Disposition", nurLesen = false, onZurueck = () => {}, onAktionen = null, toast = null, data = null }) {
  const erlaubt = erlaubteThemen(themen);
  const [topic, setTopic] = useState(erlaubt[0] || "allgemein");
  const [text, setText] = useState("");
  const box = useRef(null); const ta = useRef(null); const dikt = useChatDiktat({ setText, feld: () => ta.current, faden: ma.id }); const quitt = useRef(null);
  const [zitat, setZitat] = useState(null); const [gewaehlt, setGewaehlt] = useState(null);   // la réponse en cours ; la bulle touchée (téléphone)
  const faden = useMemo(() => maFaden(msgs, ma.id, themen), [msgs, ma.id, themen]);
  // ouvrir le fil le lit (comme MsgsView) — jamais en Nur-Ansicht
  useEffect(() => { if (nurLesen || !setMsgs) return; const neu = maGelesen(msgs, ma.id, themen); if (neu !== msgs) maNachrichtWeg(msgs.filter((m, i) => m && neu[i] !== m)); if (neu !== msgs) quittungAuto(quitt, "ma:" + ma.id, msgs, neu, () => setMsgs(maGelesenAuf(ma.id, themen))); }, [msgs, ma.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [faden.length, ma.id]);
  const kann = !nurLesen && !!setMsgs && erlaubt.length > 0; useSacheEntwurf("ma:" + ma.id, text, setText, kann);
  // PR-dispo-c-07 : l'envoi s'applique sur la liste FRAÎCHE de l'app (fonction), et la saisie n'est vidée qu'au verdict — refusé
  // (« Ein anderes Gerät war schneller »), le texte reste dans le champ, prêt à renvoyer ; pas de cloche pour un message refusé.
  const [sendet, setSendet] = useState(false); const [datei, setDatei] = useState(null); const dateiRef = useRef(null), kameraRef = useRef(null); const hat = !!clean(text) || !!datei;
  const feld = { wort: text, topic, zitat };
  const senden = async (wily = null) => {   // `wily` { wort, topic, zitat } : das Ergebnis aus « Wily damit beauftragen » (team:wily_aus_chat_1225), derselbe Weg ; das Feld bleibt, wie es ist
    const { wort, topic, zitat } = wily || feld, f = wily ? null : datei, t = clean(wort) || (f ? textFuerDatei(f) : ""); if (!t || !kann || sendet) return;
    setSendet(true); let anhang = null;
    if (f) try { anhang = await fadenAnhangAblegen(fadenOrt(ma.id), f); } catch (e) { console.warn("[team] Anhang", e); setSendet(false); if (toast) toast(tt(anhangFehlerText(e) || "Der Anhang konnte nicht gesendet werden. Bitte noch einmal senden."), "err"); return; }   // la pièce d'abord : refusée, rien ne part et la saisie reste
    const m = maNachricht({ ma, text: t, topic, von, id: uid(), zitat, anhang });
    let ok;
    try { ok = await setMsgs(maAnhaengen(m)); } catch { ok = false; } finally { setSendet(false); }
    if (ok === false) return;
    const n = mitteilungNotif(ma.id, { msgId: m.id, text: t, von, thema: TOPICS[topic] || "" });
    if (n) Promise.resolve().then(() => notificationsRepository.sendeAlle([n])).catch((e) => console.warn("[team] mitteilung", e));   // best-effort, comme MsgsView : un message écrit ne se dé-écrit pas
    if (wily) return true;
    setText(""); setZitat(null); setDatei(null);
  };
  const wily = (m, i) => { setGewaehlt(null); chatFrageStellen({ text: m.text, von: ma.name, am: m.ts || null, vorher: faden.slice(Math.max(0, i - 12), i).filter((x) => x.text).map((x) => ({ text: x.text, von: x.from === "dispo" ? x.von || "" : ma.name, am: x.ts || null })), chat: ma.name, mitarbeiter: ma.name, senden: erlaubt.includes(msgTopic(m)) ? (t) => senden({ wort: t, topic: msgTopic(m), zitat: msgZitat(m, ma.name) }) : null }); };
  const antworten = (m) => { const z = msgZitat(m, ma.name); if (!z) return; setZitat(z); setGewaehlt(null); if (erlaubt.includes(msgTopic(m))) setTopic(msgTopic(m)); if (ta.current) ta.current.focus(); };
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
          const mein = m.from === "dispo", first = i === 0 || faden[i - 1].from !== m.from; const z = zitatLesen(m.zitat), anh = fadenAnhangVon(m.anhang);
          return (
            <div key={m.id || i} className={"m " + (mein ? "me " : "") + (first ? "first" : "")} data-m={m.id} data-eintrag={zeileFuer("ma:" + ma.id, m.id)}>
              <div className="bub" onClick={kann ? () => setGewaehlt((x) => (x === m.id ? null : m.id)) : undefined}>
                {z && <button type="button" className="km-zitat" onClick={(e) => { e.stopPropagation(); zuZitat(box.current, z.id); }} data-anker="team.ma.zitat"><b>{z.name}</b><span>{z.text}</span></button>}
                {(first || msgTopic(m) !== msgTopic(faden[i - 1])) && <div className="label km-ma-thema">{tt(TOPICS[msgTopic(m)] || "Allgemein")}{mein && m.von ? " · " + m.von : ""}</div>}
                {anh && <TeamAnhang ort={fadenOrt(ma.id)} id={anh.id} a={anh} toast={toast} />}<span className="txt">{ohneDateiname(m.text, anh)}</span><PlanVorher m={m} />
                <span className="meta">{uhr(m.ts)}</span>
                {kann && msgZitat(m, ma.name) && <button type="button" className="km-antw" aria-label={tt("Antworten")} title={tt("Antworten")} data-zeigen={gewaehlt === m.id ? "ja" : undefined}
                  onClick={(e) => { e.stopPropagation(); antworten(m); }} data-anker="team.ma.antworten"><Ic n="reply" /><span>{tt("Antworten")}</span></button>}
                {kann && kannWily(m, mein) && <button type="button" className="km-antw" data-zeigen={gewaehlt === m.id ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); wily(m, i); }} data-anker="team.wily-beauftragen"><JosanMarke /><span>{tt("Wily damit beauftragen")}</span></button>}
                {gewaehlt === m.id && <WeiterNachricht m={m} data={data} />}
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
          <div className="cbar" id="replyBar" hidden={!zitat} data-anker="team.ma.zitat.band">{zitat && <><span className="thumb"><Ic n="reply" /></span><span className="km-fuell km-min0"><b className="km-halbfett">{tt("Antwort an")} {zitat.name}</b> <small>{zitat.text}</small></span><button type="button" className="ib" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}><Ic n="x" /></button></>}</div>
          <div className="cbar" id="attBar" hidden={!datei}>{datei && <><span className="thumb"><Ic n="doc" /></span><span className="km-fuell km-min0"><b className="km-halbfett">{datei.name}</b></span>
            <button type="button" className="ib" aria-label={tt("Anhang entfernen")} onClick={() => setDatei(null)}><Ic n="x" /></button></>}</div>
          <ChatDiktatZeile d={dikt} text={text} /><div className="crow" id="crow">
            <button type="button" className="ib" id="attBtn" aria-label={tt("Anhängen")} title={tt("Foto oder Dokument anhängen")} disabled={sendet} onClick={() => dateiRef.current && dateiRef.current.click()} data-anker="team.ma.anhang"><Ic n="clip" /></button>
            {!hat && <button type="button" className="ib" id="camBtn" aria-label={tt("Kamera")} title={tt("Kamera")} disabled={sendet} onClick={() => kameraRef.current && kameraRef.current.click()} data-anker="team.ma.kamera"><Ic n="cam" /></button>}
            {[[dateiRef, "team.ma.datei", {}], [kameraRef, "team.ma.kamera.datei", { accept: "image/*", capture: "environment" }]].map(([r, a, x]) => <input key={a} type="file" hidden ref={r} {...x} data-anker={a} onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) setDatei(f); e.target.value = ""; }} />)}
            <div className="field"><textarea id="text" ref={ta} rows={1} placeholder={tt("Nachricht an") + " " + ma.name} aria-label={tt("Nachricht")} value={text}
              onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); senden(); } }} data-anker="team.ma.text" /></div><ChatDiktatKnopf d={dikt} klasse="ib" />
            <button type="submit" className="ib go" id="go" aria-label={tt("Senden")} disabled={!hat || sendet} title={sendet ? tt("Wird gesendet …") : !hat ? tt("Erst eine Nachricht eingeben") : ""} data-anker="team.ma.senden"><Ic n="send" /></button>
          </div>
        </form>
      ) : <form className="comp" id="form" onSubmit={(e) => e.preventDefault()}><div className="cbar lockbar"><Ic n="lock" />{grund}</div></form>}
    </>
  );
}
