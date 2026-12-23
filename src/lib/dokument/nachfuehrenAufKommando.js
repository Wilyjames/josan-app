// ============================================================
//  17.11.2026 · HOTFIX « TOUT SUR COMMANDE » (décision du propriétaire, ~18:10Z, M6.DIAG).
//  Sous ln:auf_kommando aucune pièce ne NAÎT plus seule ; une pièce déjà née (Checkliste, LN, Baustellenkontrolle,
//  tout document préparé par le Wochenplan) recevait encore une NOUVELLE VERSION toute seule quand le plan changeait.
//  Sous `read_from["dokument:nachfuehren_auf_kommando"] = "an"` (clé NEUVE, AUS) : le passage ne réécrit plus une
//  pièce existante. Il la MARQUE « Plan geändert » (ici, en mémoire de l'onglet : aucune écriture), et le bouton
//  « Nach Plan aktualisieren » — geste de la personne, même porte (`nachfuehren`), même droit, trace à son nom —
//  crée la nouvelle version. HF14 suit : l'Akte n'est reprise qu'au clic. AUS : rien ne change.
//  Fiche : docs/schalter/dokument-nachfuehren-auf-kommando.md.
// ============================================================
import { schalterAn, konfigAusstehend } from "../../data/backendFlag.js";

export const NACHFUEHREN_AUF_KOMMANDO_SCHALTER = "dokument:nachfuehren_auf_kommando";
/** 23.12.2026 : carte des interrupteurs pas lue (app_config tombé) = on ne sait pas, donc rien ne se réécrit seul. */
export function nachfuehrenAufKommandoAn() {
  try { return schalterAn(NACHFUEHREN_AUF_KOMMANDO_SCHALTER) === true || konfigAusstehend() === true; } catch { return false; }
}

/** La grappe d'un passage, en clé : le bouton rejoue CETTE grappe seulement. */
export const gruppenSchluessel = (g) => `${String((g && g.kunde) || "").trim()}|${String((g && g.baustelle) || "").trim()}`;

// Les pièces qui attendent un clic : kette (racine) → { kette, id, version, vorlage, baustelle, akte, zeitraum, gruppe, am, von }.
const MARKEN = new Map();
const HOERER = new Set();
const melden = () => { for (const f of [...HOERER]) { try { f(); } catch { /* un écran qui tombe ne casse pas le passage */ } } };

/** Le passage a vu le plan changer après cette pièce : elle attend un clic. Rien n'est écrit. */
export function veraltetMerken(dok, { gruppe = "", am = null, von = null } = {}) {
  const kette = String((dok && (dok.wurzel || dok.id)) || "").trim();
  if (!kette) return;
  const alt = MARKEN.get(kette);
  const neu = { kette, id: dok.id, version: dok.version || 1, vorlage: dok.vorlage || "", baustelle: dok.baustelle || "",
    akte: dok.akte || null, zeitraum: dok.zeitraum || null, gruppe: String(gruppe || ""), am: am || null, von: von || null };
  if (alt && JSON.stringify(alt) === JSON.stringify(neu)) return;
  MARKEN.set(kette, neu); melden();
}
/** La pièce suit de nouveau le plan (rien à faire, ou la version du clic est écrite). */
export function veraltetVergessen(kette) {
  const k = String(kette || "").trim();
  if (k && MARKEN.delete(k)) melden();
}
/** Les pièces qui attendent, triées par Baustelle puis par Vorlage. */
export const veraltetListe = () => [...MARKEN.values()].sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de") || a.vorlage.localeCompare(b.vorlage, "de"));
export const veraltetFuer = (kette) => MARKEN.get(String(kette || "").trim()) || null;
export function veraltetAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** Pour les bancs. */
export function _veraltetLeeren() { MARKEN.clear(); melden(); }
