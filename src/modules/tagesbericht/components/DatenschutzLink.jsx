// ============================================================
//  TAGESBERICHT · « Datenschutz & meine Daten » — le lien discret (M8 design3, audit 1.12 / 1.13, 26.11.2026).
//
//  ORDRE STRICT de la gérante : le texte ne doit JAMAIS gêner l'écran ni être envoyé. Donc, monté par MeinTagesbericht
//  sous la clé tagesbericht:design SEULEMENT (sa propre saisie), EN BAS de la colonne de contexte, quand la clé
//  tagesbericht:datenschutz est AUS (AN : DatenschutzTor, inchangé) :
//   · au chargement : UN lien, rien d'autre — aucune carte, aucun « Verstanden », aucune notification, rien de modal,
//     aucune lecture réseau (les Angaben et Meine Daten ne sont pas même demandées) ;
//   · au clic : le texte existant (le Datenschutzhinweis Art. 13 avec les Angaben de la GF, HinweisText ; le court
//     « Wer liest meinen Bericht? » reste juste au-dessus), EN LECTURE — sans « Verstanden », aucune confirmation écrite ;
//   · un second clic, « Meine Daten anzeigen », monte MeineDaten.jsx tel quel (sa lecture existante ; tant que la clé
//     datenschutz est AUS, le serveur répond par son refus 42501, affiché tel quel).
//  Aucune RPC neuve, aucune écriture : useHinweisAngaben et MeineDaten sont les lectures existantes.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { HINWEIS_TITEL } from "../konstanten.js";
import { useHinweisAngaben } from "../hooks.js";
import { HinweisText } from "./DatenschutzHinweis.jsx";
import MeineDaten from "./MeineDaten.jsx";

export const DATENSCHUTZ_LINK = "Datenschutz & meine Daten";

/** Le texte, monté au clic seulement (les Angaben ne se lisent qu'alors). */
function DatenschutzLesen({ id }) {
  const basis = useId();
  const { angaben } = useHinweisAngaben({ an: true }) || {};
  const [daten, setDaten] = useState(false);
  return (
    <div className="tb-d3-ds-text" id={id} data-anker="tagesbericht.datenschutz.lesen-d3">
      <h4>{tt(HINWEIS_TITEL)}</h4>
      <HinweisText felder={angaben && angaben.felder} />
      <button type="button" className="tb-knopf tb-knopf--leise" aria-expanded={daten} aria-controls={`${basis}-daten`}
        data-anker="tagesbericht.datenschutz.daten-d3" onClick={() => setDaten((d) => !d)}>
        {tt(daten ? "Meine Daten ausblenden" : "Meine Daten anzeigen")}
      </button>
      {daten ? <MeineDaten id={`${basis}-daten`} onSchliessen={() => setDaten(false)} /> : null}
    </div>
  );
}

export default function DatenschutzLink() {
  const id = useId();
  const [offen, setOffen] = useState(false);
  return (
    <div className="tb-d3-ds" data-anker="tagesbericht.datenschutz.link">
      <button type="button" className="tb-d3-ds-link" aria-expanded={offen} aria-controls={`${id}-text`}
        onClick={() => setOffen((o) => !o)}>
        {tt(DATENSCHUTZ_LINK)}
      </button>
      {offen ? <DatenschutzLesen id={`${id}-text`} /> : null}
    </div>
  );
}
