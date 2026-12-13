// ============================================================
//  N3 « reste Q2 », contre-audit 6.T7 (13.12.2026) — LES BEHINDERUNGEN DU BAUTAGEBUCH POUR LES CANDIDATS DE NACHTRAG
//  (clé n3:q2_reste_1213 ; l'appelant — ProjekteBereich — ne lit que clé AN).
//  La lecture : bautagebuch_liste (la porte du bureau, 20261113432760 ; 400 jours au plus), les 400 derniers jours de Berlin.
//  Au mieux : un refus (compte sans baustellen.write, Bautagebuch éteint) ou une panne rend [] — les candidats d'hier
//  restent, rien ne casse. Le repository est importé à l'appel (AUS : rien n'est chargé).
//  La règle (quelle Behinderung devient quel candidat) vit dans logic.js (nachtragKandidaten, section 6) : pure.
// ============================================================
export const BH_TAGE = 400;

const berlinTag = (d) => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d); } catch { return ""; } };
const minus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

/** → les entrées du Bautagebuch (au plus 400 jours), ou [] si la lecture échoue. */
export async function bautagebuchFuerKandidaten({ jetzt = new Date(), liste = null } = {}) {
  const bis = berlinTag(jetzt);
  if (!bis) return [];
  try {
    const lesen = liste || (await import("../bautagebuch/repository.js")).bautagebuchRepository.liste;
    const l = await lesen(minus(bis, BH_TAGE), bis);
    return Array.isArray(l) ? l : [];
  } catch { return []; }
}
