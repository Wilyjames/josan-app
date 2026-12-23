// ============================================================
//  NETZ · T11 « LA VRAIE PAUSE » (M10-A10, 04.12 ; clé SERVEUR ET CLIENT netz:pause_fragt_1204, en plus de tagesbericht:netz).
//  Concept du jumeau, « Le pilotage » : « Automatik pausieren (tout repasse à « fragt vorher ») ». Hier, le ⏸ du Cockpit
//  renvoyait le réseau en TESTBETRIEB (netz_steuerung_zurueck vers une version de test). Sous la clé AN, une carte de plus dans
//  le Cockpit de la Leitung : ⏸ = netz_pause_fragt_setzen (le plafond des niveaux passe à 1, le réseau RESTE en réel : il
//  propose, la Leitung dit oui ou non ; un « Ja » est exécuté), ▶ = netz_pause_fragt_fortsetzen (le plafond d'avant la pause,
//  à l'identique, jamais plus). Le serveur est la garde (20261204201110 : 55000 clé éteinte, 42501 hors Leitung).
//  Seul « an » allume ; absente, « aus », « AN », carte illisible : faux — rien n'est monté, aucune lecture.
//  PUR (sauf le dépôt, en bas). docs/schalter/netz-pause-fragt-1204.md
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const PAUSE_FRAGT_SCHALTER = "netz:pause_fragt_1204";

/** La clé du lot (et celle du réseau). */
export function pauseFragtAn() {
  try { return tagesberichtNetzAn() === true && schalterAn(PAUSE_FRAGT_SCHALTER) === true; } catch { return false; }
}

export const PAUSE_FRAGT_TEXT = Object.freeze({
  titel: "Automatik pausieren – das Netz fragt vorher",
  pause: { ic: "⏸️", text: "Automatik pausieren", unter: "Alle Stufen gehen zurück auf „fragt vorher“. Das Netz bleibt im echten Betrieb: es schlägt vor, du sagst Ja oder Nein." },
  weiter: { ic: "▶️", text: "Automatik fortsetzen", unter: "Alles wird wieder genau so, wie es vor der Pause war – nie mehr. Lohn bleibt bei dir." },
  pausiert: "Pausiert: Das Netz fragt dich vor jedem Schritt.",
  seit: "seit",
  testbetrieb: "Testbetrieb: Es passiert ohnehin nichts von allein – nichts zu pausieren.",
  fragt_schon: "Das Netz fragt dich schon vor jedem Schritt – nichts zu pausieren.",
  frage_pause_titel: "Automatik pausieren?",
  frage_pause_text: "Danach fragt das Netz dich vor jedem Schritt. Es bleibt im echten Betrieb: was du mit „Ja“ bestätigst, wird gemacht. Mit „Fortsetzen“ wird alles wieder wie vorher.",
  frage_pause_ok: "Ja, pausieren",
  frage_weiter_titel: "Automatik fortsetzen?",
  frage_weiter_text: "Danach arbeitet das Netz wieder so automatisch wie vor der Pause – nie mehr. Lohn bleibt immer bei dir.",
  frage_weiter_ok: "Ja, fortsetzen",
  pause_fertig: "Pausiert. Das Netz fragt dich jetzt vor jedem Schritt.",
  pause_schon: "Schon pausiert.",
  weiter_fertig: "Fortgesetzt. Alles ist wieder wie vor der Pause.",
  weiter_anders: "Fortgesetzt. Was du während der Pause sonst geändert hast, bleibt.",
  weiter_extern: "Die Pause war schon beendet: die Stufen wurden in der Steuerung geändert.",
  weiter_schon: "Es gibt keine Pause – die Automatik läuft wie eingestellt.",
  fehler: "Nicht gespeichert – bitte erneut versuchen.",
  kein_recht: "Das geht gerade nicht: keine Berechtigung, oder die Steuerung ist ausgeschaltet.",
  nicht_gelesen: "Pause: Stand nicht gelesen.",
});

const zwei = (n) => String(n).padStart(2, "0");
/** « seit 04.12. 09:30 » (heure de Berlin) ; illisible : "". */
export function seitText(iso) {
  const d = new Date(String(iso || ""));
  if (!iso || Number.isNaN(d.getTime())) return "";
  try {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
    const g = (k) => (t.find((x) => x.type === k) || {}).value || "";
    return `${PAUSE_FRAGT_TEXT.seit} ${g("day")}.${g("month")}. ${g("hour")}:${g("minute")}`;
  } catch { return `${PAUSE_FRAGT_TEXT.seit} ${zwei(d.getUTCDate())}.${zwei(d.getUTCMonth() + 1)}.`; }
}

/** La réponse de netz_pause_fragt_status → ce que la carte montre. Illisible → null.
 *  → { art: "pausiert" | "pausierbar" | "testbetrieb" | "fragt_schon", satz, seit } */
export function pauseSicht(r) {
  if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.fehler === "string" || typeof r.aktiv !== "boolean") return null;
  const zu = r.darf === false ? { zu: String(r.entscheidet || "Das entscheidet: Administrator.") } : {};   // planspiel:rechte_1223 : lesen ja, einstellen nur der Administrator
  if (r.aktiv) return Object.freeze({ art: "pausiert", satz: PAUSE_FRAGT_TEXT.pausiert, seit: seitText(r.seit), ...zu });
  if (r.pausierbar === true) return Object.freeze({ art: "pausierbar", satz: "", seit: "", ...zu });
  if (r.grund === "testbetrieb" || r.testmodus === true) return Object.freeze({ art: "testbetrieb", satz: PAUSE_FRAGT_TEXT.testbetrieb, seit: "" });
  return Object.freeze({ art: "fragt_schon", satz: PAUSE_FRAGT_TEXT.fragt_schon, seit: "" });
}

/** La réponse d'un geste → { text, fehler }. */
export function pauseAntwort(art, r) {
  const T = PAUSE_FRAGT_TEXT;
  if (!r || typeof r !== "object" || typeof r.fehler === "string") {
    return { text: r && String(r.code || "") === "42501" ? T.kein_recht : r && r.steuerungAus ? r.fehler : T.fehler, fehler: true };
  }
  if (art === "pause") {
    if (r.pausiert === true) return { text: r.schon ? T.pause_schon : T.pause_fertig, fehler: false };
    return { text: r.grund === "testbetrieb" ? T.testbetrieb : T.fragt_schon, fehler: false };
  }
  if (r.fortgesetzt === true) return { text: r.identisch === false ? T.weiter_anders : T.weiter_fertig, fehler: false };
  return { text: r.extern ? T.weiter_extern : T.weiter_schon, fehler: false };
}

// ---- le dépôt : trois appels (le serveur est la garde : 55000 clé éteinte, 42501 hors Leitung) ----------------------------
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancPauseFragtClientSetzen(c) { bancClient = c || null; }
async function aufruf(rufen) {
  let res;
  try {
    if (DEMO && !bancClient) return { fehler: PAUSE_FRAGT_TEXT.nicht_gelesen, code: null };
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, PAUSE_FRAGT_TEXT.fehler); }
  const { data, error } = res || {};
  return error ? fehlerAus(error, PAUSE_FRAGT_TEXT.fehler) : data;
}
export const pauseFragtRepository = Object.freeze({
  status() { return aufruf((s) => s.rpc("netz_pause_fragt_status", {})); },
  setzen() { return aufruf((s) => s.rpc("netz_pause_fragt_setzen", {})); },
  fortsetzen() { return aufruf((s) => s.rpc("netz_pause_fragt_fortsetzen", {})); },
});
