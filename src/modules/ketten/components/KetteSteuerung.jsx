// ============================================================
//  K3/fn-kette · LES DEUX BOUTONS QUI PILOTENT UNE CHAÎNE OUVERTE.
//
//  « Kette abbrechen » et « Schritt wiederholen » : chacun demande une
//  CONFIRMATION EXPLICITE avant d'appeler la porte, et la porte écrit sa trace
//  au Verlauf (voir `steuerung.js`). Rien ne part au rendu ni par un effet :
//  un clic ouvre la question, un second clic (« Ja ») envoie.
//
//  AUCUNE CLASSE NEUVE : `kf-item`, `kf-item-g`, `kf-lt-akt`, `hint`, `inp`,
//  `btn-ghost sm`, `btn-danger sm`.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { STEUER_WORT, SCHRITT_WORT, STAND_WORT, fehlerText, SCHIRM_WORT, ZURUECK_WORT, ABGEBROCHEN_WEITER } from "../wortlaut.js";
import { darfKetteSteuern, ketteAbbrechbar, schrittWiederholbarAnzeige } from "../steuerung.js";
import { definitionVon } from "../../../lib/ketten/repository.js";

/** Le bloc « Kette abbrechen » — ou, sur une chaîne déjà interrompue, la
 *  mention de qui l'a interrompue et pourquoi. */
export function KetteAbbrechen({ kette = null, drole = null, laeuft = false, onAbbrechen = null }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  if (kette && kette.abgebrochen) {
    const a = kette.abgebrochen;
    return (
      <div className="kf-item rot" data-anker="kette.abgebrochen">
        <div className="kf-item-g">{tt(STEUER_WORT.abgebrochen)}</div>
        {!!a.von && <div className="kf-item-g">{tt(STEUER_WORT.abgebrochenVon)}: {a.von}</div>}
        {!!a.grund && <div className="kf-item-g">{tt(STEUER_WORT.abgebrochenGrund)}: {a.grund}</div>}
        <div className="kf-item-g" data-anker="kette.abgebrochen-weiter">{tt(ABGEBROCHEN_WEITER)}</div>
      </div>);
  }
  if (typeof onAbbrechen !== "function" || !darfKetteSteuern(drole) || !ketteAbbrechbar(kette)) return null;
  const fertig = !!grund.trim();
  return (
    <div className="kf-item no-print">
      {!offen && (
        <div className="kf-lt-akt">
          <button type="button" className="btn-danger sm" data-anker="kette.abbrechen"
            disabled={laeuft} onClick={() => setOffen(true)}>{tt(STEUER_WORT.abbrechen)}</button>
        </div>)}
      {offen && (
        <div className="hint" role="alertdialog" aria-label={tt(STEUER_WORT.abbrechen)}>
          <div className="kf-item-g">{tt(STEUER_WORT.abbrechenFrage)}</div>
          <input className="inp" data-anker="kette.abbrechen-grund" value={grund}
            aria-label={tt(STEUER_WORT.grund)} placeholder={tt(STEUER_WORT.grund)}
            onChange={(e) => setGrund(e.target.value)} />
          {!fertig && <div className="kf-item-g">{tt(STEUER_WORT.grundFehlt)}</div>}
          <div className="kf-lt-akt" style={{ marginTop: 6 }}>
            <button type="button" className="btn-danger sm" data-anker="kette.abbrechen-bestaetigen"
              disabled={laeuft || !fertig}
              title={laeuft ? tt("Wird gerade ausgeführt …") : !fertig ? tt(STEUER_WORT.grundFehlt) : ""}
              onClick={async () => { const ok = await onAbbrechen(grund.trim()); if (ok !== false) { setOffen(false); setGrund(""); } }}>
              {tt(STEUER_WORT.abbrechenJa)}</button>
            <button type="button" className="btn-ghost sm" data-anker="kette.abbrechen-zurueck"
              onClick={() => { setOffen(false); setGrund(""); }}>{tt(STEUER_WORT.nein)}</button>
          </div>
        </div>)}
    </div>);
}

/** Le bouton « Schritt wiederholen » d'UNE étape en échec, avec sa question. */
export function SchrittWiederholen({ code, laeuft = false, onWiederholen }) {
  const [offen, setOffen] = useState(false);
  if (typeof onWiederholen !== "function") return null;
  if (!offen) {
    return (
      <button type="button" className="btn-ghost sm" data-anker={"kette.wiederholen-" + code}
        disabled={laeuft} onClick={() => setOffen(true)}>{tt(STEUER_WORT.wiederholen)}</button>);
  }
  return (
    <div className="hint" role="alertdialog" aria-label={tt(STEUER_WORT.wiederholen)}>
      <div className="kf-item-g">{tt(STEUER_WORT.wiederholenFrage)}</div>
      <div className="kf-lt-akt" style={{ marginTop: 6 }}>
        <button type="button" className="btn-ghost sm" data-anker="kette.wiederholen-bestaetigen"
          disabled={laeuft}
          onClick={async () => { const ok = await onWiederholen(code); if (ok !== false) setOffen(false); }}>{tt(STEUER_WORT.wiederholenJa)}</button>
        <button type="button" className="btn-ghost sm" data-anker="kette.wiederholen-zurueck"
          onClick={() => setOffen(false)}>{tt(STEUER_WORT.nein)}</button>
      </div>
    </div>);
}

/** Les étapes EN ÉCHEC d'une chaîne, chacune avec son « Schritt wiederholen ».
 *  Ce bloc lit le DOSSIER (`kette.schritte`), pas la prévisualisation : il ne
 *  dépend donc d'aucune autre lecture pour exister. */
export function FehlgeschlageneSchritte({ kette = null, drole = null, laeuft = false, onWiederholen = null }) {
  if (typeof onWiederholen !== "function" || !darfKetteSteuern(drole) || !kette) return null;
  const def = definitionVon(kette.kette, kette.kontext);   // CH10 : la définition du dossier, étapes de leçon comprises
  const codes = (Array.isArray(kette.schritte) ? kette.schritte : [])
    .map((s) => s && s.code).filter((c) => schrittWiederholbarAnzeige(kette, c));
  if (!codes.length) return null;
  return (
    <div data-anker="kette.fehlgeschlagen">
      {codes.map((code) => {
        const d = ((def && def.schritte) || []).find((x) => x.code === code);
        const st = kette.schritte.find((x) => x.code === code);
        return (
          <div key={code} className="kf-item rot no-print">
            <div className="kf-item-h">
              <b className="kf-item-t">{d ? (SCHRITT_WORT[d.label] ? tt(SCHRITT_WORT[d.label]) : d.label) : code}</b>
              <span className="kf-chip rot">{tt(STAND_WORT.fehlgeschlagen)}</span>
            </div>
            {!!(st && fehlerText(st.refus)) && <div className="kf-item-g">{tt(fehlerText(st.refus))}</div>}
            <div className="kf-lt-akt" style={{ marginTop: 6 }}>
              <SchrittWiederholen code={code} laeuft={laeuft} onWiederholen={onWiederholen} />
            </div>
          </div>);
      })}
    </div>);
}

/** 11.11.2026 · revue (D-2, TRANCHÉ) — « Zurückziehen » d'une étape terminée :
 *  la question et le motif OBLIGATOIRE, comme « Kette abbrechen ». Le motif
 *  saisi part à la porte (et au Verlauf) ; sans lui, le « Ja » reste gris. */
export function SchrittZurueckziehen({ code, laeuft = false, onZurueckziehen }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  if (typeof onZurueckziehen !== "function") return null;
  if (!offen) {
    return (
      <button type="button" className="btn-ghost sm" data-anker={"kette.zurueckziehen-" + code}
        disabled={laeuft} onClick={() => setOffen(true)}>{tt(SCHIRM_WORT.zurueckziehen)}</button>);
  }
  const fertig = !!grund.trim();
  return (
    <div className="hint" role="alertdialog" aria-label={tt(SCHIRM_WORT.zurueckziehen)}>
      <div className="kf-item-g">{tt(ZURUECK_WORT.frage)}</div>
      <input className="inp" data-anker="kette.zurueckziehen-grund" value={grund}
        aria-label={tt(ZURUECK_WORT.grund)} placeholder={tt(ZURUECK_WORT.grund)}
        onChange={(e) => setGrund(e.target.value)} />
      {!fertig && <div className="kf-item-g">{tt(ZURUECK_WORT.grundFehlt)}</div>}
      <div className="kf-lt-akt" style={{ marginTop: 6 }}>
        <button type="button" className="btn-danger sm" data-anker="kette.zurueckziehen-bestaetigen"
          disabled={laeuft || !fertig} title={laeuft ? tt("Wird gerade ausgeführt …") : !fertig ? tt(ZURUECK_WORT.grundFehlt) : ""}
          onClick={async () => { const ok = await onZurueckziehen(code, grund.trim()); if (ok !== false) { setOffen(false); setGrund(""); } }}>
          {tt(ZURUECK_WORT.ja)}</button>
        <button type="button" className="btn-ghost sm" data-anker="kette.zurueckziehen-abbrechen"
          onClick={() => { setOffen(false); setGrund(""); }}>{tt(STEUER_WORT.nein)}</button>
      </div>
    </div>);
}

export default KetteAbbrechen;
