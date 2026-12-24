// ============================================================
//  LES SCENARIOS A A D, ALLER ET RETOUR SEPARES (concept OPTIMIERUNG §4.2).
//  Lot G du 455. Le calcul vit dans `szenarien.js` (pur) ; ici, la mise en
//  mots et rien d autre. Le bouton rejoue l analyse sous quatre reglages de
//  detour : on compare, on ne decide pas, la confirmation reste a l homme.
//
//  Ce que la maison ne sait pas se dit « nicht berechnet » / « nicht
//  bewertet » : une distance inconnue ne devient pas un petit nombre, et le
//  confort n est pas note, on montre les faits qui le fondent.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { szenarienHinRueck } from "../szenarien.js";
import { zahl } from "./FgStatistik.jsx"; import { FgSzenarioUebernehmen } from "../../zwillingRegler/q6/FgSzenarioUebernehmen.jsx";   // Z1 · Q6 l.166 (13.12) : un scénario → Vorschläge (clé zwilling:q6_konzept_1213 ; AUS : rien)

function SzenarioKarte({ s, empfohlen }) {
  const best = empfohlen === s.id;
  return (
    <div className={"kf-item " + (best ? "gruen" : "grau")} data-anker="fg.szenario">
      <div className="kf-item-h">
        <span className={"wchip " + (best ? "gold" : "blue")}>{s.id}</span>
        <b className="kf-item-t">{s.fahrzeuge} {tt("Fahrzeuge")}</b>
        {best && <span className="kf-chip gruen">{tt("Empfehlung")}</span>}
        {!s.innerhalbRegel && <span className="kf-chip orange" title={tt("Größerer Umweg als die Regel der Fahrgemeinschaft erlaubt.")}>{tt("über der Umweg-Regel")}</span>}
        <span className="grow" />
        <span className="kf-chip grau mono">{s.personen} 👥</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Ersparnis geschätzt")}</span>
        <span className="grow mono">{s.kmErsparnis != null
          ? `${zahl(s.kmErsparnis)} km · ${zahl(s.liter)} L · ${euro(s.betrag)}`
          : (s.gruppen > 0 ? tt("nicht berechnet") : "—")}</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Umweg")}</span>
        <span className="grow mono">{s.umwegMaxKm != null
          ? `+${zahl(s.umwegMaxKm)} km · ≈ ${s.umwegMaxMin} min ${tt("geschätzt")}`
          : (s.gruppen > 0 ? tt("nicht berechnet") : "—")}</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Plätze")}</span>
        <span className="grow mono">{s.auslastung != null ? `${s.auslastung} % ${tt("besetzt")}` : "—"}</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Stabilität")}</span>
        <span className="grow mono">{s.fahrerWechsel > 0 ? `${s.fahrerWechsel} × ${tt("neuer Fahrer")}` : tt("kein Fahrerwechsel")}</span>
      </div>
      {s.treffpunkte.length > 0 &&
        <div className="drow">
          <span className="w150 fns">{tt("Treffpunkt")}</span>
          <span className="grow">{s.treffpunkte.join(" · ")}</span>
        </div>}
      <div className="kf-item-z">
        {s.gruppenListe.map((g, i) => (
          <span key={i} className="fns">🚗 {g.fahrer}{g.mitfahrer.length ? " + " + g.mitfahrer.join(", ") : ""}</span>))}
        {s.einzeln > 0 && <span className="fns">{`🚗 ${s.einzeln} × ${tt("allein")}`}</span>}
        {s.ohneFahrer > 0 && <span className="fns">⚠️ {s.ohneFahrer} {tt("ohne Fahrer")}</span>}
      </div>
    </div>
  );
}

function Richtung({ titel, ergebnis }) {
  const sz = ergebnis.szenarien;
  return (
    <div data-anker="fg.szenarien-richtung">
      <div className="sec-t">{titel}</div>
      {!sz.length
        ? <div className="hint">{tt(leerSatz("Noch keine Szenarien — niemand zu vergleichen.", QUELLE.fahrgemeinschaft))}</div>
        : <div className="kf-liste ganz">
          {sz.map((s) => <SzenarioKarte key={s.id} s={s} empfohlen={ergebnis.empfohlen} />)}
        </div>}
      {ergebnis.empfehlungGrund === "distanz" &&
        <div className="hint">{tt("Keine Empfehlung: für mindestens eine Gruppe fehlt eine Distanz (Adressen prüfen).")}</div>}
      {ergebnis.empfehlungGrund === "keine_gruppe" &&
        <div className="hint">{tt(leerSatz("Keine Gruppe gefunden — jeder fährt für sich.", QUELLE.fahrgemeinschaft))}</div>}
      {sz.length === 1 &&
        <div className="hint">{tt("Alle Einstellungen führen zur gleichen Aufteilung — es gibt nichts zu vergleichen.")}</div>}
    </div>
  );
}

export default function FgSzenarien({ eingabeBauen, regeln = {}, gewaehlt = "" }) {
  const [erg, setErg] = useState(null);
  const [fehler, setFehler] = useState("");
  const vergleichen = () => {
    setFehler("");
    try { setErg(szenarienHinRueck(eingabeBauen(), regeln)); }
    catch (e) { setErg(null); setFehler(klartextBreit(e.message || String(e))); }
  };
  return (
    <div className="uk-karte" data-anker="fg.szenarien">
      <div className="uk-kopf">
        <b className="uk-name">⚖️ {tt("Szenarien vergleichen")}</b>
        <span className="grow" />
        <button className="btn-ghost sm no-print" data-anker="fg.szenarien-vergleichen"
          disabled={!gewaehlt} title={!gewaehlt ? tt("Nicht verfügbar") : ""} onClick={vergleichen}>{erg ? "🔄 " : ""}{tt("Szenarien A–D")}</button>
      </div>
      <div className="hint">{tt("Dieselbe Analyse unter vier Umweg-Einstellungen: je mehr Gruppen, desto weniger Fahrzeuge und desto größer der Umweg. Ein Vergleich, keine Entscheidung.")}</div>
      {fehler && <div className="warnrow">⚠️ {fehler}</div>}
      {erg && <>
        <Richtung titel={tt("Hinfahrt")} ergebnis={erg.hin} /><FgSzenarioUebernehmen erg={erg} eingabeBauen={eingabeBauen} regeln={regeln} />
        {erg.getrennt
          ? <>
            <div className="hint" data-anker="fg.szenarien-getrennt">
              {tt("Die Schichten enden zu verschiedenen Zeiten — die Rückfahrt wird getrennt gerechnet.")}
              {erg.ohneEnde.length > 0 && ` ${tt("Ohne Schichtende")}: ${erg.ohneEnde.join(", ")}.`}
            </div>
            {erg.rueck && <Richtung titel={tt("Rückfahrt")} ergebnis={erg.rueck} />}
          </>
          : <div className="hint" data-anker="fg.szenarien-ruecksame">
            {erg.grund === "ende_unbekannt"
              ? tt("Rückfahrt nicht bewertet: kein Schichtende eingetragen.")
              : tt("Die Schichten enden gleichzeitig — die Rückfahrt folgt der Hinfahrt.")}
          </div>}
        <div className="hint" data-anker="fg.szenarien-nicht-geprueft">
          {tt("Nicht bewertet (aus den Daten dieser Baustelle nicht ablesbar)")}: {erg.nichtGeprueft.map((x) => tt(x)).join(" · ")}
        </div>
      </>}
    </div>
  );
}
