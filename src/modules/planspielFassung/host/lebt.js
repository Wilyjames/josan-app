/** Le serveur répond-il ? Une ligne au plus, sans valeur ; demandé seulement quand il est tombé (direkt/dauerlauf.js). */
export const lebtNeu = (sb) => async () => { const { status, error } = await sb.from('app_state').select('key').limit(1); return !error && status >= 200 && status < 300 }
