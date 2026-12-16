// ============================================================
//  V2 · ZIEL · pruefen.js (T-B, vague 2, 16.12.2026) — LES FAUX VERDICTS, CHERCHÉS DANS UN RÉSULTAT (rejeu sur le plan réel).
//  Un résultat de `zielSuche` est relu contre ses propres règles et contre le plan lu :
//   A1 « bereit » alors qu'une source obligatoire est « nicht gelesen » (CONTRAT §2 règle 1) ;
//   A2 une ressource placée deux fois au même instant, ou une personne sans le repos de la maison, dans une variante ;
//   A3 une promesse ferme tenue par la référence et perdue par une autre variante (8.2 ②) ;
//   A4 un montant sans source (CONTRAT §0 coûts) ;
//   A5 deux variantes identiques présentées comme deux (8.2) ;
//   P1 le PLAN LU lui-même : une personne sur deux Kästen qui se chevauchent (le Kasten paraît tenu, il ne l'est pas) ;
//   P2 le PLAN LU : une personne du plan inconnue des Stammdaten (son poste ne peut pas être jugé).
//  Rend des comptes et des identifiants techniques seulement (jamais un nom). PUR : importe ../kern.
// ============================================================
import { ueberlappt, zuteilungKonflikte } from "../kern/index.js";

const abstand = (a, b) => Math.max(0, a.von <= b.von ? b.von - a.bis : a.von - b.bis);

export function ergebnisPruefen(ergebnis, zustand = {}) {
  const out = [];
  const add = (code, text, beispiele) => { if (beispiele.length) out.push({ code, text, anzahl: beispiele.length, beispiele: beispiele.slice(0, 5) }); };
  const ruhe = zustand.regeln && Number.isFinite(zustand.regeln.ruheMinuten) ? zustand.regeln.ruheMinuten : 0;
  const typ = new Map((zustand.ressourcen || []).map((r) => [r.id, r.typ]));
  const v = ergebnis && Array.isArray(ergebnis.varianten) ? ergebnis.varianten : [];

  add("A1", "„bereit“ trotz nicht gelesener Quelle", v.flatMap((x) => x.verdikte.filter((d) => d.zustand === "bereit" && Object.values(d.quellen).some((q) => q !== "gelesen")).map((d) => `${x.key}:${d.id}`)));
  const doppelt = [];
  for (const x of v) {
    const je = new Map();
    for (const z of x.zuteilungen) { const l = je.get(z.ressourceId) || []; l.push(z); je.set(z.ressourceId, l); }
    for (const [rid, l] of je) {
      const r = typ.get(rid) === "person" ? ruhe : 0;
      for (let i = 0; i < l.length; i += 1) for (let j = i + 1; j < l.length; j += 1) {
        if (ueberlappt(l[i].segment, l[j].segment) || (r > 0 && l[i].engagementId !== l[j].engagementId && abstand(l[i].segment, l[j].segment) < r)) doppelt.push(`${x.key}:${rid}`);
      }
    }
  }
  add("A2", "Ressource doppelt oder ohne Ruhezeit eingeteilt", [...new Set(doppelt)]);
  const ref = v.find((x) => x.key === "referenz");
  const refSet = new Set(ref ? ref.abgedeckt : []);
  const geschuetzt = new Set((ergebnis && ergebnis.mandat && ergebnis.mandat.geschuetzt) || []);
  add("A3", "Feste Zusage in einer Variante verloren", v.filter((x) => x.key !== "referenz").flatMap((x) => [...refSet].filter((g) => geschuetzt.has(g) && !x.abgedeckt.includes(g)).map((g) => `${x.key}:${g}`)));
  add("A4", "Betrag ohne Quelle", v.flatMap((x) => x.kosten.posten.filter((p) => !p.quelle || p.quelle === "unbekannt").map((p) => `${x.key}:${p.id}`)));
  const sig = new Map();
  for (const x of v) { const k = x.signatur; if (k && sig.has(k)) sig.get(k).push(x.key); else sig.set(k, [x.key]); }
  add("A5", "Zwei gleiche Varianten als verschieden gezeigt", [...sig.values()].filter((l) => l.length > 1).map((l) => l.join("=")));

  const plan = (zustand.bestehend || []).filter((z) => !z.zweitfunktion);
  add("P1", "Plan: dieselbe Person in zwei Kästen zur selben Zeit", zuteilungKonflikte(plan).filter((k) => k.a !== k.b).map((k) => `${k.a}~${k.b}`));
  const bekannt = new Set((zustand.ressourcen || []).map((r) => r.id));
  add("P2", "Plan: Person nicht in den Stammdaten", [...new Set(plan.filter((z) => !bekannt.has(z.ressourceId)).map((z) => z.engagementId))]);
  return { anomalien: out, faelle: out.reduce((s, a) => s + a.anzahl, 0), kopie: true };
}
