// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ② la session, prêtée par l'hôte.
//  Le Worker a le jeton d'accès, jamais celui de renouvellement : deux clients qui renouvellent la même session déconnectent la personne.
//  Un jeton près de sa fin est redemandé à l'hôte ; lui seul le renouvelle, par le chemin de l'app.
// ============================================================
/** Sous ce délai avant la fin du jeton, l'hôte est demandé d'abord. */
export const BALD_MS = 60000
let sitzung = null, fragen = async () => null, unterwegs = null
const hoerer = new Set()
/** Ce que l'hôte peut prêter : tout sauf le jeton de renouvellement. */
export const ohneErneuern = (s) => { if (!s || !s.access_token) return null; const { access_token, expires_at, expires_in, token_type, user } = s; return { access_token, expires_at, expires_in, token_type, user } }
export function sitzungSetzen(s) { sitzung = ohneErneuern(s); for (const f of [...hoerer]) { try { f(sitzung ? 'TOKEN_REFRESHED' : 'SIGNED_OUT', sitzung) } catch (e) { console.error(e) } } }
export function fragenSetzen(f) { fragen = f }
export const sitzungJetzt = () => sitzung
export function sitzungHoeren(f) { hoerer.add(f); return () => hoerer.delete(f) }
/** Le jeton à envoyer ; null : pas connecté (le serveur répond alors comme à un inconnu). */
export async function jeton(jetzt = Date.now()) {
  if (sitzung && (!sitzung.expires_at || sitzung.expires_at * 1000 - jetzt > BALD_MS)) return sitzung.access_token
  if (!unterwegs) unterwegs = Promise.resolve().then(fragen).then((s) => { if (s) sitzungSetzen(s) }, () => {}).finally(() => { unterwegs = null })
  await unterwegs; return sitzung ? sitzung.access_token : null
}
