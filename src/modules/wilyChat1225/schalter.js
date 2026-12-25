// « Wily damit beauftragen » im Chat (ZWILLING-SMART-4, 25.12.2026). CLÉ NEUVE, ÉTEINTE : team:wily_aus_chat_1225 ; exactement « an », avec la fenêtre « Wily » (josan:wily_plattform_1224). Fiche : docs/schalter/team-wily-aus-chat-1225.md
import { schalterAn } from "../../lib/schalterKarte.js";
import { wilyPlattformAn } from "../wilyPlattform1224/schalter.js";
export const ausChatAn = () => { try { return schalterAn("team:wily_aus_chat_1225") === true && wilyPlattformAn() === true; } catch { return false; } };
