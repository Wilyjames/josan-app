// ============================================================
//  QUELLEN · 19.12.2026 — A16 (CORRECTIONS-AUDIT, DOSSIER 13-21) : une source PÉRIMÉE ne met plus une décision « en attente »,
//  elle l'INVALIDE quand la décision en dépend fermement. Clé fix:schluss_veraltet_1219, livrée AUS.
//  Avant : zeit/lage.js#abhaengigeSchluesse traitait tout état ≠ « gelesen » comme « wartet » (veraltet, widerspruch,
//  teilweise compris) ; la règle du ch. 13.3 (zeit/audit13.js#schluesseNachQuellen) n'avait aucun appelant.
//  Ici : les états de lage.js ({ quelle: "gelesen" | "nicht gelesen" | "veraltet" | "widerspruch" | "teilweise" |
//  "nicht erlaubt" }) passent par schluesseNachQuellen, LA règle 13.3, sans la refaire :
//    veraltet + condition ferme → ungueltig ; veraltet sinon → gilt (« nur Geschichte » dit) ; widerspruch → ausgesetzt ;
//    nicht gelesen → wartet ; teilweise → begrenzt ; nicht erlaubt → wartet SANS nommer la source.
//  PUR : aucune horloge, aucun réseau, aucune écriture. La clé est lue dans la carte passée par l'hôte (comme audit13).
// ============================================================
import { schluesseNachQuellen } from "./audit13.js";

export const SCHLUSS_VERALTET_SCHLUESSEL = "fix:schluss_veraltet_1219";
/** Carte read_from passée par l'hôte ; absente ou ≠ "an" → AUS. */
export const schlussVeraltetAn = (readFrom) => !!readFrom && typeof readFrom === "object" && readFrom[SCHLUSS_VERALTET_SCHLUESSEL] === "an";

const txt = (v) => (v == null ? "" : String(v)).trim();
const JETZT = 1;   // instant fictif : seul l'état compte ici (« veraltet » = stand 0, maxAlter 0)

/** Un état de lage.js → la source au format de zeitachse.quelleBewerten ; « nicht gelesen » (ou inconnu) → absente. */
function alsQuelle(name, zustand) {
  switch (zustand) {
    case "gelesen": return { name, gelesen: true };
    case "veraltet": return { name, gelesen: true, stand: 0, maxAlter: 0 };
    case "widerspruch": return { name, gelesen: true, widerspruch: true };
    case "teilweise": return { name, gelesen: true, vollstaendig: false };
    case "nicht erlaubt": return { name, erlaubt: false };
    default: return null;
  }
}

/**
 * La règle 13.3 sur les conclusions de lage.js.
 * @param schluesse [{ id, text, braucht: [nom | { quelle, fest }] }]
 * @param quellen   { nom: état }
 * @returns [{ ...s, stand: "gilt"|"begrenzt"|"wartet"|"ausgesetzt"|"ungueltig", text, gruende }]
 */
export function schluesseNachZustand(schluesse = [], quellen = {}) {
  const q = Object.entries(quellen && typeof quellen === "object" ? quellen : {}).map(([n, z]) => alsQuelle(n, z)).filter(Boolean);
  const liste = (Array.isArray(schluesse) ? schluesse : []).map((s) => ({ ...s,
    braucht: ((s && s.braucht) || []).map((b) => (b && typeof b === "object" ? { quelle: txt(b.quelle), fest: b.fest === true } : { quelle: txt(b), fest: false })) }));
  const r = schluesseNachQuellen(liste, q, JETZT);
  return (Array.isArray(schluesse) ? schluesse : []).map((s, i) => ({ ...s, stand: r[i].folge, text: r[i].text, gruende: r[i].gruende }));
}
