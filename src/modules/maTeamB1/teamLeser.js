// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — M3 (rejet C.rel-k4, fuite viewAs B.k5) : la SEULE porte des lectures
//  de l'onglet Team qui répondent pour auth.uid() — donc pour le COMPTE CONNECTÉ, pas pour le profil vu :
//   · anforderungenRepository.fuerDich()  → team_fuer_dich_lesen (auth.uid) ;
//   · gruppenServer.meine()              → team_gruppen_meine (ich := auth.uid) ;
//   · teamServer.alleLesen()             → team_alle_* (gelesen / mein du compte connecté).
//  En Nur-Ansicht (viewAs, nurLesen), AUCUN appel ne part : chaque lecture rend null
//  (pas de chiffre, pas de Gruppen, pas d'Alle) — jamais les données du Dispo comme celles du MA.
// ============================================================
import { anforderungenRepository } from "../anforderungen/anforderungen.js";
import { alleZeigen, gruppenZeigen } from "../chat/letzterFaden1225.js";   // 25.12 : ohne Antwort die Kopie des Geräts (netz:letzter_stand_1225 ; aus : gruppenServer und teamServer allein)
import { tauschRepository } from "../anforderungen/tauschRepository.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../antraege/repository.js"; import { lesbarAn } from "../../lib/lesbarErledigt1215.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { paletteLaden } from "./paletteLaden.js";

const nichts = () => Promise.resolve(null);
// B1-r6 (M24) : le monde palette (DEV, ?dev=ma&welt=palette) lit SEED_MA_TEAM_B1 ; il ne fait AUCUN appel serveur (la garde sans session en comptait 4 :
// team_alle_lesen, team_fuer_dich_lesen ×2, team_tausch_lesen). En production paletteLaden() rend null : rien ne change.
const ohnePalette = (lesen) => async () => { const pm = await paletteLaden(); return pm && pm.paletteTeam() ? null : lesen(); };
// t-mateam · PR-ma-l-06 (11.11) : deux lectures de Für dich PENDANT la même attente partagent UNE requête
// (team_fuer_dich_lesen partait deux fois à l'ouverture de Team). Aucun cache : rendue (ou en erreur), la suivante repart.
let fuerDichUnterwegs = null;
const fuerDichEinmal = (lesen) => () => {
  if (fuerDichUnterwegs) return fuerDichUnterwegs;
  const p = Promise.resolve().then(lesen);
  fuerDichUnterwegs = p;
  const frei = () => { if (fuerDichUnterwegs === p) fuerDichUnterwegs = null; };
  p.then(frei, frei);
  return p;
};
export function teamLeser(nurLesen) {
  // B1-r3 : Für dich lit aussi team_tausch_lesen (auth.uid) et les Anträge (TS-02) — même porte, même règle
  if (nurLesen) return { fuerDich: nichts, gruppenMeine: nichts, alleLesen: nichts, tauschLesen: nichts, antraege: nichts };
  return {
    fuerDich: fuerDichEinmal(ohnePalette(() => anforderungenRepository.fuerDich())),   // PR-ma-l-06
    gruppenMeine: ohnePalette(() => gruppenZeigen().catch(() => null)),
    alleLesen: ohnePalette(() => alleZeigen().catch(() => null)),
    tauschLesen: ohnePalette(() => tauschRepository.lesen()),
    antraege: ohnePalette(() => sonstigeAntraegeRepository.uebersicht().then((r) => { if (lesbarAn() && leseFehlerFuer(SONSTIGE_KEY)) throw new Error("Anträge nicht gelesen"); return r; })),
  };
}
