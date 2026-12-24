// S6-PLANEN — « Josan fragt nach » : montrer à qui et quoi, un oui, puis le compte rendu exact. Rien ne part avant « Senden ».
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";
import { BITTE, bittenBauen, bittenSenden } from "./bitte.js";
import { ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js";
import "./gemeinsam.css";

const tuer = async (a) => { const { anforderungenRepository } = await import("../../anforderungen/anforderungen.js"); return anforderungenRepository.stellen(a); };

export default function BitteKarte({ art, personen = [], nurLesen = false, stellen = tuer, jetzt = () => Date.now(), holen = null, nachher = null, klasse = "pa2-btn" }) {
  const [entwurf, setEntwurf] = useState(null), [laeuft, setLaeuft] = useState(false), [bericht, setBericht] = useState(null), [stoerung, setStoerung] = useState(false);
  if (!personen.length || nurLesen) return null;
  // `holen` : die Nummern der Personen, erst beim Klick gelesen (die Bande kennt nur ihre Namen)
  const zeigen = async () => { if (laeuft) return; if (!holen) { setEntwurf(bittenBauen({ art, personen, jetztMs: jetzt() })); return; } setLaeuft(true); setStoerung(false); try { const r = await holen(personen), leute = Array.isArray(r) ? r : r.personen; setEntwurf({ ...bittenBauen({ art, personen: leute, jetztMs: jetzt() }), antworten: Array.isArray(r) ? null : r.antworten }); } catch { setStoerung(true); } finally { setLaeuft(false); } };
  const senden = async () => { if (laeuft) return; setLaeuft(true); try { const r = await bittenSenden(entwurf.bitten, stellen); if (nachher) nachher(r); setBericht(r); setEntwurf(null); } finally { setLaeuft(false); } };
  return (
    <div className="psg-bitte" data-anker={`josan.bitte-${art}`}>
      {!entwurf && !bericht ? <button type="button" className={klasse} disabled={laeuft} data-anker="josan.bitte-zeigen" onClick={zeigen}>{tt(BITTE[art].titel)}{art === "einspringen" ? null : <> ({personen.length})</>}</button> : null}
      {stoerung ? <p role="status" className="psg-satz psg-offen">{tt("Die Stammdaten sind gerade nicht lesbar. Es wurde nichts gesendet, bitte versuch es gleich noch einmal.")}</p> : null}
      {entwurf ? (<>
        {(entwurf.antworten || []).map((a) => <p key={a.wort} className="psg-satz" data-anker="josan.bitte-antwort"><b>{tt(a.wort)}</b>: {a.namen}</p>)}
        {entwurf.antworten && !entwurf.bitten.length ? <p className="psg-satz psg-offen">{tt(entwurf.frist ? "Alle möglichen Personen sind schon gefragt." : "Die Schicht beginnt gleich oder läuft schon. Bitte ruf direkt an.")}</p>
          : <p className="psg-satz">{tt(BITTE[art].kopf || "Josan fragt jede Person einzeln, nur nach ihren eigenen Schichten. Frist")}: {entwurf.frist.text}.</p>}
        <ul className="psg-liste">{entwurf.bitten.map((b) => <li key={b.id}><b>{b.name}</b>{b.details.dokument ? <span>{b.details.dokument}</span> : null}<span>{b.details.text}</span></li>)}</ul>
        {entwurf.ohneAkte.length ? <p className="psg-satz psg-offen">{tt("Ohne Eintrag in den Stammdaten, bitte selbst ansprechen")}: {entwurf.ohneAkte.join(", ")}</p> : null}
        <div className="psg-akt">
          {entwurf.antworten && !entwurf.bitten.length ? null : <button type="button" className="pa2-btn pa2-btn-stark" disabled={laeuft || !entwurf.bitten.length} title={entwurf.bitten.length ? "" : tt("Niemand davon ist in den Stammdaten, es gibt keine Anfrage zu senden.")} data-anker="josan.bitte-senden" onClick={senden}>{laeuft ? tt("Wird gesendet …") : tt("Senden")}</button>}
          <button type="button" className="pa2-btn" disabled={laeuft} onClick={() => setEntwurf(null)}>{tt("Abbrechen")}</button>
        </div>
      </>) : null}
      {bericht ? (
        <div role="status" data-anker="josan.bitte-bericht">
          {bericht.gesendet.length ? <p className="psg-satz">{tt("Gefragt")}: {bericht.gesendet.join(", ")}.</p> : null}
          {bericht.schon.length ? <p className="psg-satz">{tt("Heute schon gefragt")}: {bericht.schon.join(", ")}.</p> : null}
          {bericht.ohneKonto.length ? <p className="psg-satz psg-offen">{tt("Hat noch keinen Zugang zur App, bitte selbst ansprechen")}: {bericht.ohneKonto.join(", ")}.</p> : null}
          {(bericht.unklar || []).length ? <p className="psg-satz psg-offen">{tt("Nicht bestätigt")}: {bericht.unklar.join(", ")}. {tt(ANTWORT_FEHLT.text)}</p> : null}
          {bericht.fehler.length ? <p className="psg-satz psg-offen">{tt("Nicht gesendet")}: {bericht.fehler.map((f) => `${f.name} (${klartextBreit(tt(f.text))})`).join(", ")}.</p> : null}
          <button type="button" className="pa2-btn" onClick={() => setBericht(null)}>{tt("Fertig")}</button>
        </div>) : null}
    </div>
  );
}
