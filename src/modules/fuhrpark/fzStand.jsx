// A4 24.12.2026 — la confirmation d'un geste du Fuhrpark : « gespeichert » seulement quand le serveur l'a (lib/ehrlicheRueckmeldung.js).
//  Tout le Fuhrpark s'écrit sous une clé ; elle quitte la file du téléphone dès que le serveur a répondu.
import { tt } from "../../i18n.js";
import { standOderWartet, WARTET_GERAET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { FUHRPARK_KEY } from "./repository.js";
import { fz4Toast } from "./fzIkon.jsx";

/** `toast(...fzStand(text, ton))` */
export const fzStand = (text, ton) => standOderWartet(FUHRPARK_KEY, text, ton, fz4Toast("⚠", tt(WARTET_GERAET_TEXT)));
