// ============================================================
//  V2 · ÉCRANS · inverse/StrategieGF.jsx (C2-INVERSE, lot 5) — « Strategie · 30 oder 90 Tage » (concept 8.5),
//  sous le Vergleich (Zwilling-Steuerung), pour la Geschäftsführung seulement. Clé concept:v2_inverse_1219 (AUS : rien).
//  Übungswelt fictive (strategieWelt.js), moteur ziel/strategie.js. Hypothèses modifiables par boutons (aucune liste déroulante).
//  Aucun montant inventé (« nicht gemessen »), aucun nom, rien n'est écrit ni envoyé.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx"; import { ohneKopieAn } from "../ohnekopie/schalter.js"; import { NichtGelesen } from "../ohnekopie/NichtGelesen.jsx";   /* C2-SANS-KOPIE (I159) : fix:v2_sans_kopie_1219 + echte_daten AN → « nicht gelesen » au lieu de l'Übung GF ; AUS : à l'octet */
import { v2InverseAn, istGeschaeftsfuehrung } from "./schalter.js";
import { strategieTafel, STANDARD_OPTIONEN, HORIZONTE, datumText } from "./strategieWelt.js";
import { plusTage } from "../../kern/index.js"; import { mitInverseEcht } from "./InverseEcht.jsx";   /* C2-INVERSE-REEL (8.1 + 8.5 sur le plan réel, concept:v2_inverse_reel_1219) : AUS = le même rendu qu'avant */

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export function Inhalt({ heute = heuteBerlin() }) {
  const [horizont, setHorizont] = useState(HORIZONTE[0]);
  const [optionen, setOptionen] = useState(() => STANDARD_OPTIONEN.map((o) => ({ ...o })));
  const t = useMemo(() => strategieTafel({ heute, horizontTage: horizont, optionen }), [heute, horizont, optionen]);
  const aendern = (id, feld, d) => setOptionen((l) => l.map((o) => (o.id === id ? { ...o, [feld]: Math.max(feld === "ab" ? 0 : 1, (o[feld] || 0) + d) } : o)));
  const roh = (id) => optionen.find((o) => o.id === id) || {};
  return (
    <section className="v2e" aria-label={tt("Strategie für die Geschäftsführung")} data-anker="v2.strategie" data-v2-inverse="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Strategie · nur Geschäftsführung")}</p>
        <h2>{tt("Was bringt welche Option in 30 oder 90 Tagen?")}</h2>
        <p className="v2e-leise">{tt("Übung (fiktiv): ein zusätzlicher Auftrag N für vier Wochen, Auftrag A bleibt geschützt. Jede Option ist eine Annahme, bis Datum, Kosten und Personen bestätigt sind.")}</p>
        <div className="v2e-wahl" role="group" aria-label={tt("Zeitraum")}>
          {HORIZONTE.map((h) => <button key={h} type="button" aria-pressed={horizont === h} data-horizont={h} onClick={() => setHorizont(h)}>{`${h} ${tt("Tage")}`}</button>)}
        </div>
        <p className="v2e-satz">{tt("Ohne Option")}: <b>{t.basisText}</b> {tt("Dienst im Zeitraum")}</p>
      </div>
      <div className="v2e-raster" data-zwei="" data-optionen="">{/* C2-MAQUETTE : bureau = côte à côte (maquette, Vergleich), téléphone = cartes empilées */}
      {t.optionen.map((o) => {
        const r = roh(o.id);
        return (
          <div key={o.id} className="v2e-karte" data-option={o.id}>
            <h3>{tt(o.label)}</h3>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Verfügbar ab")}</span><span>{datumText(o.verfuegbarAb)}</span></div>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Mehr Dienst möglich")}</span><b data-gewinn={o.gewonnenMinuten}>{o.text.split(" mehr")[0]}</b></div>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Kosten")}</span><span data-kosten="">{o.kosten.betrag == null ? tt("nicht gemessen") : o.kosten.text}</span></div>
            <ul className="v2e-leise">{o.annahmen.map((a) => <li key={a}>{tt(a)}</li>)}</ul>
            <div className="v2e-wahl" role="group" aria-label={tt("Annahme ändern")}>
              <button type="button" data-schritt="ab-" disabled={!r.ab} onClick={() => aendern(o.id, "ab", -7)}>{tt("7 Tage früher")}</button>
              <button type="button" data-schritt="ab+" onClick={() => aendern(o.id, "ab", 7)}>{tt("7 Tage später")}</button>
              {r.anzahl != null ? <button type="button" data-schritt="n-" disabled={r.anzahl <= 1} onClick={() => aendern(o.id, "anzahl", -1)}>{tt("eine weniger")}</button> : null}
              {r.anzahl != null ? <button type="button" data-schritt="n+" onClick={() => aendern(o.id, "anzahl", 1)}>{`${tt("eine mehr")} (${r.anzahl})`}</button> : null}
            </div>
          </div>
        );
      })}
      </div>
      <p className="v2e-leise">{tt(t.hinweis)} {tt("Stand")}: {datumText(heute)} – {datumText(plusTage(heute, horizont))}</p>
    </section>
  );
}

export function StrategieGF() {
  if (!v2InverseAn() || !istGeschaeftsfuehrung()) return null;
  return <Inhalt />;
}

/** Le raccord dans l'hôte V2Vergleich : clé AUS ou autre profil → l'élément de l'hôte, inchangé (même objet). */
export function mitStrategie(element) {
  if (!v2InverseAn() || !istGeschaeftsfuehrung()) return mitInverseEcht(element);
  return mitInverseEcht(element, { uebung: ohneKopieAn() ? <NichtGelesen titel="Strategie · 30 und 90 Tage" anker="v2.strategie" /> : <Inhalt /> });
}
