// ============================================================
//  LENTEUR 06.11 · RELECTURE T2 (PREUVE-LENTEUR-2, M-1bis) — UNE LECTURE EST
//  TOMBÉE DEPUIS LE CHARGEMENT DE LA PAGE : un compteur COLLANT, sans import.
//  Le registre Lesefehler se vide à la relecture réussie, et le drapeau de
//  session morte retombe quand la session revit : ni l'un ni l'autre ne dit,
//  au premier tic de versionsTout (T+2 min), qu'une lecture du démarrage est
//  tombée (401 sur les semaines → miroir d'hier, version oubliée → écriture
//  sans CAS). Ce compteur ne redescend jamais (sauf pour les bancs).
//  Posé par : leseFehlerMelden (lib/leseFehler.js), sitzungTotMelden
//  (lib/sitzung-tot.js), planAusGeraetMelden (data/repositories/planung.js).
//  Lu par : versionsTout (premier tic → relecture complète).
// ============================================================
let gefallen = 0;
/** Une lecture est tombée (quelle qu'en soit la cause). */
export function lesungGefallenMerken() { gefallen += 1; }
/** Combien de lectures sont tombées depuis le chargement de la page. */
export function lesungenGefallenSeitLaden() { return gefallen; }
/** Pour les bancs. */
export function _lesungGefallenVergessen() { gefallen = 0; }
