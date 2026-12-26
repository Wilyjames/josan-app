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
import { einreihen, entfernen, nachholen, wartende } from "./warteschlange.js"; import { gesteFrist } from "../../lib/storage.js"; import { schalterWertGemerkt } from "../../lib/schalterKarte.js"; import { kontoHier } from "../../lib/letzterStand1225.js";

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
    if (nichtWarten()) { const r = await zuerstGelegt(f); if (r) return r; }   // Z3 26.12 : fin du fichier
    try { return await arbeitsunfallRepository.melden(f); }
    catch (e) {
      if (!(e && e.ohneNetz)) throw e;
      const uid = await sitzungUid();
      if (!einreihen(uid, f)) throw e;
      return { wartet: true, ...(e.serverPanne ? { serverPanne: true } : {}), id: f.id, arbeitsunfaehig: f.arbeitsunfaehig === true };
    }
  },
  /** La file du compte connecté : rejouer (au retour du réseau), lire (date + Baustelle à l'écran), retirer. */
  async nachholen() { const uid = await sitzungUid(); return uid ? nachholen(uid, (f) => arbeitsunfallRepository.melden(f), UNTERWEGS) : []; },
  /** Avant la photo : la déclaration est déjà sur l'appareil (sans photo) ; `vorlegen(f)` rend de quoi la retirer. Clé AUS : rien. */
  vorlegen: (f) => (nichtWarten() ? vorgelegt(f) : Promise.resolve(() => {})),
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

// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — LA DÉCLARATION EST SUR L'APPAREIL AVANT L'ENVOI. Elle n'y entrait qu'APRÈS l'échec de l'appel : dans un tunnel (le
//  téléphone se croit en ligne) « Wird gesendet … » 30 s durant, et l'app fermée pendant ce temps, l'accident n'était déclaré nulle part. Ici : rangée d'abord,
//  retirée quand le serveur l'a prise ET que les cloches sont parties (un rejeu rend la même déclaration, les cloches ont un id fixe), ou quand il la refuse à
//  l'écran ; après 3 s, ou si la personne s'en va, l'écran dit qu'elle attend. Un réseau muet ne donne pas d'événement `online` : un essai de temps en temps.
// ============================================================
const UNTERWEGS = new Set();
function nichtWarten() { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } }
/** Le compte, sans jamais attendre une session qui se renouvelle dans le vide. */
async function kontoSchnell() { let u; const r = await Promise.race([sitzungUid(), new Promise((ok) => { u = setTimeout(() => ok(undefined), 1500); })]).finally(() => clearTimeout(u)); return r === undefined ? kontoHier() : r; }
async function vorgelegt(f) {
  const uid = await kontoSchnell(); if (!uid || !einreihen(uid, f)) return () => {};
  UNTERWEGS.add(f.id); return () => { UNTERWEGS.delete(f.id); entfernen(uid, f.id); };
}
async function zuerstGelegt(f) {
  const uid = await kontoSchnell(); if (!uid || !einreihen(uid, f)) return null;   // l'appareil ne peut rien garder : le chemin d'avant
  UNTERWEGS.add(f.id); let wartet = false; const gesagt = (e) => ({ wartet: true, ...(e && e.serverPanne ? { serverPanne: true } : {}), id: f.id, arbeitsunfaehig: f.arbeitsunfaehig === true });
  const ende = arbeitsunfallRepository.melden(f).then((r) => { entfernen(uid, f.id); return { r }; },
    (e) => { if (!(e && e.ohneNetz) && !wartet) entfernen(uid, f.id); return { e }; }).finally(() => { UNTERWEGS.delete(f.id); });
  const frist = gesteFrist(3000, { kurzMs: 3000, stille: false }), x = await Promise.race([ende, frist.p.then(() => null)]); frist.aus();
  if (x && x.r) return x.r;
  if (x && !x.e.ohneNetz) throw x.e;
  wartet = true; nochmal(uid); return gesagt(x && x.e);   // un refus tardif : le prochain essai l'écrit sur la ligne, l'app le dit (UnfallAbgelehntHinweis)
}
let uhr = null, runde = 0;
function nochmal(uid) {
  if (uhr) return;
  uhr = setTimeout(async () => { uhr = null; if (typeof navigator === "undefined" || navigator.onLine !== false) await arbeitsunfallRepository.nachholen().catch(() => {});
    if (wartende(uid).some((e) => !e.fehler)) { runde += 1; nochmal(uid); } else runde = 0; }, Math.min(5000 * 2 ** runde, 60000));
  if (uhr && typeof uhr.unref === "function") uhr.unref();
}
