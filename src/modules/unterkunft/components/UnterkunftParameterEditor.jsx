// ============================================================
//  07.10.2026 — L'ÉDITEUR DES PARAMÈTRES DE LA SÉLECTION.
//
//  Proprietaire : « on doit pouvoir paramétrer en profondeur les paramètres qui
//  sélectionnent les candidats ». Le volet ne faisait que MONTRER les
//  valeurs ; celui-ci les CHANGE, par la porte `parameterSetzen`, qui garde
//  ses refus et écrit le Verlauf.
//
//  ENREGISTRER EST DÉCIDER. Les valeurs posées par une PERSONNE nommée sont
//  la décision de la maison : l'enregistrement porte donc aussi le jour et le
//  nom (décision 37), et la marque « Vorschlag » tombe. Une session qui ne
//  porte qu'une fonction n'enregistre rien, et l'écran dit pourquoi.
//
//  La partie pure (lecture, contrôle, patch) vit dans `parameterFormular.js` :
//  ce fichier ne décide rien, il affiche et appelle.
//
//  ANCRES : unterkunft-parameter-editor, .gruppe.<id>, .feld.<feld>,
//  .grund.<grund>, .nie.hinzufuegen, .nie.entfernen, .speichern, .fehler
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { unterkunftEntscheidungRegelnRepository } from "../repository.js";
import { bestaetigerPruefen, bestaetigungPatch, AUSWAHL_GRUENDE, AUSWAHL_GRUND_TEXT,
  KANDIDAT_VERKNUEPFUNGEN, FAHRT_REGELN } from "../entscheidung.js";
import { TANK_PARAM_TEXT } from "../tankgeld.js";
import { formularAus, patchAus, PARAMETER_GRUPPEN, ZAHL_FELDER, FORMULAR_TEXT,
  VERKNUEPFUNG_TEXT, FAHRT_REGEL_TEXT } from "../parameterFormular.js";

export default function UnterkunftParameterEditor({
  regeln = null, akteur = "", paramText = {}, mitarbeiterNamen = [], onGespeichert, toast,
}) {
  const [form, setForm] = useState(() => formularAus(regeln));
  const [fehler, setFehler] = useState({});
  const [allgemein, setAllgemein] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [neuName, setNeuName] = useState("");
  const wer = useMemo(() => bestaetigerPruefen(akteur), [akteur]);
  const name = (feld) => tt(paramText[feld] || TANK_PARAM_TEXT[feld] || FORMULAR_TEXT[feld] || feld);
  const setze = (feld, wert) => setForm((f) => ({ ...f, [feld]: wert }));
  const tankgeld = form.fahrtRegel === "tankgeld";
  const kmSatz = form.fahrtRegel === "km_satz";
  // Les champs du trajet qui ne concernent pas la règle choisie restent
  // lisibles, mais grisés : les cacher ferait croire qu'ils sont effacés.
  const ruht = (feld) => (feld === "kmSatzEuro" && !kmSatz)
    || ((feld === "verbrauchL100" || feld === "preisEurL") && !tankgeld);

  async function speichern() {
    setAllgemein("");
    const { patch, fehler: f } = patchAus(form);
    setFehler(f);
    if (Object.keys(f).length) { setAllgemein(tt("Bitte die markierten Felder prüfen.")); return; }
    const bestaetigung = bestaetigungPatch(akteur, heuteIso());
    if (!bestaetigung) { setAllgemein(tt(wer.grund)); return; }
    setLaeuft(true);
    try {
      await unterkunftEntscheidungRegelnRepository.parameterSetzen({ ...patch, ...bestaetigung }, akteur);
      if (typeof onGespeichert === "function") await onGespeichert();
      if (toast) toast(tt("Parameter gespeichert."));
    } catch (e) {
      setAllgemein(klartextBreit((e && e.message) || tt("Die Parameter wurden nicht gespeichert.")));
    } finally { setLaeuft(false); }
  }

  function zahlFeld(feld) {
    return (
      <label key={feld} className={"upe-feld" + (ruht(feld) ? " upe-ruht" : "")}
        data-anker={"unterkunft-parameter-editor.feld." + feld}>
        <span className="upe-name">{name(feld)}</span>
        <input className="inp" inputMode="decimal" value={form[feld] ?? ""}
          placeholder={ZAHL_FELDER[feld].leerErlaubt ? tt("leer = keine Angabe") : ""}
          aria-invalid={fehler[feld] ? "true" : "false"}
          onChange={(e) => setze(feld, e.target.value)} />
        {fehler[feld] ? <span className="upe-fehler" role="alert">{tt(fehler[feld])}</span> : null}
      </label>
    );
  }

  function feldVon(feld) {
    if (ZAHL_FELDER[feld]) return zahlFeld(feld);
    if (feld === "kandidatVerknuepfung") return (
      <label key={feld} className="upe-feld" data-anker={"unterkunft-parameter-editor.feld." + feld}>
        <span className="upe-name">{name(feld)}</span>
        <JosanWahl className="inp" value={form.kandidatVerknuepfung}
          onChange={(e) => setze(feld, e.target.value)}>
          {KANDIDAT_VERKNUEPFUNGEN.map((v) => <option key={v} value={v}>{tt(VERKNUEPFUNG_TEXT[v])}</option>)}
        </JosanWahl>
      </label>);
    if (feld === "fahrtRegel") return (
      <label key={feld} className="upe-feld" data-anker={"unterkunft-parameter-editor.feld." + feld}>
        <span className="upe-name">{name(feld)}</span>
        <JosanWahl className="inp" value={form.fahrtRegel} onChange={(e) => setze(feld, e.target.value)}>
          {["", ...FAHRT_REGELN].map((v) => <option key={v} value={v}>{tt(FAHRT_REGEL_TEXT[v])}</option>)}
        </JosanWahl>
        {fehler.fahrtRegel ? <span className="upe-fehler" role="alert">{tt(fehler.fahrtRegel)}</span> : null}
      </label>);
    if (feld === "zimmerTeilenErlaubt") return (
      <label key={feld} className="upe-haken" data-anker={"unterkunft-parameter-editor.feld." + feld}>
        <input type="checkbox" checked={form.zimmerTeilenErlaubt === true}
          onChange={(e) => setze(feld, e.target.checked)} />
        <span>{name(feld)}</span>
      </label>);
    if (feld === "auswahlGruende") return (
      <div key={feld} className="upe-gruende">
        {AUSWAHL_GRUENDE.map((g) => (
          <label key={g} className="upe-haken" data-anker={"unterkunft-parameter-editor.grund." + g}>
            <input type="checkbox" checked={form.auswahlGruende[g] !== false}
              onChange={(e) => setze("auswahlGruende", { ...form.auswahlGruende, [g]: e.target.checked })} />
            <span>{tt(AUSWAHL_GRUND_TEXT[g])}</span>
          </label>))}
        {fehler.auswahlGruende
          ? <span className="upe-fehler" role="alert">{tt(fehler.auswahlGruende)}</span> : null}
      </div>);
    if (feld === "nieKandidat") {
      const frei = mitarbeiterNamen.filter((n) =>
        clean(n) && !form.nieKandidat.some((x) => x.toLowerCase() === clean(n).toLowerCase()));
      return (
        <div key={feld} className="upe-nie">
          {form.nieKandidat.length
            ? <ul className="upe-nie-liste">
              {form.nieKandidat.map((n) => (
                <li key={n}>
                  <span>{n}</span>
                  <button type="button" className="btn-ghost" title={tt("Wieder automatisch prüfen")}
                    data-anker="unterkunft-parameter-editor.nie.entfernen"
                    onClick={() => setze("nieKandidat", form.nieKandidat.filter((x) => x !== n))}>
                    {tt("Entfernen")}</button>
                </li>))}
            </ul>
            : <p className="hint">{tt("Niemand ist ausgeschlossen: die automatische Prüfung betrachtet alle Mitarbeiter.")}</p>}
          <div className="upe-nie-neu">
            <JosanWahl className="inp" value={neuName} onChange={(e) => setNeuName(e.target.value)}
              aria-label={tt("Mitarbeiter ausschließen")}>
              <option value="">{tt("Mitarbeiter wählen")}</option>
              {frei.map((n) => <option key={n} value={n}>{n}</option>)}
            </JosanWahl>
            <button type="button" className="btn" disabled={!neuName}
              title={!neuName ? tt("Zuerst eine Person in der Liste wählen.") : undefined}
              data-anker="unterkunft-parameter-editor.nie.hinzufuegen"
              onClick={() => { setze("nieKandidat", [...form.nieKandidat, neuName]); setNeuName(""); }}>
              {tt("Ausschließen")}</button>
          </div>
          <p className="hint">{tt("Ausgeschlossene werden im Bericht der Prüfung genannt; von Hand bleiben sie eintragbar.")}</p>
        </div>);
    }
    return null;
  }

  return (
    <div className="upe" data-anker="unterkunft-parameter-editor">
      {PARAMETER_GRUPPEN.map((g) => (
        <fieldset key={g.id} className="upe-gruppe" data-anker={"unterkunft-parameter-editor.gruppe." + g.id}>
          <legend>{tt(g.titel)}</legend>
          <div className="upe-felder">{g.felder.map(feldVon)}</div>
        </fieldset>))}
      <div className="upe-aktionen">
        <button type="button" className="btn primary" disabled={!wer.ok || laeuft}
          title={wer.ok ? "" : tt(wer.grund)}
          data-anker="unterkunft-parameter-editor.speichern" onClick={speichern}>
          {tt("Parameter speichern")}</button>
        <span className="hint">
          {tt("Gespeichert wird mit dem Namen dieser Sitzung und dem heutigen Tag: die Werte sind danach eine Entscheidung von JOSAN.")}
        </span>
        {!wer.ok ? <div className="uke-fehler" role="note">{tt(wer.grund)}</div> : null}
        {allgemein
          ? <div className="uke-fehler" role="alert" data-anker="unterkunft-parameter-editor.fehler">{allgemein}</div>
          : null}
      </div>
    </div>
  );
}
