// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (11.12.2026) — la LECTURE pour les écrans (clé `projekte:ln_stand_massgeblich_1211`).
//  AUS : la requête n'est même pas ouverte (`enabled: false`), les hooks rendent null, chaque écran reste celui d'hier.
//  AN : state:dokumente (sGetStand : une lecture tombée sans miroir est une ERREUR, jamais « aucun LN ») et le journal
//  ln-mail (ln_mail_versand « gesendet » + ln_mail_versand_ln) ; un journal illisible (droits, réseau) n'arrête rien : les
//  signaux du document (Verlauf `ln_mail_versendet`, zustand « gesendet ») restent, et `versandGelesen: false` le dit.
//  Rien n'est écrit. Le calcul reste dans lnStandMassgeblich.js (pur).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGetStand } from "../../lib/storage.js";
import { lnStandMassgeblichAn, lnStandProjekt, massgeblicheLn, projektIstLnStand } from "./lnStandMassgeblich.js";
import { mitIstKorrektur } from "./logic.js";

export const LN_STAND_QK = ["projekte", "ln-stand-1211"];

let VERSAND_ERSATZ = null;
/** Banc seulement : remplace la lecture du journal ln-mail (null rend la main). */
export function lnStandVersandErsetzen(fn) { VERSAND_ERSATZ = typeof fn === "function" ? fn : null; }

async function versandLesen() {
  if (VERSAND_ERSATZ) return VERSAND_ERSATZ();
  const { supabase: s } = await import("../../supabase.js");
  const [v, l] = await Promise.all([
    s.from("ln_mail_versand").select("id,status,gesendet_am,angelegt_am").eq("status", "gesendet").order("id", { ascending: false }).limit(2000),
    s.from("ln_mail_versand_ln").select("versand_id,dok_id,version").order("versand_id", { ascending: false }).limit(5000),
  ]);
  if (v.error) throw v.error;
  if (l.error) throw l.error;
  return { versand: v.data || [], versandLn: l.data || [] };
}

/** La lecture (exportée pour les bancs). → { dokumente, versand, versandLn, versandGelesen, gefallen } */
export async function lnStandLesen() {
  const { wert, gefallen } = await sGetStand("state:dokumente", []);
  if (gefallen && !(Array.isArray(wert) && wert.length)) throw new Error("state:dokumente nicht gelesen (" + gefallen + ")");
  let versand = [], versandLn = [], versandGelesen = true;
  try { ({ versand, versandLn } = await versandLesen()); } catch { versandGelesen = false; }
  return { dokumente: Array.isArray(wert) ? wert : [], versand, versandLn, versandGelesen, gefallen: gefallen || null };
}

/** Les données (une lecture pour tout l'écran). `aktiv` : l'appelant dit s'il y a au moins un projet visé. AUS : null. */
export function useLnStandDaten(aktiv = true) {
  const an = lnStandMassgeblichAn() && !!aktiv;
  const q = useQuery({ queryKey: LN_STAND_QK, enabled: an, staleTime: 30000, queryFn: lnStandLesen });
  return an && q.data ? q.data : null;
}

// mémoïsé par identité (données de la requête, projet) : un second rendu ne recalcule rien
const MEMO = new WeakMap();
/** Les LN qui font foi pour UN projet (null : clé AUS, projet non visé, ou données pas encore lues). */
export function lnStandFuer(projekt, daten) {
  if (!daten || !lnStandProjekt(projekt)) return null;
  let m = MEMO.get(daten); if (!m) { m = new WeakMap(); MEMO.set(daten, m); }
  if (m.has(projekt)) return m.get(projekt);
  const r = massgeblicheLn(projekt, daten); m.set(projekt, r); return r;
}

/** Le hook d'un écran de projet : les relevés de CE projet, ou null. */
export function useLnStand(projekt) {
  const daten = useLnStandDaten(lnStandProjekt(projekt));
  return useMemo(() => lnStandFuer(projekt, daten), [projekt, daten]);
}

/** Pour la requête des projets (ProjekteBereich, sans hook neuf) : la lecture, ou null si elle tombe (l'Ist reste celui du plan). */
export async function lnStandLesenSicher() { try { return await lnStandLesen(); } catch { return null; } }

/** L'Ist du DÉTAIL : `planIst` (projektIst) tel quel sous AUS / sans LN envoyé ; sinon l'Ist où les LN envoyés font foi. */
export function lnIst(planIst, daten, { weeks, projekt, katalogKunde = {}, heute = null } = {}) {
  if (!planIst || !daten || !lnStandMassgeblichAn()) return planIst;
  const records = lnStandFuer(projekt, daten);
  if (!records || !records.length) return planIst;
  return projektIstLnStand({ weeks, projekt, katalogKunde, heute, records, planIst });
}

const LISTE = new WeakMap();   // daten -> WeakMap(projekt -> { weeks, katalog, heute, ist })
/** L'Ist (corrigé, n°109) d'une CARTE de la liste : `gemerkt` (projektIstGemerkt) tel quel sous AUS / sans LN envoyé. */
export function lnIstListe(gemerkt, daten, { weeks, projekt, katalogKunde = {}, heute = null } = {}) {
  if (!daten || !lnStandMassgeblichAn()) return gemerkt;
  const records = lnStandFuer(projekt, daten);
  if (!records || !records.length) return gemerkt;
  let m = LISTE.get(daten); if (!m) { m = new WeakMap(); LISTE.set(daten, m); }
  const da = m.get(projekt);
  if (da && da.weeks === weeks && da.katalog === katalogKunde && da.heute === heute) return da.ist;
  const ist = mitIstKorrektur(projektIstLnStand({ weeks, projekt, katalogKunde, heute, records }), projekt, katalogKunde);
  m.set(projekt, { weeks, katalog: katalogKunde, heute, ist });
  return ist;
}
