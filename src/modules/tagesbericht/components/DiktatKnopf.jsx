// ============================================================
//  TAGESBERICHT · F4 — DiktatKnopf : le micro d'un champ, SUR L'APPAREIL seulement (concept v7 §4 « F2+ » ;
//  axe T5 §2.4 ; clé `tagesbericht:diktat`). Monté par TagEditor seulement si la clé est allumée ET si
//  diktat.lokalBereit() a répondu « available » : sinon, aucun bouton (pas de bouton gris, pas d'explication).
//
//  <DiktatKnopf feldLabel="…" onText={(endText) => …} speicher?={localStorage} w?={window} />
//  <DiktatZustimmungLeiste speicher?={localStorage} w?={window} /> — UNE fois par écran (TagEditor) : le seul
//  « Zustimmung zurückziehen » (relecture k97p N8). Le moteur parle toujours allemand (diktat.DIKTAT_SPRACHE, N10).
//
//  Sans accord sur cet appareil : « Diktieren » ouvre le texte d'accord (« Die Spracherkennung läuft nur auf
//  diesem Gerät. Es wird kein Ton gespeichert oder gesendet. ») — « Zustimmen und diktieren » / « Abbrechen ».
//  Accord donné : « Diktieren » écoute ; le texte provisoire se lit en gris sous le champ ; le texte FINAL va à
//  `onText` (c'est le texte de la personne : TagEditor l'ajoute au champ, l'enregistrement part comme après une
//  frappe). « Zustimmung zurückziehen » (une seule fois, DiktatZustimmungLeiste) retire l'accord. Aucun son gardé,
//  aucun son envoyé (diktat.js).
//  L'ACCORD EST UN SEUL pour tout l'écran : chaque micro s'abonne (diktat.zustimmungAbonnieren, et l'événement
//  `storage` pour un autre onglet) ; retiré sous un champ, les autres micros redemandent l'accord. Un moteur qui
//  répond « nicht_erlaubt » (accord retiré ailleurs) ramène le dialogue d'accord, avec un motif en allemand.
//  FOCUS : chaque changement d'état venu d'un geste rend le focus au bouton qui le continue (« Zustimmen und
//  diktieren », « Diktat beenden », puis « Diktieren ») — il ne retombe jamais sur la page.
//  Annonce : une seule région `role="status"`, toujours montée, dit l'état et le motif ; le texte provisoire se
//  lit à l'écran sans être annoncé mot à mot.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { lokalDiktieren, zustimmungLesen, zustimmungSetzen, zustimmungAbonnieren, geraetSpeicher, DIKTAT_ZUSTIMMUNG_TEXT, DIKTAT_ZUSTIMMUNG_KEY } from "../diktat.js";
// TB-3 (décision TB.2 n° 5) : au téléphone, « Diktieren » devient un bouton-icône compact (le micro de la maison, celui des
// Sprachnachrichten de dispoteam) ; au PC, le mot reste et l'icône est masquée (feuille §15). Le nom accessible ne change pas.
import AudioIcon from "../../dispoteam/audio/AudioIcon.jsx";

const GRUND_TEXT = Object.freeze({
  "fehler:no-speech": "Nichts gehört — bitte noch einmal.",
  "fehler:not-allowed": "Das Mikrofon ist für diese Seite gesperrt.",
  "fehler:audio-capture": "Kein Mikrofon gefunden.",
  "fehler:language-not-supported": "Diese Sprache erkennt das Gerät nicht.",
  nicht_erlaubt: "Die Zustimmung zum Diktat auf diesem Gerät fehlt — bitte zuerst zustimmen.",
  nicht_lokal: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
  nicht_verfuegbar: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
});

/** L'accord de l'appareil, partagé par tous les micros de l'écran (et suivi d'un onglet à l'autre). */
export function useDiktatZustimmung(speicher, w) {
  const [zustimmung, setZustimmung] = useState(() => zustimmungLesen(speicher) === true);
  useEffect(() => {
    const lesen = () => setZustimmung(zustimmungLesen(speicher) === true);
    const weg = zustimmungAbonnieren(lesen);
    const fenster = w || (typeof window === "undefined" ? null : window);
    const anderesFenster = (e) => { if (!e || e.key == null || e.key === DIKTAT_ZUSTIMMUNG_KEY) lesen(); };
    try { if (fenster && typeof fenster.addEventListener === "function") fenster.addEventListener("storage", anderesFenster); } catch { /* sans fenêtre */ }
    lesen();
    return () => {
      weg();
      try { if (fenster && typeof fenster.removeEventListener === "function") fenster.removeEventListener("storage", anderesFenster); } catch { /* idem */ }
    };
  }, [speicher, w]);
  return [zustimmung, setZustimmung];
}

/** Le seul « Zustimmung zurückziehen » de l'écran (N8) : visible tant que l'accord est donné ; retiré, la mention
 *  « Zustimmung zurückgezogen » prend le focus (il ne retombe pas sur la page) et chaque micro redemandera l'accord. */
export function DiktatZustimmungLeiste({ speicher = geraetSpeicher(), w }) {
  const [zustimmung, setZustimmung] = useDiktatZustimmung(speicher, w);
  const [zurueck, setZurueck] = useState(false);
  const fokus = useRef(false);
  const fokusRef = (el) => {
    if (!el || !fokus.current) return;
    fokus.current = false;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };
  const zurueckziehen = () => { zustimmungSetzen(speicher, false); setZustimmung(false); fokus.current = true; setZurueck(true); };
  if (!zustimmung && !zurueck) return null;
  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat.zustimmung">
      {zustimmung ? (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" onClick={zurueckziehen}>{tt("Zustimmung zurückziehen")}</button>
        </div>
      ) : (
        <p className="tb-diktat-text" role="status" tabIndex={-1} ref={fokusRef}>{tt("Zustimmung zurückgezogen — „Diktieren“ fragt wieder.")}</p>
      )}
    </div>
  );
}

export default function DiktatKnopf({ feldLabel = "", onText, speicher = geraetSpeicher(), w }) {
  const [zustimmung, setZustimmung] = useDiktatZustimmung(speicher, w);
  const [stand, setStand] = useState("ruhe");         // ruhe · frage · hoert
  const [vorlaeufig, setVorlaeufig] = useState("");
  const [meldung, setMeldung] = useState("");
  const lauf = useRef(null);
  const fokus = useRef(null);                          // le bouton qui doit prendre le focus au prochain rendu
  const name = feldLabel ? ": " + feldLabel : "";
  /** Ref de rappel : le bouton nommé prend le focus s'il est celui qu'un geste attend. */
  const fokusRef = (wer) => (el) => {
    if (!el || fokus.current !== wer) return;
    fokus.current = null;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };

  // Quitter l'écran : la dictée est JETÉE (abort), rien de ce qui suit n'entre dans le champ.
  useEffect(() => () => { const l = lauf.current; lauf.current = null; if (l) l.verwerfen(); }, []);
  // L'accord retiré ailleurs pendant que ce micro demandait ou écoutait : il revient au repos.
  useEffect(() => { if (!zustimmung && stand === "hoert") { const l = lauf.current; if (l) l.stop(); } }, [zustimmung, stand]);

  const fragen = (grund) => {
    setZustimmung(false); setVorlaeufig("");
    setMeldung(grund ? tt(GRUND_TEXT[grund]) : "");
    fokus.current = "zustimmen";
    setStand("frage");
  };

  const starten = () => {
    setMeldung(""); setVorlaeufig("");
    let vorbei = false;
    const l = lokalDiktieren({
      ...(w ? { w } : {}), speicher,
      onText: (text, endgueltig) => {
        if (!endgueltig) { setVorlaeufig(text); return; }
        setVorlaeufig("");
        const t = String(text || "").trim();
        if (t && typeof onText === "function") { onText(t); setMeldung(tt("Diktierter Text eingefügt.")); }
      },
      onEnde: (grund) => {
        vorbei = true;
        if (grund === "verworfen") return;             // l'écran est parti : plus rien à dire
        lauf.current = null;
        if (grund === "nicht_erlaubt") { fragen(grund); return; }
        setVorlaeufig("");
        fokus.current = "diktieren";
        setStand("ruhe");
        if (grund && grund !== "ende" && grund !== "fehler:aborted") setMeldung(tt(GRUND_TEXT[grund] || "Die Spracherkennung wurde beendet."));
      },
    });
    if (!vorbei) { lauf.current = l; fokus.current = "beenden"; setStand("hoert"); setMeldung(tt("Ich höre zu … (nur auf diesem Gerät)")); }
  };

  const zustimmen = () => {
    if (!zustimmungSetzen(speicher, true)) { setMeldung(tt("Die Zustimmung konnte auf diesem Gerät nicht gespeichert werden.")); fokus.current = "diktieren"; setStand("ruhe"); return; }
    setZustimmung(true);
    starten();
  };
  const abbrechen = () => { setMeldung(""); fokus.current = "diktieren"; setStand("ruhe"); };
  const beenden = () => { const l = lauf.current; if (l) l.stop(); };

  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat">
      {stand === "frage" ? (
        <div className="tb-diktat-frage" role="group" aria-label={tt("Diktat auf diesem Gerät")}>
          <p className="tb-diktat-text">{tt(DIKTAT_ZUSTIMMUNG_TEXT)}</p>
          <div className="tb-werkzeug">
            <button type="button" className="tb-knopf tb-knopf-prim" ref={fokusRef("zustimmen")} onClick={zustimmen}>{tt("Zustimmen und diktieren")}</button>{" "}
            <button type="button" className="tb-knopf" onClick={abbrechen}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : (
        <div className="tb-werkzeug">
          {stand === "hoert" ? (
            <button type="button" className="tb-knopf tb-diktat-knopf" ref={fokusRef("beenden")}
              aria-label={tt("Diktat beenden") + name} onClick={beenden}>
              {tt("Diktat beenden")}
            </button>
          ) : (
            <button type="button" className="tb-knopf tb-diktat-knopf tb-diktat-knopf--mikro" ref={fokusRef("diktieren")}
              aria-label={tt("Diktieren") + name} title={tt("Diktieren")}
              onClick={() => (zustimmung ? starten() : fragen(""))}>
              <span className="tb-diktat-ic" aria-hidden="true"><AudioIcon name="mikro" /></span>
              <span className="tb-diktat-wort">{tt("Diktieren")}</span>
            </button>
          )}
        </div>
      )}
      {stand === "hoert" && vorlaeufig ? <p className="tb-diktat-vorlaeufig">{vorlaeufig}</p> : null}
      <p className="tb-diktat-text" role="status">{meldung}</p>
    </div>
  );
}
