// 26.12.2026 (ZWILLING-SMART-4 ; clé chat:sprache_als_text_1226, AUS) — unter einer Sprachnachricht : « Als Text lesen ». Der Text steht nur hier und nur jetzt ; mit ihm lässt sich Wily beauftragen wie mit einer geschriebenen Nachricht.
import { useEffect, useRef, useState } from "react";
import { spracheRepository } from "../chat/sprache/repository.js";
import { alsText, alsTextErlauben, alsTextErlaubt } from "../chat/sprache/alsText1226.js";

export default function SpracheText({ id, tt = (s) => s, repo = spracheRepository, onWily = null, lesen = alsText, start = "zu", buero = false }) {
  const taste = buero ? "km-ton-text" : "mx-mini", anker = buero ? "team" : "ma-team";
  const [z, setZ] = useState({ phase: start, text: "" }), weg = useRef(false), laeuft = useRef(false);
  useEffect(() => { weg.current = false; return () => { weg.current = true; }; }, []);
  const los = async () => {
    if (laeuft.current) return; laeuft.current = true; setZ({ phase: "liest", text: "" }); let t = null;
    try { t = await lesen({ blob: await repo.ton(id) }); } catch (e) { console.warn("[sprache-text]", e && e.message); }
    laeuft.current = false; if (!weg.current) setZ(t === null ? { phase: "fehler", text: "" } : { phase: "da", text: t });
  };
  const druck = () => (alsTextErlaubt() ? los() : setZ({ phase: "fragt", text: "" }));
  if (z.phase === "da") return (
    <span className="spr-text" data-anker={`${anker}.sprache-text`}>{z.text ? <><small>{tt("Mitgeschrieben, Hörfehler sind möglich")}</small><span>{z.text}</span></> : <small>{tt("In dieser Nachricht ist kein Wort zu verstehen.")}</small>}
      {z.text && onWily ? <button type="button" className={taste} data-anker={`${anker}.wily-beauftragen`} onClick={(e) => { e.stopPropagation(); onWily(z.text); }}>{tt("Wily damit beauftragen")}</button> : null}</span>);
  if (z.phase === "fragt") return (
    <span className="spr-text" data-anker={`${anker}.sprache-text.frage`}><small>{tt("Zum Aufschreiben geht der Ton dieser Nachricht, also die Stimme der Person, kurz hinaus zu Cloudflare. Kein Name geht mit, und wir heben nichts davon auf.")}</small>
      <button type="button" className={taste} onClick={(e) => { e.stopPropagation(); alsTextErlauben(); los(); }}>{tt("Ja, als Text lesen")}</button><button type="button" className={taste} onClick={(e) => { e.stopPropagation(); setZ({ phase: "zu", text: "" }); }}>{tt("Nein")}</button></span>);
  return (
    <span className="spr-text">{z.phase === "fehler" ? <small role="alert">{tt("Das Mitschreiben ging gerade nicht. Hör dir die Nachricht bitte an.")}</small> : null}
      <button type="button" className={taste} data-anker={`${anker}.sprache-als-text`} disabled={z.phase === "liest"} title={z.phase === "liest" ? tt("Wird mitgeschrieben …") : ""} onClick={(e) => { e.stopPropagation(); druck(); }}>{tt(z.phase === "liest" ? "Wird mitgeschrieben …" : "Als Text lesen")}</button></span>);
}
