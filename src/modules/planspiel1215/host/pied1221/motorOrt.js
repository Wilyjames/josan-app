// C2-PLAN-MOTOR · 22.12.2026 — le moteur vivant sous les lieux de la ville (registre host/innenPied1221.js). Clé planspiel:plan_konzept_1222.
import { motorOrt, motorOrtAn } from "../plan1222/motor/ort.js";
/** Avant les autres pieds du même lieu : ce qui se passe maintenant d'abord, les outils ensuite. */
export const rang = -1;
export const passt = (id) => motorOrt(id);
export const an = (k) => (k ? motorOrtAn(k) : motorOrtAn());
export const laden = () => import("../plan1222/motor/MotorOrt.jsx").then((m) => m.MotorOrt);
export const dazu = (app) => ({ app: app || null, profil: String((app && (app._profil || app.profil)) || "") });
/** Le canal d'alarme au-dessus de la ville, dès l'ouverture (Geschäftsführung seule ; rien à signaler : rien). */
export const stadtOffen = (app, profil) => { if (typeof document !== "undefined") import("../plan1222/motor/kopf.js").then((m) => m.alarmKopf(app, profil)).catch((e) => { console.error(e); }); };
