// 25.12.2026 · LA LISTE DE SMART POUR LA VILLE (ZWILLING-SMART-1) — les dossiers des étapes, l'un après l'autre, et l'envoi. L'oreille : StadtListe.jsx ; la forme : daten/stadtListe1225.js.
import { erledigtLesen, schluessel } from "../../components/loesen/erledigt.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { dossierOeffnen } from "../../lib/zwilling/dossier1225.js";
import { dossierDarf } from "../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { KANAL, VERSION } from "../../lib/zwilling/loesen/vertrag.js";
import { harmlos } from "../planspielFassung/host/harmlos.js";
import { fallKey, LISTE } from "./daten/stadtListe1225.js";

const rechnen = async (d, wer, zeigen) => (await import("../zwillingFolgen/dossierRechnen.js")).dossierLoesungen(d, { wer, zeigen });
/** Les dossiers des étapes : le contrat tout de suite, ses solutions dès qu'elles sont lues. Une lecture qui rate garde ce qui est déjà là. */
export function dossierReihe({ wer = werJetzt, loesen = rechnen, melden, warten = (f) => imLeerlauf(f, 800) }) {
  const da = new Map(); let schlange = [], laeuft = false, halt = false;
  const naechster = async () => {
    if (laeuft || halt) return; const k = schlange.shift(), x = k && da.get(k); if (!k) return; if (!x || x.fertig) return naechster(); laeuft = true;
    try { await loesen(x.d, wer(), (d) => { if (d && da.has(k) && !halt) { da.get(k).d = d; melden(); } }); } catch (e) { console.warn("[stadt-liste]", e && e.message); }
    x.fertig = true; laeuft = false; if (!halt && schlange.length) warten(naechster);
  };
  return {
    /** L'étape a changé : son ancien dossier s'en va. */
    setzen(schritte) {
      halt = false;
      const mit = schritte.filter((x) => x.loesen), soll = new Set(mit.map(fallKey)); for (const k of [...da.keys()]) if (!soll.has(k)) da.delete(k);
      for (const x of mit) { const k = fallKey(x), roh = { art: x.loesen.ursache, titel: x.titel, ort: x.ort, dinge: x.loesen.dinge, gelesenAm: new Date().toISOString() }; if (!da.has(k)) { const d = dossierDarf(roh, wer()) ? dossierOeffnen(roh) : null; da.set(k, { d, fertig: !d }); } }
      schlange = mit.map(fallKey).filter((k) => !da.get(k).fertig); if (schlange.length) warten(naechster);
    },
    von: (x) => { const y = da.get(fallKey(x)); return y ? y.d : null; }, halt() { halt = true; schlange = []; },
  };
}
/** Une chose déjà envoyée ne repart pas ; la page rechargée la redemande, elle repart entière. `an` : la fenêtre qui a demandé. */
let nr = 0;
export function sender(an, ort) {
  let alt = ""; const s = (x) => { const m = harmlos(x), t = JSON.stringify(m); if (t === alt) return false; alt = t; nr += 1; try { an.postMessage({ kanal: KANAL, v: VERSION, art: LISTE, nr, ...m }, ort); } catch { /* la page est partie */ } return true; };
  return s;
}
/** K7 25.12.2026 : la ville d'abord. Calculer la liste pendant qu'elle se dessine la retardait d'une seconde au téléphone (un seul fil). Ville pas ouverte : tout de suite ; jamais plus de `maxMs`. → annuler */
export const STADT_MAX_MS = 6000;
export function wennStadtSteht(f, { dok = globalThis.document, maxMs = STADT_MAX_MS, schrittMs = 80, ruhe = (g) => imLeerlauf(g, 400) } = {}) {
  const phase = () => { const e = dok && dok.querySelector ? dok.querySelector(".pfh") : null; return e ? e.getAttribute("data-phase") : null; };
  if (phase() !== "laden") { f(); return () => {}; }
  let ab = false, t = 0, uhr = null; const los = () => { if (!ab) f(); };
  const sieh = () => { uhr = null; if (ab) return; t += schrittMs; if (phase() !== "laden" || t >= maxMs) ruhe(los); else uhr = setTimeout(sieh, schrittMs); };
  uhr = setTimeout(sieh, schrittMs); return () => { ab = true; if (uhr !== null) clearTimeout(uhr); };
}
const stelle = (x) => erledigtLesen(schluessel(x.loesen.ursache, x.loesen.dinge, werJetzt()));
export const geprueft = (x) => { const e = stelle(x); return !!e && !!e.beweis && e.beweis.stand === "geprueft"; };
/** Ce que la ville remontre après s'être rechargée : le résultat, sa preuve, et le numéro de son retour. */
export const ergebnis = (x) => { const e = stelle(x) || {}; return { text: e.text || "", beweis: e.beweis ? { stand: e.beweis.stand, satz: e.beweis.satz || "" } : null, zurueck: e.druckNr || "" }; };
