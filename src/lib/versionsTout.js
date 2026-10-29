// 29.10.2026 · EGRESS-TOUT (#36 6498385156 ①) — LE FILET DE DEUX MINUTES ET
// LE RETOUR AU PREMIER PLAN NE RELISENT PLUS TOUT LE MAGASIN À L'AVEUGLE.
// Avant : `refresh({})` (tout) relisait chaque clé et `invalidateQueries()`
// faisait relire `state:dokumente` (6 Mo) par chaque dépôt, même quand rien
// n'avait bougé. Maintenant on demande d'abord les VERSIONS (`aenderungenSeit` :
// key, version, updated_at, sans les valeurs) et seules les clés qui ont changé
// passent à `planifie({key})`. Ce module ne connaît aucune clé : `state:notifv2`,
// `state:conf2`, `state:dokumente`… suivent le même chemin.
// Repli sur l'ancienne relecture totale, une fois : au premier tour (aucun
// relevé de référence encore), hôte sans `aenderungenSeit`, relevé tombé, ou
// relevé plein (1000 lignes, peut-être tronqué).
// PRÜFER-13 6498987874 ① : `aenderungenSeit` ne voit que `app_state`. Les
// requêtes qui lisent les TABLES (read_from=tables) perdaient leur relecture au
// retour au premier plan et au filet ; à chaque tour visible qui ne relit pas
// déjà tout, leurs racines (`TABELLEN_WURZELN`) sont donc invalidées via
// `invalidieren(root)`. Ce sont des lignes sous RLS, pas les blobs de app_state.
import { TABELLEN_WURZELN } from "../data/realtimeTabellenKarte.js";

export const VERSIONS_TOUT_MAX_ZEILEN = 1000;

export function versionsTout({ storage, abgleich, planifie, versteckt = () => false, invalidieren = null, wurzeln = TABELLEN_WURZELN } = {}) {
  const tabellen = () => { if (typeof invalidieren !== "function") return; for (const r of wurzeln) { try { invalidieren(r); } catch { /* une racine ne doit pas arrêter le filet */ } } };
  let basis = false;      // un relevé de référence est posé dans `abgleich`
  let laeuft = false;
  return async function tick() {
    if (versteckt() || laeuft) return { art: "nichts" };
    if (!storage || typeof storage.aenderungenSeit !== "function" || !abgleich) { planifie({}); return { art: "alles" }; }
    laeuft = true;
    try {
      const zeilen = await storage.aenderungenSeit(abgleich.seit());
      const keys = abgleich.aufnehmen(zeilen);
      if (!basis || (Array.isArray(zeilen) && zeilen.length >= VERSIONS_TOUT_MAX_ZEILEN)) { basis = true; planifie({}); return { art: "alles" }; }
      for (const k of keys) planifie({ key: k });
      tabellen();
      return { art: "gezielt", keys };
    } catch {
      planifie({});
      return { art: "alles" };
    } finally { laeuft = false; }
  };
}
