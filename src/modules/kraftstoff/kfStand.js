// A4 24.12.2026 — la confirmation d'un geste du Kraftstoff : « gespeichert » ou « gesendet » seulement quand le serveur l'a.
import { tt } from "../../i18n.js";
import { nurAufGeraet, standOderWartet, WARTET_GERAET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { FUELREQ_KEY } from "./repository.js";

export const kfWartet = () => nurAufGeraet(FUELREQ_KEY);
/** `toast(...kfStand(text, ton))` */
export const kfStand = (text, ton) => standOderWartet(FUELREQ_KEY, text, ton, "⚠ " + tt(WARTET_GERAET_TEXT));
