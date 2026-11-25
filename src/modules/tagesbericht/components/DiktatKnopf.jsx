// ============================================================
//  TAGESBERICHT · F4 — DiktatKnopf : le micro d'un champ, SUR L'APPAREIL seulement (concept v7 §4 « F2+ » ;
//  axe T5 §2.4 ; clé `tagesbericht:diktat`). Monté par TagEditor seulement si la clé est allumée ET si
//  diktat.lokalBereit() a répondu « available » : sinon, aucun bouton (pas de bouton gris, pas d'explication).
//
//  <DiktatKnopf feldLabel="…" onText={(endText) => …} sprache="de" speicher?={localStorage} w?={window} />
//
//  Sans accord sur cet appareil : « Diktieren » ouvre le texte d'accord (« Die Spracherkennung läuft nur auf
//  diesem Gerät. Es wird kein Ton gespeichert oder gesendet. ») — « Zustimmen und diktieren » / « Abbrechen ».
//  Accord donné : « Diktieren » écoute ; le texte provisoire se lit en gris sous le champ ; le texte FINAL va à
//  `onText` (c'est le texte de la personne : TagEditor l'ajoute au champ, l'enregistrement part comme après une
//  frappe). « Zustimmung zurückziehen » retire l'accord. Aucun son gardé, aucun son envoyé (diktat.js).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { lokalDiktieren, zustimmungLesen, zustimmungSetzen, geraetSpeicher, DIKTAT_ZUSTIMMUNG_TEXT } from "../diktat.js";

const GRUND_TEXT = Object.freeze({
  "fehler:no-speech": "Nichts gehört — bitte noch einmal.",
  "fehler:not-allowed": "Das Mikrofon ist für diese Seite gesperrt.",
  "fehler:audio-capture": "Kein Mikrofon gefunden.",
  "fehler:language-not-supported": "Diese Sprache erkennt das Gerät nicht.",
  nicht_lokal: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
  nicht_verfuegbar: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
});

export default function DiktatKnopf({ feldLabel = "", onText, sprache = "de", speicher = geraetSpeicher(), w }) {
  const [zustimmung, setZustimmung] = useState(() => zustimmungLesen(speicher) === true);
  const [stand, setStand] = useState("ruhe");         // ruhe · frage · hoert
  const [vorlaeufig, setVorlaeufig] = useState("");
  const [meldung, setMeldung] = useState("");
  const lauf = useRef(null);

  // Quitter l'écran : la dictée s'arrête, rien de ce qui suit n'entre dans le champ.
  useEffect(() => () => { const l = lauf.current; lauf.current = null; if (l) l.verwerfen(); }, []);

  const starten = () => {
    setMeldung(""); setVorlaeufig("");
    setStand("hoert");
    lauf.current = lokalDiktieren({
      ...(w ? { w } : {}), sprache, speicher,
      onText: (text, endgueltig) => {
        if (!endgueltig) { setVorlaeufig(text); return; }
        setVorlaeufig("");
        const t = String(text || "").trim();
        if (t && typeof onText === "function") onText(t);
      },
      onEnde: (grund) => {
        lauf.current = null;
        setStand("ruhe"); setVorlaeufig("");
        if (grund && grund !== "ende" && grund !== "fehler:aborted") setMeldung(tt(GRUND_TEXT[grund] || "Die Spracherkennung wurde beendet."));
      },
    });
  };

  const zustimmen = () => {
    if (!zustimmungSetzen(speicher, true)) { setMeldung(tt("Die Zustimmung konnte auf diesem Gerät nicht gespeichert werden.")); setStand("ruhe"); return; }
    setZustimmung(true);
    starten();
  };
  const zurueckziehen = () => { zustimmungSetzen(speicher, false); setZustimmung(false); setStand("ruhe"); };
  const beenden = () => { const l = lauf.current; if (l) l.stop(); };

  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat">
      {stand === "frage" ? (
        <div className="tb-diktat-frage" role="group" aria-label={tt("Diktat auf diesem Gerät")}>
          <p className="tb-diktat-text">{tt(DIKTAT_ZUSTIMMUNG_TEXT)}</p>
          <div className="tb-werkzeug">
            <button type="button" className="tb-knopf tb-knopf-prim" onClick={zustimmen}>{tt("Zustimmen und diktieren")}</button>{" "}
            <button type="button" className="tb-knopf" onClick={() => setStand("ruhe")}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : (
        <div className="tb-werkzeug">
          {stand === "hoert" ? (
            <button type="button" className="tb-knopf tb-diktat-knopf" aria-pressed="true" onClick={beenden}>
              {tt("Diktat beenden")}
            </button>
          ) : (
            <button type="button" className="tb-knopf tb-diktat-knopf" aria-pressed="false"
              aria-label={tt("Diktieren") + (feldLabel ? ": " + feldLabel : "")}
              onClick={() => (zustimmung ? starten() : setStand("frage"))}>
              {tt("Diktieren")}
            </button>
          )}
          {zustimmung && stand === "ruhe" ? (<>{" "}
            <button type="button" className="tb-knopf" onClick={zurueckziehen}>{tt("Zustimmung zurückziehen")}</button>
          </>) : null}
        </div>
      )}
      {stand === "hoert" ? <p className="tb-diktat-vorlaeufig" aria-live="polite">{vorlaeufig || tt("Ich höre zu … (nur auf diesem Gerät)")}</p> : null}
      {meldung ? <p className="tb-diktat-text" role="status">{meldung}</p> : null}
    </div>
  );
}
