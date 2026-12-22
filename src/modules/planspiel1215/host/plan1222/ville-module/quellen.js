// ============================================================
//  PLANSPIEL 1222 · ville-module/ — LES LECTURES des modules (chacune une fois par passage, partagée). Rien de neuf côté serveur :
//  les mêmes dépôts et les mêmes droits que l'écran de l'app, seulement leurs portes de LECTURE. Une lecture tombée ou refusée → null
//  (« nicht gelesen »), jamais une liste vide inventée. Aucune écriture, aucune paie.
// ============================================================
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Le plan lu : 8 semaines derrière (la consommation du matériel), 8 devant (l'horizon des véhicules). */
export const WOCHEN_ZURUECK = 8, WOCHEN_VOR = 8;

const sauber = (key, wert) => (wert == null || (key && leseFehlerFuer(key)) ? null : wert);

export const QUELLEN = Object.freeze({
  async wochen({ heute }) {
    const { montagVon, wochenImFenster } = await import("../../../../zwillingRegler/stundenKetteLaden.js");
    const mo = montagVon(heute), l = await wochenImFenster(plus(mo, -7 * WOCHEN_ZURUECK), plus(mo, 7 * WOCHEN_VOR));
    return Array.isArray(l) && l.length ? l : null;
  },
  async stammdaten() {
    const { sGet } = await import("../../../../../lib/storage.js");
    const sd = sauber("app:stammdaten", await sGet("app:stammdaten", null));
    return sd && Array.isArray(sd.mitarbeiter) ? sd : null;
  },
  async fuhrpark() { const m = await import("../../../../fuhrpark/repository.js"); return sauber(m.FUHRPARK_KEY, await m.fuhrparkRepository.uebersicht()); },
  async material() { const m = await import("../../../../material/repository.js"); return sauber(m.MATERIAL_KEY, await m.materialRepository.uebersicht()); },
  async unterkuenfte() { const m = await import("../../../../unterkunft/repository.js"); const l = sauber(m.UNTERKUNFT_KEY, await m.unterkunftRepository.liste()); return Array.isArray(l) ? l : null; },
  async fahrgemeinschaften() { const m = await import("../../../../fahrgemeinschaft/repository.js"); const l = sauber(m.FAHRG_KEY, await m.fahrgemeinschaftenRepository.liste()); return Array.isArray(l) ? l : null; },
  async fgVorschlaege() { const m = await import("../../../../fahrgemeinschaft/repository.js"); const l = sauber(m.FAHRG_KEY, await m.fgVorschlagRepository.liste()); return Array.isArray(l) ? l : null; },
});

/** Un passage : `lies(nom)` lit une source au plus une fois ; null si elle tombe. `quellen` : les lectures (les bancs donnent les leurs). */
export function leser(ctx, quellen = QUELLEN) {
  const da = new Map();
  return (name) => {
    if (!da.has(name)) da.set(name, Promise.resolve().then(() => quellen[name](ctx)).then((r) => (r == null || (typeof r === "object" && (r.fehler || r.error)) ? null : r), () => null));
    return da.get(name);
  };
}
