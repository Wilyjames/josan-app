// 09.11 MA-DESIGN-2c — « Deine Lage » au téléphone : le menu de l'en-tête (MaKopfTor) l'ouvre en feuille dans Heute
// (MaHeute écoute cet événement). Au bureau, la carte repliée reste dans la colonne de droite.
export const LAGE_EREIGNIS = "ma:lage-oeffnen";
export function lageOeffnen() { try { if (typeof window !== "undefined") window.dispatchEvent(new Event(LAGE_EREIGNIS)); } catch { /* rien */ } }
