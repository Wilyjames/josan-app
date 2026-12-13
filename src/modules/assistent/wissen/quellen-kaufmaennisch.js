// JOSAN VOLL (Z1, 13.12.2026) — groupe « kaufmaennisch » : ce que l'hôte lit pour Josan, en lecture seule.
// Chaque entrée : nom → async (ctx) => données. ctx = { drole, ansichten, kontoId, person }.
// Le résultat entre dans welt.wissen[nom] ; une erreur → null (« nicht gelesen »), jamais une exception.
export const QUELLEN = {};
