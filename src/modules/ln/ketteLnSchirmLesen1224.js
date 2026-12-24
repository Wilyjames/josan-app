// ============================================================
//  JUMEAU-3 · 24.12.2026 — « NACHGEWIESEN » DIT CE QUE DIT L'ÉCRAN LN, AUSSI DANS LA « KETTE DER STUNDE ».
//  Même clé que K2 : `fix:kette_ln_schirm_1223` (AUS : les semaines lues, telles quelles). Aucune nouvelle clé.
//
//  LE DÉFAUT : K2 (23.12) a rendu la règle de l'écran LN à la chaîne du Leitstand (leitstand/laden.js). La « Kette der Stunde » des Ziele
//  (stundenKetteLaden.js) lisait encore l'état brut : un LN accepté écrit `geprueft`, qu'elle ne connaît pas. Le maillon 5 restait
//  « noch nicht erfasst » alors que le module LN montre les Nachweise « geprüft ».
//  LA RÈGLE : une seule, celle de l'écran LN (wochenMitLnSchirm), avec ses trois lectures : LN, Stammdaten, Dokumente.
//  Une des deux dernières tombée : sans elle (comme le Leitstand). Rien n'est écrit.
// ============================================================
import { ketteLnSchirmAn, wochenMitLnSchirm } from "./ketteLnSchirm1223.js";

const still = (p) => Promise.resolve(p).catch(() => null);
async function dokumenteLesen() {
  const [{ queryClient }, { dokumenteListeAbfrage }] = await Promise.all([import("../../data/queryClient.js"), import("../../lib/dokument/listenLeser.js")]);
  return queryClient.fetchQuery(dokumenteListeAbfrage());
}

/** Les semaines avec la croix LN de l'écran LN. `lesen` : { sGet, dokumente } pour les bancs. */
export async function wochenWieLnSchirm(weeks, lnState, lesen = {}) {
  if (!ketteLnSchirmAn() || !Array.isArray(weeks) || !lnState || typeof lnState !== "object") return weeks;
  const sGet = lesen.sGet || (await import("../../lib/storage.js")).sGet;
  const [stamm, dokumente] = await Promise.all([still(sGet("app:stammdaten", null)), still((lesen.dokumente || dokumenteLesen)())]);
  return wochenMitLnSchirm(weeks, lnState, stamm, Array.isArray(dokumente) ? dokumente : null);
}
