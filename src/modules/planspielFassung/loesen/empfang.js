// ============================================================
//  PLANSPIEL-FASSUNG · LÖSEN — L'OREILLE (JUMEAU-1, 24.12.2026 ; clé zwilling:loest_alles_1224). Le langage : lib/zwilling/loesen/vertrag.js.
//  La ville demande ses boutons, dit l'appui, demande le retour. L'app juge le droit de la SESSION, agit par les portes des écrans, répond chose par chose.
//  Seuls comptent un message de notre origine et venu de l'iframe de la ville (geste/vertrag.js#vonDerSeite).
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { vonDerSeite } from "../geste/vertrag.js";
import { darfPlanspiel } from "../rechte/planspielRechte.js";
import { KANAL, LOEST_SCHALTER, VERSION, URSACHEN, dingeRein, ids } from "../../../lib/zwilling/loesen/vertrag.js";
import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js";
import { ausfuehren, wahlLesen, werJetzt, wissenLesen, zuruecknehmen } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { erinnertLesen } from "../../../lib/zwilling/loesen/erinnern.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const AN_MARKE = "josan-planspiel-loesen-an", ARTEN = Object.freeze(["loesung-lesen", "loesung-wahl", "loesung-tun", "loesung-zurueck"]);
export const loestAn = (an = schalterAn) => { try { return an(LOEST_SCHALTER) === true; } catch { return false; } };
const MERKEN = 200, txt = (v, n = 80) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : "");

/** @param sag (message) → la page ; les autres pièces : les vraies, ou celles d'un banc */
export function empfangNeu({ wer = werJetzt, tun = ausfuehren, zurueck = zuruecknehmen, wahl = wahlLesen, erinnert = erinnertLesen, wissen = wissenLesen, darf = () => darfPlanspiel("lesen") } = {}) {
  const LAUF = new Map();   // nr de l'appui → { zurueck, getan } : le retour reste ici, la page n'en connaît que l'existence
  return async function annehmen(d, sag) {
    const nr = txt(d.nr), m = (art, x) => sag({ kanal: KANAL, v: VERSION, art, nr, ...x }), nein = (text) => m("loesung-stand", { ok: false, getan: [], nicht: [], text, namen: [], zurueck: false });
    if (!nr) return; if (d.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
    const w = wer(), ursache = txt(d.ursache), dinge = dingeRein(d.dinge); if (!w.drole || !darf()) return nein("Dein Profil hat den Digitalen Zwilling nicht offen.");
    if (d.art === "loesung-zurueck") {
      const x = LAUF.get(txt(d.von)); if (!x) return nein("Das lässt sich von hier nicht mehr zurücknehmen."); LAUF.delete(txt(d.von));
      const r = await zurueck(x.zurueck, x.getan, w); if (!r.ok) LAUF.set(txt(d.von), x); return m("loesung-stand", { ok: r.ok, getan: r.getan, nicht: r.nicht, text: r.text, namen: [], zurueck: false, zurueckgenommen: r.ok });
    }
    if (!Object.hasOwn(URSACHEN, ursache) || !dinge.length) return d.art === "loesung-lesen" ? m("loesung-knoepfe", { ursache, knoepfe: [], zeilen: {} }) : nein("Diese Sache ist nicht bekannt. Es wurde nichts geändert.");
    if (d.art === "loesung-lesen") { m("loesung-knoepfe", { ursache, ...knoepfeFuer(ursache, dinge, w) }); const schon = erinnert(ursache, ids(dinge));
      // SMART-2 : was erst gerechnet wird (« <Name> einsetzen ») kommt an derselben Stelle nach ; « schon » schließt den Ruf der Seite, darum zuletzt
      if (await wissen({ ursache, dinge, wer: w })) m("loesung-knoepfe", { ursache, ...knoepfeFuer(ursache, dinge, w) });
      const da = await schon; return Object.keys(da).length ? m("loesung-schon", { ursache, schon: da }) : undefined; }
    if (d.art === "loesung-wahl") return m("loesung-wahl-da", { wahl: await wahl({ ursache, loesung: txt(d.loesung), feld: txt(d.feld), dinge, wer: w }) });
    const r = await tun({ ursache, loesung: txt(d.loesung), dinge, eingabe: d.eingabe && typeof d.eingabe === "object" ? Object.fromEntries(Object.entries(d.eingabe).slice(0, 12).map(([k, v]) => [txt(k), txt(v, 500)])) : txt(d.eingabe, 500), wer: w });
    if (r.zurueck) { LAUF.set(nr, { zurueck: r.zurueck, getan: r.getan }); if (LAUF.size > MERKEN) LAUF.delete(LAUF.keys().next().value); }
    return m("loesung-stand", { ok: r.ok, getan: r.getan, nicht: r.nicht, text: r.text, namen: r.namen, hinweis: r.hinweis || "", zurueck: !!r.zurueck });
  };
}
/** Écoute la page ; rend la fonction qui arrête. */
export function loesenAnschliessen({ fenster = window, annehmen = empfangNeu() } = {}) {
  let sp = null; try { sp = fenster.sessionStorage; } catch { /* sans mémoire : la page garde ses boutons cachés */ }
  const hoeren = (e) => {
    const d = e.data; if (!d || d.kanal !== KANAL || !ARTEN.includes(d.art) || !vonDerSeite(e, fenster)) return; const an = e.source;
    const sag = (m) => { try { an.postMessage(harmlos(m), fenster.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } };
    Promise.resolve(annehmen(d, sag)).catch((err) => { console.warn("[zwilling-loesen]", err && err.message); sag({ kanal: KANAL, v: VERSION, art: "loesung-stand", nr: txt(d.nr), ok: false, getan: [], nicht: [], text: "Das hat nicht geklappt. Bitte noch einmal versuchen.", namen: [], zurueck: false }); });
  };
  fenster.addEventListener("message", hoeren); try { if (sp) sp.setItem(AN_MARKE, "1"); } catch { /* rien */ }
  return () => { fenster.removeEventListener("message", hoeren); try { if (sp) sp.removeItem(AN_MARKE); } catch { /* rien */ } };
}
