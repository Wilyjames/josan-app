// S6-PLANEN — « Josan fragt nach » : montrer à qui et quoi, un oui, puis le compte rendu exact. Rien ne part avant « Senden ».
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";
import { BITTE, bittenBauen, bittenSenden } from "./bitte.js";
import { ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js";
import "./gemeinsam.css";

const tuer = async (a) => { const { anforderungenRepository } = await import("../../anforderungen/anforderungen.js"); return anforderungenRepository.stellen(a); };

export default function BitteKarte({ art, personen = [], nurLesen = false, stellen = tuer, jetzt = () => Date.now() }) {
  const [entwurf, setEntwurf] = useState(null), [laeuft, setLaeuft] = useState(false), [bericht, setBericht] = useState(null);
  if (!personen.length || nurLesen) return null;
  const senden = async () => { if (laeuft) return; setLaeuft(true); try { setBericht(await bittenSenden(entwurf.bitten, stellen)); setEntwurf(null); } finally { setLaeuft(false); } };
  return (
    <div className="psg-bitte" data-anker={`josan.bitte-${art}`}>
      {!entwurf && !bericht ? <button type="button" className="pa2-btn" onClick={() => setEntwurf(bittenBauen({ art, personen, jetztMs: jetzt() }))}>{tt(BITTE[art].titel)} ({personen.length})</button> : null}
      {entwurf ? (<>
        <p className="psg-satz">{tt("Josan fragt jede Person einzeln, nur nach ihren eigenen Schichten. Frist")}: {entwurf.frist.text}.</p>
        <ul className="psg-liste">{entwurf.bitten.map((b) => <li key={b.id}><b>{b.name}</b><span>{b.details.text}</span></li>)}</ul>
        {entwurf.ohneAkte.length ? <p className="psg-satz psg-offen">{tt("Ohne Eintrag in den Stammdaten, bitte selbst ansprechen")}: {entwurf.ohneAkte.join(", ")}</p> : null}
        <div className="psg-akt">
          <button type="button" className="pa2-btn pa2-btn-stark" disabled={laeuft || !entwurf.bitten.length} title={entwurf.bitten.length ? "" : tt("Niemand davon ist in den Stammdaten, es gibt keine Anfrage zu senden.")} data-anker="josan.bitte-senden" onClick={senden}>{laeuft ? tt("Wird gesendet …") : tt("Senden")}</button>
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
