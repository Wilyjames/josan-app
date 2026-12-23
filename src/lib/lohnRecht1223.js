// ZWILLING-LOHN 1223 (Z4) — WER DEN LOHN IM ZWILLING SIEHT : wer den Lohn-Bereich in seinem Menü hat, niemand sonst. PUR, ohne ein Modul des Lohns
//  (das Zwilling-Band prüft das Recht, bevor es etwas vom Lohn lädt).
import { ansichtenVon } from "./roles.js";

/** Le droit de l'écran Lohn, rien d'autre : qui n'a que le suivi Büro (Einsatzleitung, QM) n'ouvre pas la chaîne. */
export const darfLohnKette = (profil, ansichten = ansichtenVon) => { const a = ansichten(profil) || []; return a.includes("lohnauto") && !["einsatzleiter", "qm"].includes(profil); };
