import "../team-tokens.css";
import TeamChats from "../TeamChats.jsx";
import { chatsZeilen, chatsZahlen } from "../chatsZeilen.js";
import { SEED_MA_TEAM_B1 as S } from "../seedPalette.maTeamB1.js";
const z = chatsZeilen({ ...S, jetzt: new Date(S.jetzt) });
export default function V() { return <TeamChats zeilen={z} zahlen={{ ...chatsZahlen(z), ...S.zahlen }} held={S.held} pushAus breit />; }
