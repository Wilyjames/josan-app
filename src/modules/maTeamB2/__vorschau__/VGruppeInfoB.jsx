// Harnais de la porte : la fiche Info BRANCHÉE, au seed (modèle maGruppeAnsicht).
import "../MaTeamUnterSchirm.jsx";
import TeamGruppe from "../TeamGruppe.jsx";
import { maGruppeAnsicht } from "../maGruppeAnsicht.js";
import { SEED_GRUPPE_LESEN } from "../seedPalette.maTeamB2.js";
export default function VGruppeInfoB() {
  return <TeamGruppe ansicht={maGruppeAnsicht(SEED_GRUPPE_LESEN, { jetzt: "2026-11-08T06:42:00Z" })} infoOffen />;
}
