// ============================================================
//  SakraKanal — canal groupe LN-Management ↔ tous les Sakras (P4/P6, cahier §14).
//  « comme un groupe » : le LN-Manager écrit à tous les Sakras ; la
//  Geschäftsführung, l'Administrator et le Teamleiter y participent.
//  Version légère : un seul fil (state:sakrakanal), pas de sous-conversations.
//
//  P6 : annonces ÉPINGLÉES de la direction (gepinnt), temps réel (broadcast)
//  et boutons d'appel (tel:/WhatsApp) sur chaque membre — Wortlaut §14 + §16.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt, activeLocale } from "../../../i18n.js";
import { useSakraKanal } from "../hooks.js";
import ContactActions from "../../../components/ContactActions.jsx";

const ROLLE_LABEL = { lnb: "LN-Management", chefin: "Geschäftsführung", master: "Administrator",
  teamleiter: "Teamleitung", sakra: "Sakra" };
const ROLLE_IC = { lnb: "✅", chefin: "💼", master: "👑", teamleiter: "🧭", sakra: "⭐" };

export default function SakraKanal({ data, mich, toast }) {
  const kanal = useSakraKanal(data, mich);
  const [txt, setTxt] = useState("");
  const [zeigeMitglieder, setZeigeMitglieder] = useState(false);
  const endRef = useRef(null);

  // Marquer lus à l'ouverture, défiler en bas quand le fil change.
  useEffect(() => { kanal.alsGelesen(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); },
    [kanal.nachrichten.length]);

  // Cahier §5 (Bloc 4.4) : destinataire individuel — "" = tout le canal.
  const [anWen, setAnWen] = useState("");
  const senden = async () => {
    const t = txt.trim();
    if (!t) return;
    setTxt("");
    const ziel = anWen ? (kanal.mitglieder || []).find((m) => (m.id || m.name) === anWen) : null;
    await kanal.senden(t, ziel ? { an: { id: ziel.id, name: ziel.name } } : {});
    toast && toast(ziel
      ? tt("Nachricht an") + " " + ziel.name + " " + tt("gesendet")
      : tt("Nachricht an den Sakra-Kanal gesendet"));
  };
  const onKey = (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); senden(); } };

  const pinToggle = async (m) => {
    await kanal.pinnen(m.id, !m.gepinnt);
    toast && toast(m.gepinnt ? tt("Anpinnung entfernt") : tt("Ans Schwarze Brett des Kanals gepinnt"));
  };

  const zeit = (ts) => { try { return new Date(ts).toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">💬</span><span className="sec-t">{tt("SAKRA-KANAL — GRUPPE MIT ALLEN SAKRAS")}</span></div>
      <div className="sec-sub">{tt("Gemeinsamer Kanal des LN-Managements mit allen Sakras des Unternehmens. Geschäftsführung, Administrator und Teamleitung sind Mitglieder und können mitschreiben.")}</div>
      <div className="sec-b">
        <div className="kanal">
          <div className="kanal-head">
            <b>{kanal.mitglieder.length}</b> {tt("Sakras")}
            <button className="linkbtn" style={{ marginLeft: 10 }} onClick={() => setZeigeMitglieder((v) => !v)}>
              {zeigeMitglieder ? tt("Mitglieder ausblenden ▴") : tt("Mitglieder & Kontakt ▾")}
            </button>
            <span className="grow" />
            <span className="kanal-mem">
              {["lnb", "chefin", "master"].map((r) => <span key={r} className="wchip">{ROLLE_IC[r]} {tt(ROLLE_LABEL[r])}</span>)}
            </span>
          </div>

          {/* Liste des membres avec contact direct (WhatsApp/E-Mail) — destinataires précis.
              Décision 18.07 « laisse les appels » : plus de bouton d'appel ici. */}
          {zeigeMitglieder && (
            <div className="kanal-mitglieder">
              {kanal.mitglieder.length
                ? kanal.mitglieder.map((m) => (
                    <div key={m.name} className="kanal-mitglied">
                      <span className="km-name">⭐ {m.name}</span>
                      {(m.tel || m.mail)
                        ? <ContactActions name={m.name} tel={m.tel} mail={m.mail} size="sm" showLabel={false}
                            waMsg={tt("Hallo, kurze Frage zum Leistungsnachweis:")} />
                        : <span className="fns">{tt("keine Kontaktdaten")}</span>}
                    </div>
                  ))
                : <div className="empty">{tt("Noch keine Sakras im Plan.")}</div>}
            </div>
          )}

          {/* Annonces épinglées de la direction (gepinnt) — en tête du canal. */}
          {kanal.gepinnt.length > 0 && (
            <div className="kanal-pins">
              {kanal.gepinnt.map((m) => (
                <div key={"pin-" + m.id} className="kanal-pin">
                  <span className="kanal-pin-ic">📌</span>
                  <div className="kanal-pin-b">
                    <div className="kanal-pin-h">
                      <b>{ROLLE_IC[m.vonRolle] || "⭐"} {m.vonName}</b>
                      <span className="kanal-b-ts">{zeit(m.ts)}</span>
                    </div>
                    <div>{m.text}</div>
                  </div>
                  {kanal.darfPinnen && (
                    <button className="linkbtn" title={tt("Anpinnung entfernen")} onClick={() => pinToggle(m)}>✕</button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="kanal-thread">
            <div className="kanal-msgs">
              {kanal.nachrichten.length
                ? kanal.nachrichten.map((m) => {
                    const mine = kanal.michId && m.vonId === kanal.michId;
                    const rolle = m.vonRolle && m.vonRolle !== "sakra";
                    return (
                      <div key={m.id} className={"kanal-b" + (mine ? " mine" : rolle ? " rolle" : "") + (m.gepinnt ? " gepinnt" : "")}>
                        <div className="kanal-b-h">
                          <span className="kanal-b-von">{ROLLE_IC[m.vonRolle] || "⭐"} {m.vonName}
                            {rolle ? ` · ${tt(ROLLE_LABEL[m.vonRolle] || m.vonRolle)}` : ""}</span>
                          <span className="kanal-b-ts">
                            {m.gepinnt && <span title={tt("angepinnt")}>📌 </span>}{zeit(m.ts)}
                            {kanal.darfPinnen && (
                              <button className="linkbtn kanal-pinbtn" title={m.gepinnt ? tt("Anpinnung entfernen") : tt("Anpinnen")}
                                onClick={() => pinToggle(m)}>{m.gepinnt ? "📌✕" : "📌"}</button>
                            )}
                          </span>
                        </div>
                        <div>{m.text}</div>
                      </div>);
                  })
                : <div className="empty">{tt("Noch keine Nachrichten — starte die Unterhaltung mit den Sakras.")}</div>}
              <div ref={endRef} />
            </div>
            <div className="kanal-compose no-print">
              <select className="inp no-print" style={{ maxWidth: 200, marginBottom: 4 }} value={anWen}
                onChange={(e) => setAnWen(e.target.value)}
                title={tt("Cahier §5: eine Nachricht kann EINE Person gezielt erreichen — sie bleibt archiviert mit Datum, Absender und Empfänger")}>
                <option value="">{tt("An alle im Kanal")}</option>
                {(kanal.mitglieder || []).map((m) => <option key={m.id || m.name} value={m.id || m.name}>@ {m.name}</option>)}
              </select>
              <textarea className="inp" rows={2} value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={onKey}
                placeholder={tt("Nachricht an alle Sakras … (Strg/⌘ + Enter zum Senden)")} />
              <button className="btn-mini" disabled={!txt.trim()} onClick={senden}>{tt("Senden")}</button>
            </div>
          </div>
          <div className="hint">{tt("Nachrichten in Echtzeit. Für dringende Absprachen die Kontakt-Buttons oben bei den Mitgliedern nutzen (WhatsApp/E-Mail).")}</div>
        </div>
      </div>
    </section>);
}
