// C2-KONZEPT-RECHTE AU-6.22 · 22.12.2026 — le pied du bâtiment « Einsatzleiter » (registre host/innenPied1221.js) : les justificatifs de
// faisabilité remis depuis « Wenn? », ligne pour ligne comme chez leur auteur. Clé planspiel:wenn_neues_projekt_1222.
import { schalterAn } from "../../../../lib/schalterKarte.js";
const NEUES_PROJEKT = "planspiel:wenn_neues_projekt_1222";   // écrit ici : neuesProjekt1222.js tirerait le Regler dans la ville
export const MACHBARKEIT_ORT = "prof.einsatzleiter";
export const passt = (id) => (id != null && String(id).trim() === MACHBARKEIT_ORT ? { ort: MACHBARKEIT_ORT } : null);
export const an = (k) => (k ? k(NEUES_PROJEKT) === true : schalterAn(NEUES_PROJEKT) === true);
export const laden = () => import("../plan1222/projekt/MachbarkeitOrt.jsx").then((m) => m.MachbarkeitOrt);
export const dazu = (app) => ({ heute: (app && app._heute) || undefined, profil: app && typeof app._profil === "string" ? app._profil : null });
