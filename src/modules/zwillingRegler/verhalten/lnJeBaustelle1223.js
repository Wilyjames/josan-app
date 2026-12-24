// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — LES LN ATTENDUS, UNE LIGNE PAR BAUSTELLE (INFO-STANDARD.md : une cause = une ligne).
//  Le Baustellen-Postfach montrait un jour par ligne : six lignes pour deux Baustellen, et l'écran s'ouvrait dessus.
//  Ici : par Baustelle et Auftraggeber, combien manquent, depuis quand, les jours sous « Warum? », et le bouton qui l'ouvre.
//  Le Befund et ses nombres restent ceux de lnZwilling.js : la somme des lignes = les tuiles. Rien n'est lu ni écrit en plus.
//  Clé `ln:postfach_je_baustelle_1223`, éteinte : le Befund d'avant. Fiche : docs/schalter/ln-postfach-je-baustelle-1223.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const LN_JE_BAUSTELLE_SCHALTER = "ln:postfach_je_baustelle_1223";
export const lnJeBaustelleAn = () => { try { return schalterAn(LN_JE_BAUSTELLE_SCHALTER) === true; } catch { return false; } };
const glatt = (v) => String(v ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const LNW = (n) => (n === 1 ? "1 Leistungsnachweis fehlt" : `${n} Leistungsnachweise fehlen`);

/** 24.12. : les jours se lisent sans clic, comme avant ; au-delà de huit, le nombre du reste (tous sous « Warum? »). */
const tageSatz = (l) => { const t = l.map((x) => x.tag); return t.length > 8 ? `${t.slice(0, 8).join(", ")} und ${t.length - 8} weitere` : t.join(", "); };

/** Pur. `oeffnen(key)` : ouvre la Baustelle du plus ancien jour (« weekTag|bi ») ; absent : pas de bouton. */
export function lnJeBaustelle(b, { oeffnen = null } = {}) {
  if (!b || b.ruhig || !Array.isArray(b.zeilen) || !b.zeilen.length) return b;
  const je = new Map();
  for (const z of b.zeilen) { const k = z.rang === 3 ? "3" : [z.rang, glatt(z.wer), glatt(z.was)].join("|"); if (!je.has(k)) je.set(k, []); je.get(k).push(z); }
  const zeilen = [...je].map(([k, l]) => {   // `b.zeilen` est déjà rangé : le plus pressé, puis le plus ancien
    const z = l[0], n = l.length, box = String(z.key || "").split("|").slice(0, 2).join("|"), quelle = "aus dem Wochenplan und den abgegebenen Leistungsnachweisen";
    if (z.rang === 3) {   // ce qui est dans les temps : une phrase, les Baustellen sous « Warum? »
      const orte = [...new Set(l.map((x) => x.wer))].map((w) => { const t = l.filter((x) => x.wer === w); return `${w}: ${t.map((x) => x.tag).join(", ")}, erwartet ${t[0].klein}`; });
      return { key: k, rang: 3, ton: "info", tag: `${n} LN`, klein: "im Zeitplan", wer: "", was: "", anzahl: n, grund: `${n === 1 ? "1 Leistungsnachweis" : `${n} Leistungsnachweise`} noch im üblichen Zeitraum, ${n === 1 ? "erwartet" : "der erste"} ${z.klein}`, warum: [...orte, quelle] };
    }
    return { ...z, key: k, tag: `${n} LN`, anzahl: n, grund: `${z.rang === 2 ? `${LNW(n)}, ${n === 1 ? "" : "der älteste "}${z.grund}` : `${LNW(n)}, der übliche Rücklauf ist noch nicht bekannt`}: ${tageSatz(l)}`,
      warum: [`${n === 1 ? "Tag" : "Tage"}: ${l.map((x) => x.tag).join(", ")}`, ...(z.warum || []).filter((w) => !/^erwartet bis/.test(w)), quelle],
      ...(oeffnen && box ? { knoepfe: { liste: [{ text: "Baustelle öffnen", title: `${z.wer} im Postfach öffnen`, anker: "postfach.ln-baustelle", los: () => oeffnen(box) }] } } : {}) };
  }).sort((x, y) => (x.rang - y.rang) || (y.anzahl - x.anzahl));   // la plus grande perte d'abord ; à égalité, la plus ancienne
  const spaet = b.zeilen.filter((z) => z.rang === 2), orte = new Set(spaet.map((z) => `${glatt(z.wer)}|${glatt(z.was)}`)).size;
  return { ...b, zeilen, listeLabel: "Leistungsnachweise nach Baustelle",
    ...(spaet.length ? { titel: `${spaet.length} ${spaet.length === 1 ? "Leistungsnachweis" : "Leistungsnachweise"} von ${orte} ${orte === 1 ? (spaet.length === 1 ? "Baustelle fehlt" : "Baustelle fehlen") : "Baustellen fehlen"}, ${spaet.length === 1 ? "" : "der älteste "}${spaet[0].grund}` } : {}),
    sub: "Ohne Leistungsnachweis kann der Tag nicht abgerechnet werden. Wann er überfällig ist, folgt dem üblichen Rücklauf des Auftraggebers." };
}
