// ============================================================
//  T44 · I1 (16.11.2026, DIAG) — fiche 42-I1 : LES MESSAGES D'ERREUR DES
//  MODULES PASSENT PAR fehlerKlartext, derrière la clé `fehler:klartext_breit`.
//  Les sites setFehler/setMeldung/setRefus … des modules enveloppent leur texte
//  dans klartextBreit(…) :
//   · AUS (défaut, carte vide, lecteur absent ou en échec) : le texte d'hier,
//     inchangé, octet pour octet ;
//   · AN : fehlerKlartext(texte) — un deutscher Satz ; un texte déjà allemand
//     reste tel quel, l'original va dans letzteRohfehler() (Diagnose).
//  Lecteur PUR de la carte (lib/schalterKarte.js, posé par backendFlag) : aucun
//  import du magasin ni de Supabase depuis les modules.
// ============================================================
import { fehlerKlartext } from "./fehlerKlartext.js";
import { schalterAn } from "./schalterKarte.js";

export const KLARTEXT_BREIT_SCHALTER = "fehler:klartext_breit";

export function klartextBreit(alt) {
  const an = (() => { try { return schalterAn(KLARTEXT_BREIT_SCHALTER) === true; } catch { return false; } })();
  return an ? fehlerKlartext(alt) : alt;
}
