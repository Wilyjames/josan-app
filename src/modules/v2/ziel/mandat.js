// ============================================================
//  V2 · ZIEL · mandat.js (T-B, 16.12.2026) — LE MANDAT DU JUMEAU INVERSÉ (concept 8.1).
//  Six champs : ziel, geschuetzt, hebel, grenzen, robustheit, empfaenger.
//  Une valeur manquante devient une HYPOTHÈSE VISIBLE (`annahmen`) ou une QUESTION CIBLÉE (`fragen`) ; rien n'est
//  complété en silence. Textes en allemand, « du ».
//  PUR : importe seulement ./schnittstelle.js.
// ============================================================
import { HEBEL } from "./schnittstelle.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v.map(txt).filter(Boolean) : []);

/**
 * @param m       { id, ziel: { neue: [engagementId] }, geschuetzt: [engagementId], hebel: [code],
 *                  grenzen: { kostenObergrenze?: number }, robustheit: [Stoerung], empfaenger: { entscheider?, bestaetiger?: [], betraegeSehen?: [] } }
 * @param zustand { engagements, ressourcen }
 * @returns { id, neue, geschuetzt, hebel: Set|null, obergrenze, robustheit, empfaenger, annahmen, fragen }
 */
export function mandatLesen(m = {}, zustand = {}) {
  const annahmen = [], fragen = [];
  const eng = Array.isArray(zustand.engagements) ? zustand.engagements : [];
  const alle = eng.map((e) => txt(e.engagementId));
  const id = txt(m.id) || "mandat";

  let geschuetzt = liste(m.geschuetzt);
  if (!Array.isArray(m.geschuetzt)) {
    geschuetzt = eng.filter((e) => e.fest === true).map((e) => txt(e.engagementId));
    annahmen.push({ feld: "geschuetzt", text: `Angenommen: alle festen Zusagen bleiben geschützt (${geschuetzt.join(", ") || "keine"}).` });
  }
  let neue = liste(m.ziel && m.ziel.neue);
  if (!m.ziel || !Array.isArray(m.ziel.neue)) {
    neue = eng.filter((e) => e.fest !== true && !geschuetzt.includes(txt(e.engagementId))).map((e) => txt(e.engagementId));
    annahmen.push({ feld: "ziel", text: `Angenommen: Ziel sind alle nicht festen Engagements (${neue.join(", ") || "keine"}).` });
    fragen.push({ feld: "ziel", text: "Welcher neue Auftrag soll dazukommen, in welchem Umfang und ab wann?", entscheidet: true });
  }
  const unbekannt = [...geschuetzt, ...neue].filter((x) => !alle.includes(x));
  for (const x of unbekannt) fragen.push({ feld: "ziel", text: `Engagement ${x} ist im Ausgangszustand nicht vorhanden. Welche Schicht ist gemeint?`, entscheidet: true });

  let hebel = null;
  if (Array.isArray(m.hebel)) hebel = new Set([...liste(m.hebel), "intern"]);
  else {
    const vorhanden = [...new Set((zustand.ressourcen || []).map((r) => txt(r && r.eigenschaften && r.eigenschaften.hebel) || "intern"))].sort();
    annahmen.push({ feld: "hebel", text: `Angenommen: alle vorhandenen Hebel sind zugelassen (${vorhanden.map((h) => HEBEL[h] || h).join(", ")}).` });
  }

  const g = m.grenzen || {};
  const obergrenze = typeof g.kostenObergrenze === "number" && Number.isFinite(g.kostenObergrenze) ? g.kostenObergrenze : null;
  if (obergrenze == null) {
    annahmen.push({ feld: "grenzen", text: "Keine Kostengrenze vorgegeben: jede Variante braucht eine Freigabe für ihre Kosten." });
    fragen.push({ feld: "grenzen", text: "Bis zu welchem Betrag darfst du ohne neue Freigabe entscheiden?", entscheidet: false });
  }

  const robustheit = (Array.isArray(m.robustheit) ? m.robustheit : []).filter((s) => s && txt(s.id));
  if (!robustheit.length) {
    annahmen.push({ feld: "robustheit", text: "Keine Störung vorgegeben: eine robuste Variante wird nicht berechnet." });
    fragen.push({ feld: "robustheit", text: "Gegen welche Störung soll der Plan halten (zum Beispiel: eine Verstärkung sagt ab)?", entscheidet: true });
  }

  const em = m.empfaenger || {};
  if (!txt(em.entscheider)) fragen.push({ feld: "empfaenger", text: "Wer entscheidet, und wer darf die Beträge sehen?", entscheidet: false });

  return Object.freeze({ id, neue, geschuetzt, hebel, obergrenze, robustheit, empfaenger: em, annahmen, fragen });
}
