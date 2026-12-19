// ============================================================
//  V2 · LN · ruecklauf.js (compte 3, K-LN-RUECKLAUF, 19.12.2026) — LE RETOUR DES LEISTUNGSNACHWEISE (pièces de prestation ; ce
//  n'est PAS la paie). Concept 13.4 (« délai habituel de retour des pièces », par horizon, avec la part de cas évaluables) et
//  15.1 point 5 (relier la pièce à la SEMAINE DE PRESTATION, garder la DATE DE RÉCEPTION pour mesurer le délai).
//  Clé concept:v2_ln_ruecklauf_1219, AUS par défaut : `lnRuecklaufLesen` n'appelle rien et rend « nicht gelesen ».
//   · lecture : rpc v2_ln_ruecklauf_lesen (migration 20261219693000, écrite seulement ; droits LN existants) — par pièce : jour de
//     la Schicht, état, version, dates ; aucun identifiant, aucune personne, aucun montant ;
//   · `lnRuecklauf` (PUR) : par pièce, la semaine de prestation (ISO, avec l'année) et le jour de réception (heure de Berlin) ;
//     le délai médian en jours (PREMIÈRE remise seulement : une pièce corrigée garde la date de sa DERNIÈRE remise, comptée à part) ;
//     par horizon (7, 14, 28 jours) : pièces évaluables (prestation assez ancienne), reçues dans l'horizon, part.
//     Non lu → « nicht gelesen », jamais 0 ; aucune pièce évaluable → « nicht messbar ».
//  Importe seulement le kern (pur) ; `rpc` est injecté.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoWoche, istIsoTag, berlinTeile, MS_JE_MINUTE } from "../kern/zeit.js";

export const LN_RUECKLAUF_SCHALTER = "concept:v2_ln_ruecklauf_1219";
export const lnRuecklaufAn = (karte = schalterAn) => { try { return karte(LN_RUECKLAUF_SCHALTER) === true; } catch { return false; } };
export const HORIZONTE = Object.freeze([7, 14, 28]);   // Standardwerte (jours après la prestation)

const TAG_MS = 86400000;
const ganz = (n) => (Number.isInteger(n) && n >= 1 ? n : 1);
/** Le jour de Berlin d'un instant ISO ; illisible → null. */
export function berlinTag(iso) {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) ? berlinTeile(Math.floor(t / MS_JE_MINUTE)).tag : null;
}
/** Jours entre deux jours ISO (b − a). */
const tage = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / TAG_MS);
/** « KW 51/2026 » — l'année de la semaine ISO, pas du calendrier. */
export const kwText = (iso) => { const w = isoWoche(iso); return `KW ${String(w.woche).padStart(2, "0")}/${w.jahr}`; };
function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const prozent = (a, b) => `${Math.round((100 * a) / b)} %`;
const tageText = (n) => (n === 1 ? "1 Tag" : `${String(n).replace(".", ",")} Tage`);

/** Une pièce lue → { tag, leistungswoche, eingang, verzug, version, status } ; illisible → null (comptée à part). */
export function stueck(z) {
  if (!z || !istIsoTag(z.tag)) return null;
  const eingang = berlinTag(z.eingereicht_am);
  const version = Number.isInteger(z.version) && z.version >= 1 ? z.version : 1;
  return { tag: z.tag, leistungswoche: kwText(z.tag), eingang, verzug: eingang ? tage(z.tag, eingang) : null, version, status: String(z.status || "") };
}

/** L'image du retour. `roh` = la réponse de lecture ({ zeilen }) ; `heute` = jour ISO de référence (Berlin). PUR. */
export function lnRuecklauf(roh, { heute, horizonte = HORIZONTE } = {}) {
  if (!roh || !Array.isArray(roh.zeilen) || !istIsoTag(heute)) return { gelesen: false, text: "nicht gelesen", horizonte: [], schreibt: false };
  const alle = roh.zeilen.map(stueck);
  const st = alle.filter(Boolean);
  const unlesbar = alle.length - st.length;
  const erst = st.filter((s) => s.version === 1 && s.eingang && s.verzug >= 0);
  const korrigiert = st.filter((s) => s.version > 1).length;
  const offen = st.filter((s) => !s.eingang).length;
  const med = median(erst.map((s) => s.verzug));
  const hs = horizonte.map(ganz).map((h) => {
    const bewertbar = st.filter((s) => s.version === 1 && tage(s.tag, heute) >= h && !(s.eingang && s.verzug < 0));
    const drin = bewertbar.filter((s) => s.eingang && s.verzug <= h).length;
    return { horizont: h, bewertbar: bewertbar.length, drin,
      text: bewertbar.length ? `Innerhalb ${tageText(h)}: ${drin} von ${bewertbar.length} (${prozent(drin, bewertbar.length)})` : `Innerhalb ${tageText(h)}: nicht messbar` };
  });
  const wochen = [...new Set(st.map((s) => s.leistungswoche))];
  return {
    gelesen: true, stuecke: st.length, unlesbar, offen, korrigiert, median: med, wochen,
    text: med == null ? "Rücklauf der Leistungsnachweise: nicht messbar (keine erste Einreichung gelesen)"
      : `Rücklauf der Leistungsnachweise: Median ${tageText(med)} nach der Leistung (erste Einreichung, n = ${erst.length})`,
    offenText: `${offen} ohne Eingang`, korrigiertText: korrigiert ? `${korrigiert} nach Korrektur erneut eingereicht (Datum der letzten Einreichung, nicht im Median)` : null,
    horizonte: hs, schreibt: false,
  };
}

const FEHLT = new Set(["42883", "PGRST202"]);
/** La lecture (clé AUS : aucun appel). `rpc` injecté ; refus / absence → { fehler, code, text }. */
export async function lnRuecklaufLesen(rpc, { karte = schalterAn, seit = null } = {}) {
  if (!lnRuecklaufAn(karte)) return { fehler: true, code: "aus", text: "nicht gelesen" };
  if (typeof rpc !== "function") return { fehler: true, code: "", text: "nicht gelesen" };
  try {
    const d = await rpc("v2_ln_ruecklauf_lesen", seit ? { p_seit: seit } : {});
    if (d && Array.isArray(d.zeilen)) return d;
    const code = String((d && d.code) || "");
    return { fehler: true, code, text: code === "55000" ? "Der LN-Rücklauf ist am Server aus." : FEHLT.has(code) ? "Die Lesefunktion fehlt am Server (Migration nicht gesetzt): nicht gelesen." : "nicht gelesen" };
  } catch (e) {
    const code = String((e && e.code) || "");
    return { fehler: true, code, text: code === "55000" ? "Der LN-Rücklauf ist am Server aus." : FEHLT.has(code) ? "Die Lesefunktion fehlt am Server (Migration nicht gesetzt): nicht gelesen." : "nicht gelesen" };
  }
}
