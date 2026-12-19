// ============================================================
//  V2 · ZIEL · probe.js (T-B, 16.12.2026) — L'ÉPREUVE DE RÉSISTANCE DES VARIANTES (concept 9.4, 9.5, R13, R15, R19, R60).
//  Chaque perturbation est rejouée sur une COPIE de l'état : retrait d'une ressource, abandon d'un engagement, ou
//  changement d'une ressource (prix révisé, confirmation reçue). On rend les variantes périmées, la nouvelle référence,
//  le coût contre la nouvelle ET contre l'ancienne référence, les engagements fermes perdus, les dépendances
//  abandonnées et les dépenses déjà engagées à signaler.
//  PUR : importe ./varianten.js et ./kosten.js.
// ============================================================
import { zielSuche } from "./varianten.js";
import { mehrkosten } from "./kosten.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

function anwenden(mandat, zustand, s) {
  const ids = new Set((s.ids || []).map(txt));
  if (s.art === "ressource_weg") return [mandat, { ...zustand, ressourcen: (zustand.ressourcen || []).filter((r) => !ids.has(r.id)) }];
  if (s.art === "engagement_weg") {
    const neue = ((mandat.ziel && mandat.ziel.neue) || []).filter((x) => !ids.has(x));
    return [{ ...mandat, ziel: { ...(mandat.ziel || {}), neue } }, { ...zustand, engagements: (zustand.engagements || []).filter((e) => !ids.has(e.engagementId)) }];
  }
  if (s.art === "aenderung") {
    const p = s.patch || {};
    return [mandat, { ...zustand, ressourcen: (zustand.ressourcen || []).map((r) => (p[r.id] ? { ...r, eigenschaften: { ...r.eigenschaften, ...p[r.id] } } : r)) }];
  }
  return [mandat, zustand];
}

/**
 * @param stoerungen [{ id, label, art: "ressource_weg"|"engagement_weg"|"aenderung", ids?, patch? }]
 * @param o.gebunden [{ id, betrag, storno }] dépenses déjà engagées (pour « engagement_weg »)
 */
export function belastungsprobe(mandat = {}, zustand = {}, stoerungen = [], { gebunden = [], suche = zielSuche } = {}) {
  const basis = suche(mandat, zustand, { analyse: false });
  const proben = stoerungen.map((s) => {
    const [m2, z2] = anwenden(mandat, zustand, s);
    const r = suche(m2, z2, { analyse: false });
    const ids = new Set((s.ids || []).map(txt));
    const veraltet = s.art === "ressource_weg" ? basis.varianten.filter((v) => v.zuteilungen.some((z) => ids.has(z.ressourceId))).map((v) => v.key)
      : s.art === "aenderung" ? basis.varianten.filter((v) => v.zuteilungen.some((z) => (s.patch || {})[z.ressourceId])).map((v) => v.key) : [];
    const vergleich = r.varianten.map((v) => ({ key: v.key, abgedeckt: v.abgedeckt, kosten: v.kosten.summe, kostenText: v.kosten.text,
      gegenNeueReferenz: mehrkosten(v.kosten, r.referenz.kosten), gegenAlteReferenz: mehrkosten(v.kosten, basis.referenz.kosten),
      gegenVorher: mehrkosten(v.kosten, (basis.varianten.find((b) => b.key === v.key) || {}).kosten), zustand: v.zustand, mandat: v.mandat }));
    const verloren = r.referenz.verdikte.filter((v) => v.zustand === "nicht_moeglich");
    let aufgegeben = [], ausgegeben = [];
    if (s.art === "engagement_weg" && basis.sparsam) {
      const bleibt = new Set(basis.sparsam.zuteilungen.filter((z) => !ids.has(z.engagementId)).map((z) => z.ressourceId));
      aufgegeben = [...new Set(basis.sparsam.zuteilungen.filter((z) => ids.has(z.engagementId) && !bleibt.has(z.ressourceId)).map((z) => z.ressourceId))].sort();
      ausgegeben = gebunden.filter((g) => aufgegeben.includes(g.id));
    }
    return {
      id: s.id, label: s.label || s.id, veraltet,
      referenz: { vorher: basis.referenz.kosten.summe, nachher: r.referenz.kosten.summe, abgedeckt: r.referenz.abgedeckt, zustand: r.referenz.zustand },
      geschuetztVerloren: verloren.map((v) => ({ verdiktId: v.id, text: v.gruende.map((g) => g.text).join(" ") })),
      vergleich, aufgegeben, ausgegeben,
      maximum: r.maximum, offenePosten: r.offenePosten, ergebnis: r,
    };
  });
  return Object.freeze({ basis, proben, kopie: true });
}
