// ============================================================
//  V2 · ANSICHT · prognose134/hostLesen.js (V2-RACCORD, I166b, 19.12.2026) — la lecture de l'hôte PrognoseEchtHost, pure
//  et testable sans DOM : client absent, lecture en échec ou résultat vide → « nicht gelesen » (jamais une valeur inventée).
// ============================================================
import { prognoseEchtLesen, NICHT_GELESEN, TABELLE } from "./prognoseEcht.js";

/** Tant que rien n'est lu : la source « nicht gelesen ». */
export const NOCH_NICHT = Object.freeze({ aus: false, recht: true, gelesen: false, quellen: Object.freeze({ [TABELLE]: NICHT_GELESEN }),
  text: `Gespeicherte Prognosen: ${NICHT_GELESEN}` });

/** → Promise du résultat à rendre (ne rejette jamais). */
export async function prognoseHostLesen({ client = null, profil = "", jetzt = new Date(), lesen = prognoseEchtLesen } = {}) {
  if (!client) return NOCH_NICHT;
  try { const r = await lesen(client, { profil, jetzt }); return r && typeof r === "object" ? r : NOCH_NICHT; } catch { return NOCH_NICHT; }
}
