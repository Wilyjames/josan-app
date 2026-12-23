// ============================================================
//  SMART v2 · LOT A — LE STOCKAGE DE L'APPAREIL, OU RIEN.
//  Même geste que l'assistant (`AssistentFrage.jsx`) : `localStorage` quand
//  le navigateur le donne, `null` sinon (banc, navigation privée, stockage
//  refusé). `null` fait rendre « pas lu » aux fonctions de `lib/smart`,
//  jamais un vide qui passerait pour un fait.
//
//  SMART CH3 · 12.11.2026 — interrupteur `read_from["smart.auftragsbuch_server"]`.
//  AUS (défaut) : le localStorage lui-même, au bit près comme avant.
//  EIN : le même localStorage, enveloppé par `kontoSpeicher`
//  (`auftragRepository.js`) — l'Auftragsbuch et les « Später » voyagent
//  avec le compte ; toute autre clef va droit à l'appareil.
//
//  SUITE JOSAN G8 · 12.11.2026 — interrupteur `read_from["josan.gedaechtnis"]`.
//  AUS (défaut) : ce qui précède, le même objet. EIN : enveloppé une fois de
//  plus par `gedaechtnisSpeicher` (gedaechtnisRepository.js) — l'historique
//  (questions seules), les favoris et les veilles voyagent avec le compte.
//  Indépendant de CH3 : les deux se composent, sans clef commune.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { AUFTRAGSBUCH_SCHALTER, KONTO_EREIGNIS, kontoSpeicher } from "./auftragRepository.js";
import { GEDAECHTNIS_SCHALTER, gedaechtnisSpeicher } from "./gedaechtnisRepository.js";

function lokalSpeicher() {
  try {
    if (typeof globalThis === "undefined" || !globalThis.localStorage) return null;
    return globalThis.localStorage;
  } catch { return null; }
}

/** L'interrupteur, lu dans la carte d'équipe ; illisible = AUS. */
export function auftragsbuchServerAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[AUFTRAGSBUCH_SCHALTER] === "ein"; } catch { return false; }
}

let KONTO = null; let KONTO_LOKAL = null; let LETZTES_LADEN = 0;
const LADE_ABSTAND_MS = 60 * 1000;
/** S5 (23.12) : clé josan:zwilling_eins_1223 AN et dernier passage réussi : on relit après 10 min, ou au retour sur l'app. */
const LADE_RUHE_MS = 10 * 60 * 1000;

async function rpc(name, args) {
  const supabase = await sbLaden();
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function kontoId() {
  const supabase = await sbLaden();
  const { data } = await supabase.auth.getSession();
  return (data && data.session && data.session.user && data.session.user.id) || null;
}
function melden() {
  try { if (typeof window !== "undefined" && typeof CustomEvent === "function") window.dispatchEvent(new CustomEvent(KONTO_EREIGNIS)); } catch { /* hors navigateur */ }
}

/** Pour le banc : remet l'enveloppe à zéro. */
export function _kontoSpeicherVergessen() { KONTO = null; KONTO_LOKAL = null; LETZTES_LADEN = 0; KONTO_GELADEN_FUER = null; }

/** G8 : l'interrupteur, lu dans la carte d'équipe ; illisible = AUS. */
export function gedaechtnisServerAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[GEDAECHTNIS_SCHALTER] === "ein"; } catch { return false; }
}

let GED = null; let GED_UNTER = null; let GED_LADEN = 0;

/** Pour le banc : remet l'enveloppe G8 à zéro. */
export function _gedaechtnisSpeicherVergessen() { GED = null; GED_UNTER = null; GED_LADEN = 0; GED_WARTET = false; }

/** N1 (13.12) : en ligne et onglet visible (hors navigateur : vrai). */
export function netzBereit() {
  try {
    if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) return false;
    if (typeof document !== "undefined" && document && document.visibilityState === "hidden") return false;
  } catch { /* hors navigateur */ }
  return true;
}
let GED_WARTET = false;
/** Une seule reprise en attente : au retour du réseau (online) ou de l'onglet (visibilitychange), la lecture repart. */
function gedNachholen() {
  if (GED_WARTET || typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  GED_WARTET = true;
  const los = () => {
    if (!netzBereit()) return;
    window.removeEventListener("online", los);
    try { document.removeEventListener("visibilitychange", los); } catch { /* */ }
    GED_WARTET = false;
    if (!GED) return;
    GED_LADEN = Date.now(); const warBereit = GED.bereit;
    GED.laden().then(() => { if (!warBereit && GED && GED.bereit) melden(); }, () => {});
  };
  window.addEventListener("online", los);
  try { document.addEventListener("visibilitychange", los); } catch { /* */ }
}

export function geraeteSpeicher({ karte = null, jetzt = Date.now() } = {}) {
  const unter = ch3Speicher({ karte, jetzt });
  if (!unter || !gedaechtnisServerAn(karte)) return unter;
  if (!GED || GED_UNTER !== unter) { GED = gedaechtnisSpeicher({ lokal: unter, rpc: tuer, konto: kontoId, melden }); GED_UNTER = unter; GED_LADEN = 0; }
  if (jetzt - GED_LADEN >= abstand(GED_GUT, karte)) {
    // N1 (13.12) : josan_gedaechtnis_lesen comptait des coupures (« netz », 78 en 9 jours) : la lecture partait aussi
    //  hors ligne ou onglet caché. Alors on n'envoie rien et on reprend UNE fois au retour du réseau ou de l'onglet ;
    //  la copie de l'appareil reste ce qu'elle est (rien d'effacé, aucun message technique).
    if (!netzBereit()) { gedNachholen(); return GED; }
    GED_LADEN = jetzt; GED_GUT = false; const warBereit = GED.bereit; const g = GED; GED.laden().then((ok) => { if (GED === g) GED_GUT = ok === true; if (!warBereit && GED && GED.bereit) melden(); }, () => {});
  }
  return GED;
}

function ch3Speicher({ karte = null, jetzt = Date.now() } = {}) {
  const lokal = lokalSpeicher();
  if (!lokal || !auftragsbuchServerAn(karte)) return lokal;
  if (!KONTO || KONTO_LOKAL !== lokal) { KONTO = kontoSpeicher({ lokal, rpc: tuer, konto: kontoId, melden }); KONTO_LOKAL = lokal; LETZTES_LADEN = 0; }
  if (jetzt - LETZTES_LADEN >= abstand(KONTO_GUT, karte)) { LETZTES_LADEN = jetzt; KONTO_GUT = false; const warBereit = KONTO.bereit; const k = KONTO; KONTO.laden().then((ok) => { if (KONTO === k) KONTO_GUT = ok === true; if (!warBereit && KONTO && KONTO.bereit) melden(); }, () => {}); kontoId().then((id) => { if (KONTO === k && id) KONTO_GELADEN_FUER = id; }, () => {}); } else kontoPruefen();   // AUDIT2-1113 A2-outils-03 (voir la fin du fichier)
  return KONTO;
}

// AUDIT2-1113 A2-outils-03 — posé en FIN de fichier : les lignes du haut sont citées par numéro.
// UNE promesse d'import partagée : `kontoPruefen` lit la session à chaque appel, et des imports
//  concurrents du même module n'ont pas à se doubler.
let SB = null;
function sbLaden() { return (SB ||= import("../../supabase.js").then((m) => m.supabase, (e) => { SB = null; throw e; })); }

// AUDIT2-1113 A2-outils-03 : le compte pour lequel l'enveloppe a été chargée. Sur un poste
//  partagé, B se connecte dans le même onglet (l'Abmelden ne recharge pas la page) : l'enveloppe
//  gardait le compte de A jusqu'au prochain `laden()` espacé de 60 s — B lisait et écrivait le
//  livre des ordres de A. Chaque appel compare donc la session (lecture LOCALE, sans réseau) au
//  compte chargé, et recharge tout de suite s'ils diffèrent.
let KONTO_GELADEN_FUER = null;
function kontoPruefen() {
  const k = KONTO;
  kontoId().then((id) => {
    if (!id || KONTO !== k || id === KONTO_GELADEN_FUER) return;
    KONTO_GELADEN_FUER = id;
    k.laden().then(() => melden(), () => {});
  }, () => {});
}

// ============================================================
//  S5-LAGE · 23.12.2026 — UNE LECTURE, PUIS LE CALME (clé josan:zwilling_eins_1223 ; éteinte : tout ce qui précède).
//  Les cinq listes viennent d'une seule réponse (`kontoEinmal.js`). Après un passage réussi, on ne relit plus chaque
//  minute : au retour sur l'app (onglet, téléphone rallumé) si la dernière lecture a plus d'une minute, sinon après
//  dix minutes. Un passage raté se reprend après une minute, comme hier. Une écriture en conflit relit toujours.
// ============================================================
import { kontoEinmal } from "./kontoEinmal.js"; import { LAGE_ERSTE } from "./lageErste.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { ZWILLING_EINS_SCHALTER } from "../planspielFassung/josan/schalter.js";
let KONTO_GUT = false; let GED_GUT = false; let HOERT = false;
const einsAn = (karte = null) => (karte ? karte[ZWILLING_EINS_SCHALTER] === "an" : zwillingEinsAn());
const tuer = kontoEinmal({ rpc, konto: kontoId, an: () => einsAn(), vorab: (id) => LAGE_ERSTE.konto(id) });
function abstand(gut, karte) {
  if (!einsAn(karte)) return LADE_ABSTAND_MS;
  zurueckHoeren();
  return gut ? LADE_RUHE_MS : LADE_ABSTAND_MS;
}
function zurueckHoeren() {
  if (HOERT || typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  HOERT = true;
  document.addEventListener("visibilitychange", () => {
    if (!einsAn() || !netzBereit()) return;
    const jetzt = Date.now();
    if (jetzt - Math.max(LETZTES_LADEN, GED_LADEN) < LADE_ABSTAND_MS) return;
    KONTO_GUT = false; GED_GUT = false;
    geraeteSpeicher({ jetzt });
  });
}
