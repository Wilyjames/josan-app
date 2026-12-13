// ============================================================
//  TAGESBERICHT · TERMIN DU ZIELGESPRÄCH (26.11.2026, clé tagesbericht:zielgespraech_termin). Concept v7 §4 « B » et
//  « E » ; axe T1 / T4 : le Termin vit dans le FIL À DEUX GF ↔ personne du Dispo-Team, par la fonction serveur EXISTANTE
//  public.dispo_chat_termin_anlegen(p_faden, p_id, p_titel, p_beginn, p_ort) (20261108240400, jusqu'ici appelée par
//  aucun écran). Aucune table neuve, aucune migration, aucun droit neuf : le serveur juge (membre du fil, titre ≤ 80,
//  lieu ≤ 60, −1 j … +365 j, 20 Termine / 24 h).
//   · le fil : LA règle de l'app pour le fil direct, `umfrageFaden` (dispoteam/kommServer.js) — « dispo:dm:<a>:<b> »,
//     les deux ids de profil triés ; jamais recopiée ici ;
//   · le titre : NEUTRE et FIXE, « Gespräch » — jamais « Zielgespräch », jamais un contenu (le fil se lit dans Team) ;
//   · le Zielgespräch lui-même n'est pas touché (aucune op, aucune cloche de plus) : le Termin est un message du fil.
//  Pur, sauf `terminFaden` (charge la règle du fil) et `terminVorschlagen` (un appel RPC). Jamais en démo (aucun faux envoi).
// ============================================================
import { demoAktiv } from "./repository.js";
import { tagesberichtZielgespraechTerminAn } from "./schalter.js"; import { fehlerKlartext } from "../../lib/fehlerKlartext.js";   // N1 (13.12)

export const TERMIN_TITEL = "Gespräch";
export const TERMIN_ORT_MAX = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Le fil à deux GF ↔ personne, par la règle de l'app ; "" si l'un des ids manque, n'est pas un uuid, ou si c'est soi.
 *  kommServer est chargé À LA DEMANDE (il installe le faisceau Team à son chargement) : clé AUS, rien n'est chargé. */
export async function terminFaden(ichId, personId) {
  const a = String(ichId || "").toLowerCase(), b = String(personId || "").toLowerCase();
  if (!UUID.test(a) || !UUID.test(b) || a === b) return "";
  const { umfrageFaden } = await import("../dispoteam/kommServer.js");
  return umfrageFaden({ cur: "dm:", ichId: a, kollegeId: b });
}

/** Une id de Termin, préfixe NEUTRE « tm- » (k97p N4 : rien ne dit « Zielgespräch », ni le titre ni l'id ; le serveur accepte ^[A-Za-z0-9_-]{6,80}$ et rend la même si on la renvoie : un double clic = un Termin). */
export function terminId() {
  try { if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") return "tm-" + globalThis.crypto.randomUUID(); } catch { /* ci-dessous */ }
  return "tm-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

const BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
function berlinVersatzMs(ms) {
  const p = {};
  for (const x of BERLIN.formatToParts(new Date(ms))) if (x.type !== "literal") p[x.type] = x.value;
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}
/** k97p N5 : « JJJJ-MM-TT » + « HH:MM » lus à BERLIN, quel que soit le fuseau du poste (heure d'été comprise). */
export function berlinZeitpunkt(datum, zeit) {
  const [y, m, d] = String(datum).split("-").map(Number), [h, mi] = String(zeit).split(":").map(Number);
  const wand = Date.UTC(y, m - 1, d, h, mi, 0);
  if (!Number.isFinite(wand)) return new Date(NaN);
  let ms = wand - berlinVersatzMs(wand);
  ms = wand - berlinVersatzMs(ms);
  return new Date(ms);
}

/** k97p R5 — le fil à deux dont la vue Team doit LIRE les Termine (KommTeam, sous la clé) : le fil direct ouvert
 *  (« dispo:dm:… », calculé par la vue avec umfrageFaden) ; clé AUS ou autre fil → "" (rien n'est lu, l'écran d'hier). */
export function dmTerminFaden(faden) {
  const f = String(faden || "");
  return f.startsWith("dispo:dm:") && tagesberichtZielgespraechTerminAn() ? f : "";
}

/** Date (JJJJ-MM-TT), heure (HH:MM), lieu → { fehler:[...], beginn:ISO|null, ort:string|null }. Bornes du serveur. */
export function terminEntwurf({ datum = "", zeit = "", ort = "" } = {}, jetzt = new Date()) {
  const fehler = [];
  const d = String(datum || ""), z = String(zeit || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) fehler.push("Datum wählen");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(z)) fehler.push("Uhrzeit wählen");
  let beginn = null;
  if (!fehler.length) {
    const t = berlinZeitpunkt(d, z);
    if (Number.isNaN(t.getTime())) fehler.push("Datum wählen");
    else if (t.getTime() < jetzt.getTime()) fehler.push("Der Termin liegt in der Vergangenheit");
    else if (t.getTime() > jetzt.getTime() + 365 * 864e5) fehler.push("Höchstens ein Jahr im Voraus");
    else beginn = t.toISOString();
  }
  const o = String(ort || "").replace(/\s+/g, " ").trim();
  if (o.length > TERMIN_ORT_MAX) fehler.push(`Ort: höchstens ${TERMIN_ORT_MAX} Zeichen`);
  return { fehler, beginn: fehler.length ? null : beginn, ort: o || null };
}

let bancClient = null;
/** Banc seulement : un client Supabase simulé. */
export function _bancTerminClientSetzen(c) { bancClient = c || null; }

/** Le Termin dans le fil à deux : { ok:true, id } ou { fehler }. `personId` = profil_id du Zielgespräch. */
export async function terminVorschlagen({ personId, datum, zeit, ort, id = terminId() } = {}, jetzt = new Date()) {
  const e = terminEntwurf({ datum, zeit, ort }, jetzt);
  if (e.fehler.length) return { fehler: e.fehler.join(" · ") };
  if (!bancClient && demoAktiv()) return { fehler: "In der Demo wird kein Termin gesendet." };
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    const { data: s } = await supabase.auth.getSession();
    const ich = s && s.session && s.session.user ? s.session.user.id : null;
    const faden = await terminFaden(ich, personId);
    if (!faden) return { fehler: "Kein gemeinsamer Chat-Faden" };
    const { data, error } = await supabase.rpc("dispo_chat_termin_anlegen", { p_faden: faden, p_id: id, p_titel: TERMIN_TITEL, p_beginn: e.beginn, p_ort: e.ort });
    if (error) return { fehler: (error.message && fehlerKlartext(error)) || "Termin nicht gesendet" };   // N1 : jamais le texte technique brut
    return { ok: true, id: data || id };
  } catch (x) {
    return { fehler: (x && x.message) || "Termin nicht gesendet" };
  }
}
