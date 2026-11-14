// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04, Befund 04-1.
//
//  « MEINE DOKUMENTE » : ce que la Verwaltung a déposé pour CE Mitarbeiter
//  (contrat, attestations, Belehrungen, Nachweise), lu par la porte étroite
//  `meine_dokumente()` (migration 20261031123100). Même doctrine que
//  `lohn/meineAbrechnungen.js` :
//    `null` = je ne sais pas (démo, pas de serveur, migration pas posée) ;
//    `[]`   = je sais, et il n'y en a aucun.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js";

const txt = (v) => (v == null ? "" : String(v));

/** Une ligne du serveur, dans la forme que l'écran lit. */
export const ausReihe = (r) => ({
  id: txt(r && r.id),
  typId: txt(r && r.typ_id),
  name: txt(r && r.name) || "Dokument",
  kategorie: txt(r && r.kategorie),
  ausgestellt: txt(r && r.ausgestellt),
  ablauf: txt(r && r.ablauf),
  fileId: txt(r && r.datei_id),
  fname: txt(r && r.fname),
});

/** Les documents du compte connecté, ou `null` si la porte n'est pas là. */
export async function meineDokumente() {
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    if (!supabase) return null;
    const { data, error } = await supabase.rpc("meine_dokumente");
    if (error || !Array.isArray(data)) return null;
    return data.map(ausReihe).filter((d) => d.id);
  } catch {
    return null;
  }
}

/** Repli sans serveur : les documents actifs du MA lus dans `verwaltung`
 *  (démo, ou rôle qui lit déjà la Personalakte). */
export function dokumenteAusVerwaltung(verwaltung, maId) {
  const V = verwaltung && typeof verwaltung === "object" ? verwaltung : null;
  if (!V || !Array.isArray(V.maDokumente) || !maId) return [];
  const typen = new Map((Array.isArray(V.dokumentTypen) ? V.dokumentTypen : []).filter((t) => t && t.id).map((t) => [t.id, t]));
  return V.maDokumente
    .filter((d) => d && typeof d === "object" && !d.deletedAt && txt(d.mitarbeiterId) === txt(maId))
    .map((d) => {
      const t = typen.get(d.typId);
      return ausReihe({ id: d.id, typ_id: d.typId, name: t && t.name, kategorie: t && t.kategorie,
        ausgestellt: d.ausgestelltAm, ablauf: d.ablaufAm, datei_id: d.dateiId, fname: d.fname });
    });
}

/** Ce que l'écran montre : le serveur s'il a répondu, sinon le repli. */
export function dokumenteAnzeigen(vomServer, verwaltung, maId) {
  return Array.isArray(vomServer) ? vomServer : dokumenteAusVerwaltung(verwaltung, maId);
}

/** 04-1, seconde moitié : un Nachweis repris de la Verwaltung (`ausDokument`)
 *  retrouve le fichier de SA pièce, pour que « ansehen » revienne. */
export function nachweiseMitDatei(meineQ, dokumente) {
  if (!Array.isArray(meineQ)) return meineQ;
  const nachId = new Map((Array.isArray(dokumente) ? dokumente : []).filter((d) => d && d.fileId).map((d) => [d.id, d]));
  return meineQ.map((q) => {
    if (!q || q.fileId || !q.ausDokument) return q;
    const d = nachId.get(q.ausDokument);
    return d ? { ...q, fileId: d.fileId, fname: d.fname || q.fname } : q;
  });
}
