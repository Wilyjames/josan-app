// ============================================================
//  V2 · ZIEL · gewinn.js (T-B, 16.12.2026) — GAIN MARGINAL ET GAIN COMBINÉ (concept 6.3, 6.7, R10, 9.4 ligne 3).
//  Le gain se mesure en heures de SERVICE PRÊT recalculées avant/après sur le même ensemble d'engagements, avec la
//  même recherche que les variantes (une équipe indivisible ne compte que complète). Jamais une somme d'alertes.
//  Exposition unique : postes × durée des engagements non prêts (deux personnes distinctes = deux contributions,
//  concept 6.7) ; une même vacation menacée par deux causes n'est comptée qu'une fois.
//  PUR : importe ../kern et ./varianten.js.
// ============================================================
import { stundenText } from "../kern/index.js";
import { zielSuche } from "./varianten.js";
import { serviceMinuten } from "./suche.js";

const bereit = (mandat, zustand, suche = zielSuche) => {
  const r = suche({ ...mandat, robustheit: [] }, zustand, { analyse: false });
  const v = r.sparsam || r.referenz;
  return { minuten: v ? v.volumen.minuten : 0, abgedeckt: v ? v.abgedeckt : [] };
};

/**
 * @param o.mandat    mandat (8.1) ; `geschuetzt` protège les engagements fermes même si le solde est positif
 * @param o.zustand   état de référence
 * @param o.aktionen  [{ id, label, ressourcen: [Ressource] }] mesures candidates (ressources ajoutées sur la copie)
 */
export function gewinnRechnen({ mandat = {}, zustand = {}, aktionen = [], suche = zielSuche } = {}) {
  const mit = (liste) => ({ ...zustand, ressourcen: [...(zustand.ressourcen || []), ...liste.flatMap((a) => a.ressourcen || [])] });
  const vorher = bereit(mandat, zustand, suche);
  const einzeln = aktionen.map((a) => {
    const n = bereit(mandat, mit([a]), suche);
    return { id: a.id, label: a.label, nachher: n.minuten, gewinn: n.minuten - vorher.minuten, text: `${a.label}: ${stundenText(n.minuten - vorher.minuten)}` };
  });
  const alle = bereit(mandat, mit(aktionen), suche);
  const noetig = aktionen.filter((a) => bereit(mandat, mit(aktionen.filter((b) => b !== a)), suche).minuten < alle.minuten).map((a) => a.id);
  const eng = new Map((zustand.engagements || []).map((e) => [e.engagementId, e]));
  const ziel = [...eng.keys()];
  const exponiert = ziel.filter((id) => !vorher.abgedeckt.includes(id)).reduce((s, id) => s + serviceMinuten(eng.get(id)), 0);
  const besteEinzeln = einzeln.reduce((m, x) => Math.max(m, x.gewinn), 0);
  return Object.freeze({
    vorher: vorher.minuten, exponiert, einzeln,
    gemeinsam: { nachher: alle.minuten, gewinn: alle.minuten - vorher.minuten },
    alleNoetig: noetig,
    empfehlung: alle.minuten - vorher.minuten > besteEinzeln ? "kombination" : "einzeln",
    text: `${stundenText(exponiert)} bedroht · ${aktionen.length} Ursachen · ${stundenText(besteEinzeln)} durch eine einzelne Maßnahme · ${stundenText(alle.minuten - vorher.minuten)}, wenn alle erledigt sind`,
    letzteBedingung: noetig.length ? `Nötig sind zusammen: ${noetig.join(", ")}.` : null,
    kopie: true,
  });
}
