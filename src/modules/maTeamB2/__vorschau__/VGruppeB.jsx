// Harnais de la porte : le sous-écran BRANCHÉ (MaTeamUnterSchirm), servi par un serveur de banc au seed.
import MaTeamUnterSchirm from "../MaTeamUnterSchirm.jsx"; import "../team-b2.css";
import { SEED_GRUPPE_LESEN } from "../seedPalette.maTeamB2.js";
const server = { lesen: async () => SEED_GRUPPE_LESEN, bestaetigen: async () => {} };
export default function VGruppeB() {
  return <MaTeamUnterSchirm art="gruppe" id="g-unt" server={server} jetzt="2026-11-08T06:42:00Z" />;
}
