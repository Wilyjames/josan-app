// Harnais de la porte : le Sakra-Kanal BRANCHÉ, au seed (magasin state:sakrakanal, lecteur MA-13).
import "../MaTeamUnterSchirm.jsx"; import "../team-b2.css";
import TeamSakra from "../TeamSakra.jsx";
import { maSakraAnsicht } from "../maSakraAnsicht.js";
import { SEED_SAKRA_STORE, SEED_SAKRA_LESER } from "../seedPalette.maTeamB2.js";
export default function VSakraB() {
  return <TeamSakra ansicht={maSakraAnsicht(SEED_SAKRA_STORE, { ...SEED_SAKRA_LESER, jetzt: "2026-11-08T08:00:00Z" })} />;
}
