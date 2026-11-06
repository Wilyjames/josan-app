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
// TOUT-FEINSCHLIFF (#36 6499222536, hinweise a et b de PRÜFER-13) :
//  a) `chat`, `chat-unread` et `notifications` ont leur propre temps réel (canal
//     `tabellen_rt`) : tant qu'il est « SUBSCRIBED », le filet de deux minutes ne
//     les invalide plus. Canal coupé ou inconnu → elles reviennent dans le filet.
//     Le retour au premier plan (`tick({ sichtbar: true })`) les relit toujours :
//     Supabase ne rejoue pas les `postgres_changes` manqués pendant le sommeil.
//  b) `aenderungenSeit` ne voit pas un écrivain dont l'horloge retarde de plus de
//     `ABGLEICH_MARGE_MS` (10 min, S060-2). Toutes les 30 min, un tour COMPLET.
import { TABELLEN_WURZELN } from "../data/realtimeTabellenKarte.js";
import { kanalZustand } from "./kanalstatus.js";
import { gelesenVersion } from "./storage.js";

export const VERSIONS_TOUT_MAX_ZEILEN = 1000;
export const VERSIONS_TOUT_VOLL_MS = 30 * 60 * 1000;
export const ECHTZEIT_WURZELN = ["chat", "chat-unread", "notifications"];

const tabellenRtVerbunden = () => { const k = kanalZustand("tabellen_rt"); return !!k && k.status === "SUBSCRIBED"; };

export function versionsTout({ storage, abgleich, planifie, versteckt = () => false, invalidieren = null, wurzeln = TABELLEN_WURZELN,
  echtzeitVerbunden = tabellenRtVerbunden, jetztMs = () => Date.now(), vollMs = VERSIONS_TOUT_VOLL_MS, bekannt = gelesenVersion } = {}) {
  const tabellen = (sichtbar) => {
    if (typeof invalidieren !== "function") return;
    let ohne = false;
    if (!sichtbar) { try { ohne = !!echtzeitVerbunden(); } catch { ohne = false; } }
    for (const r of wurzeln) { if (ohne && ECHTZEIT_WURZELN.includes(r)) continue; try { invalidieren(r); } catch { /* une racine ne doit pas arrêter le filet */ } }
  };
  let basis = false;      // un relevé de référence est posé dans `abgleich`
  let laeuft = false;
  let letzteVoll = null;  // l'instant du dernier tour complet
  const alles = () => { letzteVoll = jetztMs(); planifie({}); return { art: "alles" }; };
  return async function tick({ sichtbar = false } = {}) {
    if (versteckt() || laeuft) return { art: "nichts" };
    if (!storage || typeof storage.aenderungenSeit !== "function" || !abgleich) return alles();
    laeuft = true;
    try {
      const zeilen = await storage.aenderungenSeit(abgleich.seit());
      const keys = abgleich.aufnehmen(zeilen);
      const faellig = letzteVoll != null && jetztMs() - letzteVoll >= vollMs;
      const voll = Array.isArray(zeilen) && zeilen.length >= VERSIONS_TOUT_MAX_ZEILEN;
      // LENTEUR 06.11 · point 3 : le PREMIER tic (T+2 min) relisait tout (≈ 1,1 Mo par onglet)
      // juste après le démarrage. Il compare désormais le relevé (marge 10 min, qui couvre le
      // démarrage) aux versions que la page a LUES ; version différente ou inconnue → relue.
      // La passe complète des 30 min part de ce tic. Banc : __tests__/lenteur-0611/l3-premier-tic-cible.test.js
      if (!basis && !voll && typeof bekannt === "function") {
        basis = true; letzteVoll = jetztMs();
        const ziel = [];
        for (const z of Array.isArray(zeilen) ? zeilen : []) {
          if (!z || typeof z.key !== "string" || !z.key || ziel.includes(z.key)) continue;
          let b = null; try { b = bekannt(z.key); } catch { b = null; }
          if (!b || b.v == null || z.version == null || String(b.v) !== String(z.version)) ziel.push(z.key);
        }
        for (const k of ziel) planifie({ key: k });
        tabellen(sichtbar);
        return { art: "gezielt", keys: ziel };
      }
      if (!basis || faellig || voll) { basis = true; return alles(); }
      for (const k of keys) planifie({ key: k });
      tabellen(sichtbar);
      return { art: "gezielt", keys };
    } catch {
      return alles();
    } finally { laeuft = false; }
  };
}
