// ============================================================
//  Z1 · N3 « reste Q2 », point 4 (13.12.2026) — PROGNOSE GEGEN IST, la porte réseau (clé n3:q2_reste_1213).
//  Appelé par le Vorausblick APRÈS son calcul, et seulement clé AN (AUS : null, aucun appel, rien d'importé de plus) :
//   ① une fois par jour, la photographie des semaines à venir part par n3_prognose_ist_merken (au mieux : un refus, une
//      panne ne casse jamais l'écran, et on ne réessaie pas dans la journée) ;
//   ② les photographies des semaines passées sont relues (n3_prognose_ist_lesen) ;
//   ③ l'Ist est recalculé du plan comme la prévision (prognoseIst.js, pur) → le tableau « Prognose gegen Ist ».
// ============================================================
import { prognoseIstAn, schnappschuss, prognoseGegenIst, istAbdeckung, istAbwesenheit, PI_ARTEN } from "./prognoseIst.js";
import { abwesenheitPrognose } from "../q2/abwesenheitPrognose.js"; import { nichtAllesGeladen } from "../../../lib/planUngelesen.js";

export const PI_WOCHEN = 6;

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

const gemerkt = new Set();
const MERK_SCHLUESSEL = "n3pi:gemerkt";
export function schonGemerkt(tag) {
  if (gemerkt.has(tag)) return true;
  try { return globalThis.localStorage && globalThis.localStorage.getItem(MERK_SCHLUESSEL) === tag; } catch { return false; }
}
function merkeTag(tag) {
  gemerkt.add(tag);
  try { if (globalThis.localStorage) globalThis.localStorage.setItem(MERK_SCHLUESSEL, tag); } catch { /* navigation privée : la mémoire du module suffit */ }
}
/** Bancs seulement. */
export function _merkerLeeren() { gemerkt.clear(); try { if (globalThis.localStorage) globalThis.localStorage.removeItem(MERK_SCHLUESSEL); } catch { /* rien */ } }

export const berlinTag = (jetzt) => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(jetzt); } catch { return ""; } };

/** La photographie du jour, une fois par jour. null : déjà faite, ou une source manque ; sinon le nombre de lignes neuves. */
export async function prognoseFotoMerken({ q = null, d = null, heute, rpc = echtesRpc } = {}) {
  if (!heute || !d || d.fehler || schonGemerkt(heute) || nichtAllesGeladen()) return null;   // A4 24.12 : la photographie du jour ne se refait pas ; une lecture tombée → elle attend
  merkeTag(heute);
  let abw = d.abwesenheit || null, gespeichert = 0;
  if (!abw) { try { abw = abwesenheitPrognose({ antraege: q && Array.isArray(q.antraege) ? q.antraege : null, weeks: q && Array.isArray(q.weeks) ? q.weeks : null, heute }); } catch { abw = null; } }
  const s = schnappschuss({ abdeckung: d.abdeckung, abwesenheit: abw, heute });
  for (const art of PI_ARTEN) {
    if (!s[art].length) continue;
    try { const r = await rpc("n3_prognose_ist_merken", { p_art: art, p_zeilen: s[art] }); gespeichert += Number(r && r.neu) || 0; } catch { /* au mieux */ }
  }
  return gespeichert;
}

/**
 * @param q        les sources de l'hôte (celles que le Vorausblick vient d'utiliser)
 * @param f        les fabriques du Vorausblick ({ prognose })
 * @param d        le résultat de vorausblickRechnen
 * @returns null (clé AUS) | { fehler:true } | le tableau de prognoseGegenIst (+ `gespeichert` : lignes neuves du jour)
 */
export async function prognoseIstNachziehen({ q = null, f = null, d = null, jetzt = new Date(), rpc = echtesRpc, an = prognoseIstAn } = {}) {
  if (!an()) return null;
  const heute = berlinTag(jetzt), gespeichert = await prognoseFotoMerken({ q, d, heute, rpc });
  let gelesen;
  try { gelesen = await rpc("n3_prognose_ist_lesen", { p_wochen: PI_WOCHEN }); } catch { return { fehler: true }; }
  if (!gelesen || !Array.isArray(gelesen.zeilen)) return { fehler: true };
  const ist = (art, montag) => (art === "abdeckung" ? istAbdeckung(q, f && f.prognose, montag) : istAbwesenheit(q, montag));
  return { ...prognoseGegenIst({ zeilen: gelesen.zeilen, ist, heute: gelesen.heute || heute, wochen: PI_WOCHEN }), gespeichert };
}
