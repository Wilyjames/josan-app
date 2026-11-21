// ============================================================
//  M8.material · nuit 21.11.2026 (suite du n°15 — remarque CTRL 9wal, point 2 ; modèle 1dfa15db15,
//  fahrgemeinschaft) — UNTERKUNFT : LE RETRAIT D'UNE CLOCHE ATTEND L'ENVOI ENCORE EN ROUTE DU MÊME ID.
//
//  La file des cloches du module (repository.js, n°158) ne retient un appel que UK_GLOCKE_FRIST_MS (4 s).
//  Un envoi LENT (> 4 s, réseau lent) d'un id laisse donc passer le retrait de CE MÊME id : le retrait
//  arrive au serveur AVANT l'envoi, ne trouve rien, puis l'envoi écrit la cloche — qui reste, pour un fait
//  déjà réglé (« Kapazität überschritten » après le beenden, « Bett doppelt » après le déplacement…).
//
//  Sous la clé NEUVE `glocke:retrait_attend_envoi_1121` ("an" seul allume) : chaque envoi est noté par id
//  tant qu'il est en route (`unterwegsMerken`) ; un retrait de cet id attend sa fin (`nachUnterwegs`),
//  UK_GLOCKE_NACHLAUF_MS au plus (un envoi muet ne le retient pas pour toujours). La file, elle, garde sa
//  borne : l'ordre et le délai des AUTRES cloches ne changent pas. Les retraits faits HORS de la file
//  (bettGlocke.js, aufenthaltEntfernen.js : dans le geste) restent tels quels et, si un envoi du même id
//  est en route, un second retrait part EN TÂCHE DE FOND à sa fin (`nachlaufZurueckziehen`) — le geste
//  n'attend jamais. Clé éteinte (ou carte illisible) : rien n'est noté, le retrait part comme hier.
//  Fiche : docs/schalter/glocke-retrait-attend-envoi-1121.md. Banc : src/__tests__/m8-nuit-1121/uk-retrait-attend-envoi.test.js.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const RUECKZUG_WARTET_SCHALTER = "glocke:retrait_attend_envoi_1121";
export const UK_GLOCKE_NACHLAUF_MS = 60000;
const unterwegs = new Map();

export function rueckzugWartetAn() {
  try { return schalterAn(RUECKZUG_WARTET_SCHALTER) === true; } catch { return false; }
}

/** Note l'envoi `p` des ids donnés tant qu'il est en route. Rend `p` tel quel. Clé éteinte : rien n'est noté. */
export function unterwegsMerken(ids, p) {
  if (!rueckzugWartetAn() || !p || typeof p.then !== "function") return p;
  const fertig = p.then(() => {}, () => {});
  for (const id of [].concat(ids || []).filter(Boolean)) {
    unterwegs.set(id, fertig);
    fertig.then(() => { if (unterwegs.get(id) === fertig) unterwegs.delete(id); });
  }
  return p;
}

/** Appelle `fn` (le retrait) après la fin des envois encore en route de ces ids — bornée. Rien en route, ou
 *  clé éteinte : `fn()` tout de suite, comme hier. */
export function nachUnterwegs(ids, fn) {
  const offen = rueckzugWartetAn() ? [].concat(ids || []).map((id) => unterwegs.get(id)).filter(Boolean) : [];
  if (!offen.length) return fn();
  let uhr = null;
  return Promise.race([Promise.all(offen), new Promise((r) => { uhr = setTimeout(r, UK_GLOCKE_NACHLAUF_MS); })])
    .finally(() => { if (uhr) clearTimeout(uhr); }).then(fn);
}

/** Pour les retraits faits HORS de la file (dans le geste) : si un envoi d'un de ces ids est en route, un second
 *  retrait part en tâche de fond à sa fin. Ne jette jamais, ne se laisse pas attendre. */
export function nachlaufZurueckziehen(ids, zurueckziehen) {
  try {
    const liste = [].concat(ids || []).filter(Boolean);
    if (!rueckzugWartetAn() || !liste.some((id) => unterwegs.has(id))) return;
    void Promise.resolve(nachUnterwegs(liste, () => Promise.all(liste.map((id) => zurueckziehen(id))))).catch((e) => { console.warn("[unterkunft] Nachlauf-Rückzug", e); });
  } catch { /* le retrait direct a déjà eu lieu */ }
}
