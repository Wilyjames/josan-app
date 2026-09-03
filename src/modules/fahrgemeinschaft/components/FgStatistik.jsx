// ============================================================
//  VUE ④ — STATISTIK (Konzept 07.08 §19.4) + REGELN (§23).
//  Proposées · validées · véhicules évités · km/L/€ ESTIMÉS et
//  CONFIRMÉS (règles 13/14 : l'estimation ne devient réelle qu'après
//  le trajet) · taux d'occupation · refus par motif · Baustellen à
//  potentiel. Les seuils du module se règlent ICI, jamais dans le code.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { fgRegelnRepository } from "../repository.js";
import { fgStatistik, fgRegelnMitStandard } from "../logic.js";

// 03.09.2026 · R14, batterie A9 (« l'écran ») — mesuré par
// `agenten-axe-r14-a8-a9-sprachen-und-schirm.test.js` : rendu avec un objet
// de règles INCOMPLET (le défaut `regeln = {}` de cette signature, ou le
// premier rendu avant que la requête `["fahrgemeinschaft","regeln"]` ne
// réponde), l'écran affichait « Zeit-Toleranz: undefined min · Umweg-Grenze:
// undefined km · Verbrauch: undefined L/100 » — et, pire qu'un trou, deux
// affirmations FAUSSES : « Dienstwagen zuerst: nein · Privatautos erlaubt:
// nein », alors que le standard du module dit ja pour les deux (§23,
// FG_REGELN_STANDARD). Le bouton « Regeln ändern » ouvrait ensuite un
// formulaire dont chaque `value` valait `undefined`.
// `fgRegelnMitStandard` existe exactement pour ça — le repository l'applique
// déjà à la lecture ; l'écran, qui peut recevoir moins, doit l'appliquer
// aussi. Un seuil non réglé se lit à sa valeur STANDARD, jamais « undefined ».
export default function FgStatistik({ fahrgemeinschaften = [], vorschlaege = [], regeln: regelnRoh = {}, toast, akteur }) {
  const st = useMemo(() => fgStatistik(fahrgemeinschaften, vorschlaege), [fahrgemeinschaften, vorschlaege]);
  const regeln = useMemo(() => fgRegelnMitStandard(regelnRoh), [regelnRoh]);
  const [form, setForm] = useState(null);

  const speichern = async () => {
    try {
      await fgRegelnRepository.setzen(form, akteur);
      setForm(null);
      toast && toast(tt("Regeln gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const topBaustellen = Object.entries(st.jeBaustelle)
    .sort((a, b) => b[1].kmErsparnis - a[1].kmErsparnis).slice(0, 5);

  return (
    <>
      <div className="kpis" style={{ marginBottom: 14 }}>
        <div className="kpi"><div className="ka" style={{ background: "#3C6598" }} />
          <div className="kpi-row"><span className="lbl">{tt("Vorgeschlagen · Bestätigt")}</span></div>
          <b style={{ fontSize: "var(--fs-3xl)" }}>{st.vorgeschlagen} · {st.bestaetigt}</b></div>
        <div className="kpi"><div className="ka" style={{ background: "#3E7A4C" }} />
          <div className="kpi-row"><span className="lbl">{tt("Fahrzeuge vermieden")}</span></div>
          <b style={{ fontSize: "var(--fs-3xl)" }}>{st.fahrzeugeVermieden}</b></div>
        <div className="kpi"><div className="ka" style={{ background: "#3E7A4C" }} />
          <div className="kpi-row"><span className="lbl">{tt("Ersparnis geschätzt")}</span></div>
          <b style={{ fontSize: "var(--fs-3xl)" }}>{`${st.geschaetzt.km} km · ${st.geschaetzt.liter} L · `}{euro(st.geschaetzt.betrag)}</b></div>
        <div className="kpi"><div className="ka" style={{ background: "#B0893C" }} />
          <div className="kpi-row"><span className="lbl">{tt("davon BESTÄTIGT real (durchgeführt)")}</span></div>
          <b style={{ fontSize: "var(--fs-3xl)" }}>{`${st.bestaetigtReal.km} km · `}{euro(st.bestaetigtReal.betrag)}</b></div>
      </div>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">📊</span>
          <span className="sec-t">{tt("AUSWERTUNG")}</span></div>
        <div className="sec-b">
          <div className="uk-fakten">
            <span>🪑 {tt("Auslastung der Plätze")}: <b>{st.auslastung != null ? Math.round(st.auslastung * 100) + " %" : "—"}</b></span>
            <span>✗ {tt("abgelehnt")}: <b>{st.abgelehnt}</b></span>
            <span>⚠ {tt("Problem")}: <b>{st.problem}</b></span>
            <span>⏹ {tt("beendet")}: <b>{st.beendet}</b></span>
          </div>
          {Object.keys(st.ablehnGruende).length > 0 && <>
            <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Ablehnungen nach Grund")}</div>
            {Object.entries(st.ablehnGruende).map(([g, n]) => (
              <div key={g} className="drow"><span className="wchip slate">{n + "×"}</span>
                <span className="grow">{g}</span></div>))}
          </>}
          {topBaustellen.length > 0 && <>
            <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Baustellen mit größter Ersparnis")}</div>
            {topBaustellen.map(([b, x]) => (
              <div key={b} className="drow"><span className="wchip green">{x.kmErsparnis + " km"}</span>
                <span className="grow">{b} · {x.bestaetigt} {tt("Fahrgemeinschaft(en)")}</span></div>))}
          </>}
        </div>
      </section>

      {/* ---------- §23 : les Regeln ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚙</span>
          <span className="sec-t">{tt("REGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Schwellen des Moduls — einstellbar hier, nirgends im Code fest verdrahtet.")}</div>
          {!form
            ? <div className="uk-fakten" style={{ marginTop: 6 }}>
                <span>🕓 {tt("Zeit-Toleranz")}: <b>{regeln.zeitToleranzMin + " min"}</b></span>
                <span>↩ {tt("Umweg-Grenze")}: <b>{regeln.umwegMaxKm + " km"}</b></span>
                <span>📍 {tt("Start-Distanz max.")}: <b>{regeln.startDistanzMaxKm + " km"}</b></span>
                <span>⛽ {tt("Verbrauch")}: <b>{regeln.verbrauchL100 + " L/100"}</b></span>
                <span>💶 {tt("Kraftstoffpreis")}: <b>{euro(regeln.kraftstoffPreis) + "/L"}</b></span>
                <span>🚐 {tt("Dienstwagen zuerst")}: <b>{regeln.dienstZuerst ? tt("ja") : tt("nein")}</b></span>
                <span>🚙 {tt("Privatautos erlaubt")}: <b>{regeln.privatAutosErlaubt ? tt("ja") : tt("nein")}</b></span>
                <button className="btn-ghost sm no-print" onClick={() => setForm({ ...regeln })}>✏ {tt("Regeln ändern")}</button>
              </div>
            : <div className="fgrid no-print" style={{ marginTop: 8 }}>
                <label>{tt("Zeit-Toleranz (min)")}
                  <input className="inp" type="number" min="1" value={form.zeitToleranzMin}
                    onChange={(e) => setForm({ ...form, zeitToleranzMin: +e.target.value })} /></label>
                <label>{tt("Umweg-Grenze (km)")}
                  <input className="inp" type="number" min="1" value={form.umwegMaxKm}
                    onChange={(e) => setForm({ ...form, umwegMaxKm: +e.target.value })} /></label>
                <label>{tt("Start-Distanz max. (km)")}
                  <input className="inp" type="number" min="1" value={form.startDistanzMaxKm}
                    onChange={(e) => setForm({ ...form, startDistanzMaxKm: +e.target.value })} /></label>
                <label>{tt("Verbrauch (L/100 km)")}
                  <input className="inp" type="number" step="0.1" min="1" value={form.verbrauchL100}
                    onChange={(e) => setForm({ ...form, verbrauchL100: +e.target.value })} /></label>
                <label>{tt("Kraftstoffpreis (€/L)")}
                  <input className="inp" type="number" step="0.01" min="0" value={form.kraftstoffPreis}
                    onChange={(e) => setForm({ ...form, kraftstoffPreis: +e.target.value })} /></label>
                <label>{tt("Mindest-Mitfahrer")}
                  <input className="inp" type="number" min="1" value={form.minMitfahrer}
                    onChange={(e) => setForm({ ...form, minMitfahrer: +e.target.value })} /></label>
                <label>{tt("Dienstwagen zuerst")}
                  <select className="inp" value={form.dienstZuerst ? "ja" : "nein"}
                    onChange={(e) => setForm({ ...form, dienstZuerst: e.target.value === "ja" })}>
                    <option value="ja">{tt("ja")}</option><option value="nein">{tt("nein")}</option>
                  </select></label>
                <label>{tt("Privatautos erlaubt")}
                  <select className="inp" value={form.privatAutosErlaubt ? "ja" : "nein"}
                    onChange={(e) => setForm({ ...form, privatAutosErlaubt: e.target.value === "ja" })}>
                    <option value="ja">{tt("ja")}</option><option value="nein">{tt("nein")}</option>
                  </select></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
                  <button className="btn-prim" style={{ width: "auto" }} onClick={speichern}>{tt("Speichern")}</button>
                </div>
              </div>}
        </div>
      </section>
    </>
  );
}
