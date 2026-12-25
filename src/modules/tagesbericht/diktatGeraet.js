// 25.12.2026 — FONCTIONS-2, ordre du Chef : « nichts verlässt das Haus ». DAS DIKTAT IM TAGESBERICHT LÄUFT AUF DEM GERÄT,
// mit demselben Motor wie Wily (lib/stimme, Vosk), nie mehr beim Anbieter des Browsers (Google, Microsoft). Schalter tagesbericht:diktat_geraet_1225.
// Kann das Gerät den Motor nicht tragen, bleibt alles wie vorher.
import { schalterAn } from "../../lib/schalterKarte.js";
import { geraetVerfuegbar } from "../../lib/stimme/erlaubnis1225.js";
import { verbundenHost } from "../smart/verbundenHost.js"; import { berichtSchreiben, nomenHolen } from "../../lib/stimme/gross.js";

export const DIKTAT_GERAET_SCHALTER = "tagesbericht:diktat_geraet_1225";
/** Der Motor wohnt bei Wily und kommt erst beim ersten Diktat ; hier fest eingebunden, würde er das Laden der App um sechs Dateien verlängern. */
const motorHolen = () => import("../assistent/components/AssistentFrage.jsx").then((m) => Object.assign((o) => m.diktierenGeraet(o), { namenDerWelt: m.namenDerWelt }));
/** Was der Wochenplan dieser Person schon zeigt (die Schale legt es bei `verbundenHost` hin) : daraus kommen die Namen, die das Diktat kennt. Nichts wird gelesen oder gespeichert ; ohne Schale kennt es nur die Worte vom Bau. */
const namenHier = (namenDerWelt) => { try { const h = verbundenHost(); return h && h.drole && namenDerWelt ? namenDerWelt({ data: { weeks: h.weeks, stammdaten: h.stammdaten } }, h.drole) : null; } catch { return null; } };
const fenster = () => (typeof window === "undefined" ? null : window);

/** Hört hier der Motor auf dem Gerät ? */
export function diktatGeraet(w = fenster()) { try { return schalterAn(DIKTAT_GERAET_SCHALTER) === true && geraetVerfuegbar(w) === true; } catch { return false; } }

/** Vertrag von lokalDiktieren (diktat.js), dazu `onZustand(« laedt » | « hoert » | « denkt » | « genauer » | « fehler », { anteil, mb })`.
 *  Eine Denkpause beendet das Diktat nicht ; « Diktat beenden » oder 4 s Stille tun es. */
export function geraetDiktieren({ w = fenster(), onText, onEnde, onZustand, holen = motorHolen, sprache = "de", art = "bericht", namen = null } = {}) {
  let nomen = null, still = false, l = null, aus = false; (sprache === "de" ? nomenHolen(w) : Promise.resolve(null)).then((n) => { nomen = n; }, () => {});
  if (onZustand) Promise.resolve().then(() => { if (!still && !l) onZustand("laedt", {}); });
  Promise.resolve().then(holen).then((hoerer) => { if (still) return; if (aus) { if (onEnde) onEnde("ende"); return; } l = hoerer({
    w, sprache, frei: art === "chat" ? "chat" : true, darf: true, onZustand, namen: () => (namen ? namen() : null) || namenHier(hoerer.namenDerWelt),
    onText: (text, endgueltig, mehr) => { if (!still && typeof onText === "function") onText(sprache === "de" ? berichtSchreiben(text, nomen) : text, endgueltig === true, mehr); },
    onEnde: (grund) => { if (!still && typeof onEnde === "function") onEnde(grund); },
  }); }).catch(() => { if (!still && typeof onEnde === "function") onEnde("fehler:geraet"); });
  return { stop: () => { aus = true; if (l) l.stop(); }, verwerfen: () => { if (still) return; still = true; if (l) l.verwerfen(); if (typeof onEnde === "function") onEnde("verworfen"); } };
}
