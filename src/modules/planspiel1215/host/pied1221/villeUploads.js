// K4 · 22.12.2026 — le pied des bâtiments qui reçoivent des Belege, Fotos ou Dokumente (registre host/innenPied1221.js).
// Clé planspiel:ville_uploads_1222 : AUS, `an` rend false → ce fichier ne charge et ne lit rien.
import { innenEintrag } from "../innen.js";
import { ortVon } from "../plan1222/ville-uploads/haeuser.js";
import { villeUploadsAn } from "../plan1222/ville-uploads/schalter.js";

export const rang = 10;
/** Une maison de la carte (« bau.… ») est UNE Baustelle : seulement ses Belege. */
export const passt = (id) => { if (/^bau\./.test(String(id ?? "").trim())) return { ort: "baustelle", bauId: String(id).trim() }; const ort = ortVon(innenEintrag(id)); return ort ? { ort } : null; };
export const an = (k) => (k ? villeUploadsAn(k) : villeUploadsAn());
export const laden = () => import("../plan1222/ville-uploads/Weg.jsx").then((m) => m.default);
/** Le profil de la ville : ses droits d'écran décident ce qui se lit. */
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null, appBaustellen: (app && app.baustellen) || null, weeks: (app && app._innenQ && app._innenQ.weeks) || null, heute: app && typeof app._heute === "string" ? app._heute : null, stand: (app && app._vuStand) || 0 });
