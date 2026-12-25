// WILY ANTWORTET IN DER STADT · FRAGE UND KNOPF (S2, 25.12.2026). Ein Satz der Stadt geht an den echten Assistenten dahinter ; was er zeigt, geht zurück, so oft es sich ändert (Karte, « Ausgeführt », « Rückgängig »).
import { durch } from "../../../lib/appRuht.js";
import { dossierMerken } from "../../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { DIENST, dienstVon } from "../../../lib/zwilling/loesen/vertrag.js";
import { fallLegen } from "../josan/post.js";
import { abbild, druecken, letzter } from "./spiegel1225.js";
import { satzHier, wahlNr } from "./hier1225.js";
import { wilyHolen, wilyJetzt } from "./wilyBruecke.js";

/** RUHE : so lange steht die Antwort still, bevor sie hinausgeht ; WACH : so lange nach einem Satz zeichnet die App hinter der Stadt sofort (appRuht.js) ; SPAET : hat ein Druck nichts verändert, geht der Stand trotzdem hinaus. */
export const RUHE = 250, WACH = 60000, SPAET = 1500, LANG = 9000;
/** « Rückgängig » gesagt, und die Karte zeigt schon, was es heißt : das ist ihr Knopf, kein zweites Fragen. */
const ZURUECK = /^(?:bitte\s+)?(?:(?:mach|nimm)e?\s+(?:das|es)\s+(?:bitte\s+)?(?:wieder\s+)?(?:rückgängig|zurück)|rückgängig(?:\s+machen)?)\s*[.!]*$/iu, WEGE = ["Ja, rückgängig machen", "Rückgängig"];
/** « Erinnere alle » vor einem Fall : sein Knopf « 3 Personen jetzt erinnern ». */
const ALLE = /^(?:bitte\s+)?(?:erinnere?|mahne?)\s+(?:sie\s+|die\s+|jetzt\s+|bitte\s+)*alle(?:\s+(?:bitte|jetzt|noch\s+mal|nochmal))*\s*[.!]*$/iu, ERINNERN = /(?:^|\s)jetzt\s+erinnern$/iu;
/** Ein Fall, den dieses Profil nicht selbst löst : Wily sagt, bei wem er liegt, und gibt ihn weiter (eigene Karte, eigenes Ja). */
function fremderFall(d) {
  const an = DIENST[dienstVon(d.art, d.dinge)] || "", was = [d.titel, d.ort].filter(Boolean).join(", ").replace(/:/gu, ",");
  return { titel: an ? `Dieser Fall liegt nicht bei dir. Er geht an ${an}.` : "Dieser Fall liegt nicht bei dir.", saetze: [], karten: [], grenzen: [], knoepfe: [], fragen: an && was ? [{ text: `An ${an} geben`, frage: `Gib eine Aufgabe an ${an}: ${was}`, haupt: true }] : [], quelle: "Rechte deines Profils", gelesen: new Date().toISOString(), alt: false };
}
export function wilyNeu({ holen = wilyHolen, jetzt = wilyJetzt, wach = durch, wer = werJetzt, Beobachter = globalThis.MutationObserver } = {}) {
  let ab = () => {}, dran = false;   // dran : die letzte Antwort in der Stadt kam von hier ; sonst gehören « ja » und « nein » nicht einer alten Karte
  /** Folgt der letzten Antwort. `alt` : ihr Kasten von vorher ; solange er unverändert dasteht, ist die neue nicht da (« ja » und « rückgängig » ändern denselben Kasten). */
  function folgen(w, sag, alt, spaet) {
    ab(); let zuletzt = "", uhr = 0, aus = false; const los = Date.now(), zeichen = (a) => (a ? JSON.stringify({ ...a, gelesen: "" }) : ""), vorher = alt ? zeichen(abbild(w.wurzel())) : "";
    const zeig = (trotzdem = false) => { if (aus) return; const x = letzter(w.wurzel()), a = x && abbild(w.wurzel()); if (!a) return; const sig = zeichen(a); if (sig === zuletzt || (!trotzdem && x === alt && !zuletzt && sig === vorher)) return; zuletzt = sig; sag({ stand: "antwort", antwort: a }); };
    const bald = () => { clearTimeout(uhr); uhr = setTimeout(() => zeig(), RUHE); }, B = new Beobachter(bald); B.observe(w.wurzel(), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["disabled"] });
    wach(2000); const takt = setInterval(() => { if (Date.now() - los > WACH) clearInterval(takt); else wach(2000); }, 1000), s = setTimeout(() => zeig(true), spaet ? SPAET : LANG);
    ab = () => { aus = true; B.disconnect(); clearTimeout(uhr); clearTimeout(s); clearInterval(takt); ab = () => {}; };
  }
  return {
    halt: () => { dran = false; ab(); },
    /** Ist der Satz ein Knopf, der gerade dasteht, wird genau er gedrückt. */
    druck(f, sag) { const w = jetzt(); if (!dran || !w || !w.wurzel()) return false; if (!druecken(w.wurzel(), f.text) && !(ZURUECK.test(f.text) && WEGE.some((x) => druecken(w.wurzel(), x))) && !(ALLE.test(f.text) && druecken(w.wurzel(), ERINNERN))) return false; folgen(w, sag, null, true); return true; },
    async frage(f, sag) {
      const w = await holen(); if (!w || !w.wurzel()) return false; const h = f.hier, nr = wahlNr(f.text, h), d = nr >= 0 ? h.faelle[nr] : h && h.dossier;
      if (d) { let ich = null; try { ich = await wer(); } catch { /* ohne Sitzung kein Dossier */ } if (!dossierMerken(d, ich) && ich && ich.drole) { ab(); dran = false; sag({ stand: "antwort", antwort: fremderFall(d) }); return true; } } if (f.fall) fallLegen(f.fall);
      const alt = letzter(w.wurzel()); w.fragen(nr >= 0 || (d && ALLE.test(f.text)) ? "mach das" : satzHier(f.text, h)); folgen(w, sag, alt, false); dran = true; return true;
    },
  };
}
