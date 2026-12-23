// ============================================================
//  CONCEPT MANQUE n°282 (14.12.2026, audit AUTO-LN) — la source de la règle « ln_zeitbefund_offen » et le raccord à
//  l'objectif de la boucle LN. Pur : ni React, ni réseau (useC2Quellen lit, ici on juge).
//
//  LE FAIT : une Schicht d'une semaine ÉCOULÉE (au plus `wochen` semaines en arrière), planifiée et bestätigt, dont
//  · le LN du jour n'est pas encore belegt (akzeptiert / unterschrieben / abgeleitet — la même liste que la Kette der
//    Stunde, kettePremium/wahrheit.js) : le LN est encore à faire ou à envoyer ;
//  · le Zeitbefund porte des Ist-Zeiten ERFASST (von et bis) dont la marque n'est pas « ok » (st, sinon abgleich — la
//    même marque que le maillon 6 « freigegeben », wahrheit.js#freigabeStufe) : un écart plan / Ist non tranché.
//  Un fait par Baustelle et par semaine (cinq jours sur un chantier = UN LN à retenir, pas cinq).
//
//  RIEN DE LA PAIE : de `state:ist`, la lecture ne garde QUE « erfasst » et « ok » par Schicht (zeitbefundStatusAus),
//  aucune heure, aucun montant. Pas encore lue : `undefined` (la règle se tait). Lecture refusée ou tombée : `null` — la
//  règle dit « nicht gemessen », jamais un silence (DOK, 14.12 : un profil LN qui ne lit pas le Zeitbefund doit le voir).
// ============================================================
import { geplanteSchicht } from "../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";   // VITESSE 23.12 (Z4) : une semaine inchangée ne se redéplie plus (cache du 03.11, copie par lecteur)
import { dayDate, isoDay } from "../../lib/dates.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
export { ZEITBEFUND_LN_SCHALTER, ZEITBEFUND_LN_REGEL, zeitbefundLnAn } from "./zeitbefundLnRegel1214.js";

const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
const txt = (v) => (v == null ? "" : String(v)).trim();
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** `state:ist` réduit au statut : { [Einsatz-id]: { ok } } pour les seules Schichten aux Ist-Zeiten erfasst. Rien d'autre. */
export function zeitbefundStatusAus(ist) {
  if (!objekt(ist)) return null;
  const out = {};
  for (const [k, v] of Object.entries(ist)) {
    if (!objekt(v) || !txt(v.von) || !txt(v.bis)) continue;
    out[k] = { ok: txt(v.st != null ? v.st : v.abgleich) === "ok" };
  }
  return out;
}

/** Le lundi ISO d'une semaine du plan, ou "". */
function montagIso(week) {
  const d = week && week.monday ? dayDate(week.monday, 0) : null;
  return d ? isoDay(d) : "";
}
function plusTage(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}

/**
 * La source « lnZeitbefundOffen ».
 * @param weeks   les semaines du plan chargées (data.weeks)
 * @param status  zeitbefundStatusAus(state:ist) ; undefined = pas lu ; null = refusé/tombé
 * @param ln      state:ln ; undefined = pas lu ; null = refusé/tombé
 * @param heute   jour de Berlin (ISO)
 * @returns undefined (pas lu : se tait) | null (refusé / tombé : « nicht gemessen ») | Array<{ id, baustelle, tag, grund }>
 */
export function lnZeitbefundOffenQuelle({ weeks = null, status, ln, heute = "", wochen = 4 } = {}) {
  if (status === undefined || ln === undefined || !Array.isArray(weeks) || !/^\d{4}-\d{2}-\d{2}$/.test(heute)) return undefined;
  if (status === null || ln === null) return null;   // refusé ou tombé : « nicht gemessen » (DOK 14.12), jamais un silence
  const lnObj = objekt(ln) ? ln : {};
  const frueheste = plusTage(heute, -7 * Math.max(1, wochen) - 6);
  const je = new Map();
  for (const week of weeks) {
    if (!week || !Array.isArray(week.blocks)) continue;
    const mo = montagIso(week);
    if (!mo || plusTage(mo, 6) >= heute || mo < frueheste) continue;   // seulement les semaines écoulées de la fenêtre
    for (const e of weekEinsaetze(week)) {
      if (!e || !geplanteSchicht(e) || e.unbestaetigt || istKeinName(e.name)) continue;
      const lnRec = lnObj[`${week.tag}|${e.block}|${e.tag}`];
      if (objekt(lnRec) && LN_BELEGT.has(txt(lnRec.st))) continue;
      const s = status[e.id];
      if (!s || s.ok) continue;
      const bst = txt(e.baustelle) || "—";
      const k = `${week.tag}|${bst}`;
      const x = je.get(k) || { id: `zb-ln:${k}`, baustelle: bst, tag: mo, n: 0 };
      x.n += 1; je.set(k, x);
    }
  }
  return [...je.values()]
    .sort((a, b) => a.tag.localeCompare(b.tag) || a.baustelle.localeCompare(b.baustelle, "de"))
    .map((x) => ({ id: x.id, baustelle: x.baustelle, tag: x.tag,
      grund: `Zeitbefund offen · Woche ab ${x.tag.slice(8, 10)}.${x.tag.slice(5, 7)}. · ${x.n} ${x.n === 1 ? "Schicht" : "Schichten"} · ${x.baustelle}` }));
}
