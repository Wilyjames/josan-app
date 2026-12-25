// ============================================================
//  EIN GEDÄCHTNIS · « Das habe ich gelernt » (ZWILLING-SMART-4, T6 lot 7, 24.12.2026).
//  Clé zwilling:ein_gedaechtnis_1224 (AUS : rend null, rien n'est lu). Direction : prets/ZWILLING-RUHE-1224.md —
//  un nombre, une phrase, puis les lignes par source ; une seule action par ligne, et seulement pour qui a le droit.
//  La liste vient de LA lecture (lib/gedaechtnisEins1224) : la page ne compte rien elle-même.
//  Corriger : la porte de la source (clore ou rouvrir une Lehre avec son motif ; remettre à zéro un « weniger davon » de Wily).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { V2Stil } from "../v2/ansicht/Teile.jsx";
import { einGedaechtnisAn, eintragZeile, QUELLEN } from "../../lib/gedaechtnisEins1224/eins.js";
import { gedaechtnisLeser } from "../../lib/gedaechtnisEins1224/lesen.js";
import { GL_CSS, gruppenAus, KORR_WORT, KORR_JA, KORR_SATZ } from "./gelerntSicht.js";

function Zeile({ e, offen, onOffen, onJa, onStimmt, laeuft, fehler }) {
  const [grund, setGrund] = useState("");
  const k = e.korrektur, brauchtGrund = !!k && k.art.startsWith("lehre_"), unter = [eintragZeile(e), e.beleg].filter(Boolean).join(" — ");
  return (
    <div className="gl-zeile" data-eintrag={e.id} data-quelle={e.quelle} data-zaehlt={e.zaehlt ? "ja" : "nein"}>
      <span className="gl-text"><b>{tt(e.text)}</b>{unter ? <small>{tt(unter)}</small> : null}</span>
      {k && !offen ? (e.pruefen
        ? <div className="gl-knoepfe gl-frage"><span data-pruefen="">{tt("Stimmt das noch?")}</span><button type="button" className="v2e-knopf" data-haupt="" data-stimmt="" data-anker="gedaechtnis-lehre-stimmt" disabled={laeuft} onClick={() => onStimmt(e)}>{tt("Stimmt noch")}</button><button type="button" className="v2e-knopf" data-korr={k.art} disabled={laeuft} onClick={() => onOffen(e.id)}>{tt(KORR_WORT[k.art])}</button></div>
        : <button type="button" className="v2e-knopf" data-korr={k.art} onClick={() => onOffen(e.id)}>{tt(KORR_WORT[k.art])}</button>) : <span />}
      {k && offen ? (
        <div className="gl-korr" data-korr-offen="">
          <p>{tt(KORR_SATZ[k.art])}</p>
          {brauchtGrund ? <label>{tt("Grund")}<input type="text" value={grund} maxLength={240} onChange={(ev) => setGrund(ev.target.value)} data-grund="" /></label> : null}
          {fehler ? <p className="gl-fehler" role="alert" data-fehler="">{tt(fehler)}</p> : null}
          <div className="gl-knoepfe">
            <button type="button" className="v2e-knopf" data-haupt="" data-ja="" disabled={laeuft || (brauchtGrund && !grund.trim())} onClick={() => onJa(e, grund)}>{tt(KORR_JA[k.art])}</button>
            <button type="button" className="v2e-knopf" data-nein="" disabled={laeuft} onClick={() => onOffen(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Gelernt({ profil, drole, leser = null, an = einGedaechtnisAn }) {
  const aktiv = an(), L = leser || gedaechtnisLeser();
  const [g, setG] = useState(undefined), [offen, setOffen] = useState(null), [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState(""), [ok, setOk] = useState(""), [zurueck, setZurueck] = useState(null);
  const lesen = useCallback((neu) => { if (neu) L.vergessen(); return L.holen({ profil, drole }).then((x) => x, () => null); }, [L, profil, drole]);
  useEffect(() => { if (!aktiv) return undefined; let lebt = true; lesen(false).then((x) => { if (lebt) setG(x); }); return () => { lebt = false; }; }, [aktiv, lesen]);
  if (!aktiv) return null;
  const ja = async (e, grund) => {
    setLaeuft(true); setFehler(""); setOk(""); setZurueck(null);
    const r = await L.korrigieren(e, { grund, profil }).catch(() => ({ ok: false, text: "Nicht geändert." }));
    if (r.ok) { setOffen(null); setOk(r.text); setG(await lesen(true)); } else setFehler(r.text);
    setLaeuft(false);
  };
  const stimmt = async (e, zu = null) => {
    setLaeuft(true); setFehler(""); setOk(""); setZurueck(null);
    const r = await L.stimmt(e, zu).catch(() => ({ ok: false, text: "Nicht geändert." }));
    setOk(r.text); if (r.ok) { setZurueck(r.zurueck); setG(await lesen(true)); }
    setLaeuft(false);
  };
  const nochmal = async () => { setLaeuft(true); setOk(""); setG(await lesen(true)); setLaeuft(false); };
  const auf = (id) => { setOffen(id); setFehler(""); setOk(""); setZurueck(null); };
  const zeile = (e) => <Zeile key={e.id} e={e} offen={offen === e.id} onOffen={auf} onJa={ja} onStimmt={stimmt} laeuft={laeuft} fehler={offen === e.id ? fehler : ""} />;
  return (
    <section className="v2e gl" data-gelernt="" aria-label={tt("Das habe ich gelernt")}>
      <V2Stil /><style>{GL_CSS}</style>
      <div className="v2e-karte">
        <div className="gl-kopf">
          {g ? <span className="gl-zahl" data-zahl="">{g.zahl}</span> : null}
          <div><h3>{tt("Das habe ich gelernt")}</h3><p data-satz="">{g === undefined ? tt("Ich lese …") : g ? tt(g.satz) : tt("Das Gedächtnis ist gerade nicht gelesen.")}</p></div>
          {g !== undefined ? <button type="button" className="v2e-knopf" data-nochmal="" disabled={laeuft} onClick={nochmal}>{tt("Noch einmal lesen")}</button> : null}
        </div>
        {ok ? <p className="gl-ok" role="status" data-ok="">{tt(ok)}{zurueck ? <> <button type="button" className="v2e-knopf" style={{ marginLeft: 12 }} data-zurueck="" data-anker="gedaechtnis-lehre-zurueck" disabled={laeuft} onClick={() => stimmt(zurueck.eintrag, zurueck.zu)}>{tt("Rückgängig")}</button></> : null}</p> : null}
        {g ? gruppenAus(g, QUELLEN).map((gr) => (
          <div key={gr.quelle} className="gl-gruppe" data-gruppe={gr.quelle}>
            <h4>{tt(gr.titel)}<span>{gr.zahl}</span></h4>
            {gr.offen.length ? [...gr.offen].sort((a, b) => (b.pruefen ? 1 : 0) - (a.pruefen ? 1 : 0)).map(zeile) : <p className="gl-leer">{tt("Noch nichts.")}</p>}
            {gr.zu.length ? <details data-zu=""><summary>{tt("Geschlossen")} ({gr.zu.length})</summary>{gr.zu.map(zeile)}</details> : null}
          </div>
        )) : null}
      </div>
    </section>
  );
}
export default Gelernt;
