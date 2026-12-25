// 25.12.2026 — FONCTIONS-2, Auftrag des Chefs : im Chat SPRECHEN, und es wird geschrieben. Derselbe Motor wie Wily und der Tagesbericht,
// auf dem Gerät : kein Ton verlässt das Haus. Das Gehörte kommt ins Feld, die Person liest es und sendet selbst. Schalter chat:diktat_geraet_1225.
// Die Sprachnachricht (🎤, ein Ton zum Anhören) bleibt, wie sie ist.
import { useEffect, useRef, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { geraetVerfuegbar } from "../../../lib/stimme/erlaubnis1225.js";
import { geraetDiktieren } from "../../tagesbericht/diktatGeraet.js";
import { textEinsetzen } from "../../tagesbericht/diktatOnline.js";
import { tt } from "../../../i18n.js";

export const CHAT_DIKTAT_SCHALTER = "chat:diktat_geraet_1225";
export function chatDiktatAn(w = typeof window === "undefined" ? null : window) { try { return schalterAn(CHAT_DIKTAT_SCHALTER) === true && geraetVerfuegbar(w) === true; } catch { return false; } }
/** Die Sprache, die der Mitarbeiter für Wily gewählt hat (assistent/ohrSprache.js) ; das Büro spricht Deutsch. Rumänisch hört nur feste Sätze : dafür gibt es kein Diktat. */
export function chatDiktatSprache(speicher = typeof localStorage === "undefined" ? null : localStorage) {
  try { if (schalterAn("josan:stimme_sprachen_1224") !== true) return "de"; const x = speicher && speicher.getItem("josan_ohr_sprache"); return ["fr", "pl", "tr", "en"].includes(x) ? x : x === "ro" ? null : "de"; } catch { return "de"; }
}
const FEHLER = Object.freeze({
  "fehler:no-speech": "Nichts gehört — bitte noch einmal.", "fehler:not-allowed": "Das Mikrofon ist für diese Seite gesperrt.", "fehler:audio-capture": "Kein Mikrofon gefunden.",
  "fehler:geraet": "Die Spracherkennung konnte nicht geladen werden. Bitte Netz und freien Speicher prüfen, dann noch einmal.",
});

/** Im Chat des Mitarbeiters : er selbst, seine Kollegen auf der Baustelle, die Person gegenüber und die Baustelle ; das alles steht schon auf seinem Schirm. */
export const namenDesFadens = ({ schicht, partner } = {}, ich = "") => ({ personen: [...new Set([ich, ...((schicht && schicht.team) || []), partner && partner.name].filter((x) => typeof x === "string" && x.trim()))], baustellen: [schicht && schicht.baustelle].filter(Boolean) });

/** `setText` : der Setzer des Feldes, mit einer Funktion aufrufbar ; `feld()` : das Feld selbst ; `faden` : der offene Chat, sein Wechsel verwirft das Diktat ; `namen()` : { personen, baustellen }, was dieser Schirm schon zeigt (ohne : was der Wochenplan des Büros zeigt) ; `nach()` : nachdem der Text im Feld steht. */
export function useChatDiktat({ setText, feld = () => null, faden = "", mitarbeiter = false, namen = null, nach = null, diktieren = geraetDiktieren }) {
  const [stand, setStand] = useState("ruhe"), [meldung, setMeldung] = useState(""), [vorlaeufig, setVorlaeufig] = useState(""), [pruefen, setPruefen] = useState(null), lauf = useRef(null), jetzt = useRef(null);
  const sprache = mitarbeiter ? chatDiktatSprache() : "de", an = !!sprache && chatDiktatAn();
  useEffect(() => { jetzt.current = { setText, nach, namen }; });
  useEffect(() => () => { const l = lauf.current; lauf.current = null; if (l) l.verwerfen(); setStand("ruhe"); setMeldung(""); setVorlaeufig(""); setPruefen(null); }, [faden]);
  const starten = () => {
    if (lauf.current) return;
    const el = feld(), stelle = el && typeof el.selectionStart === "number" ? [el.selectionStart, el.selectionEnd] : null; let vorbei = false, text = "";
    setMeldung(tt("Einen Moment …")); setVorlaeufig(""); setPruefen(null); setStand("hoert");
    const l = diktieren({
      art: "chat", sprache, namen: () => (jetzt.current.namen ? jetzt.current.namen() : null),
      onText: (t, endgueltig, mehr) => {
        if (!endgueltig) { setVorlaeufig(t); return; }
        text = String(t || "").trim(); setVorlaeufig(""); if (!text) return;
        jetzt.current.setText((alt) => textEinsetzen(alt, text, stelle)); if (jetzt.current.nach) setTimeout(() => { if (jetzt.current.nach) jetzt.current.nach(); }, 0);
        if (mehr && mehr.unsicher && mehr.unsicher.length) setPruefen({ text, unsicher: mehr.unsicher });
      },
      onZustand: (z, mehr) => {
        if (vorbei) return;
        setMeldung(z === "laedt" && mehr && mehr.mb ? `${tt("Die Spracherkennung wird einmal auf dieses Gerät geladen")} (${mehr.mb} MB) … ${Math.round((mehr.anteil || 0) * 100)} %` : z === "hoert" ? tt("Ich höre zu … (nur auf diesem Gerät)") : tt("Einen Moment …"));
      },
      onEnde: (grund) => {
        vorbei = true; if (grund === "verworfen") return;
        lauf.current = null; setStand("ruhe"); setVorlaeufig("");
        setMeldung(grund && grund !== "ende" && grund !== "fehler:aborted" ? tt(FEHLER[grund] || "Die Spracherkennung wurde beendet.") : text ? "" : tt(FEHLER["fehler:no-speech"]));
      },
    });
    if (!vorbei) lauf.current = l;
  };
  const beenden = () => { if (lauf.current) lauf.current.stop(); };
  return { an, hoert: stand === "hoert", meldung, vorlaeufig, pruefen, feld, starten, beenden, geprueft: () => setPruefen(null) };
}
