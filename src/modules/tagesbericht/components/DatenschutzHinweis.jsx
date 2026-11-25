// ============================================================
//  TAGESBERICHT · DatenschutzHinweis — l'information Art. 13 DSGVO (A+2, fiche TB.2 FICHE 2, 25.11.2026).
//
//  Monté par MeinTagesbericht SEULEMENT sous la clé `tagesbericht:datenschutz` (tagesberichtDatenschutzAn) et
//  jamais en lecture d'un autre (nurLesen) : clé AUS, l'écran d'hier (« Wer liest meinen Bericht? ») reste tel quel.
//
//  · La carte « Datenschutzhinweis zum Tagesbericht » se montre tant que la personne n'a pas confirmé la Fassung en
//    vigueur (Hinweis.fassung null ou plus vieille) — une INFORMATION, pas un consentement : un seul bouton
//    « Verstanden » (hinweisBestaetigen(HINWEIS_FASSUNG)), et la saisie n'est jamais bloquée (la carte est au-dessus
//    de l'éditeur, elle ne le couvre pas).
//  · Ensuite : deux liens « Datenschutzhinweis » (relire la carte) · « Meine Daten » (MeineDaten.jsx, Art. 15/20).
//  · Un refus du serveur : son message tel quel ; les liens restent, la saisie aussi.
//  Le texte est du TEXTE NU (konstanten.js HINWEIS_TEXT), rendu en paragraphes React — jamais de HTML.
// ============================================================
import { useEffect, useId, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { HINWEIS_FASSUNG, HINWEIS_TEXT, HINWEIS_TITEL } from "../konstanten.js";
import { useHinweis } from "../hooks.js";
import MeineDaten from "./MeineDaten.jsx";

/** La carte est due quand la Fassung lue manque ou est plus vieille que celle du serveur ET du code. */
const faelligFuer = (h) => {
  if (!h || typeof h !== "object") return false;
  const aktuell = Math.max(Number(h.aktuell) || 0, HINWEIS_FASSUNG);
  return h.fassung == null || Number(h.fassung) < aktuell;
};

/** Un paragraphe « Kopf: Text » : le Kopf en gras (s'il est court), le reste tel quel. */
function Absatz({ text }) {
  const m = /^([A-ZÄÖÜ][^:\n[]{0,30}):\s(.*)$/s.exec(text);
  if (!m) return <p>{text}</p>;
  return <p><strong>{m[1]}:</strong> {m[2]}</p>;
}

export default function DatenschutzHinweis() {
  const basis = useId();
  const { hinweis, fehler, bestaetigen, laeuft } = useHinweis({ an: true });
  const [lesen, setLesen] = useState(false);       // la carte rouverte par le lien
  const [daten, setDaten] = useState(false);       // « Meine Daten » ouvert
  const [meldung, setMeldung] = useState("");      // le refus de « Verstanden »
  const faellig = faelligFuer(hinweis);
  const karteId = `${basis}-hinweis`;
  const titelId = `${basis}-hinweis-titel`;
  const datenId = `${basis}-daten`;
  const karte = useRef(null);
  // rouverte par le lien : le focus va à la carte (le lien a disparu avec les autres)
  useEffect(() => { if (lesen && karte.current && typeof karte.current.focus === "function") karte.current.focus(); }, [lesen]);

  const verstanden = async () => {
    setMeldung("");
    const r = await bestaetigen(HINWEIS_FASSUNG);
    if (r && typeof r === "object" && r.fehler != null) { setMeldung(String(r.fehler) || tt("Nicht gespeichert — bitte erneut versuchen.")); return; }
    setLesen(false);
  };

  if (faellig || lesen) {
    return (
      <section className="tb-datenschutz" id={karteId} aria-labelledby={titelId} data-anker="tagesbericht.datenschutz.karte"
        ref={karte} tabIndex={-1}>
        <header className="tb-datenschutz-kopf">
          <h3 id={titelId}>{tt(HINWEIS_TITEL)}</h3>
          <span>({tt("Fassung")} {HINWEIS_FASSUNG})</span>
        </header>
        <div className="tb-datenschutz-text">
          {HINWEIS_TEXT.split(/\n\s*\n/).map((a, i) => <Absatz key={i} text={tt(a)} />)}
        </div>
        {meldung ? <p className="tb-fehler" role="alert">{meldung}</p> : null}
        <div className="tb-datenschutz-aktion">
          {faellig ? (
            <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.datenschutz.verstanden"
              disabled={laeuft} onClick={verstanden}>{tt("Verstanden")}</button>
          ) : (
            <button type="button" className="tb-knopf" data-anker="tagesbericht.datenschutz.schliessen"
              onClick={() => setLesen(false)}>{tt("Schließen")}</button>
          )}
        </div>
      </section>
    );
  }

  return (
    <>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      <div className="tb-werkzeug" data-anker="tagesbericht.datenschutz.links">
        <button type="button" className="tb-hinweis" data-anker="tagesbericht.datenschutz.lesen"
          onClick={() => setLesen(true)}>
          {tt("Datenschutzhinweis")}
        </button>
        <button type="button" className="tb-hinweis" data-anker="tagesbericht.datenschutz.daten"
          aria-expanded={daten} aria-controls={datenId} onClick={() => setDaten((d) => !d)}>
          {tt("Meine Daten")}
        </button>
      </div>
      {daten ? <MeineDaten id={datenId} onSchliessen={() => setDaten(false)} /> : null}
    </>
  );
}
