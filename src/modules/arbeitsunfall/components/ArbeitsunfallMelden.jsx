// ============================================================
//  T01 · « ARBEITSUNFALL / VERLETZUNG » — la feuille du Mitarbeiter (palette mx-sheet),
//  ouverte depuis Problem melden (MaC2EinreichenBlatt) quand le schalter
//  read_from["ma:arbeitsunfall"] est « an ». Le serveur rejuge tout.
//  Hors ligne : rien ne fait semblant — l'envoi refuse avec OHNE_NETZ_TEXT et la
//  saisie reste à l'écran (la RPC ne peut pas attendre en file).
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { prepFile, anhangOderOhneNetz } from "../../../lib/files.js";
import { arbeitsunfallRepository, neueUnfallId } from "../repository.js";
import { unfallFehler, jetztLokal, OHNE_NETZ_TEXT, GESENDET_TEXT, AU_HINWEIS } from "../logic.js";

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";

function JaNein({ id, wert, onWahl, label, ungueltig }) {
  return (
    <div className="mx-fld" id={id} aria-invalid={ungueltig ? "true" : undefined} role="radiogroup" aria-label={tt(label)}>
      <span>{tt(label)}<i>*</i></span>
      <div className="rowbtns">
        <button type="button" className={"chip-pick" + (wert === true ? " on" : "")} aria-pressed={wert === true} data-ja={id} onClick={() => onWahl(true)}>{tt("Ja")}</button>
        <button type="button" className={"chip-pick" + (wert === false ? " on" : "")} aria-pressed={wert === false} data-nein={id} onClick={() => onWahl(false)}>{tt("Nein")}</button>
      </div>
    </div>
  );
}

export default function ArbeitsunfallMelden({ onZurueck, onClose, toast = null, jetzt = () => new Date() }) {
  const [idRef] = useState(() => ({ current: neueUnfallId() }));   // l'identité du brouillon : le même envoi rejoué ne fait qu'une déclaration
  const [f, setF] = useState(() => ({ am: jetztLokal(jetzt()), baustelle: "", hergang: "", koerperteil: "", zeuge: "", ersteHilfe: null, arbeitsunfaehig: null }));
  const [foto, setFoto] = useState(null);
  const [fehler, setFehler] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fertig, setFertig] = useState(null);
  const laeuft = useRef(false);
  const patch = (p) => { setF((x) => ({ ...x, ...p })); setFehler(null); };

  const senden = async () => {
    if (laeuft.current) return;
    const fe = unfallFehler(f, jetzt());
    if (fe) return setFehler(fe);
    laeuft.current = true; setBusy(true); setFehler(null);
    try {
      let fotoDatei = null;
      if (foto) {
        const pf = await prepFile(foto, 1400); const id = "unfall-" + idRef.current;
        const an = await anhangOderOhneNetz(id, pf);
        if (!an.gespeichert) { setFehler({ feld: "", text: OHNE_NETZ_TEXT }); return; }
        fotoDatei = id;
      }
      const r = await arbeitsunfallRepository.melden({ ...f, id: idRef.current, fotoDatei });
      setFertig(r);
      toast && toast(tt(GESENDET_TEXT));
    } catch (e) {
      setFehler({ feld: "", text: (e && e.message) || tt("Senden fehlgeschlagen. Bitte erneut versuchen.") });
    } finally { laeuft.current = false; setBusy(false); }
  };

  const bad = (id) => (fehler && fehler.feld === id ? "true" : undefined);
  return (
    <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label={tt("Arbeitsunfall melden")} data-anker="arbeitsunfall.blatt">
        <div className="mx-sh-h mx-c2-gefahr">
          <button className="mx-x" type="button" onClick={() => onZurueck && onZurueck()} aria-label={tt("Zurück")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={ZURUECK} /></svg>
          </button>
          <span><b className="mx-xs">{tt("Arbeitsunfall melden")}</b><small>{tt("an Verwaltung und Einsatzleitung · Verbandbuch")}</small></span>
          <button className="mx-x" type="button" onClick={() => onClose && onClose()} aria-label={tt("Schließen")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg>
          </button>
        </div>
        {fertig ? (
          <div className="mx-sh-b" data-anker="arbeitsunfall.fertig">
            <p className="mx-info"><span>{tt(GESENDET_TEXT)}</span></p>
            {fertig.arbeitsunfaehig && <p className="mx-sd-warn sm">{tt(AU_HINWEIS)}</p>}
            <button className="mx-btn gold" type="button" onClick={() => onClose && onClose()}>{tt("Fertig")}</button>
          </div>
        ) : (<>
          <div className="mx-sh-b">
            <p className="mx-sd-warn sm">{tt("Bei einer schweren Verletzung zuerst den Notruf 112 wählen.")}</p>
            <label className="mx-fld"><span>{tt("Wann ist es passiert?")}<i>*</i></span>
              <input id="au-am" type="datetime-local" value={f.am} aria-invalid={bad("au-am")} onChange={(e) => patch({ am: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Baustelle (auch eine frühere)")}<i>*</i></span>
              <input id="au-bs" type="text" value={f.baustelle} aria-invalid={bad("au-bs")} onChange={(e) => patch({ baustelle: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Was ist passiert?")}<i>*</i></span>
              <textarea id="au-hg" rows="3" value={f.hergang} aria-invalid={bad("au-hg")} onChange={(e) => patch({ hergang: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Verletzter Körperteil")}<i>*</i></span>
              <input id="au-kt" type="text" value={f.koerperteil} aria-invalid={bad("au-kt")} placeholder={tt("z. B. linke Hand")} onChange={(e) => patch({ koerperteil: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Zeuge (optional)")}</span>
              <input id="au-zg" type="text" value={f.zeuge} onChange={(e) => patch({ zeuge: e.target.value })} /></label>
            <JaNein id="au-eh" label="Erste Hilfe geleistet?" wert={f.ersteHilfe} ungueltig={!!bad("au-eh")} onWahl={(v) => patch({ ersteHilfe: v })} />
            <JaNein id="au-au" label="Arbeitsunfähig?" wert={f.arbeitsunfaehig} ungueltig={!!bad("au-au")} onWahl={(v) => patch({ arbeitsunfaehig: v })} />
            <label className="mx-fld"><span>{tt("Foto (optional)")}</span>
              <input id="au-foto" type="file" accept="image/*" capture="environment" onChange={(e) => { setFoto((e.target.files && e.target.files[0]) || null); setFehler(null); }} />
              {foto && <small>📎 {foto.name}</small>}</label>
          </div>
          <div className="mx-sh-f">
            <p className="mx-sd-warn sm" id="au-err" role="alert" hidden={!fehler}>{fehler ? tt(fehler.text) : ""}</p>
            <button className="mx-btn gold mx-c2-gefahr" type="button" data-anker="arbeitsunfall.senden" disabled={busy} onClick={senden}>
              {busy ? tt("Wird gesendet …") : tt("Unfall melden")}</button>
          </div>
        </>)}
      </div>
    </div>
  );
}
