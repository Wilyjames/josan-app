// ============================================================
//  Z5 · 23.12.2026 — LE WOCHENPLAN LIT « KANN NICHT » (clé planung:absage_im_plan_1223, AUS). Constat C2-UEBUNG, O2.
//  « Kann nicht » au téléphone écrit un message et sonne ; la confirmation d'avant reste dans conf2. L'Einsatzleitung qui
//  remplaçait la personne lisait donc « … hat diese Schicht bestätigt. Trotzdem ändern? », et la case n'en disait rien.
//  AN : la carte de la semaine (nom rouge, ✋, « 2/3 » au lieu de « ✓ 3/3 ») et la case ouverte (« kann nicht 06:24 ») le montrent ; et cette confirmation dépassée ne retient plus le remplacement.
//  Même juge que le téléphone (`absageOffen`) : « Ich kann doch kommen » ou une confirmation plus récente l'annule.
//  Rien n'est écrit, personne n'est retiré du plan. Messages non lus par ce profil : rien, comme hier.
//  Fiche : docs/schalter/planung-absage-im-plan-1223.md
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { clean, gleicherName } from "../format.js";
import { effektiveZelle } from "../schichtKern.js";
import { dayDate, dateLabel } from "../dates.js";
import { absageOffen, DOCH_KOPF } from "../../modules/maHeute/tagesStand.js";

export const ABSAGE_IM_PLAN = "planung:absage_im_plan_1223";
export const absageImPlanAn = () => { try { return schalterAn(ABSAGE_IM_PLAN) === true; } catch { return false; } };

const NIE = Object.assign(() => null, { gibt: false, zelle: () => null, statusMap: null });
/** Le jour comme le message l'écrit : « 23.12.26 » ou « 23.12.2026 » (deux réglages de la maison). */
const tagTexte = (dd) => { const t = dateLabel(dd), m = /^(\d{2}\.\d{2}\.)(\d{4}|\d{2})$/.exec(t); return m ? [m[1] + m[2].slice(-2), `${m[1]}${dd.getFullYear()}`] : t ? [t] : []; };

/** `(person, bi, d, pi)` → le message d'Absage encore valable pour cette case, ou null. `maIdVon(name)` : pour une case sans identifiant. */
export function absagePruefer({ msgs = null, week = null, statusMap = null, maIdVon = null, immer = false } = {}) {   // `immer` : le bouton du Zwilling (24.12), qui montre déjà cette Absage, clé ou pas
  if ((!immer && !absageImPlanAn()) || !Array.isArray(msgs) || !week) return NIE;
  const l = msgs.filter((m) => m && m.from === "ma" && (String(m.text || "").startsWith("✋ ABSAGE · ") || String(m.text || "").startsWith(DOCH_KOPF)));
  if (!l.length) return NIE;
  const pruefe = (person, bi, d, pi) => {
    const b = week.blocks && week.blocks[bi], dd = dayDate(week.monday, d); if (!b || !dd || !person || !clean(person.name)) return null;
    const maId = clean(person.maId) || clean(maIdVon && maIdVon(person.name)), baustelle = clean(b.titles && (b.titles[d] || b.titles.find(Boolean)));
    const bst = statusMap && typeof statusMap.get === "function" ? statusMap.get(`${week.tag}_${bi}_${d}_${pi}`) || null : null;
    for (const tagText of tagTexte(dd)) { const m = absageOffen({ msgs: l, maId, baustelle, tagText, bst }); if (m) return m; }
    return null;
  };
  // La carte de la semaine ne tient que (bi, d, pi) : la personne est celle qui compte dans la case (abgerechnet avant gemeldet).
  const zelle = (bi, d, pi) => {
    const p = (((week.blocks || [])[bi] || {}).pers || [])[pi], z = effektiveZelle(p && p.perDay && p.perDay[d]);
    return z.name ? pruefe({ name: z.name, maId: z.maId }, bi, d, pi) : null;
  };
  // Pour les comptes (« 12/15 Leute bestätigt », les heures) : la même carte des réponses, où une Absage n'est plus une confirmation.
  let karte = null;
  if (statusMap && typeof statusMap.forEach === "function") {
    karte = new Map(statusMap);
    (week.blocks || []).forEach((b, bi) => ((b && b.pers) || []).forEach((p, pi) => ((p && p.perDay) || []).forEach((_, d) => {
      const id = `${week.tag}_${bi}_${d}_${pi}`, s = karte.get(id); if (s && s.st === "bestaetigt" && zelle(bi, d, pi)) karte.set(id, { ...s, st: "abgesagt" });
    })));
  }
  return Object.assign(pruefe, { gibt: true, zelle, statusMap: karte });
}

/** 24.12.2026 · DIE EINE KARTE DER ANTWORTEN, DIE GILT (Bestätigungen, Lage, Tagesübersicht) : ein « Ja », dem die Person danach abgesagt hat, ist ein Nein.
 *  Der Grund steht nur in der Nachricht (er kann die Gesundheit betreffen). Ohne Absage, ohne gelesene Nachrichten, Schalter aus : dieselbe Karte. */
export function geltendeAntworten({ week, statusMap, msgs, mitarbeiter = null }) {
  const leute = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const maIdVon = (n) => { const l = leute.filter((m) => m && gleicherName(m.name, n)); return l.length === 1 ? l[0].id : null; };   // zwei gleiche Namen : nicht raten
  const p = absagePruefer({ msgs, week, statusMap, maIdVon });
  if (!p.statusMap) return statusMap;
  let neu = null;
  for (const [id, s] of p.statusMap) if (s && s.st === "abgesagt") (neu = neu || new Map(statusMap)).set(id, { ...s, st: "abgelehnt", grund: null, stellvertretend: false, absageGemeldet: true });
  return neu || statusMap;
}
