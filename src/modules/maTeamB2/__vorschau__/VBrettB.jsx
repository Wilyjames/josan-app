// Harnais de la porte : le Schwarzes Brett BRANCHÉ, au seed (forme useAnschlaege, lecteur MA-13).
import "../MaTeamUnterSchirm.jsx"; import "../team-b2.css";
import TeamBrett from "../TeamBrett.jsx";
import { maBrettAnsicht } from "../maBrettAnsicht.js";
import { SEED_BRETT_LISTE } from "../seedPalette.maTeamB2.js";
export default function VBrettB() {
  return <TeamBrett ansicht={maBrettAnsicht(SEED_BRETT_LISTE, { leserId: "ma-13", jetzt: "2026-11-08T08:00:00Z" })} />;
}
