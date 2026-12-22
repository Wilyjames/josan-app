// ============================================================
//  PLANSPIEL · LES CHANTIERS CACHÉS D'UN COMPTE RESTREINT, PARTOUT DANS LA VILLE (C2-KONZEPT-RECHTE, 22.12.2026, AU-8.8 ; §16.5).
//  Clé concept:v2_baustelle_rechte_1222 (AUS, ou compte sans restriction : rien n'est posé). host/baustelleSicht1222.js filtre le plan et
//  le carnet ; plusieurs bâtiments lisent leur propre source (factures, constats, délais, rue de la semaine). Ici, le dernier filet : le
//  nom d'un chantier caché, écrit n'importe où dans la ville (texte, bulle, étiquette, dessin), devient « nicht verfügbar » avant d'être
//  peint. C'est un filtre d'affichage, comme tout le §16.5 : les postes et les sommes restent comptés, rien n'est écrit.
// ============================================================
import { NICHT_VERFUEGBAR } from "../../../../v2/anschluss/baustelleSicht1220.js";
import { innenStammdatenLesen } from "../../innen.js";
import { sichtDesKontos, gesehen1222 } from "../../baustelleSicht1222.js";
import { maskeLegen } from "./teamAnsicht1222.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), eng = (s) => txt(s).replace(/\s+/g, " ").toLowerCase();
const flucht = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&").replace(/\s+/g, "\\s+");

/** Le masque : seuls les noms CACHÉS changent ; un nom visible plus long (« Ost Halle 2 » / « Ost ») reste entier. PUR. */
export function ortMaskeBauen(namen, sicht) {
  const alle = new Map(); for (const n of namen || []) { const k = eng(n); if (k.length >= 3 && k !== NICHT_VERFUEGBAR) alle.set(k, !sicht.has(txt(n).toLowerCase())); }
  for (const k of sicht.keys()) alle.set(eng(k), false);
  const zu = [...alle].filter(([, v]) => v).map(([k]) => k); if (!zu.length) return null;
  const re = new RegExp(`(?<![\\p{L}\\d])(?:${[...alle.keys()].filter(Boolean).sort((a, b) => b.length - a.length).map(flucht).join("|")})(?![\\p{L}\\d])`, "giu");
  const text = (s) => {
    const t = String(s == null ? "" : s).replace(re, (f) => (alle.get(eng(f)) ? NICHT_VERFUEGBAR : f));
    // un nom coupé : caché s'il ne peut être que celui d'un chantier caché
    return !t.includes("…") ? t : t.replace(/([\p{L}\d][\p{L}\d .,\-/]{3,}?)\s*…/gu, (f, a) => { const p = eng(a), T = [...alle].filter(([k]) => k.startsWith(p)); return T.length && T.every(([, v]) => v) ? NICHT_VERFUEGBAR : f; });
  };
  return { text, anzahl: zu.length };
}

let LAGE = null;
/** À chaque lecture de la ville : pose, renouvelle ou retire le masque. */
export async function ortMaskeAnlegen({ doc = document, lesen = innenStammdatenLesen, sicht = sichtDesKontos } = {}) {
  const S = sicht(), wurzel = doc.querySelector(".ps1215");
  const weg = () => { if (LAGE) { LAGE.beenden(); LAGE = null; } };
  if (!S || !wurzel) { weg(); return null; }
  const st = await lesen().catch(() => null);
  const namen = [...gesehen1222(), ...((st && Array.isArray(st.carnet) ? st.carnet : []).map((c) => (c && typeof c === "object" ? c.name : c)))].map(txt).filter(Boolean);
  const schl = [...new Set(namen)].sort().join("|") + "¦" + [...S.keys()].sort().join("|");
  if (LAGE && LAGE.wurzel === wurzel && LAGE.schl === schl) return LAGE;
  weg(); const maske = ortMaskeBauen(namen, S); if (!maske) return null;
  const m = maskeLegen(wurzel, maske, () => null); LAGE = { wurzel, schl, beenden: m.beenden, anzahl: maske.anzahl };
  return LAGE;
}
