// A4 24.12.2026 — la confirmation d'un geste du bureau Kraftstoff. Pendant une panne du serveur, `sSet` se résout alors que l'écriture attend
//  encore dans la file du téléphone : « geprüft », « abgelehnt », « gesendet » seraient faux. Même phrase que le Fuhrpark (fzIkon.jsx, fz4Toast).
import { tt } from "../../i18n.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { fuelreqWartet } from "./offlineVorbehalt.js";

export const kfWort = (text) => (fuelreqWartet() ? "⚠ " + tt(WARTET_TEXT) : text);
