// K5 ville-passation · 22.12.2026 — la passation DANS le bâtiment d'un profil (registre host/innenPied1221.js). Clé planspiel:ville_passation_1222.
import { villePassationAn } from "../plan1222/ville-passation/schalter.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";
export const passt = (id) => { const m = /^prof\.(\w+)$/.exec(String(id == null ? "" : id).trim()); return m && Object.prototype.hasOwnProperty.call(DROLE_LABEL, m[1]) ? { profil: m[1] } : null; };
export const an = (k) => (k ? villePassationAn(k) : villePassationAn());
export const laden = () => import("../plan1222/ville-passation/teil.js").then((m) => m.PassationInnen);
/** « Zur Vertretung » : le bâtiment suivant de la ville (le pont existant des intérieurs). */
export const dazu = (app) => ({ ich: app && typeof app.profil === "string" ? app.profil : null });
