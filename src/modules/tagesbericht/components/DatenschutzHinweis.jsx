// ============================================================
//  TAGESBERICHT · DatenschutzHinweis — l'information Art. 13 DSGVO (A+2, fiche TB.2 FICHE 2, 25.11.2026).
//
//  Monté par MeinTagesbericht SEULEMENT sous la clé `tagesbericht:datenschutz` (tagesberichtDatenschutzAn) et
//  jamais en lecture d'un autre (nurLesen) : clé AUS, l'écran d'hier (« Wer liest meinen Bericht? ») reste tel quel.
//
//  · La carte « Datenschutzhinweis zum Tagesbericht » se montre tant que la personne n'a pas confirmé la Fassung en
//    vigueur (Hinweis.fassung null ou plus vieille) — une INFORMATION, pas un consentement : un seul bouton
//    « Verstanden » (hinweisBestaetigen(la Fassung en vigueur)), et la saisie n'est jamais bloquée (la carte est au-dessus
//    de l'éditeur, elle ne le couvre pas).
//  · Ensuite : deux liens « Datenschutzhinweis » (relire la carte) · « Meine Daten » (MeineDaten.jsx, Art. 15/20).
//  · Un refus du serveur : son message tel quel ; les liens restent, la saisie aussi.
//  Le texte est du TEXTE NU (konstanten.js HINWEIS_TEXT), rendu en paragraphes React — jamais de HTML.
//  A+2b (20261125330000) : les trous du texte portent les Angaben que la Geschäftsführung a remplies dans l'app
//  (useHinweisAngaben → hinweisAngaben.js hinweisTextMit) ; un champ vide garde son trou « [… einzutragen] ». La
//  Fassung affichée et confirmée est celle du SERVEUR (Angaben, sinon Hinweis.aktuell) ; HINWEIS_FASSUNG n'est que
//  le défaut. `HinweisText` (exporté) rend le même texte pour l'aperçu de l'éditeur (HinweisAngaben.jsx).
//  A+2b r2 (verdict k97p de M3, tranché par TB.2) :
//  · `DatenschutzTor` (monté par MeinTagesbericht sous la clé, hors lecture) : tant que les six Angaben ne sont pas
//    complètes (Angaben.vollstaendig ≠ true : rien de rempli, en lecture, illisibles), la carte NE S'AFFICHE PAS — la
//    personne garde l'ancienne case « Wer liest meinen Bericht? » (`alt`, rendue telle quelle : au bit près comme
//    avec la clé AUS) ; le Hinweis n'est pas même lu.
//  · La Fassung EFFECTIVE est le couple (fassung en base, version du texte HINWEIS_TEXT_FASSUNG du code) : la carte est
//    due si la personne n'a pas confirmé ce couple (l'un OU l'autre plus vieux, ou absent) ; « Verstanden » envoie le
//    couple (hinweisBestaetigen(fassung, HINWEIS_TEXT_FASSUNG)) ; la carte affiche « Fassung <fassung>.<texte> ».
//  A+2b r3 (verdict k97p A2, A5) :
//  · « Verstanden » envoie `angaben.fassung` — la Fassung du texte RÉELLEMENT AFFICHÉ (les Angaben lues), jamais le
//    max(Hinweis, Angaben) : un Hinweis plus frais que les Angaben ne fait pas confirmer un texte non montré (le
//    serveur refuse alors en « Veraltete Fassung … »). L'échéance (`faellig`) garde, elle, la plus neuve des deux.
//  · « Verstanden » désactivé dit son motif EN TEXTE VISIBLE sous le bouton (règle de la maison), relié par
//    aria-describedby : en cours d'envoi, Angaben en lecture, Angaben illisibles.
// ============================================================
import { useEffect, useId, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG, HINWEIS_TITEL } from "../konstanten.js";
import { hinweisTextMit } from "../hinweisAngaben.js";
import { useHinweis, useHinweisAngaben } from "../hooks.js";
import MeineDaten from "./MeineDaten.jsx";

/** La Fassung en vigueur : la plus neuve que le serveur dise (Angaben, Hinweis), sinon le défaut du code. */
export const fassungVon = (h, a) => Math.max(Number(h && h.aktuell) || 0, Number(a && a.fassung) || 0) || HINWEIS_FASSUNG;

/** r2 · la version du texte en vigueur : celle du code (le texte que CE client montre), ou plus neuve si le serveur le dit. */
export const textFassungVon = (h) => Math.max(Number(h && h.text_aktuell) || 0, HINWEIS_TEXT_FASSUNG);

/** La carte est due quand la Fassung effective lue (le couple fassung, text) manque ou que l'une de ses deux parties est
 *  plus vieille que celle en vigueur. */
export const faelligFuer = (h, aktuell, text = textFassungVon(h)) => {
  if (!h || typeof h !== "object") return false;
  return h.fassung == null || h.text == null || Number(h.fassung) < aktuell || Number(h.text) < text;
};

/** Un paragraphe « Kopf: Text » : le Kopf en gras (s'il est court), le reste tel quel. */
function Absatz({ text }) {
  const m = /^([A-ZÄÖÜ][^:\n[]{0,30}):\s(.*)$/s.exec(text);
  if (!m) return <p>{text}</p>;
  return <p><strong>{m[1]}:</strong> {m[2]}</p>;
}

/** Le texte Art. 13 avec les Angaben (`felder` null = les trous de HINWEIS_TEXT), en paragraphes — jamais de HTML. */
export function HinweisText({ felder = null }) {
  return hinweisTextMit(felder).split(/\n\s*\n/).map((a, i) => <Absatz key={i} text={tt(a)} />);
}

export default function DatenschutzHinweis() {
  const basis = useId();
  const { hinweis, fehler, bestaetigen, laeuft } = useHinweis({ an: true });
  // les Angaben pas encore lues : « Verstanden » attend le texte complet (un aller-retour) ; illisibles (serveur sans
  // 20261125330000, réseau) : le texte garde ses trous et la Fassung du Hinweis
  const { angaben, laedt: angabenLaedt } = useHinweisAngaben({ an: true }) || {};
  const aktuell = fassungVon(hinweis, angaben);
  // r3 · la Fassung du texte affiché (les Angaben lues) : c'est elle, et elle seule, que « Verstanden » confirme
  const gezeigt = angaben && Number(angaben.fassung) > 0 ? Number(angaben.fassung) : null;
  const textAktuell = textFassungVon(hinweis);
  const [lesen, setLesen] = useState(false);       // la carte rouverte par le lien
  const [daten, setDaten] = useState(false);       // « Meine Daten » ouvert
  const [meldung, setMeldung] = useState("");      // le refus de « Verstanden »
  const faellig = faelligFuer(hinweis, aktuell, textAktuell);
  const karteId = `${basis}-hinweis`;
  const titelId = `${basis}-hinweis-titel`;
  const datenId = `${basis}-daten`;
  const grundId = `${basis}-verstanden-grund`;
  // r3 · le motif du « Verstanden » désactivé, en clair sous le bouton
  const grund = laeuft ? "Wird gespeichert …"
    : angabenLaedt ? "Der Hinweistext wird geladen …"
      : gezeigt == null ? "Der Hinweistext konnte nicht geladen werden – bitte die Seite neu laden."
        : "";
  const karte = useRef(null);
  // rouverte par le lien : le focus va à la carte (le lien a disparu avec les autres)
  useEffect(() => { if (lesen && karte.current && typeof karte.current.focus === "function") karte.current.focus(); }, [lesen]);

  const verstanden = async () => {
    setMeldung("");
    if (gezeigt == null) return;
    const r = await bestaetigen(gezeigt, HINWEIS_TEXT_FASSUNG);   // le couple : le texte que ce client a montré
    if (r && typeof r === "object" && r.fehler != null) { setMeldung(String(r.fehler) || tt("Nicht gespeichert — bitte erneut versuchen.")); return; }
    setLesen(false);
  };

  if (faellig || lesen) {
    return (
      <section className="tb-datenschutz" id={karteId} aria-labelledby={titelId} data-anker="tagesbericht.datenschutz.karte"
        ref={karte} tabIndex={-1}>
        <header className="tb-datenschutz-kopf">
          <h3 id={titelId}>{tt(HINWEIS_TITEL)}</h3>
          <span>({tt("Fassung")} {`${gezeigt ?? aktuell}.${HINWEIS_TEXT_FASSUNG}`})</span>
        </header>
        <div className="tb-datenschutz-text">
          <HinweisText felder={angaben && angaben.felder} />
        </div>
        {meldung ? <p className="tb-fehler" role="alert">{meldung}</p> : null}
        <div className="tb-datenschutz-aktion">
          {faellig ? (
            <>
              <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.datenschutz.verstanden"
                disabled={!!grund} title={grund ? tt(grund) : undefined} aria-describedby={grund ? grundId : undefined}
                onClick={verstanden}>{tt("Verstanden")}</button>
              {grund ? <p id={grundId} className="tb-datenschutz-grund" data-anker="tagesbericht.datenschutz.verstanden-grund">{tt(grund)}</p> : null}
            </>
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

/** r2 · la garde « Angaben vollständig » : la carte (DatenschutzHinweis) seulement quand le serveur dit les six Angaben
 *  remplies ; sinon `alt` (l'ancienne case « Wer liest meinen Bericht? » de MeinTagesbericht), rendu tel quel. */
export function DatenschutzTor({ alt = null }) {
  const { angaben } = useHinweisAngaben({ an: true }) || {};
  if (!angaben || typeof angaben !== "object" || angaben.vollstaendig !== true) return alt;
  return <DatenschutzHinweis />;
}
