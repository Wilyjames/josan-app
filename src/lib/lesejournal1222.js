// ============================================================
//  LESEJOURNAL · C2-KONZEPT-RECHTE P2 (22.12.2026) — concept V2 §16.5 : qui a ouvert quoi, et quand.
//  Clé concept:v2_lesejournal_1222 (AUS : le hook ne fait rien — aucune file, aucun minuteur, aucun envoi, aucune mémoire).
//  AN : quand l'ADRESSE de l'app montre un écran sensible ou une chose ouverte (Personalakte, Akte, dossier, pièce), une ligne part.
//  L'adresse porte des empreintes, jamais un nom (lib/navigation/adresse.js, règle 2) : rien du contenu lu ne peut être copié.
//  L'écran n'attend jamais : la ligne est notée après le rendu, groupée, envoyée quand le navigateur est libre. Le serveur pose le
//  compte et l'heure. Hors ligne : la file attend (au plus 200 lignes, dans la mémoire de l'onglet) et repart avec la ligne suivante.
//  Feuille : react et deux feuilles ; le client de la base arrive par import() au premier envoi.
// ============================================================
import { useEffect } from "react";
import { schalterAn } from "./schalterKarte.js";
import { adresseLesen } from "./navigation/adresse.js";

export const LESEJOURNAL = "concept:v2_lesejournal_1222";
export const lesejournalAn = () => { try { return schalterAn(LESEJOURNAL) === true; } catch { return false; } };

/** Les écrans sensibles par eux-mêmes : paie, santé, absences, coûts, personnel, traces. Les autres : seulement la chose ouverte. */
export const SENSIBLE_ANSICHTEN = Object.freeze(["lohn", "lohnauto", "lohnmonat", "loehne", "medizinisch", "abwesenheiten", "antr", "urlaubverw", "notation",
  "finanzen", "rentab", "statkosten", "defizit", "kosten", "fzkosten", "stamm", "dokumente", "verlauf"]);
/** La même chose ouverte par le même onglet n'est notée qu'une fois par quart d'heure (aller-retour, relecture). */
export const DOPPELT_MS = 15 * 60 * 1000;
export const MAX_JE_SENDUNG = 50;
export const MAX_WARTEND = 200;
export const VERZUG_MS = 3000;
const ENDGUELTIG = new Set(["42883", "PGRST202", "55000", "42501"]);   // pas posé, éteint, compte refusé : se taire jusqu'au prochain démarrage

/** Une adresse → { ansicht, art, objekt } à noter, ou null (rien de sensible). */
export function eintragAus(pfad) {
  const a = adresseLesen(pfad);
  if (!a) return null;
  const o = a.objekt;
  const ding = !o ? null : o.art === "person" && o.empreinte ? ["person", o.empreinte]
    : o.art === "dossier" && o.empreinte ? ["dossier", o.empreinte]
    : o.art === "datencenter" && o.empreinte ? ["dokument", o.empreinte]
    : o.art === "akte" ? ["akte", `${o.kw}-${o.bi}`] : null;
  if (!ding && !SENSIBLE_ANSICHTEN.includes(a.view)) return null;
  return { ansicht: a.view, art: ding ? ding[0] : null, objekt: ding ? ding[1] : null };
}

let FILE = [], ZULETZT = new Map(), UHR = null, STUMM = false, SENDET = false, WER = null;
export function _lesejournalLeeren() { FILE = []; ZULETZT = new Map(); if (UHR) clearTimeout(UHR); UHR = null; STUMM = false; SENDET = false; WER = null; }
export const lesejournalStand = () => ({ wartend: FILE.length, stumm: STUMM });

const klient = async () => (await import("../supabase.js")).supabase;
const wennFrei = (f) => (typeof requestIdleCallback === "function" ? requestIdleCallback(f, { timeout: 5000 }) : f());

/** Note l'ouverture (clé AN seulement). `wer` : le compte de l'onglet ; un autre compte ne reprend jamais la file du précédent. */
export function lesejournalMelden(pfad, { wer = "", ...rest } = {}) {
  if (!lesejournalAn()) return null;
  if (WER !== wer) { WER = wer; FILE = []; ZULETZT = new Map(); STUMM = false; }
  return lesejournalNotieren(eintragAus(pfad), rest);
}

/** La même chose pour une ouverture sans adresse (un bâtiment de la ville, plan1222/rechte/stadtJournal1222.js) : { ansicht, art, objekt }, le compte déjà connu. */
export function lesejournalNotieren(e, { jetzt = Date.now(), senden = lesejournalSenden, verzug = VERZUG_MS } = {}) {
  if (!e || !lesejournalAn() || STUMM) return null;
  const k = `${e.ansicht}|${e.art || ""}|${e.objekt || ""}`;
  if (jetzt - (ZULETZT.get(k) ?? -Infinity) < DOPPELT_MS) return null;
  ZULETZT.set(k, jetzt);
  FILE.push({ ...e, um: jetzt });
  if (FILE.length > MAX_WARTEND) FILE = FILE.slice(-MAX_WARTEND);
  if (!UHR) UHR = setTimeout(() => { UHR = null; wennFrei(() => { senden(); }); }, verzug);
  return e;
}

/** Envoie la file. Jamais d'exception : le journal ne bloque ni ne casse aucun écran. */
export async function lesejournalSenden({ holen = klient, uhr = Date.now } = {}) {
  if (SENDET || !FILE.length) return { ok: true, gesendet: 0 };
  SENDET = true;
  let n = 0; const wer = WER;
  try {
    const sb = await holen();
    while (FILE.length && WER === wer) {
      const paket = FILE.slice(0, MAX_JE_SENDUNG);
      const { error } = await sb.rpc("v2_lesejournal_schreiben", { p_eintraege: paket.map(({ um, ...e }) => ({ ...e, vor: Math.min(86400, Math.max(0, Math.round((uhr() - um) / 1000))) })) });
      if (error) {
        const code = String(error.code || "");
        if (ENDGUELTIG.has(code)) { STUMM = true; FILE = []; } else if (code === "22023") FILE = FILE.filter((x) => !paket.includes(x));   // refusée pour sa forme : elle ne passera jamais
        return { ok: false, gesendet: n, grund: "nicht gespeichert" };
      }
      FILE = FILE.filter((x) => !paket.includes(x)); n += paket.length;
    }
    return { ok: true, gesendet: n };
  } catch { return { ok: false, gesendet: n, grund: "nicht gespeichert" }; } finally { SENDET = false; }
}

/** Dans la coque : `pfad` = l'adresse de l'endroit montré. AUS : l'effet sort à la première ligne. */
export function useLesejournal(pfad, wer) {
  useEffect(() => { lesejournalMelden(pfad, { wer }); }, [pfad, wer]);
}
