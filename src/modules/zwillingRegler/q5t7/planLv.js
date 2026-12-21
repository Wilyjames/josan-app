// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 341 : après l'envoi du plan, le Projektmanager voit, par Baustelle, les heures
//  planifiées de la semaine À CÔTÉ du Rest LV mesuré (décision Z1, 13.12). Clé zwilling:q5_t7_1213 (AUS : rien ne part).
//
//  DEUX CAS, sans montant ni nom :
//   · PAR POSITION (le recalcul LV) — projet du Nachtrag-Modell dont le LV chiffre des heures par groupe de positions :
//     la correspondance fonction → position EXISTE (table 102 des LN, en données : src/lib/lv/lnAbrufTabelle.js
//     ABRUF_TABELLE ; par code de fonction : src/modules/projekte/sollLvGruppen1212.js LV_GRUPPEN / sollLvGruppen —
//     01.01.0010 = 150 SA, 300 SAS ; 01.02.0010 = 100 SI, 325, 350, 375 ; 250 BAE = la Zulage seule, pas d'heures).
//     Chaque Schicht planifiée de la semaine va à la position de SA fonction (e.funktion, code fnCode) ; pour chaque
//     position : Rest mesuré (lvVerbrauch1213.losVerbrauch : Abrufe/LN + Nachträge), geplant, Rest nach Plan = Rest − geplant.
//     Une fonction sans position dans ce LV est comptée à part (« ohne LV-Position »), jamais devinée.
//   · SINON (projet hors modèle, ou LV sans position-pool en heures) : comme le premier livré — le Rest des positions en
//     heures, à côté des heures planifiées, sans conversion.
//  Sans projet, ou sans position en heures : c'est dit, pas inventé. Une cloche par Baustelle et par semaine (id stable).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";
import { ketteVoll } from "../leitstand/kette.js";
import { losVerbrauch } from "../../projekte/lvVerbrauch1213.js";
import { Q5_T7_SCHALTER } from "./tempo.js";
import { sollLvGruppen } from "../../projekte/sollLvGruppen1212.js";
import { fnCode } from "../../projekte/logic.js";

export const PLAN_LV_TYP = "plan_lv";
export const PLAN_LV_PRAEFIX = "plan-lv:";
const R1 = (x) => Math.round((+x || 0) * 10) / 10;
const deH = (h) => `${R1(h).toFixed(1).replace(".", ",").replace(/,0$/, "")} Std.`;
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

/** Le recalcul par position d'une Baustelle : null si aucun projet du modèle n'a de position-pool en heures.
 *  → { positionen: [{ nr, titel, rest_h, geplant_h, nach_plan_h }], ohne_h } */
export function lvNachPlanJePosition(baustelle, schichten = [], projekte = [], { nachtraege = [] } = {}) {
  const b = txt(baustelle);
  const ps = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.geloescht && !p.archiviert
    && Array.isArray(p.baustellen) && p.baustellen.some((x) => txt(x) === b));
  const lvs = ps.map((p) => ({ p, lv: sollLvGruppen(p) })).filter((x) => x.lv);
  if (!lvs.length) return null;
  const pos = new Map();   // nr → { nr, titel, rest, geplant }
  for (const { p, lv } of lvs) {
    for (const g of lv.gruppen) if (g.art === "pool" && g.nr && !pos.has(g.nr)) pos.set(g.nr, { nr: g.nr, titel: txt(g.titel), rest: 0, geplant: 0, gelesen: false });
    for (const los of Array.isArray(p.lose) ? p.lose : []) for (const v of losVerbrauch(los, { nachtraege })) {
      const z = pos.get(v.nr); if (z) { z.rest += Number(v.rest) || 0; z.gelesen = true; }
    }
  }
  let ohne = 0;
  for (const e of schichten) {
    const code = fnCode(e && e.e ? e.e.funktion : "");
    const f = lvs.map(({ lv }) => lv.funktionen[code]).find((x) => x && x.nr && pos.has(x.nr) && (x.art === "pool" || x.art === "eigen"));
    if (f) pos.get(f.nr).geplant += Number(e.stunden) || 0; else ohne += Number(e.stunden) || 0;
  }
  const positionen = [...pos.values()].filter((z) => z.gelesen).sort((a, c) => (a.nr < c.nr ? -1 : 1))
    .map((z) => ({ nr: z.nr, titel: z.titel, rest_h: R1(z.rest), geplant_h: R1(z.geplant), nach_plan_h: R1(z.rest - z.geplant) }));
  return positionen.length ? { positionen, ohne_h: R1(ohne) } : null;
}

/** Les cloches d'un envoi : une par Baustelle planifiée de la semaine. */
export function planLvSignale(week, { projekte = [], nachtraege = [] } = {}) {
  if (!week || !week.tag) return [];
  const { einsaetze } = ketteVoll([week], { projekte });
  const jeB = new Map();
  for (const e of einsaetze || []) if (e && e.geplant && Number(e.stunden) > 0 && txt(e.baustelle) && txt(e.baustelle) !== "—") {
    const k = txt(e.baustelle); const z = jeB.get(k) || { h: 0, schichten: [] }; z.h += Number(e.stunden); z.schichten.push(e); jeB.set(k, z);
  }
  return [...jeB.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([baustelle, { h, schichten }]) => {
    const geplant = R1(h);
    const jp = lvNachPlanJePosition(baustelle, schichten, projekte, { nachtraege });
    if (jp) {
      const knapp = jp.positionen.some((p) => p.nach_plan_h < 0);
      const teile = jp.positionen.map((p) => `${p.nr}${p.titel ? ` ${p.titel}` : ""}: Rest ${deH(p.rest_h)}, geplant ${deH(p.geplant_h)} → nach Plan ${p.nach_plan_h < 0 ? "−" : ""}${deH(Math.abs(p.nach_plan_h))}`);
      if (jp.ohne_h > 0) teile.push(`ohne LV-Position ${deH(jp.ohne_h)}`);
      return {
        an: "dispo:projektmanager", typ: PLAN_LV_TYP, prioritaet: knapp ? "wichtig" : "info",
        id: `${PLAN_LV_PRAEFIX}${week.tag}:${kurzHash(baustelle)}`,
        titel: knapp ? "Plan gesendet · LV-Position reicht nicht" : "Plan gesendet · LV-Rest je Position",
        text: `${baustelle} · ${week.tag} · geplant ${deH(geplant)} · ${teile.join(" · ")}`,
        ziel: { view: "projekte" },
        daten: { baustelle_ref: kurzHash(baustelle), geplant_h: geplant, positionen: jp.positionen.map(({ nr, rest_h, geplant_h, nach_plan_h }) => ({ nr, rest_h, geplant_h, nach_plan_h })), ohne_h: jp.ohne_h },
      };
    }
    const lv = lvRestStunden(baustelle, projekte, { nachtraege });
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
