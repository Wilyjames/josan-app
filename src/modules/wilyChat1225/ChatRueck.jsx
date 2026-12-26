// « Wily damit beauftragen » im Fenster « Wily » (ZWILLING-SMART-4, 25.12.2026) : oben, aus welchem Chat der Satz kommt ; ist etwas da, die Frage « In den Chat schreiben? ». Nichts geht ohne ein Ja hinaus, der Text lässt sich ändern.
import "./chatRueck.css";
import { useEffect, useState, useSyncExternalStore } from "react"; import { planWirkungAbonnieren, planZurueckUm } from "../../lib/planung/planWirkung.js";
import { tt } from "../../i18n.js";
import { ergebnisText } from "./post.js"; import { anWen, jaWort } from "./empfaenger.js";

export function ChatHerkunft({ q, dazu = [] }) {
  return <p className="wch-her" data-anker="wily-chat.herkunft"><b>{tt("Aus dem Chat")} „{q.chat}“</b><span>{q.von ? `${q.von}: ` : ""}„{q.text}“</span>{dazu.length ? <small>{tt("Aus dem Verlauf ergänzt")}: {dazu.join(", ")}</small> : null}</p>;
}
/** 26.12 : das entscheidet die Person, nicht Wily. Eine Taste ist noch kein Auftrag : die Karte fragt danach noch einmal. */
export function ChatWahl({ wahl, titel = "", hinweis = "", onWahl }) {
  const kopf = titel ? tt(titel) : tt("Was möchtest du sagen?");
  return <section className="wch-wahl" data-anker="wily-chat.wahl" aria-label={kopf}><b>{kopf}</b>{hinweis ? <span>{tt(hinweis)}</span> : null}{wahl.length ? <div className="wch-akt">{wahl.map((w) => <button key={w.satz} type="button" className="btn-ghost" onClick={() => onWahl(w)}>{w.text}</button>)}</div> : null}</section>;
}
export default function ChatRueck({ q, letzte }) {
  const zurueck = useSyncExternalStore(planWirkungAbonnieren, planZurueckUm, () => 0), e = ergebnisText(q, letzte, zurueck), marke = e && e.text ? `${letzte.id}|${e.text}` : "", [zustand, setZustand] = useState({ marke: "", text: "", stand: "" }), z = zustand.marke === marke ? zustand : { marke, text: (e && e.text) || "", stand: "" };
  const an = q.an || null, zaehlt = !!(e && e.text && an && typeof an.laden === "function"), [zahl, setZahl] = useState(undefined);
  useEffect(() => { if (!zaehlt) return undefined; let weg = false; Promise.resolve().then(() => an.laden()).then((n) => { if (!weg) setZahl(Number.isInteger(n) ? n : null); }, () => { if (!weg) setZahl(null); }); return () => { weg = true; }; }, [zaehlt, an]);
  const viele = !an ? undefined : typeof an.laden === "function" ? zahl : an.zahl === undefined ? null : an.zahl, zaehltNoch = !!an && viele === undefined;   // 26.12 : in einer Gruppe steht vor dem Ja, an wie viele es geht
  if (!e) return null;
  if (e.geheim) return <p className="wch-rueck wch-still" data-anker="wily-chat.geheim">{tt("Lohn, Gesundheit und Personalsachen schreibt Wily nicht in einen Chat.")}</p>;
  if (e.fremd) return <p className="wch-rueck wch-still" data-anker="wily-chat.fremd">{tt(q.an ? "Die Antwort nennt andere Personen. In einen Chat, den alle lesen, schreibt Wily sie nicht." : "Die Antwort nennt andere Personen. In den Chat eines Mitarbeiters schreibt Wily sie nicht.")}</p>;
  if (typeof q.senden !== "function" && q.warumNicht) return <p className="wch-rueck wch-still" data-anker="wily-chat.nur-lesen">{tt(q.warumNicht)}</p>;
  if (typeof q.senden !== "function" || z.stand === "nein") return null;
  if (z.stand === "da") return <p className="wch-rueck wch-still" role="status" data-anker="wily-chat.gesendet">{tt("Steht im Chat")} „{q.chat}“.</p>;
  const los = async () => { const t = z.text.trim(); if (!t || z.stand === "laeuft" || zaehltNoch) return; setZustand({ ...z, stand: "laeuft" }); let ok = false; try { ok = (await q.senden(t)) === true; } catch (x) { console.warn("[wily-chat]", x && x.message); } setZustand({ ...z, stand: ok ? "da" : "fehler" }); };
  return (
    <section className="wch-rueck" data-anker="wily-chat.rueck" aria-label={tt("In den Chat schreiben?")}>
      <label><b>{tt("In den Chat schreiben?")}</b><span>{q.chat}</span>{an ? <small data-anker="wily-chat.an-wen">{anWen(viele, tt)}</small> : null}<textarea className="inp" rows={3} maxLength={900} value={z.text} disabled={z.stand === "laeuft"} data-anker="wily-chat.text" onChange={(x) => setZustand({ ...z, text: x.target.value, stand: "" })} /></label>
      {z.stand === "fehler" ? <p role="alert">{tt("Das ging nicht hinaus. Dein Text steht noch da, versuch es noch einmal.")}</p> : null}
      <div className="wch-akt"><button type="button" className="btn-prim" data-anker="wily-chat.ja" disabled={!z.text.trim() || z.stand === "laeuft" || zaehltNoch} title={z.stand === "laeuft" ? tt("Wird geschrieben …") : zaehltNoch ? tt("Wird gezählt …") : !z.text.trim() ? tt("Schreib zuerst den Text.") : ""} onClick={los}>{tt(z.stand === "laeuft" ? "Wird geschrieben …" : "") || (an ? jaWort(viele, tt) : tt("Ja, in den Chat schreiben"))}</button><button type="button" className="btn-ghost" data-anker="wily-chat.nein" onClick={() => setZustand({ ...z, stand: "nein" })}>{tt("Nein")}</button></div>
    </section>
  );
}
