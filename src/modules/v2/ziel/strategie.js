// ============================================================
//  V2 · ZIEL · strategie.js (T-B, vague 2, 16.12.2026) — LE NIVEAU STRATÉGIQUE DE LA DIRECTION (concept 8.5).
//  À 30 ou 90 jours, comparer un recrutement, une formation de plusieurs volontaires, une location longue et une
//  réorganisation, sur les MÊMES engagements et la même recherche (zielSuche) que l'arbitrage du jour.
//  · Chaque option porte une date de disponibilité réaliste (`verfuegbarAb`) : avant elle, elle ne sert à rien.
//  · Un recrutement envisagé ne rejoint JAMAIS les effectifs confirmés : ses personnes sont `fiktiv`, jamais
//    `bestaetigt` → aucune variante qui en dépend n'est « bereit ».
//  · La formation mesure un besoin COLLECTIF : N unités anonymes « nach Schulung », jamais une personne nommée, jamais une
//    note individuelle ; l'hypothèse « elles sont libres à ces heures » est affichée, pas vérifiée.
//  · Coût : seulement s'il est fourni avec sa source ; sinon « nicht gemessen ».
//  · Les hypothèses restent modifiables : l'option est une donnée d'entrée, rien n'est stocké.
//  PUR : importe ../kern et les fichiers du lot.
// ============================================================
import { berlinMinuten, plusTage, stundenText } from "../kern/index.js";
import { zielSuche } from "./varianten.js";
import { euroText, NICHT_GEMESSEN } from "./kosten.js";

export const OPTION_ARTEN = Object.freeze({
  einstellung: "Einstellung", schulung: "Schulung mehrerer Freiwilliger", langzeitmiete: "Langzeitmiete", umorganisation: "Umorganisation",
});

const txt = (v) => (v == null ? "" : String(v)).trim();

export function einheiten(o, bis) {
  const ab = berlinMinuten(o.verfuegbarAb, "00:00");
  const seg = [{ von: ab, bis }];
  const n = Math.max(0, Math.trunc(Number(o.anzahl) || 0));
  const kosten = o.kosten && typeof o.kosten.betrag === "number" ? { betrag: o.kosten.betrag / Math.max(1, n), quelle: txt(o.kosten.quelle) || "Eingabe" } : { betrag: null, quelle: "nicht erfasst" };
  if (o.art === "einstellung" || o.art === "schulung") {
    return Array.from({ length: n }, (_, i) => ({ typ: "person", id: `${o.art}:${o.id}:${i + 1}`, verfuegbar: seg,
      eigenschaften: { funktionen: [txt(o.funktion)], hebel: o.art, bestaetigt: false, fiktiv: true, anonym: o.art === "schulung", kosten } }));
  }
  if (o.art === "langzeitmiete") {
    return Array.from({ length: n }, (_, i) => ({ typ: o.typ || "fahrzeug", id: `${o.art}:${o.id}:${i + 1}`, verfuegbar: seg,
      eigenschaften: { plaetze: o.plaetze, artikel: o.artikel, hebel: "miete", bestaetigt: false, kosten } }));
  }
  return Array.isArray(o.ressourcen) ? o.ressourcen : [];
}

/**
 * @param o.mandat, o.zustand  comme zielSuche (engagements sur tout l'horizon)
 * @param o.heute              « AAAA-MM-JJ »
 * @param o.horizontTage       30 ou 90
 * @param o.optionen           [{ id, art, label?, verfuegbarAb, funktion?, anzahl?, typ?, kosten?: {betrag, quelle}, annahmen?: [text], ressourcen? }]
 */
export function strategieVergleich({ mandat = {}, zustand = {}, heute, horizontTage = 30, optionen = [], suche = zielSuche } = {}) {
  const von = berlinMinuten(heute, "00:00"), bis = berlinMinuten(plusTage(heute, horizontTage), "00:00");
  const imHorizont = (zustand.engagements || []).filter((e) => e.segment.von >= von && e.segment.von < bis);
  const ids = new Set(imHorizont.map((e) => e.engagementId));
  const m = { ...mandat, robustheit: [], geschuetzt: (mandat.geschuetzt || []).filter((x) => ids.has(x)), ziel: { neue: ((mandat.ziel && mandat.ziel.neue) || []).filter((x) => ids.has(x)) },
    hebel: mandat.hebel ? [...new Set([...mandat.hebel, "einstellung", "schulung", "miete"])] : undefined };
  const z = { ...zustand, engagements: imHorizont };
  const lauf = (extra) => { const r = suche(m, { ...z, ressourcen: [...(z.ressourcen || []), ...extra] }, { analyse: false }); return { minuten: Math.max(0, ...(r.varianten || []).map((v) => v.volumen.minuten)), r }; };
  const basis = lauf([]);
  const zeilen = optionen.map((o) => {
    const neu = einheiten(o, bis);
    const x = lauf(neu);
    const gewinn = x.minuten - basis.minuten;
    const kosten = o.kosten && typeof o.kosten.betrag === "number" ? { betrag: o.kosten.betrag, quelle: txt(o.kosten.quelle) || "Eingabe", text: euroText(o.kosten.betrag) } : { betrag: null, quelle: null, text: NICHT_GEMESSEN };
    const annahmen = [...(o.annahmen || [])];
    if (o.art === "einstellung") annahmen.push("Eine geplante Einstellung zählt nie zum bestätigten Personal.");
    if (o.art === "schulung") annahmen.push(`Angenommen: ${neu.length} Geschulte sind zu diesen Zeiten frei (nicht geprüft). Gemessen wird der Bedarf der Gruppe, keine Einzelperson.`);
    return { id: o.id, art: o.art, label: o.label || OPTION_ARTEN[o.art] || o.art, verfuegbarAb: o.verfuegbarAb,
      gewonnenMinuten: gewinn, text: `${stundenText(gewinn)} mehr Dienst möglich ab ${o.verfuegbarAb}`, kosten, annahmen,
      bereitMoeglich: o.art !== "einstellung" && o.art !== "schulung" && o.art !== "langzeitmiete", vollstaendig: x.r.vollstaendig };
  }).sort((a, b) => b.gewonnenMinuten - a.gewonnenMinuten || (a.kosten.betrag ?? Infinity) - (b.kosten.betrag ?? Infinity) || (a.id < b.id ? -1 : 1));
  return Object.freeze({ horizontTage, heute, basisMinuten: basis.minuten, basisText: stundenText(basis.minuten), optionen: zeilen,
    hinweis: "Vergleich auf Annahmen: jede Option bleibt eine Hypothese, bis Kosten, Datum und Personen bestätigt sind.", kopie: true });
}
