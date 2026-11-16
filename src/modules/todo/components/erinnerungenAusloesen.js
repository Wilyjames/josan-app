// FN-RAPPELS — le geste sans écran (séparé du composant : un fichier de
// composant n'exporte que des composants). Appelle la porte, rend un verdict.
import { todoRepository } from "../repository.js";

/** Vorschau : combien partiraient VRAIMENT (registre du jour déduit). */
export async function erinnerungenVorschau({ repo = todoRepository, now = undefined } = {}) {
  try {
    const r = await repo.aufgabeErinnerungenVorschau({ ...(now ? { now } : {}) });
    return { ok: true, faellig: r.faellig, neu: r.neu };
  } catch (e) {
    return { ok: false, fehler: (e && e.message) || String(e) };
  }
}

// MOD-TODO 7 (11.11.2026) — UN DOUBLE TAP N'EST PAS DEUX ENVOIS, ET SURTOUT
// PAS DEUX VERDICTS. La porte est sérialisée : le second appel partait après
// le premier, trouvait le registre du jour rempli et rendait `neu = 0` — son
// verdict écrasait le vrai à l'écran (« 0 Erinnerungen gesendet — heute
// bereits gesendet », et un second toast « 0 »). Tant qu'un envoi court pour
// cette porte, le second geste reçoit LE MÊME verdict que le premier.
const LAEUFT = new WeakMap();
export async function erinnerungenAusloesen({
  repo = todoRepository, drole = "", akteur = "", schreibRechte = null, now = undefined,
} = {}) {
  if (LAEUFT.has(repo)) return LAEUFT.get(repo);
  const lauf = (async () => {
    try {
      const r = await repo.aufgabeErinnerungenSenden({ drole, akteur, schreibRechte, ...(now ? { now } : {}) });
      return { ok: true, faellig: r ? r.faellig : 0, neu: r ? r.neu : 0 };
    } catch (e) {
      return { ok: false, fehler: (e && e.message) || String(e) };
    }
  })();
  LAEUFT.set(repo, lauf);
  try { return await lauf; } finally { LAEUFT.delete(repo); }
}
