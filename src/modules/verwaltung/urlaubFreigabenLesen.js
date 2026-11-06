// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 5 (M1, relecture du tour 4) — LIRE LES
//  urlaubFreigaben EN DISANT SI LA LECTURE A EU LIEU.
//
//  `sGet` ne lève jamais (lib/storage.js) : hors ligne, sur un 401 ou une
//  lecture tombée, il rend le miroir ou le repli — `{}` après `norm`. Un `{}`
//  « lu » et un `{}` « pas lu » se ressemblaient : un Urlaub genehmigt dont la
//  Freigabe réelle est « abgelehnt » (l'homme travaille) écartait alors cet
//  homme du plan, sans un mot. La lecture tombée, `sGet` la signale au registre
//  `lib/leseFehler.js` ; on l'y interroge juste après.
//
//  Rend { stand: "gelesen" | "fehler", freigaben } — `freigaben` vaut `null`
//  sur « fehler » : le plan ne sait pas, il n'écarte personne pour un Urlaub
//  (planAusschluss, doctrine du client), et la ligne dit « Prüfung nicht
//  möglich ». Fichier NEUF : verwaltung/repository.js est cité par numéro de
//  ligne.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { leseFehlerFuer, leseFehlerMelden } from "../../lib/leseFehler.js";
import { sitzungTotSchonGemeldet } from "../../lib/sitzung-tot.js";

export const VERWALTUNG_SCHLUESSEL = "state:verwaltung";

//  Tour 6 (m-401) : sur une session morte (401, JWT expiré), `sGet` appelle
//  `sitzungTotMelden` et PAS `leseFehlerMelden` (storage.js) — l'écran disait
//  « gelesen » sur une lecture qui n'a pas eu lieu. Une lecture réussie remet le
//  garde à zéro (`sitzungWiederDa`) : s'il est encore levé APRÈS notre lecture,
//  elle n'a pas eu lieu. On l'inscrit alors au registre leseFehler pour CETTE
//  clé seulement, ici — `sGet` et ses autres appelants ne changent pas.
export async function urlaubFreigabenLesen({ lesen = sGet, fehler = leseFehlerFuer,
  sitzungTot = sitzungTotSchonGemeldet, melden = leseFehlerMelden } = {}) {
  let roh;
  try { roh = await lesen(VERWALTUNG_SCHLUESSEL, null); }
  catch { return { stand: "fehler", freigaben: null }; }
  if (sitzungTot()) {
    try { melden(VERWALTUNG_SCHLUESSEL, { status: 401, message: "Sitzung abgelaufen" }); } catch { /* le registre ne casse pas la lecture */ }
    return { stand: "fehler", freigaben: null };
  }
  if (fehler(VERWALTUNG_SCHLUESSEL)) return { stand: "fehler", freigaben: null };
  const f = roh && typeof roh === "object" ? roh.urlaubFreigaben : null;
  return { stand: "gelesen", freigaben: f && typeof f === "object" ? f : {} };
}

/** Ce que l'écran en montre : `urlaubFreigaben` (undefined tant que rien n'est
 *  SÛR — pas encore lu, ou lecture tombée) et l'état de la lecture. Pur : le
 *  hook (useVerwaltung) et le banc le jouent tel quel. */
export function freigabenSicht({ data = undefined, isError = false } = {}) {
  if (data && data.stand === "gelesen") return { urlaubFreigaben: data.freigaben || {}, urlaubFreigabenStand: "gelesen" };
  if ((data && data.stand === "fehler") || isError) return { urlaubFreigaben: undefined, urlaubFreigabenStand: "fehler" };
  return { urlaubFreigaben: undefined, urlaubFreigabenStand: "laedt" };
}
