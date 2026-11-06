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

export async function erinnerungenAusloesen({
  repo = todoRepository, drole = "", akteur = "", schreibRechte = null, now = undefined,
} = {}) {
  try {
    const r = await repo.aufgabeErinnerungenSenden({ drole, akteur, schreibRechte, ...(now ? { now } : {}) });
    return { ok: true, faellig: r ? r.faellig : 0, neu: r ? r.neu : 0 };
  } catch (e) {
    return { ok: false, fehler: (e && e.message) || String(e) };
  }
}
