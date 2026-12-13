// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 341 : après l'envoi du plan, le Projektmanager voit, par Baustelle, les heures
//  planifiées de la semaine À CÔTÉ du Rest LV mesuré (décision Z1, 13.12). Clé zwilling:q5_t7_1213 (AUS : rien ne part).
//
//  Ce qui n'existe PAS dans l'app : la correspondance Schicht/fonction → position LV. Rien n'est donc converti en
//  positions ni « recalculé » dans l'enveloppe : on pose deux chiffres mesurés côte à côte —
//    · geplant : les heures des Schichten planifiées de la semaine sur cette Baustelle (mesure du Leitstand, ketteVoll) ;
//    · LV-Rest : le reste mesuré des positions EN HEURES (einheit « h ») des projets qui portent cette Baustelle
//      (consommation N3 : LN versendet + Nachträge accordés, lvVerbrauch1213.losVerbrauch) — sans montant.
//  Sans projet, ou sans position en heures : c'est dit, pas inventé. Ni nom de personne, ni montant.
//  Une cloche par Baustelle et par semaine (id stable : un nouvel envoi la met à jour, il ne la duplique pas).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";
import { ketteVoll } from "../leitstand/kette.js";
import { losVerbrauch } from "../../projekte/lvVerbrauch1213.js";
import { Q5_T7_SCHALTER } from "./tempo.js";

export const PLAN_LV_TYP = "plan_lv";
export const PLAN_LV_PRAEFIX = "plan-lv:";
const R1 = (x) => Math.round((+x || 0) * 10) / 10;
const deH = (h) => `${R1(h).toFixed(1).replace(".", ",").replace(/,0$/, "")} h`;
const txt = (x) => String(x == null ? "" : x).trim();
const istStunde = (e) => /^(h|std\.?|stunden?)$/i.test(txt(e));
export const planLvAn = () => { try { return schalterAn(Q5_T7_SCHALTER) === true; } catch { return false; } };

/** Le Rest LV mesuré en heures d'une Baustelle : { rest_h, positionen, projekte } ou null (aucun projet ne la porte). */
export function lvRestStunden(baustelle, projekte = [], { nachtraege = [] } = {}) {
  const b = txt(baustelle);
  const ps = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.geloescht && !p.archiviert
    && Array.isArray(p.baustellen) && p.baustellen.some((x) => txt(x) === b));
  if (!b || !ps.length) return null;
  let rest = 0, n = 0;
  for (const p of ps) for (const los of Array.isArray(p.lose) ? p.lose : []) {
    const einheit = new Map((los && los.positionen ? los.positionen : []).filter(Boolean).map((x) => [txt(x.nr).replace(/\.+$/, ""), x.einheit]));
    for (const v of losVerbrauch(los, { nachtraege })) if (istStunde(einheit.get(v.nr))) { rest += Number(v.rest) || 0; n += 1; }
  }
  return { rest_h: n ? R1(rest) : null, positionen: n, projekte: ps.length };
}

/** Les cloches d'un envoi : une par Baustelle planifiée de la semaine. */
export function planLvSignale(week, { projekte = [], nachtraege = [] } = {}) {
  if (!week || !week.tag) return [];
  const { einsaetze } = ketteVoll([week], { projekte });
  const jeB = new Map();
  for (const e of einsaetze || []) if (e && e.geplant && Number(e.stunden) > 0 && txt(e.baustelle) && txt(e.baustelle) !== "—") jeB.set(txt(e.baustelle), (jeB.get(txt(e.baustelle)) || 0) + Number(e.stunden));
  return [...jeB.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([baustelle, h]) => {
    const lv = lvRestStunden(baustelle, projekte, { nachtraege });
    const geplant = R1(h);
    const restText = !lv ? "kein Projekt mit dieser Baustelle" : lv.rest_h == null ? "keine LV-Position in Stunden" : `LV-Rest ${deH(lv.rest_h)} (Positionen in Stunden)`;
    const knapp = !!(lv && lv.rest_h != null && geplant > lv.rest_h);
    return {
      an: "dispo:projektmanager", typ: PLAN_LV_TYP, prioritaet: knapp ? "wichtig" : "info",
      id: `${PLAN_LV_PRAEFIX}${week.tag}:${kurzHash(baustelle)}`,
      titel: knapp ? "Plan gesendet · geplant mehr als der LV-Rest" : "Plan gesendet · geplante Stunden und LV-Rest",
      text: `${baustelle} · ${week.tag} · geplant ${deH(geplant)} · ${restText}`,
      ziel: { view: "projekte" },
      daten: { baustelle_ref: kurzHash(baustelle), geplant_h: geplant, lv_rest_h: lv ? lv.rest_h : null },
    };
  });
}

/** Après un envoi réussi (PlanSendenKnopf → planGesendetMelden) : AUS → rien ; AN → les cloches partent. Jamais bloquant. */
export async function planLvMelden(week, { lesen = null, senden = null } = {}) {
  if (!planLvAn()) return null;
  try {
    const d = lesen ? await lesen() : await (await import("../../projekte/lvCockpit.js")).lvCockpitLesen();
    const liste = planLvSignale(week, { projekte: d && d.projekte, nachtraege: d && d.nachtraege });
    if (!liste.length) return [];
    if (senden) await senden(liste);
    else await (await import("../../notifications/repository.js")).notificationsRepository.sendeAlle(liste);
    return liste;
  } catch { return null; }   // le signal n'empêche jamais l'envoi du plan
}
