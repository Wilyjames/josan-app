// ============================================================
//  Z2-STEUERUNG — LES GESTES, après le « Ja » d'une personne : les portes du Steuerpult (pultPorten), aucune fonction neuve, même Verlauf.
//  Avant d'écrire : une relecture ; une valeur qui a bougé depuis l'écran n'est pas écrasée. Après : toujours une relecture (l'hôte).
//  « Alles anhalten » : le Stopp de chaque Bereich qui tourne, marqué ; « Alles wieder starten » ne relève que ceux-là.
// ============================================================
import { planAnwenden, rueckPlan, rueckGrund, PULT_FEHLER } from "../../planspiel1215/host/pupitre/regeln.js";
import { STOPP_BEREICHE, stoppAus, stoppGrund } from "../../planspiel1215/host/pupitre/stopp.js";
import { BEREICH_NAME } from "./namen.js";
import { gruppeVon, ablaufVon } from "./modell.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ALLES_MARKE = "Alles angehalten";
const FEHLER = Object.freeze({ ...PULT_FEHLER, "55000": "Diese Einstellung ist am Server gerade ausgeschaltet." });
export const fehlerText = (r) => (r && r.code === "42501" ? nurAnsehen(FEHLER[r.code]) : FEHLER[r && r.code]) || "Nicht gespeichert. Bitte noch einmal versuchen.";
export const GEAENDERT = "Jemand hat das gerade geändert. Bitte neu ansehen.";
const nein = (text) => ({ ok: false, text });

async function stoppTun(P, tun, bereich, grund = "") {
  try { return (await (tun === "stopp" ? P.stoppSetzen : P.stoppAufheben)({ bereich, grund: stoppGrund(tun, BEREICH_NAME[bereich], grund) })) || { fehler: true, code: "" }; } catch { return { fehler: true, code: "" }; }
}

/** Le choix de l'écran (modell.planFuer), écrit. `frisch` : relire les données. → { ok, text, zurueck? } */
export async function uebernehmen(p, { porten: P, frisch, grund = "" }) {
  if (!p) return nein("Diese Stufe gilt schon.");
  const d = await frisch(); if (!d || d.fehler) return nein("Der Stand ist gerade nicht lesbar. Nichts wurde gespeichert.");
  if (p.art === "stopp" || p.art === "start") {
    const steht = d.stopp.gestoppt.has(p.bereich); if (!d.stopp.gelesen || steht === (p.art === "stopp")) return nein(GEAENDERT);
    // sortir d'un Stopp vers un autre niveau : d'abord le niveau, puis la reprise ; jamais une seconde à l'ancien niveau
    if (p.plan) { const v = await schreiben(p.plan, d, P, grund); if (!v.ok) return v; }
    const r = await stoppTun(P, p.art, p.bereich, grund); if (r.fehler) return nein(fehlerText(r));
    return { ok: true, text: `${BEREICH_NAME[p.bereich]}: ${p.art === "stopp" ? "angehalten" : "läuft wieder"}.`, zurueck: p.plan ? null : { art: p.art === "stopp" ? "start" : "stopp", bereich: p.bereich } };
  }
  return schreiben(p.plan, d, P, grund);
}

async function schreiben(plan, d, P, grund) {
  const b = plan.bereiche[0], a = plan.ablaeufe[0];
  if (b && (gruppeVon(d.pult, b.domaene) || {}).autopilot !== b.von) return nein(GEAENDERT);
  if (a && (ablaufVon(d.pult, a.id) || {}).stufe !== a.von) return nein(GEAENDERT);
  let eigen;   // la valeur propre du Bereich avant le geste, dite par le serveur ; null = « wie überall » : le retour la rend telle quelle
  const Q = { ...P, bereich: async (x) => { const v = await P.bereich(x); if (v && !v.fehler && "vorher" in v) eigen = v.vorher; return v; } };
  const r = await planAnwenden(plan, a ? grund : "Zwilling-Steuerung", Q); if (P.fertig) await P.fertig();   // un Bereich n'a pas de raison à donner : sa porte n'en garde aucune
  if (r.fehler) return nein(fehlerText(r.fehler));
  return { ok: true, text: `${b ? BEREICH_NAME[b.domaene] : a.titel}: eingestellt.`, zurueck: b && eigen !== undefined ? { art: "bereich", domaene: b.domaene, bereich: b.bereich, von: b.nach, nach: eigen } : { art: "plan", plan: rueckPlan(r.gemacht), grund } };
}

/** Le retour : du dernier geste (`zurueck` ci-dessus) ou d'une ligne du Verlauf (modell.verlaufSicht). */
export async function zurueck(z, { porten: P, frisch }) {
  if (z.art === "stopp" || z.art === "start") return uebernehmen({ art: z.art, bereich: z.bereich }, { porten: P, frisch, grund: "Rückgängig" });
  const plan = z.art === "plan" ? z.plan : z.art === "ablauf" ? { bereiche: [], ablaeufe: [{ id: z.id, titel: z.titel, von: z.von, nach: z.nach, ...(z.loesen ? { loesen: true, kette: null } : {}) }] } : { bereiche: [{ domaene: z.domaene, bereich: z.bereich, von: z.von, nach: z.nach }], ablaeufe: [] };
  const d = await frisch(); if (!d || d.fehler) return nein("Der Stand ist gerade nicht lesbar. Nichts wurde gespeichert.");
  const r = await schreiben(plan, d, P, rueckGrund(z.grund || "Zwilling-Steuerung"));
  return r.ok ? { ok: true, text: "Zurückgenommen. Es gilt wieder der Stand von vorher." } : r;
}

/** Tout arrêter ou tout relancer. Chaque Bereich est essayé, même si un autre échoue ; l'état dit vient de la relecture. */
export async function alles(tun, { porten: P }) {
  const lesen = async () => { try { return await P.stoppLesen(); } catch { return null; } };
  const roh = await lesen(), s = stoppAus(roh); if (!s.gelesen) return nein("Der Stopp ist gerade nicht lesbar. Nichts wurde geändert.");
  const ids = STOPP_BEREICHE.filter((id) => (tun === "stopp" ? !s.gestoppt.has(id) : vonAllem(roh, id)));
  const r = await Promise.all(ids.map((id) => stoppTun(P, tun, id, ALLES_MARKE)));
  const n = stoppAus(await lesen()); if (!n.gelesen) return nein("Der Stand danach ist nicht gelesen. Bitte prüfen.");
  const offen = ids.filter((id) => n.gestoppt.has(id) !== (tun === "stopp"));
  if (offen.length) return nein(`${tun === "stopp" ? "Noch nicht angehalten" : "Noch nicht gestartet"}: ${offen.map((id) => BEREICH_NAME[id]).join(", ")}. ${fehlerText(r[ids.indexOf(offen[0])])}`);
  const rest = STOPP_BEREICHE.filter((id) => n.gestoppt.has(id));
  return { ok: true, text: tun === "stopp" ? "Alles angehalten." : `Läuft wieder wie vorher.${rest.length ? ` Weiter angehalten: ${rest.map((id) => BEREICH_NAME[id]).join(", ")}.` : ""}` };
}
export const vonAllem = (roh, id) => String((((roh || {}).gestoppt || {})[id] || {}).grund || "").includes(ALLES_MARKE);
