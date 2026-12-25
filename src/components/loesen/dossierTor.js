// 25.12.2026 (LOTS-RESTES) · DIE TÜR DES DOSSIERS : gerechnet wird mit dem ganzen Plan des Büros. Ein Mitarbeiter bekommt die Knöpfe zu seiner Sache,
//  aber nie diese Rechnung : sie wird auf seinem Telefon nicht einmal geladen. Beleg : scripts/c2-sicht-ma-tete/inventar.test.mjs, « la porte ».
export const dossierLaden = async (wer, holen = () => import("../../modules/zwillingFolgen/dossierRechnen.js")) => (wer && wer.drole && wer.drole !== "mitarbeiter" ? holen() : null);
