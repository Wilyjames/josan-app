/* eslint-disable react-refresh/only-export-components -- 04.09.2026 : `zahl`
   est l'AUTORITÉ de format des décimales du module (km, litres, seuils). Elle
   est exportée pour que `FgVorschlaege.jsx` la lise au lieu d'en recopier une
   variante — la maison a déjà payé ce prix-là (format.js, n°286 : « une
   autorité, pas une troisième copie »). Sa place définitive est
   `src/lib/format.js` (`zahl`), hors du territoire de ce geste : voir le
   rapport, champ `offen`. */
// ============================================================
//  VUE ④ — STATISTIK (Konzept 07.08 §19.4) + REGELN (§23).
//  Proposées · validées · véhicules évités · km/L/€ ESTIMÉS et
//  CONFIRMÉS (règles 13/14 : l'estimation ne devient réelle qu'après
//  le trajet) · taux d'occupation · refus par motif · Baustellen à
//  potentiel. Les seuils du module se règlent ICI, jamais dans le code.
// ============================================================
import { useWechsel } from "../../kraftstoff/kopfWoche1225.js"; import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js"; import { zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js";
import { euro, prozent } from "../../../lib/format.js";
import { fgRegelnRepository } from "../repository.js";
import { fgStatistik, fgRegelnMitStandard, fgImZeitraum, FG_ZEITRAEUME } from "../logic.js"; import { darfSchreiben } from "../../../lib/roles.js"; import { FG_NUR_LESEN } from "../fgSchreibweg.js";   // 30.10.2026 · audit 07-B-03
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ 
// ============================================================
//  04.09.2026, ronde « formatage » — LES CHIFFRES DE CE MODULE PARLAIENT
//  ANGLAIS. `fgStatistik` arrondit au centième (`R2_`, logic.js:1221) et
//  l'écran rendait la valeur BRUTE : « 12.35 km · 4.7 L » au milieu de
//  « 7,89 € » posé par `euro()`, deux graphies du même nombre à trois
//  centimètres l'une de l'autre. Même chose pour les seuils (§23) :
//  « Verbrauch: 7.5 L/100 ».
//
//  Sémantique STRICTEMENT celle d'`euro`/`prozent` de la maison — virgule
//  allemande, pas de « ,0 » qu'aucun lecteur allemand n'écrit, tiret quand
//  la valeur est inconnue (jamais « NaN », jamais « undefined »).
// ============================================================
export const zahl = (n) => {
  if (n == null || n === "" || isNaN(+n)) return "—";
  const r = Math.round(Number(n) * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r).replace(".", ",");
};

// Un grand chiffre trop long casse la tuile (`.kv` est en `nowrap`) : la
// maison a déjà son palier de repli nommé, `.kv.long`.
const kv = (s) => "kv" + (String(s).length > 9 ? " long" : "");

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
export default function FgStatistik({ kopf = null, fahrgemeinschaften = [], vorschlaege = [], regeln: regelnRoh = {}, toast, akteur, drole = "", schreibRechte = null, datum = "" }) { const darfIchSchreiben = darfSchreiben("fahrgemeinschaft", drole, schreibRechte);
  const regeln = useMemo(() => fgRegelnMitStandard(regelnRoh), [regelnRoh]);
  // 04.11.2026 · AUD-D13-002/003 — la période dite (Tag · Woche · Gesamt), et
  // les litres/euros recomposés par la règle affichée plus bas.
  const start = kopf && kopf.andere ? "woche" : datum ? "tag" : "gesamt"; const [zeitraum, setZeitraum] = useState(start); useWechsel(kopf ? kopf.key : null, () => setZeitraum(start));   // 25.12 : eine andere Woche gewählt = die Zahlen dieser Woche
  const st = useMemo(() => fgStatistik(fgImZeitraum(fahrgemeinschaften, datum, zeitraum),
    fgImZeitraum(vorschlaege, datum, zeitraum), regeln), [fahrgemeinschaften, vorschlaege, datum, zeitraum, regeln]);
  const zeitraumWort = { tag: "Tag", woche: "Woche", gesamt: "Gesamt" };
  const tagDe = /^\d{4}-\d{2}-\d{2}$/.test(String(datum)) ? `${datum.slice(8, 10)}.${datum.slice(5, 7)}.${datum.slice(0, 4)}` : "";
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

  const ohne = st.ohneStrecke || { geschaetzt: 0, real: 0 }; const betragText = (topf, n) => (n && !topf.km && !topf.betrag ? tt("nicht berechnet") : euro(topf.betrag)); const ohneText = (n) => `${n} ${tt(n === 1 ? "Fahrt ohne Strecke" : "Fahrten ohne Strecke")}`; const unterzeile = (topf, n) => (zahlOderStrich(topf.km, QUELLE.fahrgemeinschaft) === "–" ? tt("nicht gelesen") : n && !topf.km && !topf.betrag ? ohneText(n) : `${zahl(topf.km)} km · ${zahl(topf.liter)} L${n ? ` · ${ohneText(n)}` : ""}`); const geschaetzt = betragText(st.geschaetzt, ohne.geschaetzt);   // A4 (23.12) : une distance inconnue n'est pas « 0,00 € · 0 km ». Rien de mesuré : « nicht berechnet » ; en partie : le compte à côté.
  const real = betragText(st.bestaetigtReal, ohne.real);

  return (
    <>
      {/* ============================================================
          04.09.2026, ronde « formatage » — LA TUILE QUI ENTASSAIT TROIS
          FAITS SUR UNE LIGNE DE 32 PIXELS. « Ersparnis geschätzt » portait
          « 128.4 km · 9.63 L · 24,15 € » dans un SEUL `<b>` en --fs-3xl,
          taille posée en style en ligne : à 360 px, la tuile rendait trois
          lignes de chiffres géants, sans hiérarchie — le montant, le
          kilométrage et les litres avaient exactement le même poids.

          La loi de la maison est celle du KPI : l'étiquette au-dessus en
          petites capitales (`.kl`), LE chiffre seul sur sa ligne (`.kv`),
          la sous-ligne grise en dessous (`.fns`). Le trait de couleur
          (`.ka`) prend une variante NOMMÉE au lieu de trois hexadécimaux
          écrits à la main — donc le thème sombre, aussi.
          ============================================================ */}
      <div className="seg2 no-print" role="group" aria-label={tt("Zeitraum der Statistik")} data-anker="fg.statistik.zeitraum">
        {FG_ZEITRAEUME.map((z) => (
          <button key={z} type="button" className={zeitraum === z ? "on" : ""} aria-pressed={zeitraum === z}
            disabled={z !== "gesamt" && !tagDe} title={z !== "gesamt" && !tagDe ? tt("Zuerst einen Tag wählen.") : ""} onClick={() => setZeitraum(z)}>{tt(zeitraumWort[z])}</button>))}
        <span className="fns">{zeitraum === "gesamt" ? tt("alle Tage") : zeitraum === "woche" ? `${tt("Woche mit")} ${tagDe}` : tagDe}</span>
      </div>
      <div className="kpis" style={{ marginBottom: 14 }}>
        <div className="kpi fg-kpi"><div className="ka blau" />
          <div className="kl">{tt("Bestätigt")}</div>
          <div className="kv">{zahlOderStrich(st.bestaetigt, QUELLE.fahrgemeinschaft)}</div>
          <div className="fns fg-kpi-sub">{zahlOderStrich(st.vorgeschlagen, QUELLE.fahrgemeinschaft)} {tt("vorgeschlagen")}</div>
        </div>
        <div className="kpi fg-kpi"><div className="ka gruen" />
          <div className="kl">{tt("Fahrzeuge vermieden")}</div>
          <div className="kv">{zahlOderStrich(st.fahrzeugeVermieden, QUELLE.fahrgemeinschaft)}</div>
          <div className="fns fg-kpi-sub">
            {st.auslastung != null ? prozent(st.auslastung * 100) : "—"} · {tt("Auslastung der Plätze")}</div>
        </div>
        <div className="kpi fg-kpi"><div className="ka gold" />
          <div className="kl">{tt("Ersparnis geschätzt")}</div>
          <div className={kv(geschaetzt)}>{zahlOderStrich(geschaetzt, QUELLE.fahrgemeinschaft)}</div>
          <div className="fns fg-kpi-sub">{unterzeile(st.geschaetzt, ohne.geschaetzt)}</div>
        </div>
        <div className="kpi fg-kpi"><div className="ka gruen" />
          <div className="kl">{tt("davon BESTÄTIGT real (durchgeführt)")}</div>
          <div className={kv(real)}>{zahlOderStrich(real, QUELLE.fahrgemeinschaft)}</div>
          <div className="fns fg-kpi-sub">{unterzeile(st.bestaetigtReal, ohne.real)}</div>
        </div>
      </div>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📊")}</span>
          <span className="sec-t">{tt("AUSWERTUNG")}</span></div>
        <div className="sec-b">
          <div className="uk-fakten">
            <span>🪑 {tt("Auslastung der Plätze")}: <b>{st.auslastung != null ? prozent(st.auslastung * 100) : "—"}</b></span>
            <span>✗ {tt("abgelehnt")}: <b>{zahlOderStrich(st.abgelehnt, QUELLE.fahrgemeinschaft)}</b></span>
            <span>⚠ {tt("Problem")}: <b>{zahlOderStrich(st.problem, QUELLE.fahrgemeinschaft)}</b></span>
            <span>⏹ {tt("beendet")}: <b>{zahlOderStrich(st.beendet, QUELLE.fahrgemeinschaft)}</b></span>
          </div>
          {/* Une liste = une ligne par élément : le jeton d'état tient une
              colonne de largeur FIXE, le texte replie, la valeur est à droite
              en chiffres tabulaires — elle se lit en descendant. */}
          {Object.keys(st.ablehnGruende).length > 0 && <>
            <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Ablehnungen nach Grund")}</div>
            {Object.entries(st.ablehnGruende).map(([g, n]) => (
              <div key={g} className="drow">
                <span className="w150 dchip"><span className="wchip red">{tt("abgelehnt")}</span></span>
                <span className="grow">{g}</span>
                <span className="mono dwert">{`${n}${tt("×")}`}</span>
              </div>))}
          </>}
          {topBaustellen.length > 0 && <>
            <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Baustellen mit größter Ersparnis")}</div>
            {topBaustellen.map(([b, x]) => (
              <div key={b} className="drow">
                <span className="w150 dchip"><span className="wchip green">{`${x.bestaetigt}${tt("×")}`}</span></span>
                <span className="grow">{b}</span>
                <span className="mono dwert">{x.ohneStrecke && !x.kmErsparnis ? tt("nicht berechnet") : `${zahl(x.kmErsparnis)} km`}</span>
              </div>))}
          </>}
        </div>
      </section>

      {/* ---------- §23 : les Regeln ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚙")}</span>
          <span className="sec-t">{tt("REGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Schwellen des Moduls — einstellbar hier, nirgends im Code fest verdrahtet.")}</div>
          {!form
            ? <>
                <div className="uk-fakten">
                  <span>🕓 {tt("Zeit-Toleranz")}: <b>{`${zahl(regeln.zeitToleranzMin)} min`}</b></span>
                  <span>↩ {tt("Umweg-Grenze")}: <b>{`${zahl(regeln.umwegMaxKm)} km`}</b></span>
                  <span>📍 {tt("Start-Distanz max.")}: <b>{`${zahl(regeln.startDistanzMaxKm)} km`}</b></span>
                  <span>⛽ {tt("Verbrauch")}: <b>{`${zahl(regeln.verbrauchL100)} L/100`}</b></span>
                  <span>💶 {tt("Kraftstoffpreis")}: <b>{`${euro(regeln.kraftstoffPreis)}/L`}</b></span>
                  <span>🚐 {tt("Dienstwagen zuerst")}: <b>{regeln.dienstZuerst ? tt("ja") : tt("nein")}</b></span>
                  <span>🚙 {tt("Privatautos erlaubt")}: <b>{regeln.privatAutosErlaubt ? tt("ja") : tt("nein")}</b></span>
                </div>
                {/* Le geste vit dans la rangée d'actions de la maison, jamais
                    au milieu des faits qu'il modifie. */}
                <div className="kf-lt-akt no-print" style={{ marginTop: 10 }}>
                  {darfIchSchreiben ? <button className="btn-ghost sm" data-anker="fg-regeln" data-wert="aendern" onClick={() => setForm({ ...regeln })}>✏ {tt("Regeln ändern")}</button> : <span className="hint" data-testid="fg.nur-lesen">{tt(FG_NUR_LESEN)}</span>}
                </div>
              </>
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
                  <ZahlFeld className="inp" nachkomma={1} min="1" value={form.verbrauchL100}
                    onChange={(e) => setForm({ ...form, verbrauchL100: +e.target.value })} /></label>
                <label>{tt("Kraftstoffpreis (€/L)")}
                  <ZahlFeld className="inp" nachkomma={3} min="0" value={form.kraftstoffPreis}
                    onChange={(e) => setForm({ ...form, kraftstoffPreis: +e.target.value })} /></label>
                <label>{tt("Mindest-Mitfahrer")}
                  <input className="inp" type="number" min="1" value={form.minMitfahrer}
                    onChange={(e) => setForm({ ...form, minMitfahrer: +e.target.value })} /></label>
                <label>{tt("Dienstwagen zuerst")}
                  <JosanWahl className="inp" value={form.dienstZuerst ? "ja" : "nein"}
                    onChange={(e) => setForm({ ...form, dienstZuerst: e.target.value === "ja" })}>
                    <option value="ja">{tt("ja")}</option><option value="nein">{tt("nein")}</option>
                  </JosanWahl></label>
                <label>{tt("Privatautos erlaubt")}
                  <JosanWahl className="inp" value={form.privatAutosErlaubt ? "ja" : "nein"}
                    onChange={(e) => setForm({ ...form, privatAutosErlaubt: e.target.value === "ja" })}>
                    <option value="ja">{tt("ja")}</option><option value="nein">{tt("nein")}</option>
                  </JosanWahl></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
                  <button className="btn-prim fp-einst-btn" data-anker="fg-regeln" data-wert="speichern" onClick={speichern}>{tt("Speichern")}</button>
                </div>
              </div>}
        </div>
      </section>
    </>
  );
}
