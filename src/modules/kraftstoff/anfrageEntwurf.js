// Le brouillon d'une Kraftstoff-Anfrage, gardé sur l'appareil. Fermer l'app ou perdre le réseau le garde ; « Abbrechen » le vide (MA-3, 24.12.,
// vu par MA-RECETTE : la demande suivante s'ouvrait à l'étape 2, déjà remplie).
export const entwurfKey = (maId) => "v2:kraftstoff:entwurf:" + (maId || "?");
export function entwurfVerwerfen(maId) { try { localStorage.removeItem(entwurfKey(maId)); } catch { /* localStorage indisponible */ } }
