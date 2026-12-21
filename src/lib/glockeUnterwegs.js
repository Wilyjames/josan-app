// ============================================================
//  M8.material · nuit 21.11.2026 (suite du n°15 — remarque CTRL 9wal, point 2 ; modèle 1dfa15db15) — LE RETRAIT
//  D'UNE CLOCHE ATTEND L'ENVOI ENCORE EN ROUTE DU MÊME ID, POUR LES FILES DE CLOCHES D'UN MODULE.
//
//  Une file de cloches (règle du train n°1) ne retient un appel que sa borne (4 s). Un envoi LENT d'un id laisse
//  passer le retrait du même id : le retrait arrive au serveur AVANT l'envoi, ne trouve rien, puis l'envoi écrit
//  la cloche — qui reste pour un fait réglé.
//
//  `glockenUnterwegs(wo)` rend, pour UNE file : `unterwegsMerken(ids, envoi)` (l'envoi est noté par id tant qu'il
//  est en route), `nachUnterwegs(ids, retrait)` (le retrait attend la fin de ces envois, NACHLAUF_MS au plus — un
//  envoi muet ne le retient pas pour toujours) et `nachlaufZurueckziehen(ids, zurueckziehen)` (pour un retrait
//  fait HORS de la file, dans le geste : un second retrait part en tâche de fond à la fin de l'envoi ; le geste
//  n'attend jamais). Sous la clé `glocke:retrait_attend_envoi_1121` ("an" seul allume) ; clé éteinte (ou carte
//  illisible) : rien n'est noté, le retrait part tout de suite, comme hier.
//  Même mécanique que src/modules/unterkunft/glockenUnterwegs.js (lot 803f8c3c3f, base 726322de76).
//  Fiche : docs/schalter/glocke-retrait-attend-envoi-1121.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const RUECKZUG_WARTET_SCHALTER = "glocke:retrait_attend_envoi_1121";
export const GLOCKE_NACHLAUF_MS = 60000;

export function rueckzugWartetAn() {
  try { return schalterAn(RUECKZUG_WARTET_SCHALTER) === true; } catch { return false; }
}

export function glockenUnterwegs(wo = "[glocke]") {
  const unterwegs = new Map();
  function unterwegsMerken(ids, p) {
    if (!rueckzugWartetAn() || !p || typeof p.then !== "function") return p;
    const fertig = p.then(() => {}, () => {});
    for (const id of [].concat(ids || []).filter(Boolean)) {
      unterwegs.set(id, fertig);
      fertig.then(() => { if (unterwegs.get(id) === fertig) unterwegs.delete(id); });
    }
    return p;
  }
  function nachUnterwegs(ids, fn) {
    const offen = rueckzugWartetAn() ? [].concat(ids || []).map((id) => unterwegs.get(id)).filter(Boolean) : [];
    if (!offen.length) return fn();
    let uhr = null;
    return Promise.race([Promise.all(offen), new Promise((r) => { uhr = setTimeout(r, GLOCKE_NACHLAUF_MS); })])
      .finally(() => { if (uhr) clearTimeout(uhr); }).then(fn);
  }
  function nachlaufZurueckziehen(ids, zurueckziehen) {
    try {
      const liste = [].concat(ids || []).filter(Boolean);
      if (!rueckzugWartetAn() || !liste.some((id) => unterwegs.has(id))) return;
      void Promise.resolve(nachUnterwegs(liste, () => Promise.all(liste.map((id) => zurueckziehen(id))))).catch((e) => { console.warn(wo + " Nachlauf-Rückzug", e); });
    } catch { /* le retrait direct a déjà eu lieu */ }
  }
  return { unterwegsMerken, nachUnterwegs, nachlaufZurueckziehen };
}
