// ============================================================
//  T01 · ARBEITSUNFALL — LA PORTE CLIENT. Le serveur (20261113432240) porte tout :
//  le schalter, l'identité du déclarant (jamais l'id d'un autre), les champs
//  obligatoires, la lecture du Verbandbuch (lesen.verbandbuch). Ce fichier
//  appelle les RPC, puis sonne et trace — sans rien de médical (logic.js).
//  Cloche et Verlauf sont best-effort : la déclaration posée ne tombe jamais
//  parce qu'une cloche n'est pas partie.
// ============================================================
import { istNetzAusfall, rpcPanne } from "../../lib/netzAusfall.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { OHNE_NETZ_TEXT, PANNE_TEXT, unfallGlocken, unfallSpur } from "./logic.js";
import { vorabRuf, REGEL, VORAB_TEXT, UNFALL_KARTE } from "../../lib/refusVorab1218.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js"; import { readFromKarte } from "../../lib/schalterKarte.js";
import { einreihen, entfernen, nachholen, wartende } from "./warteschlange.js";

// Le banc pose son client (aucune session Supabase dans vitest) ; en production : supabase.js.
let bancClient = null;
export function _bancClientSetzen(c) { bancClient = c || null; }

async function rpc(name, args) {
  const supabase = bancClient || (await import("../../supabase.js")).supabase;
  let res;
  try { res = await supabase.rpc(name, args); }
  catch (e) { if (istNetzAusfall(e)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true }); throw e; }
  const { data, error } = res || {};
  if (error) {
    if (rpcPanne(res)) throw Object.assign(new Error(PANNE_TEXT), { ohneNetz: true, serverPanne: true, code: error.code || null });   // MA-3 24.12 : rien n'est jugé, la déclaration attend sur l'appareil (avant : texte brut du serveur, rien de gardé)
    if (istNetzAusfall(error)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true, code: error.code || null });
    throw Object.assign(new Error(error.message || "Nicht gespeichert"), { code: error.code || null });
  }
  return data;
}

// 26.12.2026 (20261226010000) : ein Büro-Konto in der App des Mitarbeiters (kontoRolle, App.jsx) fragt zuerst die Tür, ob es SEINE Unfälle melden darf.
// « Ja » merkt sich die Seite je Konto ; « nein » und eine Tür, die es noch nicht gibt (Seite vor der Migration), auch : kein 403, kein zweites Fragen.
// Nur ein Ausfall (Netz, Server) wird nicht gemerkt.
const TUER_FEHLT = new Set(["PGRST202", "42883"]), darfMerk = new Map();
export const _darfVergessen = () => darfMerk.clear();
const bueroInMaApp = () => { const a = verlaufAkteur(); return a && a.kontoRolle && a.kontoRolle !== "mitarbeiter" ? a : null; };
async function bueroDarf(a) {
  if (readFromKarte()[UNFALL_KARTE] !== "an") return false;
  const k = `${await sitzungUid()}|${a.maId || a.name || ""}`;
  if (!darfMerk.has(k)) {
    const p = rpc("arbeitsunfall_darf", {}).then((r) => r === true, (e) => { if (e && TUER_FEHLT.has(e.code)) return false; darfMerk.delete(k); throw e; });
    darfMerk.set(k, p);
  }
  return darfMerk.get(k);
}

// L'uid de la session, lu SANS réseau (getSession lit le stockage local) : la clé de la file.
async function sitzungUid() {
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    const { data } = await supabase.auth.getSession();
    return (data && data.session && data.session.user && data.session.user.id) || null;
  } catch { return null; }
}

export const neueUnfallId = () => (typeof crypto !== "undefined" && crypto.randomUUID
  ? crypto.randomUUID()
  : "00000000-0000-4000-8000-" + Date.now().toString(16).padStart(12, "0").slice(-12));

export const arbeitsunfallRepository = Object.freeze({
  /** MA : déclarer. `f` = { id, am, baustelle, hergang, koerperteil, zeuge, ersteHilfe, arbeitsunfaehig, fotoDatei }. */
  async melden(f) {
    const r = await rpc("arbeitsunfall_melden", {
      p_id: f.id, p_unfall_am: new Date(f.am).toISOString(), p_baustelle: f.baustelle, p_hergang: f.hergang,
      p_koerperteil: f.koerperteil, p_zeuge: f.zeuge || null, p_erste_hilfe: f.ersteHilfe,
      p_arbeitsunfaehig: f.arbeitsunfaehig, p_foto_datei: f.fotoDatei || null });
    for (const n of unfallGlocken(r)) {
      try { await notificationsRepository.sende(n); } catch (e) { console.warn("[arbeitsunfall] Glocke", e); }
    }
    try { await ohneWarten(logEreignis(unfallSpur(r))); } catch (e) { console.warn("[arbeitsunfall] Verlauf", e); }
    return r;
  },
  /** MA : déclarer ; SANS RÉSEAU, la déclaration attend sur l'appareil (warteschlange.js) → { wartet: true, id, arbeitsunfaehig }.
   *  Si l'appareil ne peut rien garder, l'erreur « ohne Netz » remonte telle quelle (la saisie reste à l'écran). */
  async meldenOderWarten(f) {
    try { return await arbeitsunfallRepository.melden(f); }
    catch (e) {
      if (!(e && e.ohneNetz)) throw e;
      const uid = await sitzungUid();
      if (!einreihen(uid, f)) throw e;
      return { wartet: true, ...(e.serverPanne ? { serverPanne: true } : {}), id: f.id, arbeitsunfaehig: f.arbeitsunfaehig === true };
    }
  },
  /** La file du compte connecté : rejouer (au retour du réseau), lire (date + Baustelle à l'écran), retirer. */
  async nachholen() { const uid = await sitzungUid(); return uid ? nachholen(uid, (f) => arbeitsunfallRepository.melden(f)) : []; },
  async wartende() { const uid = await sitzungUid(); return wartende(uid).map((e) => ({ id: e.id, am: e.am, baustelle: e.baustelle, fehler: e.fehler || null })); },
  async verwerfen(id) { const uid = await sitzungUid(); return entfernen(uid, id); },
  /** MA : SES déclarations. */
  async eigene() {
    const buero = bueroInMaApp();
    if (buero && !(await bueroDarf(buero))) throw Object.assign(new Error(VORAB_TEXT), { code: "42501", vorab: true });
    const l = await (buero ? rpc("arbeitsunfaelle_eigene", {}) : vorabRuf("arbeitsunfaelle_eigene", REGEL.UNFALL_EIGEN, () => rpc("arbeitsunfaelle_eigene", {}), { warten: true }));
    return Array.isArray(l) ? l : [];
  },
  /** MA : la case « Arbeitsunfall » de la Krankmeldung → SA déclaration. */
  krankVerknuepfen: (id, antragId) => rpc("arbeitsunfall_krank_verknuepfen", { p_id: id, p_antrag: antragId }),
  /** Verwaltung, Lohn (lesen.verbandbuch) : le registre. */
  verbandbuch: () => vorabRuf("verbandbuch_lesen", REGEL.VERBANDBUCH, () => rpc("verbandbuch_lesen", {}), { warten: true }).then((l) => (Array.isArray(l) ? l : [])),
  /** Audit L6 (30.11) · C26 : bearbeitet, BG-Unfallanzeige erstattet (Datum) / nicht nötig (lesen.verbandbuch, arbeitsunfall:bearbeitung_1130). */
  bearbeiten: (id, bg = null, bgAm = null) => rpc("verbandbuch_bearbeiten", { p_id: id, p_bg: bg, p_bg_am: bgAm }),
});

// Le retour du réseau rejoue la file du compte connecté (le module est chargé avec l'app MA : MaC2EinreichenBlatt, MaC2Antrag).
if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) {
  window.addEventListener("online", () => { arbeitsunfallRepository.nachholen().catch((e) => console.warn("[arbeitsunfall] nachholen", e)); });
  setTimeout(() => { if (typeof navigator === "undefined" || navigator.onLine !== false) arbeitsunfallRepository.nachholen().catch(() => {}); }, 5000);
}
