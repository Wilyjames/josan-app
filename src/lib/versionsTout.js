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
import { lesungenGefallenSeitLaden } from "./lesungGefallen.js"; import { schalterAn } from "../data/backendFlag.js";   // HOTFIX 15.11 wochenplan-schnell ②
import { BOOT_ZUSTAND } from "./ladeplan.js";

// LENTEUR 06.11 · relecture (PREUVE-LENTEUR-1, M-1) : les clés que le démarrage lit (App.jsx:1501-1636).
// Une clé de cette liste sans version connue au premier tic est relue (lecture tombée, ou lue sans version).
export const BOOT_SCHLUESSEL = Object.freeze([...BOOT_ZUSTAND.map(([k]) => k),
  "app:demoglobal", "plan:index", "app:stammdaten", "state:lohnsaetze", "state:lohnkonfig", "state:lohnkonditionen", "app:ui"]);
/** Une lecture est-elle tombée depuis le chargement de la page ? Relecture T2 (M-1bis) : le compteur COLLANT
 *  (lib/lesungGefallen.js), posé par leseFehlerMelden, sitzungTotMelden (même si la session revit ensuite) et
 *  planAusGeraetMelden. Seule source : le registre Lesefehler se vide et le drapeau de session retombe. */
const lesungGefallen = () => { try { return lesungenGefallenSeitLaden() > 0; } catch { return true; } };

export const VERSIONS_TOUT_MAX_ZEILEN = 1000;
export const VERSIONS_TOUT_VOLL_MS = 30 * 60 * 1000;
export const ECHTZEIT_WURZELN = ["chat", "chat-unread", "notifications"];

const tabellenRtVerbunden = () => { const k = kanalZustand("tabellen_rt"); return !!k && k.status === "SUBSCRIBED"; };
// HOTFIX 15.11 · wochenplan-schnell ② (M6.PERF, clé AUS read_from["versions_tout:gezielt"] = "an") — LE PREMIER FILET
// RELISAIT CE QUI N'AVAIT PAS BOUGÉ. Mesuré au banc (95ba3e3d1e, CPU ×4, +300 ms) : le 1er filet (T+2 min) relisait les clés
// du démarrage sans version connue (app:demoglobal, app:ui, app:stammdaten, state:lohn*, state:dokumente…), 27 appels.
// Prod 07:06:00Z : la même salve (app:demoglobal + plan:index deux minutes après le démarrage de 07:04:11Z).
// Clé allumée : au 1er filet, une clé du démarrage ABSENTE du relevé (marge 10 min, qui couvre le démarrage) n'a pas bougé
// depuis qu'elle a été lue : elle n'est plus relue. Une lecture tombée (`gefallen`), un relevé plein ou sans version →
// relecture complète, comme avant. NON TOUCHÉ, à dessein : l'invalidation des racines des tables au retour au premier plan —
// le canal tabellen_rt qui les alimenterait n'est démarré nulle part (starteTabellenRealtime sans appelant), cette
// invalidation est donc leur SEUL rafraîchissement.
export const SCHALTER_GEZIELT = "versions_tout:gezielt";
// 18.11.2026 · LENTEUR (M3.lent, clé AUS `perf:sichtbar_ruhe`) — CHAQUE RETOUR AU PREMIER PLAN RELANÇAIT LA SALVE DES TABLES.
// Mesuré au banc (boot-bank, master, écran Lage, 120 MA, carte prod 948 clés) : un tour visible invalide les racines des
// tables et fait repartir 21 requêtes en 6 vagues (1,5 s à 100 ms l'aller-retour) ; sans chat:bilanz=server, 42. Le filet
// fait ce tour toutes les 2 minutes ; le retour au premier plan le refait À CHAQUE FOIS, même après deux secondes passées
// dans une autre fenêtre, un autre onglet, l'appareil photo ou le sélecteur de fichiers.
// Clé allumée : un retour au premier plan moins de `SICHTBAR_RUHE_MS` (60 s) après la dernière invalidation des racines
// ne les réinvalide pas. Les données des tables ne sont alors jamais plus vieilles qu'elles ne le sont déjà pour un poste
// resté visible (filet de 2 minutes). Le relevé des versions d'app_state part toujours ; le filet de 2 minutes, le premier
// tour et le tour complet des 30 minutes ne changent pas. Éteint : comme avant.
// Fiche : docs/schalter/perf-sichtbar-ruhe.md · Banc : src/__tests__/lenteur-1118/sichtbar-ruhe.test.js
export const SCHALTER_SICHTBAR_RUHE = "perf:sichtbar_ruhe"; export const SICHTBAR_RUHE_MS = 60 * 1000;

export function versionsTout({ storage, abgleich, planifie, versteckt = () => false, invalidieren = null, wurzeln = TABELLEN_WURZELN,
  echtzeitVerbunden = tabellenRtVerbunden, jetztMs = () => Date.now(), vollMs = VERSIONS_TOUT_VOLL_MS, bekannt = gelesenVersion, gefallen = lesungGefallen, bootSchluessel = BOOT_SCHLUESSEL,
  gezielt = () => schalterAn(SCHALTER_GEZIELT), sichtbarRuhe = () => schalterAn(SCHALTER_SICHTBAR_RUHE), ruheMs = SICHTBAR_RUHE_MS } = {}) {
  let letzteTabellen = null; const tabellen = (sichtbar) => {
    if (typeof invalidieren !== "function") return; if (sichtbar && letzteTabellen != null && jetztMs() - letzteTabellen < ruheMs) { let an; try { an = !!sichtbarRuhe(); } catch { an = false; } if (an) return; } letzteTabellen = jetztMs();   // 18.11 lenteur : perf:sichtbar_ruhe
    let ohne = false;
    if (!sichtbar) { try { ohne = !!echtzeitVerbunden(); } catch { ohne = false; } }
    for (const r of wurzeln) { if (ohne && ECHTZEIT_WURZELN.includes(r)) continue; try { invalidieren(r); } catch { /* une racine ne doit pas arrêter le filet */ } }
  };
  let basis = false;      // un relevé de référence est posé dans `abgleich`
  let laeuft = false;
  let letzteVoll = null;  // l'instant du dernier tour complet
  const alles = () => { letzteVoll = jetztMs(); letzteTabellen = letzteVoll; planifie({}); return { art: "alles" }; };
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
      // m-3 (relecture) : un écrivain dont l'horloge retarde de plus de ~8 min (marge 10 min, 1er tic à T+2)
      // échappe à ce relevé ; il est rattrapé par la passe complète des 30 min, comme pour les tics suivants.
      // Relecture (M-1) : une lecture TOMBÉE au démarrage (signalée) ou un relevé sans colonne `version`
      // → relecture complète, comme avant ; une clé du démarrage sans version connue → relue.
      let tombe = true; try { tombe = !!gefallen(); } catch { tombe = true; }
      const ohneVersion = Array.isArray(zeilen) && zeilen.some((z) => z && z.version == null);
      if (!basis && !voll && !tombe && !ohneVersion && typeof bekannt === "function") {
        basis = true; letzteVoll = jetztMs();
        const ziel = [];
        const mitVersion = (k) => { let b; try { b = bekannt(k); } catch { return null; } return !b || b.v == null ? null : b; };
        for (const z of Array.isArray(zeilen) ? zeilen : []) {
          if (!z || typeof z.key !== "string" || !z.key || ziel.includes(z.key)) continue;
          const b = mitVersion(z.key);
          if (!b || String(b.v) !== String(z.version)) ziel.push(z.key);
        }
        let ohneBoot = false; try { ohneBoot = !!gezielt(); } catch { ohneBoot = false; }   // ② : absente du relevé = pas bougé depuis le démarrage
        if (!ohneBoot) for (const k of Array.isArray(bootSchluessel) ? bootSchluessel : []) if (!ziel.includes(k) && !mitVersion(k)) ziel.push(k);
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
