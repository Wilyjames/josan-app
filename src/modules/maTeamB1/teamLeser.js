// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — M3 (rejet C.rel-k4, fuite viewAs B.k5) : la SEULE porte des lectures
//  de l'onglet Team qui répondent pour auth.uid() — donc pour le COMPTE CONNECTÉ, pas pour le profil vu :
//   · anforderungenRepository.fuerDich()  → team_fuer_dich_lesen (auth.uid) ;
//   · gruppenServer.meine()              → team_gruppen_meine (ich := auth.uid) ;
//   · teamServer.alleLesen()             → team_alle_* (gelesen / mein du compte connecté).
//  En Nur-Ansicht (viewAs, nurLesen), AUCUN appel ne part : chaque lecture rend null
//  (pas de chiffre, pas de Gruppen, pas d'Alle) — jamais les données du Dispo comme celles du MA.
// ============================================================
import { anforderungenRepository } from "../anforderungen/index.js";
import { gruppenServer } from "../chat/gruppen.js";
import { teamServer } from "../chat/teamRechte.js";

const nichts = () => Promise.resolve(null);
export function teamLeser(nurLesen) {
  if (nurLesen) return { fuerDich: nichts, gruppenMeine: nichts, alleLesen: nichts };
  return {
    fuerDich: () => anforderungenRepository.fuerDich(),
    gruppenMeine: () => gruppenServer.meine().catch(() => null),
    alleLesen: () => teamServer.alleLesen(null).catch(() => null),
  };
}
