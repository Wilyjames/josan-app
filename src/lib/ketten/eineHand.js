// ============================================================
//  Z1 · FIX 4 (13.12.2026) — « UNE SEULE MAIN » (concept Zwilling 1213, ch. 7 raccordement 5 et ch. 14),
//  clé zwilling:alle_sinne_1213 (fiche docs/schalter/zwilling-alle-sinne-1213.md).
//
//  Ketten, Daueraufträge et Netz exécutent les actions du catalogue avec UNE échelle : le niveau d'autonomie de la
//  ligne du catalogue (zwilling_autonomie, réglé par la Geschäftsführung au Regler). Correspondance du ch. 14 :
//    1–2 = Vorschlagen (le Zwilling informe / propose)   3 = exécute après accord   4 = exécute seul dans ses limites.
//  Pour une Kette :
//    · l'étape NOYAU garde son oui (le bouton porte son nom) ; une étape ASSIGNÉE garde celui de son porteur ;
//    · une autre étape n'est couverte par le oui unique (« Ersatz bestätigen und Kette starten ») que si SA ligne est
//      au niveau 3 au moins ; en dessous, elle « wartet auf Ja » — son propre oui — et l'aperçu dit pourquoi.
//  Chaque étape exécutée est mesurée (exécutée / en erreur) : c'est l'historique que le Regler exige pour monter une
//  ligne au niveau 3 ou 4 (zwilling_autonomie_verlauf).
//  AUS : `eineHandLesen` rend null sans appel, `handDeckt` faux, `handVermerk` {} — l'aperçu d'hier à l'octet.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const EINE_HAND_SCHALTER = "zwilling:alle_sinne_1213";
/** Niveau qu'il faut à une étape pour partir sur le oui unique (exécute après accord, ch. 14). */
export const HAND_NOETIG_SAMMEL = 3;
/** Niveau qu'il faut pour agir sans aucun oui (Daueraufträge, Netz « Auto ») : exécute seul dans ses limites. */
export const HAND_NOETIG_ALLEIN = 4;

export const HAND_WORT = Object.freeze({
  wartet: "Wartet auf Ja: die Katalogzeile erlaubt noch kein gemeinsames Ja (erst ab Stufe 3).",
  gedeckt: "Vom gemeinsamen Ja gedeckt: die Katalogzeile steht auf Stufe 3 oder höher.",
  ohneZeile: "Wartet auf Ja: dieser Schritt hat keine Katalogzeile.",
  allein: "Wartet auf Ja: selbstständig erst ab Stufe 4 der Katalogzeile.",
  stufe: "Stufe",
});

export function eineHandAn() {
  try { return schalterAn(EINE_HAND_SCHALTER) === true; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

const CACHE_MS = 2 * 60 * 1000;
let cache = null;
export function _eineHandZuruecksetzen() { cache = null; }

/** Les niveaux du serveur : { an: true, kette: { "abwesenheit#2": { stufe, grenze, katalog_id } }, dauerauftrag, … }.
 *  AUS : null, sans appel. Refus ou panne : null (rien n'est couvert de plus qu'hier). */
export async function eineHandLesen({ rpc = echtesRpc, an = eineHandAn, jetzt = Date.now() } = {}) {
  if (!an()) return null;
  if (cache && jetzt - cache.am < CACHE_MS) return cache.wert;
  let d = null;
  try { d = await rpc("zwilling_eine_hand_lesen", {}); } catch { d = null; }
  const wert = d && typeof d === "object" && d.kette && typeof d.kette === "object" ? { ...d, an: true } : null;
  if (wert) cache = { am: jetzt, wert };
  return wert;
}

const element = (def, s) => `${String((def && def.code) || "")}#${Number(s && s.nr) || 0}`;
const stufeVon = (hand, def, s) => {
  const z = hand && hand.kette ? hand.kette[element(def, s)] : null;
  return z && Number.isInteger(z.stufe) ? z : null;
};

/** Le oui unique couvre-t-il cette étape (non noyau, non assignée) ? Seulement si sa ligne est au niveau 3+. */
export function handDeckt(hand, def, s) {
  if (!hand || hand.an !== true || !s || s.kern || s.zugewiesen) return false;
  const z = stufeVon(hand, def, s);
  return !!z && z.stufe >= HAND_NOETIG_SAMMEL;
}

/** Ce que l'aperçu dit d'une étape non noyau. AUS ou étape noyau : {} (rien n'est ajouté). */
export function handVermerk(hand, def, s, frei) {
  if (!hand || hand.an !== true || !s || s.kern) return {};
  const z = stufeVon(hand, def, s);
  if (!z) return { hand: { stufe: null, noetig: HAND_NOETIG_SAMMEL, grund: HAND_WORT.ohneZeile } };
  return { hand: { stufe: z.stufe, noetig: HAND_NOETIG_SAMMEL, katalog_id: z.katalog_id || null,
    grund: frei ? HAND_WORT.gedeckt : HAND_WORT.wartet } };
}

/** Le niveau d'une préparation de Dauerauftrag : elle « wartet auf Ja » tant que la ligne n'est pas au niveau 4. */
export function dauerauftragHand(hand) {
  if (!hand || hand.an !== true) return null;
  const z = hand.dauerauftrag && Number.isInteger(hand.dauerauftrag.stufe) ? hand.dauerauftrag : null;
  return { stufe: z ? z.stufe : null, noetig: HAND_NOETIG_ALLEIN, darf: !!z && z.stufe >= HAND_NOETIG_ALLEIN,
    grund: z && z.stufe >= HAND_NOETIG_ALLEIN ? null : HAND_WORT.allein };
}

/** Empreinte [0-9a-f]{16} (FNV-1a) : l'identifiant du dossier (qui peut porter un nom) ne quitte pas le poste. */
function huelle(s) {
  const t = String(s == null ? "" : s);
  const fnv = (seed) => { let h = seed >>> 0; for (let i = 0; i < t.length; i += 1) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, "0"); };
  return fnv(2166136261) + fnv(374761393);
}
const gemessen = new Set();
/** Une étape exécutée ou en erreur est mesurée une fois (le serveur dédoublonne aussi). Jamais d'exception. */
export async function eineHandMessen(kette, nr, ketteId, rang, stand, { rpc = echtesRpc, an = eineHandAn } = {}) {
  try {
    if (!an() || (stand !== "erledigt" && stand !== "fehlgeschlagen")) return null;
    const el = `${String(kette || "")}#${Number(nr) || 0}`;
    const schluessel = `${huelle(ketteId)}|${el}|${Number(rang) || 0}`;
    if (gemessen.has(schluessel)) return null;
    gemessen.add(schluessel);
    return await rpc("zwilling_eine_hand_messen", { p_element: el, p_schluessel: schluessel,
      p_ergebnis: stand === "erledigt" ? "ausgefuehrt" : "fehler" });
  } catch { return null; }
}
