// ============================================================
//  V2-MZ · A53-3 (19.12.2026) — la lecture des décisions pour le résumé de retour (rueckgabe.js, pur). Clé
//  fix:v2_a53_rueckweg_1219 : AUS, ou aucune Vertretung aujourd'hui → la réponse de l'écran elle-même, rien n'est lu.
// ============================================================
import { v2A53An } from "./schalter.js";
import { dossierLesen } from "../dossier/speicher.js";

const txt = (x) => (x == null ? "" : String(x).trim());
// La porte réseau n'est PAS importée ici (supabase.js tire la paie : banc v2/__tests__/keine-paie.test.js) : l'hôte hors v2
// (tagesbericht/index.js, ligne existante) la pose par `rueckgabeTorSetzen({ rpc, konto })`. Sans hôte : « nicht gelesen ».
let TOR = { rpc: null, konto: null };
export function rueckgabeTorSetzen({ rpc = null, konto = null } = {}) { TOR = { rpc: typeof rpc === "function" ? rpc : null, konto: typeof konto === "function" ? konto : null }; }

/** Ajoute à la réponse de l'écran les décisions lues (seulement sous la clé ET s'il y a une Vertretung à rendre).
 *  AUS, ou aucune Vertretung : la réponse elle-même (même référence). Bancs : `dienste` = { rpc, konto } ; sinon la porte posée par l'hôte. */
export async function mitEntscheidungen(antwort, { dienste = null, an = v2A53An } = {}) {
  const v = antwort && antwort.vertretung;
  if (!an() || !v || !Array.isArray(v.ich_vertrete) || !v.ich_vertrete.length) return antwort;
  let ent; let bis = null;
  try {
    const d = dienste || TOR;
    if (typeof d.rpc !== "function" || typeof d.konto !== "function") return { ...antwort, vertretung: { ...v, entscheidungen: { fehler: true } } };
    const ich = txt(await d.konto());
    const r = await dossierLesen(null, { rpc: d.rpc });
    ent = ich && r && r.lief && Array.isArray(r.dossiers) ? { ich, dossiers: r.dossiers } : { fehler: true };
    try { const b = await d.rpc("zwilling_vertretung_bis_lesen", {}); bis = Array.isArray(b) ? b : null; } catch { bis = null; }   // A56 (b) : absente / refusée → null (texte d'hier)
  } catch { ent = { fehler: true }; }
  return { ...antwort, vertretung: { ...v, entscheidungen: ent, ...(bis ? { bisListe: bis } : {}) } };
}
