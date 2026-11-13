// ============================================================
//  WORTLAUT 525 ② ③ (09.10.2026) — LA COQUE COMMUNE DU POSTFACH.
//  « il doit egalement avoir un lohnpostfach , un unterkunftpoßfach , bref
//  chaque profil doit avoir un postfach » (Wilfrid, CEO). Concept :
//  docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md §3 (une seule coque,
//  déclinée par domaine ; un domaine DÉCLARE ses sources, il n'écrit pas
//  d'écran de boîte).
//
//  M2.reste-non-fait, 12.11.2026. PUR : ni horloge, ni magasin, ni réseau.
//   §3.1 une source rend { ok, eintraege, grund } ; `ok: false` = « je n'ai
//        pas pu regarder », jamais « il n'y a rien » — aucun zéro inventé ;
//   §3.2 une entrée porte domaene, art, titel, objekt, zeitraum, stand,
//        herkunft, geste, datum (et frist pour l'urgence) ;
//   §3.3 trois lectures : Zu erledigen (trié par urgence), Nach Zeitraum
//        (Monat), Abdeckung (seulement si le domaine en a une) ;
//   §3.4 l'état appartient à l'objet ; le Postfach le lit, ne l'écrit pas.
// ============================================================

import { berlinTag } from "../../lib/dates.js";

export const POSTFACH_STAND = Object.freeze({ NEU: "neu", IN_ARBEIT: "in_arbeit", ERLEDIGT: "erledigt" });
export const DRINGLICHKEIT = Object.freeze({ UEBERFAELLIG: "ueberfaellig", HEUTE: "heute", WOCHE: "diese_woche", SPAETER: "spaeter", OHNE: "ohne_frist" });
export const DRINGLICHKEIT_WORT = Object.freeze({
  ueberfaellig: "überfällig", heute: "heute", diese_woche: "diese Woche", spaeter: "später", ohne_frist: "ohne Frist",
});
const RANG = { ueberfaellig: 0, heute: 1, diese_woche: 2, spaeter: 3, ohne_frist: 4 };

const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x || "")) ? String(x).slice(0, 10) : null);
// FAUTE-A2-partiels-15 (audit 13.11) : un horodatage (« …T…Z ») se range au jour de BERLIN, comme toute la maison
// (dates.js berlinTag) ; un dépôt du 01.11 à 00:30 à Berlin n'est pas d'octobre. Une date seule reste telle quelle.
const ortsTag = (x) => (/^\d{4}-\d{2}-\d{2}T/.test(String(x || "")) ? (berlinTag(String(x)) || tag(x)) : tag(x));
const plusTage = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Une source qui a répondu. */
export const quelleOk = (id, eintraege = []) => ({ id, ok: true, eintraege: Array.isArray(eintraege) ? eintraege : [], grund: null });
/** Une source qui n'a pas pu regarder : elle le DIT (§3.1). */
export const quelleStumm = (id, grund) => ({ id, ok: false, eintraege: [], grund: String(grund || "nicht geladen") });

/** L'urgence d'une entrée, depuis sa Frist (ISO) et aujourd'hui (ISO). */
export function dringlichkeit(frist, heuteIso) {
  const f = tag(frist), h = tag(heuteIso);
  if (!f || !h) return DRINGLICHKEIT.OHNE;
  if (f < h) return DRINGLICHKEIT.UEBERFAELLIG;
  if (f === h) return DRINGLICHKEIT.HEUTE;
  if (f <= plusTage(h, 6)) return DRINGLICHKEIT.WOCHE;
  return DRINGLICHKEIT.SPAETER;
}

/** Une entrée bien formée (§3.2) ; ce qui manque reste vide, jamais inventé. */
export function eintrag(x = {}) {
  return {
    id: String(x.id || ""), domaene: x.domaene || null, art: x.art || null, titel: String(x.titel || ""),
    objekt: x.objekt || null, zeitraum: x.zeitraum || null, stand: x.stand || POSTFACH_STAND.NEU,
    herkunft: x.herkunft || null, geste: x.geste || null, datum: x.datum || null, frist: x.frist || null,
  };
}

/**
 *  La boîte : les sources réunies.
 *  @returns {{ zuErledigen, nachZeitraum: [{ monat, eintraege, n }], stumm: [{ id, grund }],
 *              n: number|null }}  — `n` (le compteur « zu erledigen ») vaut
 *  null dès qu'une source est muette : un compte partiel ne se montre pas comme un tout.
 */
export function postfach(quellen = [], { heuteIso = "" } = {}) {
  const alle = [];
  const stumm = [];
  for (const q of quellen || []) {
    if (!q) continue;
    if (!q.ok) { stumm.push({ id: q.id, grund: q.grund }); continue; }
    for (const e of q.eintraege || []) alle.push(eintrag(e));
  }
  const offen = alle.filter((e) => e.stand !== POSTFACH_STAND.ERLEDIGT)
    .map((e) => ({ ...e, dringlichkeit: dringlichkeit(e.frist, heuteIso) }))
    .sort((a, b) => (RANG[a.dringlichkeit] - RANG[b.dringlichkeit])
      || String(a.frist || "9999").localeCompare(String(b.frist || "9999"))
      || String(b.datum || "").localeCompare(String(a.datum || "")));
  const jeMonat = new Map();
  for (const e of alle) {
    const m = (ortsTag(e.datum) || "").slice(0, 7) || "ohne Datum";
    if (!jeMonat.has(m)) jeMonat.set(m, []);
    jeMonat.get(m).push(e);
  }
  const nachZeitraum = [...jeMonat.entries()]
    .sort((a, b) => (a[0] === "ohne Datum") - (b[0] === "ohne Datum") || b[0].localeCompare(a[0]))
    .map(([monat, eintraege]) => ({ monat, eintraege, n: eintraege.length }));
  return { zuErledigen: offen, nachZeitraum, stumm, n: stumm.length ? null : offen.length };
}
