// ============================================================
//  T41 · P57-B — le profil du Mitarbeiter (ProfilMaquette) reçoit les morceaux neufs de
//  src/ma/MaProfilDokumente.jsx : « Meine Dokumente », le compte sans fiche (MaOhneAkte)
//  au lieu de « Profil nicht gefunden. », et « Änderung melden » dans MEINE DATEN.
//  INTERRUPTEUR : read_from["ma:meine_dokumente"] = "an" (la clé de la migration 433050,
//  qui garde aussi la RPC meine_dokumente). AUS (défaut, carte illisible comprise) = aujourd'hui.
//  Fiche : docs/schalter/ma-meine-dokumente-profil.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MEINE_DOKUMENTE_SCHALTER = "ma:meine_dokumente";
/** AUS par défaut ; une carte illisible vaut AUS. */
export function meineDokumenteAn() { try { return schalterAn(MEINE_DOKUMENTE_SCHALTER) === true; } catch { return false; } }
