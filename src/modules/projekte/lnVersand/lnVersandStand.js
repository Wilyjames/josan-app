// ============================================================
//  M3-LN (08.12.2026) — LE CIRCUIT D'ENVOI VISIBLE : l'état de chaque LN Büro, par KW et par projet
//  (demande de la propriétaire : « où voit-on les LN envoyés ? »). Clé `ln:offenbach_signal_1208` (AUS = l'écran d'hier).
//
//  Pour chaque LN d'un projet « Infrago Büro » (vorlage LNW-* hors LNW-PAPIER, lnProjekt = le projet, ni archivé ni
//  effacé), d'après le journal ln_mail_versand / ln_mail_versand_ln (lisible par lnb, chefin, master — RLS 20261203001200) :
//    gesendet  un envoi « gesendet » le contient (la date du dernier) ;
//    fehler    sa dernière tentative a échoué, aucun envoi réussi ;
//    laeuft    une tentative est en cours ;
//    wartet    jamais parti : « freigegeben » (part au prochain Termin) ou « nicht freigegeben » (la Freigabe manque).
//  PUR : ni React, ni I/O, ni horloge. Aucun nom de personne, aucune adresse.
// ============================================================
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const VERSAND_STAND_SCHALTER = "ln:offenbach_signal_1208";
export function versandStandAn() { try { return schalterAn(VERSAND_STAND_SCHALTER) === true; } catch { return false; } }

let DOKS_ERSATZ = null;
/** Banc / scène seulement : remplace la lecture des documents (null rend la main). */
export function versandStandDokumenteErsetzen(fn) { DOKS_ERSATZ = typeof fn === "function" ? fn : null; }
export async function versandStandDokumente() { return DOKS_ERSATZ ? DOKS_ERSATZ() : dokumentAblage.liste(); }

const txt = (v) => (v == null ? "" : String(v).trim());
const TAG = /^\d{4}-\d{2}-\d{2}/;

/** Le lundi et le numéro ISO de la semaine d'un jour « AAAA-MM-JJ » → { kw: "2026-W51", nr: 51, jahr: 2026, montag }. */
export function isoKw(tag) {
  const t = txt(tag).slice(0, 10);
  if (!TAG.test(t)) return null;
  const d = new Date(`${t}T12:00:00Z`);
  const w = (d.getUTCDay() + 6) % 7;
  const montag = new Date(d); montag.setUTCDate(d.getUTCDate() - w);
  const do_ = new Date(montag); do_.setUTCDate(montag.getUTCDate() + 3);
  const jahr = do_.getUTCFullYear();
  const nr = 1 + Math.floor((do_ - new Date(Date.UTC(jahr, 0, 1, 12))) / 86400000 / 7);
  return { kw: `${jahr}-W${String(nr).padStart(2, "0")}`, nr, jahr, montag: montag.toISOString().slice(0, 10) };
}

/** La dernière décision de Freigabe de la version courante : « freigegeben » ? */
function freigegeben(dok) {
  const v = Number(dok.version) || 1;
  const e = (Array.isArray(dok.entscheidungen) ? dok.entscheidungen : [])
    .filter((x) => x && (x.art === "freigabe" || x.art === "freigabe_zurueckgenommen") && (Number(x.version) || 1) === v);
  return e.length > 0 && e[e.length - 1].art === "freigabe";
}

/**
 * → [{ kw, nr, jahr, montag, projekt, titel, zaehler: { gesendet, fehler, laeuft, wartet }, lns: [{ id, nummer, tag, stand,
 *     freigegeben, am, fehler }] }], trié KW décroissante puis projet. `buero` : les projets Büro ({ id, titel }).
 */
export function versandStand({ versand = [], versandLn = [], dokumente = [], buero = [] } = {}) {
  const projekte = new Map((Array.isArray(buero) ? buero : []).filter((p) => p && txt(p.id)).map((p) => [txt(p.id), txt(p.titel) || txt(p.id)]));
  const vById = new Map((Array.isArray(versand) ? versand : []).map((v) => [v.id, v]));
  const versuche = new Map();
  for (const l of Array.isArray(versandLn) ? versandLn : []) {
    const v = vById.get(l && l.versand_id);
    if (!v) continue;
    const k = txt(l.dok_id);
    if (!versuche.has(k)) versuche.set(k, []);
    versuche.get(k).push(v);
  }
  const gruppen = new Map();
  for (const d of Array.isArray(dokumente) ? dokumente : []) {
    if (!d || typeof d !== "object") continue;
    const vorlage = txt(d.vorlage);
    if (!vorlage.startsWith("LNW-") || vorlage === "LNW-PAPIER" || d.deletedAt || txt(d.zustand) === "archiviert") continue;
    const projekt = txt(d.lnProjekt);
    if (!projekte.has(projekt)) continue;
    const tag = txt(d.zeitraum && d.zeitraum.von).slice(0, 10);
    const kw = isoKw(tag);
    if (!kw) continue;
    const vs = (versuche.get(txt(d.id)) || []).slice().sort((a, b) => (Number(a.id) || 0) - (Number(b.id) || 0));
    const ok = vs.filter((v) => v.status === "gesendet");
    const letzte = vs[vs.length - 1] || null;
    const frei = freigegeben(d);
    const stand = ok.length ? "gesendet" : letzte && letzte.status === "fehler" ? "fehler" : letzte && letzte.status === "laeuft" ? "laeuft" : "wartet";
    const am = ok.length ? (ok[ok.length - 1].gesendet_am || ok[ok.length - 1].angelegt_am || null) : letzte ? (letzte.angelegt_am || null) : null;
    const key = `${kw.kw}|${projekt}`;
    if (!gruppen.has(key)) gruppen.set(key, { ...kw, projekt, titel: projekte.get(projekt), zaehler: { gesendet: 0, fehler: 0, laeuft: 0, wartet: 0 }, lns: [] });
    const g = gruppen.get(key);
    g.zaehler[stand] += 1;
    g.lns.push({ id: txt(d.id), nummer: txt(d.lnNummer) || null, tag, stand, freigegeben: frei, am,
      fehler: stand === "fehler" ? txt(letzte.fehler) || null : null });
  }
  const out = [...gruppen.values()];
  for (const g of out) g.lns.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.id < b.id ? -1 : 1));
  return out.sort((a, b) => (a.kw < b.kw ? 1 : a.kw > b.kw ? -1 : a.titel.localeCompare(b.titel)));
}
