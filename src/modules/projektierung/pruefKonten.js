// ============================================================
//  VAGUE 3 · F3 (C19, 30.11.2026) — LES COMPTES QU'ON PEUT NOMMER POUR LA PLANPRÜFUNG (lecture seule).
//  Une lecture de `dispo_team_konten` (20261106140100 : id, email, drole, aktiv ; lisible par un compte Dispo
//  actif) et de la session (l'id du compte connecté, pour l'écarter). La règle du choix est `pruefKandidaten`
//  (dossier.js). Échec, démo, hors ligne : une liste vide — l'écran n'offre alors aucun choix, la cloche va aux
//  profils comme avant. Appelé seulement sous la clé projektierung:pruefer_person_glocke_1130.
// ============================================================
//  VAGUE 4 · G2 (C19, réserve 1) : les comptes qui ont planifié CE dossier dans le cycle en cours (`planKonten` de
//  l'enveloppe, tenu par le serveur, 20261130120000 ①) sont écartés aussi — le serveur les refuserait comme Prüfer.
//  Enveloppe illisible : aucune liste (la cloche va aux profils, comme avant).
import { pruefKandidaten } from "./dossier.js";
import { projektierungDarf } from "./schalter.js";
import { sGet } from "../../lib/storage.js";
import { dossierKey } from "./repository.js";

/** Les ids des comptes qui planifient ce dossier (minuscules) ; [] sans enveloppe ni liste ; null si la lecture lève. */
export async function planKontenLesen(dossierId) {
  try {
    const h = await sGet(dossierKey(dossierId), null);
    const l = h && typeof h === "object" && Array.isArray(h.planKonten) ? h.planKonten : [];
    return l.map((k) => String(k == null ? "" : k).trim().toLowerCase()).filter(Boolean);
  } catch { return null; }
}

export async function pruefKandidatenLesen(dossierId) {
  try {
    const { supabase } = await import("../../supabase.js");
    const [{ data: u }, { data, error }, planKonten] = await Promise.all([supabase.auth.getUser(), supabase.rpc("dispo_team_konten"), planKontenLesen(dossierId)]);
    return error || planKonten === null ? [] : pruefKandidaten(data, projektierungDarf, u && u.user && u.user.id, planKonten);
  } catch { return []; }
}
