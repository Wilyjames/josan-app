// ============================================================
//  26.10.2026 · PERF WP3 — LES PORTRAITS SE LISENT EN UN LOT, UNE FOIS.
//
//  MESURÉ (staging, Admin en Disposition, 240 s sans un geste) : 126
//  `GET app_state?key=eq.foto:<id>`, la plupart vides. `Avatar` (App.jsx)
//  avait bien une mémoire de session (`FOTO`, `null` compris), mais elle ne
//  se remplissait qu'au RETOUR de la lecture : le même homme montré dans dix
//  cases du plan partait dix fois, et soixante-dix hommes faisaient
//  soixante-dix allers-retours.
//
//  Ici : une demande par portrait au plus (les suivantes attendent la même),
//  et les demandes d'un même instant partent ensemble (`sGetViele`, une
//  lecture `key=in.(…)`). L'absence se retient comme avant (`null`). Une
//  réponse partie AVANT notre propre écriture du portrait (téléversement,
//  retrait) n'écrase jamais ce que l'écriture a posé : la garde du n°283.
// ============================================================
import { sGetViele, seitherGeschrieben } from "./storage.js";
import { leseFehlerFuer } from "./leseFehler.js";   // l-revue-b (11.11.2026) : la lecture tombée, notée par sGet

export const FOTO_BUENDEL_MS = 16;

/** Le chargeur, lié à la mémoire `cache` (objet id → dataURL | null). */
export function fotoLader(cache, { lesen = sGetViele, warteMs = FOTO_BUENDEL_MS,
  geschrieben = seitherGeschrieben, setT = setTimeout, lesungGefallen = (key) => !!leseFehlerFuer(key) } = {}) {
  const unterwegs = new Map();   // id → promesse partagée
  let offen = new Map();         // id → résolveur, pour le prochain lot
  let timer = null;

  const abschicken = async () => {
    timer = null;
    const lot = offen;
    offen = new Map();
    const ids = [...lot.keys()];
    const losAm = Date.now();
    let werte = null;
    try { werte = await lesen(ids.map((id) => "foto:" + id), null); }
    catch (e) { console.warn("[foto] Lesen", e); }
    for (const id of ids) {
      unterwegs.delete(id);
      const ok = lot.get(id);
      if (!werte) { ok(cache[id] ?? null); continue; }   // un échec ne se retient pas
      const v = werte["foto:" + id] ?? null;
      // l-revue-b (11.11.2026) : `lesen` ne lève pas hors ligne — il rend `null`
      // et note la lecture tombée. Ce `null`-là ne se retient pas non plus :
      // sinon le portrait restait « absent » jusqu'au rechargement.
      if (cache[id] === undefined && !geschrieben("foto:" + id, losAm) && !(v == null && lesungGefallen("foto:" + id))) cache[id] = v;
      ok(cache[id] !== undefined ? cache[id] : v);
    }
  };

  return function fotoHolen(id) {
    if (!id) return Promise.resolve(null);
    if (cache[id] !== undefined) return Promise.resolve(cache[id]);
    if (unterwegs.has(id)) return unterwegs.get(id);
    const p = new Promise((ok) => { offen.set(id, ok); });
    unterwegs.set(id, p);
    if (!timer) timer = setT(() => { abschicken(); }, warteMs);
    return p;
  };
}
