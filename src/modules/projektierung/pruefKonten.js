// ============================================================
//  VAGUE 3 · F3 (C19, 30.11.2026) — LES COMPTES QU'ON PEUT NOMMER POUR LA PLANPRÜFUNG (lecture seule).
//  Une lecture de `dispo_team_konten` (20261106140100 : id, email, drole, aktiv ; lisible par un compte Dispo
//  actif) et de la session (l'id du compte connecté, pour l'écarter). La règle du choix est `pruefKandidaten`
//  (dossier.js). Échec, démo, hors ligne : une liste vide — l'écran n'offre alors aucun choix, la cloche va aux
//  profils comme avant. Appelé seulement sous la clé projektierung:pruefer_person_glocke_1130.
// ============================================================
import { pruefKandidaten } from "./dossier.js";
import { projektierungDarf } from "./schalter.js";

export async function pruefKandidatenLesen() {
  try {
    const { supabase } = await import("../../supabase.js");
    const [{ data: u }, { data, error }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("dispo_team_konten")]);
    return error ? [] : pruefKandidaten(data, projektierungDarf, u && u.user && u.user.id);
  } catch { return []; }
}
