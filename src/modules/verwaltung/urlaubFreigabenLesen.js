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
import { sitzungTotSchonGemeldet, sitzungTotMeldungen } from "../../lib/sitzung-tot.js";

export const VERWALTUNG_SCHLUESSEL = "state:verwaltung";

//  Tour 6 (m-401) : sur une session morte (401, JWT expiré), `sGet` appelle
//  `sitzungTotMelden` et PAS `leseFehlerMelden` (storage.js) — l'écran disait
//  « gelesen » sur une lecture qui n'a pas eu lieu.
//  Tour 7 (m2) : le garde ne suffit pas — pendant la fenêtre de grâce de 5 s
//  (sitzung-tot.js, `sperreBis`), `sitzungTotMelden` ne le lève pas. On compte
//  donc aussi les SIGNALEMENTS (`sitzungTotMeldungen`, qui avance à chaque 401,
//  grâce comprise) : un signalement pendant notre lecture = lecture tombée.
//  La lecture tombée s'inscrit au registre leseFehler pour CETTE clé seulement,
//  ici — `sGet` et ses autres appelants ne changent pas.
async function lesungMitStand(key, fn, { sitzungTot = sitzungTotSchonGemeldet,
  zaehler = sitzungTotMeldungen, melden = leseFehlerMelden } = {}) {
  const vorher = zaehler();
  const v = await fn();
  const tot = sitzungTot() || zaehler() !== vorher;
  if (tot) { try { melden(key, { status: 401, message: "Sitzung abgelaufen" }); } catch { /* le registre ne casse pas la lecture */ } }
  return { tot, v };
}
/** Lit par `fn` ; rend la valeur telle quelle (aucun appelant ne change), et inscrit `key`
 *  à leseFehler si la session est morte pendant la lecture (m3 : state:antraege, state:conf2). */
export async function sitzungsLesung(key, fn, opts = {}) { return (await lesungMitStand(key, fn, opts)).v; }
export async function urlaubFreigabenLesen({ lesen = sGet, fehler = leseFehlerFuer,
  sitzungTot = sitzungTotSchonGemeldet, zaehler = sitzungTotMeldungen, melden = leseFehlerMelden } = {}) {
  let r;
  try { r = await lesungMitStand(VERWALTUNG_SCHLUESSEL, () => lesen(VERWALTUNG_SCHLUESSEL, null), { sitzungTot, zaehler, melden }); }
  catch { return { stand: "fehler", freigaben: null }; }
  if (r.tot) return { stand: "fehler", freigaben: null };
  const roh = r.v;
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
