// ============================================================
//  BA-04 (12.11.2026) · « TAUSCH AN MICH » SUR LA ROUTE QUI MARCHE.
//  Les cartes de Für dich (MaFuerDich) lisaient la voie RPC team_tausch_* (tauschRepository.js), que personne
//  ne peut alimenter : `vorschlagen` n'a aucun appelant, `entscheiden` aucun écran. La demande réelle naît dans
//  les Anträge (MaSonstigeAntraege, magasin SONSTIGE_KEY) et attend le collègue au statut « kollege ».
//  Cette porte rend la MÊME forme que tauschRepository ({ lesen, antworten }) en lisant les Anträge :
//   · lesen     → { eintraege } : les Tausch « kollege » dont je suis le collègue nommé (fuer_dich: true) ;
//   · antworten → sonstigeAntraegeRepository.tauschKollegeAntwort (la garde vit dans le magasin : seul le
//                 collègue nommé répond, une absage exige son motif).
//  Qui suis-je : le mitarbeiter_id du profil de la session (même lecture qu'AuthGate.jsx:604). Sans compte MA : rien.
//  La voie RPC reste en place, non appelée d'ici (fiche docs/BA04-TAUSCH-1112/FICHE-TEAM-TAUSCH-ARCHIVIEREN.md).
// ============================================================
import { sonstigeAntraegeRepository } from "../antraege/repository.js";

async function eigeneMaId() {
  const { supabase } = await import("../../supabase.js");
  const { data } = await supabase.auth.getUser();
  const uid = data && data.user && data.user.id;
  if (!uid) return null;
  const r = await supabase.from("profiles").select("mitarbeiter_id").eq("id", uid).maybeSingle();
  return (r && r.data && r.data.mitarbeiter_id) || null;
}

/** Les Tausch qui attendent MA réponse, à la forme des cartes (tauschKarte). */
export function tauschAnMich(antraege, maId) {
  if (!maId) return [];
  return (Array.isArray(antraege) ? antraege : [])
    .filter((a) => a && a.typ === "tausch" && a.status === "kollege" && a.zielMitarbeiterId === maId)
    .map((a) => ({ id: a.id, fuer_dich: true, von: { name: a.name || "" }, grund: a.grund || "",
      schichtLabel: (a.schichtRef && a.schichtRef.label) || "" }));
}

export function tauschAntragRoute({ repo = sonstigeAntraegeRepository, maId = eigeneMaId } = {}) {
  return Object.freeze({
    async lesen() {
      const ich = await maId();
      if (!ich) return { eintraege: [] };
      const s = await repo.uebersicht();
      return { eintraege: tauschAnMich(s && s.antraege, ich) };
    },
    async antworten(id, ja, grund = null) {
      const ich = await maId();
      if (!ich) throw new Error("Kein Mitarbeiterkonto");
      return repo.tauschKollegeAntwort({ id, mitarbeiterId: ich, antwort: ja === true ? "ja" : "nein", grund });
    },
  });
}

export const tauschAntragRepository = tauschAntragRoute();
