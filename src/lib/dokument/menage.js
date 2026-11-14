// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — LE MÉNAGE, PAR L'APP, SUR CONFIRMATION.
//
//  Les LN vorbereitet et Checklisten nés AUTOMATIQUEMENT du Wochenplan et
//  jamais utilisés (lnZeitraum.js#menageInventar) peuvent être ARCHIVÉS —
//  archivage logique par la porte `archivieren` (état « archiviert », trace au
//  Verlauf, motif obligatoire), jamais supprimés : aucune ligne n'est effacée,
//  rien ne passe par SQL.
//
//  TROIS SERRURES, toutes nécessaires :
//    1. l'interrupteur `ln:menage` (app_config read_from, AUS par défaut) ;
//    2. `bestaetigt === true`, la confirmation EXPLICITE de la personne ;
//    3. chaque id est re-jugé sur la liste du moment : une pièce devenue
//       utilisée entre l'inventaire et le clic n'est pas touchée.
//  Aucun écran ne l'appelle encore : A décide quand et pour qui l'ouvrir.
// ============================================================
import { menageInventar, SCHALTER_MENAGE } from "../lnZeitraum.js";

export const MENAGE_GRUND = "Ménage: automatisch aus dem Wochenplan erzeugt und nie benutzt (archiviert, nicht gelöscht)";

export async function menageAktiv({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try { const { schalterAn } = await import("../../data/backendFlag.js"); return !!schalterAn(SCHALTER_MENAGE); }
  catch { return false; }
}

/** Archive, sur confirmation, les ids demandés qui sont ENCORE inutilisés. */
export async function menageArchivieren({ ablage, dokumente, ids = [], bestaetigt = false, von = null, schalter = null, zugeordneteIds = null, autoIds = null } = {}) {
  if (!(await menageAktiv({ schalter }))) return { refus: { code: "schalter_aus", text: "Der Ménage ist ausgeschaltet (ln:menage)." }, archiviert: [] };
  if (bestaetigt !== true) return { refus: { code: "ohne_bestaetigung", text: "Ohne ausdrückliche Bestätigung wird nichts archiviert." }, archiviert: [] };
  if (!ablage || typeof ablage.archivieren !== "function") return { refus: { code: "keine_porte", text: "Keine Dokumentenablage." }, archiviert: [] };
  const inv = menageInventar(dokumente, { zugeordneteIds, autoIds });
  const frei = new Set(inv.unbenutzt.ids);
  const archiviert = [], uebersprungen = [];
  for (const id of Array.isArray(ids) ? ids : []) {
    if (!frei.has(id)) { uebersprungen.push({ id, grund: "nicht_unbenutzt" }); continue; }
    const r = await ablage.archivieren(id, { grund: MENAGE_GRUND, von });
    if (r && r.refus) uebersprungen.push({ id, grund: r.refus.code || "refus" });
    else archiviert.push(id);
  }
  return { refus: null, archiviert, uebersprungen };
}
