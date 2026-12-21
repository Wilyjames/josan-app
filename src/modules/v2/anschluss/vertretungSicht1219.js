// ============================================================
//  V2 · ANSCHLUSS · vertretungSicht1219.js (A56 n°29, plan 1217, 19.12.2026, fenêtre V2-SELBST).
//  Clé fix:vertretung_ende_1219 (AUS par défaut ; AUS = le lecteur d'hier, même objet, aucune lecture).
//  AN : pendant une suppléance réelle, le lecteur V2 (sicht.js#aktuellerLeser) reçoit en plus les droits du profil
//  remplacé ; à la fin réelle de la suppléance (jour du retour, Europe/Berlin), il les perd. Écrans, lien enregistré et
//  assistant V2 (anschluss/assistent.js) passent par le MÊME lecteur, donc par la même fonction :
//  propagation/sichtbarkeit.js#zugriff (R30).
//  Source : public.zwilling_vertretung_bis_lesen() (migration 20261219620000), lue par kern/appTor (aucun import de
//  supabase, aucune paie). Les droits ajoutés sont ceux de la table des droits pour le profil remplacé (leserAus) :
//  aucun nom de rôle ici. Une erreur, une fonction absente ou un refus → aucune suppléance (fermé, jamais deviné ouvert).
//  Limite : src/lib/assistent (AssistentFrage.jsx, épinglé) ne lit aucune suppléance — rien n'y est branché.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { zugriff } from "../propagation/sichtbarkeit.js";
import { appSupabase } from "../kern/appTor.js"; import { vertretungPorteSetzen } from "./sicht.js";   // QUELLEN 19.12 : se pose dans la porte de sicht.js (sicht.js n'importe plus ce fichier)

export const VERTRETUNG_ENDE_SCHALTER = "fix:vertretung_ende_1219";
export const VERTRETUNG_RPC = "zwilling_vertretung_bis_lesen";
export const NEU_LESEN_MS = 10 * 60 * 1000;
export const vertretungEndeAn = () => { try { return schalterAn(VERTRETUNG_ENDE_SCHALTER) === true; } catch { return false; } };

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
let FMT = null;
function berlinVersatzMin(ms) {
  FMT = FMT || new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  const p = Object.fromEntries(FMT.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - ms) / 60000);
}
/** 00:00 Europe/Berlin du jour ISO, en minutes depuis l'époque ; null si le jour n'est pas lisible. */
export function berlinTagBeginnMin(iso) {
  const m = ISO.exec(String(iso == null ? "" : iso).slice(0, 10));
  if (!m) return null;
  const utc = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return Math.round(utc / 60000) - berlinVersatzMin(utc);   // à 00:00 UTC, Berlin est déjà le même jour, même heure légale
}

/** Les lignes du serveur → [{ profil, von, bis, bisTag }] (minutes) ; une ligne illisible est écartée. */
export function zeilenLesen(data) {
  if (!Array.isArray(data)) return [];
  const out = [];
  for (const z of data) {
    const profil = z && typeof z.profil === "string" ? z.profil.trim() : "";
    const von = z ? berlinTagBeginnMin(z.datum) : null;
    const bis = z && z.bis != null ? berlinTagBeginnMin(z.bis) : null;
    if (!profil || von == null || (z.bis != null && bis == null)) continue;
    out.push(Object.freeze({ profil, von, bis, bisTag: bis == null ? null : String(z.bis).slice(0, 10) }));
  }
  return out;
}

/** Les suppléances valides à `jetztMin` : la fonction commune zugriff, sans accès propre (eigeneProfile vide). */
export function gueltige(zeilen, jetztMin) {
  return (Array.isArray(zeilen) ? zeilen : []).filter((v) => zugriff({ profil: v.profil, eigeneProfile: [], vertretung: v }, jetztMin).ok);
}

// --- la lecture (une par compte, relue après NEU_LESEN_MS) -----------------------------------------------------
let ZEILEN = [];
let FUER = null;
let GELESEN_UM = 0;
let LAEUFT = null;
const wer = () => { const a = verlaufAkteur() || {}; return `${a.name || ""}|${a.drole || ""}`; };

/** Lit la source pour le compte courant. Sans client déposé : rien (relu au prochain appel). Erreur → aucune suppléance. */
export async function vertretungLesen1219(client = appSupabase(), jetztMs = Date.now()) {
  if (!client || typeof client.rpc !== "function") return ZEILEN;
  const k = wer();
  let z = [];
  try { const r = await client.rpc(VERTRETUNG_RPC); z = r && !r.error ? zeilenLesen(r.data) : []; } catch { z = []; }
  ZEILEN = z; FUER = k; GELESEN_UM = jetztMs;
  return ZEILEN;
}

function frisch(jetztMs) {
  const k = wer();
  if (FUER !== k) { ZEILEN = []; }   // autre compte : rien de l'ancien
  if ((FUER !== k || jetztMs - GELESEN_UM >= NEU_LESEN_MS) && !LAEUFT) {
    LAEUFT = vertretungLesen1219(appSupabase(), jetztMs).catch(() => ZEILEN).finally(() => { LAEUFT = null; });
  }
  return FUER === k ? ZEILEN : [];
}

/** Clé de mémo du lecteur : 0 si AUS ; sinon les profils remplacés valides maintenant (change à l'échéance). */
export function vertretungStand1219(jetztMs = Date.now()) {
  if (!vertretungEndeAn()) return 0;
  return `|v:${gueltige(frisch(jetztMs), Math.floor(jetztMs / 60000)).map((v) => v.profil).join(",")}`;
}

/**
 * Le lecteur avec la suppléance : AUS, sans profil, droits non lus ou aucune suppléance valide → L lui-même.
 * @param L       lecteur de sicht.js#leserAus
 * @param leser   sicht.js#leserAus (passé par l'appelant : aucun import circulaire)
 */
export function mitVertretung1219(L, leser, jetztMs = Date.now(), zeilen = null) {
  if (!vertretungEndeAn() || !L || !L.profil || !L.gelesen || typeof leser !== "function") return L;
  const v = gueltige(zeilen || frisch(jetztMs), Math.floor(jetztMs / 60000)).filter((x) => x.profil !== L.profil);
  if (!v.length) return L;
  const darf = { ...L.darf };
  for (const x of v) {
    let W = null; try { W = leser({ profil: x.profil }); } catch { W = null; }
    if (W && W.darf) for (const d of Object.keys(darf)) darf[d] = darf[d] === true || W.darf[d] === true;
  }
  return Object.freeze({ ...L, darf: Object.freeze(darf), vertretung: Object.freeze(v.map((x) => Object.freeze({ profil: x.profil, bis: x.bisTag }))) });
}

export function _vertretungLeeren1219() { ZEILEN = []; FUER = null; GELESEN_UM = 0; LAEUFT = null; } vertretungPorteSetzen({ mit: mitVertretung1219, stand: vertretungStand1219 });   // la porte (aktuellerLeser : Vertretung d'abord, puis noms)
