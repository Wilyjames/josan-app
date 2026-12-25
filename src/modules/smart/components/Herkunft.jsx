// ============================================================
//  « WARUM ? » — LE VOLET DE LA PROVENANCE (SMART lot I, §13).
//
//  07.10.2026, concept V2 §9 : « chaque chiffre a une histoire ». Un bouton
//  discret à côté d'un nombre, et dessous, trois choses et pas une de plus :
//  la RÈGLE qui fabrique ce nombre, les SOURCES avec ce qu'elles ont vraiment
//  répondu, et le CALCUL étape par étape.
//
//  CE QU'IL NE FAIT PAS. Il ne calcule rien (`lib/smart/herkunft.js` lit déjà
//  ce que les fonctions de la maison ont laissé), il n'invente aucune source,
//  et il ne cache pas une source muette : une source non lue est écrite comme
//  telle, parce que c'est précisément ce qu'on vient chercher quand on demande
//  « pourquoi ? ».
//
//  SANS PROVENANCE, PAS DE BOUTON. Un « Warum ? » qui ouvre du vide est pire
//  que pas de bouton du tout : il promet une explication qui n'existe pas.
// ============================================================
import { useEffect, useRef, useState } from "react"; import { langDruck } from "../langDruck.js"; import { euro } from "../../../lib/format.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";   // S4-VERBUNDEN 23.12 : appui long sur le nombre (AUS : rien)
import { tt } from "../../../i18n.js";
import { HERKUNFT_STAND, fehlendeQuellen } from "../../../lib/smart/herkunft.js"; import { warumErstesAn } from "../warumErstes.js"; import { HerkunftZeitleiste } from "./WarumErstes.jsx";   // N4 13.12 · ligne 208 (zwilling:warum_erstes_1213, AUS : rien)
import { zeitPunkt } from "../../../lib/zeitPunkt1225.js";
const FILTER_WORT = Object.freeze({ datum: "Datum", von: "Von", bis: "Bis", funktion: "Funktion", ort: "Ort", kw: "KW", jahr: "Jahr", kunde: "Kunde", baustelle: "Baustelle", name: "Name", profil: "Profil", woche: "Woche", stichtag: "Stichtag", mass: "Messwert" });

/** Le mot de l'état, pour l'œil : mesuré, en partie, pas mesuré. */
const STAND_WORT = Object.freeze({
  [HERKUNFT_STAND.GEMESSEN]: "Gemessen",
  [HERKUNFT_STAND.TEILWEISE]: "Teilweise gemessen",
  [HERKUNFT_STAND.NICHT_GEMESSEN]: "Nicht gemessen",
});

/** Un nombre, ou le tiret de l'absence. Jamais un zéro à la place d'un vide :
 *  « rien » et « zéro » sont deux faits différents. */
/** JA3 : l'heure de lecture, lisible (de-DE), ou l'ISO tel quel si illisible. */
const datumZeit = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  try { return d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return d.toISOString(); }   // AUDIT2-1113 A2-outils-15 : l heure de la maison (Berlin), pas celle de l appareil
};

const zahlText = (z) => (z === null || z === undefined || !Number.isFinite(Number(z)) ? "—" : String(z));

export default function Herkunft({ herkunft, titel = "", onSimulation = null, erstes = null, druckAuf = "", gleichOffen = false }) {
  const [offen, setOffen] = useState(gleichOffen === true); const ort = useRef(null), da = !!herkunft;
  // Au téléphone, l'appui long sur le nombre (ce qui entoure le bouton, ou `druckAuf` : son sélecteur) ouvre la même explication.
  useEffect(() => (da && ort.current && zwillingEinsAn() ? langDruck(druckAuf ? ort.current.parentElement.parentElement.querySelector(druckAuf) : ort.current.parentElement, () => setOffen(true)) : undefined), [da, druckAuf]);
  if (!herkunft) return null;
  const fehlt = fehlendeQuellen(herkunft);

  return (
    <span className="hk-wrap" ref={ort}>
      <button type="button" className="hk-knopf" data-anker="herkunft.knopf"
        aria-expanded={offen} title={tt("Woher kommt diese Zahl?")}
        onClick={() => setOffen((x) => !x)}>
        {tt("Warum?")}
      </button>

      {offen ? (
        <div className="hk-blatt" data-anker="herkunft.blatt">
          <header className="hk-kopf">
            <span className="hk-titel">{titel ? tt(titel) : tt("Woher kommt diese Zahl?")}</span>
            <span className={`hk-stand hk-stand-${herkunft.stand}`} data-anker={`herkunft.stand-${herkunft.stand}`}>
              {tt(STAND_WORT[herkunft.stand] || herkunft.stand)}
            </span>
          </header>

          {herkunft.regel ? (
            <p className="hk-regel" data-anker="herkunft.regel">{tt(herkunft.regel)}</p>
          ) : null}

          {herkunft.grund ? (
            <p className="hk-grund" data-anker="herkunft.grund">{tt(herkunft.grund)}</p>
          ) : null}

          {/* JA3 (12.11) — « Woher? » d'une réponse de Josan : la fonction qui a
              lu (tabelle), l'heure de lecture (datum) et le filtre (la question
              et le profil). Absents (toutes les autres provenances) : rien. */}
          {herkunft.tabelle || herkunft.datum || (herkunft.filter && herkunft.filter.length) ? (
            <dl data-anker="herkunft.woher">
              {herkunft.tabelle ? (<><dt>{tt("Gelesen aus")}</dt><dd data-anker="herkunft.tabelle">{herkunft.tabelle}</dd></>) : null}
              {herkunft.datum ? (<><dt>{tt("Stand")}</dt><dd data-anker="herkunft.datum">{datumZeit(herkunft.datum)}</dd></>) : null}
              {herkunft.filter && herkunft.filter.length ? (
                <><dt>{tt("Filter")}</dt><dd data-anker="herkunft.filter">{herkunft.filter.map((x) => `${tt(FILTER_WORT[x.feld] || x.feld)}: ${x.text || (/^\d{4}-\d\d-\d\d/.test(String(x.wert)) ? zeitPunkt(x.wert) : x.wert)}`).join(" · ")}</dd></>
              ) : null}
            </dl>
          ) : null}

          <section className="hk-abschnitt" data-anker="herkunft.quellen">
            <h4 className="hk-h">{tt("Quellen")}</h4>
            <ul className="hk-liste">
              {herkunft.quellen.map((q, i) => (
                <li key={`${q.name}-${i}`} className={`hk-quelle${q.gelesen === true ? "" : " hk-quelle-stumm"}`}>
                  <span className="hk-quelle-name">{tt(q.name)}</span>
                  <span className="hk-quelle-stand">
                    {q.gelesen === true ? tt("gelesen") : q.gelesen === false ? tt("nicht gelesen") : tt("nicht gefragt")}
                  </span>
                  <span className="hk-zahl">{zahlText(q.zahl)}</span>
                </li>
              ))}
            </ul>
          </section>

          {warumErstesAn() ? <HerkunftZeitleiste herkunft={herkunft} erstes={erstes} /> : null}{herkunft.rechnung.length ? (
            <section className="hk-abschnitt" data-anker="herkunft.rechnung">
              <h4 className="hk-h">{tt("Rechnung")}</h4>
              <ul className="hk-liste">
                {herkunft.rechnung.map((r, i) => (
                  <li key={`${r.text}-${i}`} className="hk-schritt">
                    <span className="hk-schritt-text">{tt(r.text)}</span>
                    <span className="hk-zahl">{r.euro && r.zahl !== null ? euro(r.zahl) : zahlText(r.zahl)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {fehlt.length ? (
            <p className="hk-fehlt" data-anker="herkunft.fehlt">
              {tt("Diese Zahl wäre vollständig, sobald das gelesen ist:")}{" "}
              {fehlt.map((q) => tt(q.name)).join(", ")}
            </p>
          ) : null}

          {typeof onSimulation === "function" ? (
            <button type="button" className="hk-was-waere" data-anker="herkunft.simulation"
              onClick={() => onSimulation(herkunft)}>
              {tt("Was wäre, wenn …")}
            </button>
          ) : null}
        </div>
      ) : null}
    </span>
  );
}
