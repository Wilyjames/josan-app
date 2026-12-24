// 24.12.2026 · T5, lot 6c (COORD, 20:15) — le délai d'Einspruch d'un ordre qui touche une Schicht. PUR, sans import.
// 24 h ; sinon il finit au plus tard 2 h avant le début (heures entières : le serveur compte en heures) ; moins d'une heure : null, une personne décide.
export const FRIST_STUNDEN = 24, VOR_BEGINN_STUNDEN = 2;
const STUNDE = 3600000;
export function einspruchStundenFuer(beginnMs, jetzt = Date.now()) {
  if (!Number.isFinite(beginnMs)) return null;
  const h = Math.floor((beginnMs - VOR_BEGINN_STUNDEN * STUNDE - jetzt) / STUNDE);
  return h >= 1 ? Math.min(FRIST_STUNDEN, h) : null;
}
