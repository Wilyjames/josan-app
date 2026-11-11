// ============================================================
//  LOT M (11.11.2026) — UNE LECTURE IDENTIQUE NE PART QU'UNE FOIS.
//
//  Mesuré au téléphone (scripts/lot-m/ma-onglets-messen.mjs, profil Mitarbeiter) :
//   · à l'ouverture de Team, `team_fuer_dich_lesen` partait DEUX fois dans la même
//     vague (le héros compte les points ouverts, « Für dich » les liste) ;
//   · à chaque retour sur le Profil, `meine_lohnabrechnungen` et
//     `team_gruppen_meine_nachweise` repartaient, sans que rien n'ait changé.
//
//  DEUX RÈGLES, et rien d'autre :
//   ① EN VOL : tout appel qui arrive pendant qu'une lecture de la même clé court
//      reçoit la réponse de cette lecture. Toujours vrai, pour toute lecture.
//   ② GARDÉE (`frischMs` > 0, à demander lecture par lecture) : une réponse
//      TERMINÉE est resservie pendant `frischMs`, sauf si elle a été oubliée
//      entre-temps. Réservée aux lectures dont CHAQUE geste local qui les change
//      est connu et appelle `geteiltVergessen` (ou passe par `geteiltSchreiben`).
//      « Für dich » n'en est PAS : un point s'y ferme par d'autres chemins
//      (confirmer sa Schicht, envoyer un Beleg, lire un Aushang) et le propriétaire
//      veut le voir partir tout de suite (n°39, heute-team-unterweisung-frisch).
//
//  Oubli : par préfixe de clé ; tout, au changement de compte et quand la cloche
//  reçoit du neuf (data/queryClient.js fait les deux branchements). Une lecture
//  tombée n'est jamais gardée. Chaque appelant reçoit SA copie de la réponse.
//  Mémoire de l'onglet seulement : ni disque, ni miroir.
//  Banc : src/__tests__/lot-m/lese-geteilt.test.js
// ============================================================

/** La durée de fraîcheur de la maison (queryClient : staleTime 30 s). */
export const LESE_FRISCH_MS = 30_000;

const speicher = new Map();   // clé (JSON du tableau) -> { teile, p, fertig, am }
const kopie = (w) => {
  if (w === null || typeof w !== "object") return w;
  try { return typeof structuredClone === "function" ? structuredClone(w) : JSON.parse(JSON.stringify(w)); } catch { return w; }
};

/** Lit par `lesen()` — ou rend la lecture en vol / gardée de la même clé. `schluessel` : tableau de textes. */
export function geteiltLesen(schluessel, lesen, { frischMs = 0, jetzt = Date.now } = {}) {
  const teile = (Array.isArray(schluessel) ? schluessel : [schluessel]).map(String);
  const key = JSON.stringify(teile);
  const da = speicher.get(key);
  if (da && (!da.fertig || (frischMs > 0 && jetzt() - da.am < frischMs))) return da.p.then(kopie);
  const neu = { teile, p: null, fertig: false, am: 0 };
  neu.p = Promise.resolve().then(lesen).then(
    (w) => { if (speicher.get(key) === neu) { if (frischMs > 0) { neu.fertig = true; neu.am = jetzt(); } else speicher.delete(key); } return w; },
    (e) => { if (speicher.get(key) === neu) speicher.delete(key); throw e; });
  speicher.set(key, neu);
  return neu.p.then(kopie);
}

/** Oublie les lectures dont la clé commence par `praefix` (tout, sans préfixe). Une lecture en vol
 *  finit pour ceux qui l'attendaient ; l'appel suivant repart au serveur. */
export function geteiltVergessen(praefix = []) {
  const p = (Array.isArray(praefix) ? praefix : [praefix]).map(String);
  for (const [key, e] of speicher) if (p.every((t, i) => e.teile[i] === t)) speicher.delete(key);
}

/** Une écriture qui change ce que ces lectures rendent : oubli AVANT (une lecture partie pendant
 *  l'écriture ne sera pas gardée) et APRÈS (réussie ou non). Rend ce que `schreiben()` rend. */
export async function geteiltSchreiben(praefix, schreiben) {
  geteiltVergessen(praefix);
  try { return await schreiben(); } finally { geteiltVergessen(praefix); }
}

/** La cloche a reçu du neuf (invalidée par le temps réel ou un push, ou relue avec un autre contenu) :
 *  tout est oublié. Branché une fois sur le cache de la maison par data/queryClient.js. */
export function geteiltAnGlocke(client) {
  if (!client || typeof client.getQueryCache !== "function") return () => {};
  const gesehen = new Map();   // queryHash -> dernière donnée vue
  return client.getQueryCache().subscribe((ev) => {
    const q = ev && ev.query; const qk = q && q.queryKey;
    if (!ev || ev.type !== "updated" || !ev.action || !Array.isArray(qk) || qk[0] !== "notifications") return;
    if (ev.action.type === "invalidate") { geteiltVergessen(); return; }
    if (ev.action.type !== "success") return;
    const vorher = gesehen.get(q.queryHash); const jetzt = q.state && q.state.data;
    gesehen.set(q.queryHash, jetzt);
    if (vorher !== undefined && vorher !== jetzt) geteiltVergessen();   // le partage structurel garde l'objet tant que rien n'a changé
  });
}

/** Banc : l'état de la mémoire. */
export function _geteiltFuerBank() { return { n: speicher.size, schluessel: [...speicher.keys()] }; }
