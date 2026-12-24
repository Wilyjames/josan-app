// JOSAN HANDELN 2 (S2-HANDELN, 23.12.2026) — le relais entre profils dans la Lage : un seul dossier, vu des deux côtés (V5 §7.3).
// À gauche ce qu'on me demande : la question, les faits déjà réunis, l'écran concerné, et trois réponses (Antworten, Erledigt, Ablehnen avec
// motif). À droite mes questions : ouverte depuis quand, chez qui, qui a répondu ; une question ouverte se retire.
import { useState } from "react"; import { leerSatz } from "../../../lib/planUngelesen.js";
import { tt, activeLocale } from "../../../i18n.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js"; import { profilWort } from "../../../lib/assistent/staffelstab.js";
import { josanRelaisBeantworten, josanRelaisZurueckziehen, RELAIS_AUSGANG } from "../relaisRepository.js";
import "./relaisVoll.css";

const wann = (iso) => { const d = new Date(String(iso || "")); return isNaN(d) ? "" : d.toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
const AUSGANG_WORT = { antwort: "beantwortet", erledigt: "erledigt", abgelehnt: "abgelehnt", zurueckgezogen: "von dir zurückgezogen" };
const wer = (profil) => (profil === "mitarbeiter" ? tt("Mitarbeiter") : tt(profilWort(profil)));

function Fakten({ liste }) {
  return Array.isArray(liste) && liste.length ? <ul className="rlv-fakten" data-anker="lage.relais.fakten">{liste.map((f) => <li key={String(f)}>{String(f)}</li>)}</ul> : null;
}

function Offen({ x, onGehZu, antworten }) {
  const [text, setText] = useState(""); const [laeuft, setLaeuft] = useState(false); const [fehler, setFehler] = useState(null);
  const los = async (ausgang) => {
    if (laeuft) return;
    setLaeuft(true); setFehler(null);
    try { const r = await antworten(x.id, text, { ausgang }); if (!r.gesendet) setFehler({ art: "schon", text: r.schon }); } catch (e) { setFehler({ art: "fehler", text: fehlerKlartext(e) }); } finally { setLaeuft(false); }
  };
  return (
    <li className="rlv-zeile" data-anker="lage.relais.wartet" data-relais={x.id}>
      <span className="rlv-frage">{x.frage}</span>
      <p className="rlv-klein">{tt("Frage von")} {x.von_name ? `${x.von_name} (${wer(x.von_profil)})` : wer(x.von_profil)} · {wann(x.angelegt_am)}</p>
      <Fakten liste={x.fakten} />
      <textarea className="rlv-feld" value={text} aria-label={tt("Antwort")} placeholder={tt("Antwort")} maxLength={2000} disabled={laeuft} onChange={(e) => setText(e.target.value)} />
      <div className="rlv-gesten">
        <button type="button" className="btn btn-p" data-anker="lage.relais.senden" disabled={laeuft || !text.trim()} onClick={() => los(RELAIS_AUSGANG.ANTWORT)}>{tt("Antwort senden")}</button>
        <button type="button" className="btn" data-anker="lage.relais.erledigt" disabled={laeuft} onClick={() => los(RELAIS_AUSGANG.ERLEDIGT)}>{tt("Ist erledigt")}</button>
        <button type="button" className="btn" data-anker="lage.relais.ablehnen" disabled={laeuft || !text.trim()} title={text.trim() ? "" : tt("Schreib zuerst den Grund.")} onClick={() => los(RELAIS_AUSGANG.ABGELEHNT)}>{tt("Ablehnen mit Grund")}</button>
        {x.ansicht && onGehZu ? <button type="button" className="btn" data-anker="lage.relais.oeffnen" onClick={() => onGehZu({ view: x.ansicht })}>{tt("Öffnen")}</button> : null}
      </div>
      {fehler ? <p className="rlv-klein" role="alert">{fehler.art === "schon" ? `${tt("Diese Frage ist schon beantwortet.")} ${fehler.text || ""}` : tt(fehler.text)}</p> : null}
    </li>
  );
}

function Meine({ x, zurueck }) {
  const [laeuft, setLaeuft] = useState(false); const [fehler, setFehler] = useState(null);
  const ab = x.frueher || [];
  const weg = async () => { if (laeuft) return; setLaeuft(true); setFehler(null); try { await zurueck(x.id); } catch (e) { setFehler(fehlerKlartext(e)); } finally { setLaeuft(false); } };
  return (
    <li className="rlv-zeile" data-anker="lage.relais.meine" data-relais={x.id} data-stand={x.beantwortet_am ? x.ausgang : "offen"}>
      <span className="rlv-frage">{x.frage}</span>
      {x.beantwortet_am ? <>
        {x.antwort ? <p className="rlv-antwort" data-anker="lage.relais.antwort">{x.antwort}</p> : null}
        <p className="rlv-klein">{tt(AUSGANG_WORT[x.ausgang] || "beantwortet")}{x.ausgang === "zurueckgezogen" ? "" : ` · ${x.beantwortet_name || wer(x.an_profil)}`} · {wann(x.beantwortet_am)}</p>
      </> : <>
        <p className="rlv-klein">{tt("wartet auf Antwort")}: {wer(x.an_profil)} · {wann(x.angelegt_am)}</p>
        <div className="rlv-gesten"><button type="button" className="btn" data-anker="lage.relais.zurueckziehen" disabled={laeuft} onClick={weg}>{tt("Frage zurückziehen")}</button></div>
      </>}
      {ab.length ? <p className="rlv-klein" data-anker="lage.relais.frueher">{tt("Frühere Antwort")}: {ab[ab.length - 1].antwort} · {wann(ab[ab.length - 1].am)}</p> : null}
      {fehler ? <p className="rlv-klein" role="alert">{tt(fehler)}</p> : null}
    </li>
  );
}

/** `r` : undefined = éteint (rien) ; null = pas lu ; objet = lu. */
export default function RelaisVoll({ r, onGehZu = null, antworten = josanRelaisBeantworten, zurueck = josanRelaisZurueckziehen }) {
  if (r === undefined) return null;
  return (
    <section className="rlv" data-anker="lage.relais" aria-label={tt("Staffelstab")}>
      <h3 className="rlv-h">{tt("Wartet auf dich")}</h3>
      {r === null ? <p className="rlv-klein" data-anker="lage.relais.stumm">{tt("nicht gelesen")}</p>
        : r.wartet.length ? <ul className="rlv-liste">{r.wartet.map((x) => <Offen key={x.id + (x.runde || 1)} x={x} onGehZu={onGehZu} antworten={antworten} />)}</ul>
          : <p className="rlv-klein" data-anker="lage.relais.leer">{tt(leerSatz("Keine Frage wartet auf dich."))}</p>}
      {r && r.meine.length ? <><h3 className="rlv-h">{tt("Deine Fragen")}</h3><ul className="rlv-liste">{r.meine.map((x) => <Meine key={x.id} x={x} zurueck={zurueck} />)}</ul></> : null}
    </section>
  );
}
