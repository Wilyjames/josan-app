// ============================================================
//  Repository DATENCENTER — préférences d'affichage seulement.
//
//  Le centre n'est PAS un magasin de documents : il agrège en lecture les
//  sidecars existants (state:ln, state:fuelreq, state:fuhrpark,
//  state:verwaltung). Rien n'est recopié — un document supprimé chez son
//  domaine disparaît d'ici, et aucune divergence n'est possible.
//
//  Seule chose persistée : le TRI choisi par l'utilisateur (Wortlaut 24.07 :
//  « on peut nous meme modifier le sortierung de ces documents ») + l'ordre
//  des catégories. Clé à part, sans effet sur les données métier.
// ============================================================
import { sGet, sSet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { FUHRPARK_KEY } from "../fuhrpark/repository.js";
import { VERWALTUNG_KEY } from "../verwaltung/repository.js";
import { LN_KEY } from "../ln/repository.js";

export const DATENCENTER_KEY = "state:datencenter";
export const DATENCENTER_QK = ["datencenter"];

const LEER = { sortFeld: "datum", sortRichtung: "desc", kategorien: null };

export const datencenterRepository = {
  /** Préférences de tri (jamais d'exception : le centre doit toujours s'ouvrir). */
  async einstellungen() {
    const s = await sGet(DATENCENTER_KEY, null);
    return { ...LEER, ...(s || {}) };
  },

  async einstellungenSpeichern(patch) {
    const alt = await this.einstellungen();
    const neu = { ...alt, ...(patch || {}) };
    await sSet(DATENCENTER_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: DATENCENTER_QK }); } catch { /* hors React */ }
    return neu;
  },

  /** Les sidecars bruts dont le centre a besoin. Chaque lecture est isolée :
   *  un domaine indisponible (droits, clé absente) ne doit pas vider tout le
   *  centre — il fournit simplement zéro document. */
  async quellen() {
    const [ln, fuelreq, fuhrpark, verwaltung] = await Promise.all([
      sGet(LN_KEY, {}).catch(() => ({})),
      sGet(FUELREQ_KEY, null).catch(() => null),
      sGet(FUHRPARK_KEY, null).catch(() => null),
      sGet(VERWALTUNG_KEY, null).catch(() => null),
    ]);
    return { lnState: ln || {}, fuelreq, fuhrpark, verwaltung };
  },
};
