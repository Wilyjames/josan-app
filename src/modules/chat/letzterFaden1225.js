// 25.12.2026 · MA-TELEFON — die drei Lesungen der Team-Fäden mit der Kopie des Geräts (lib/letzterStand1225.js ; aus : die Lesung allein).
//  Nur für die Schirme, die einen Faden ZEIGEN : wer eine Lesung als Beweis braucht, ruft weiter teamServer und gruppenServer.
import { mitLetztemStand } from "../../lib/letzterStand1225.js";
import { gruppenServer } from "./gruppen.js";
import { teamServer } from "./teamRechte.js";
export const FADEN = Object.freeze({ team: "team", alle: "alle", gruppen: "gruppen", gruppe: (id) => "g:" + id });
export const alleZeigen = () => mitLetztemStand(FADEN.alle, () => teamServer.alleLesen(null));
export const gruppenZeigen = () => mitLetztemStand(FADEN.gruppen, () => gruppenServer.meine());
export const gruppeZeigen = (id) => mitLetztemStand(FADEN.gruppe(id), () => gruppenServer.lesen(id));
