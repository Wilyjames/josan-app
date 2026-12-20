// ============================================================
//  ZWILLING · LE REJEU GLOBAL SANS FIGER LA PAGE (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204 ; G1-bis M10-A2 04.12).
//  Le rejeu de TOUT le réseau (rejeuGlobalSchritte, src/modules/tagesbericht/rejeuGlobalKern.js : deux rejeux du jumeau rapide + la
//  différence) est un générateur.
//  G1-bis — LA VRAIE CAUSE DES TÂCHES LONGUES (banc …-browser ③, CPU ×4, volume réel ; mesuré pas par pas et au profil) : le
//  générateur du jumeau rapide (lot P, borne 100 ms) a des morceaux INDIVISIBLES de 25–45 ms sous CPU ×4 — historie() (≈ 40 ms), le
//  début de rejoueSchritte (≈ 42 ms), la mise en place (≈ 30 ms), la première tranche de « avant » (≈ 25 ms) —, chacun deux fois par
//  « Simulieren » ; le pilote d'hier remplissait une tranche jusqu'à 12 ms PUIS lançait le morceau suivant : 12 + 44 = 56 ms, et
//  davantage sur une machine chargée. Aucun pilote ne coupe un pas de générateur ; ces morceaux vivent dans le jumeau (hors de ce lot).
//  → Le calcul quitte le fil principal : globalRechnenNetz envoie le verlauf lu au Web Worker du rejeu global PAR MORCEAUX
//  (≤ SENDE_MS par tâche — d'un bloc, la copie structurée des ≈ 12 000 lignes serait elle-même une tâche longue : c'était la
//  raison d'hier de ne pas prendre de Worker), une fois par lecture ; le Worker garde le verlauf et la mémoire de « avant ».
//  Le fil ne fait plus que : le clic, les envois, la barre, le dessin du résultat. Sans Worker (bancs Node, navigateur qui le
//  refuse, panne) : le même calcul sur le fil, par tranches (globalRechnen) — un morceau annoncé (« yield 0 ») n'y part plus en
//  fin de tranche. « Abbrechen » : le Worker est tué (rien n'est gardé, rien n'est affiché). Il ne fait que calculer : aucun
//  réseau, aucun stockage, aucune minuterie répétée.
// ============================================================
// le Worker EMBARQUÉ (Vite « ?worker&inline » : une URL blob:, autorisée par worker-src de public/_headers, comme celui du lot R) —
// aucun fichier de plus dans assets/ : MAX_ASSETS (public/sw.js) reste tenue
import GlobalWorker from "./rejeuGlobalRechner.worker.js?worker&inline";

// Greffe de m10/zw-rejeu-global-2-1204 @f20ec4792b (ancien conteneur, ordre M10 04.12) pour le repli sur le fil : la main est rendue
// par un message (MessageChannel, comme le planificateur de React : ni le plancher de 4 ms des setTimeout imbriqués, ni de priorité sur
// les rendus en attente), setTimeout à défaut (hier : setTimeout) ; tranches de 4 ms (hier : 12) ; barre au plus toutes les 100 ms.
const naechsteRunde = () => new Promise((r) => {
  if (typeof MessageChannel !== "function") { setTimeout(r, 0); return; }
  const k = new MessageChannel();
  k.port1.onmessage = () => { k.port1.close(); r(); };
  k.port2.postMessage(0);
});
/** Rend la main au navigateur une fois (le même moyen que les tranches). */
export const globalRunde = () => naechsteRunde();
const jetzt = () => (typeof performance !== "undefined" && performance && typeof performance.now === "function" ? performance.now() : Date.now());
export const BUDGET_MS = 4;
/** La progression du fil part au plus toutes les FORTSCHRITT_MS (avec des tranches de 4 ms, redessiner la barre à chaque tranche
 *  coûterait plus que le calcul) ; 0 et 100 % partent toujours. */
export const FORTSCHRITT_MS = 100;

/**
 * @param {Generator} gen  — `yield n` : n unités de progression faites (0 : un morceau sans unité) ; valeur de retour = le résultat
 * @param {{ gesamt?: number, fortschritt?: (fertig:number, gesamt:number) => void, budgetMs?: number, ruhe?: () => Promise<void> }} [opts]
 * @returns {{ ergebnis: Promise<{ wert, ms }>, abbrechen: () => void }}  ergebnis rejette { abgebrochen: true } après abbrechen,
 *   { fehler: true } si le calcul échoue ; `ms` : la durée du clic au résultat (tranches et pauses comprises).
 */
export function globalRechnen(gen, { gesamt = 1, fortschritt = () => {}, budgetMs = BUDGET_MS, ruhe = naechsteRunde } = {}) {
  let ab = false;
  const t0 = jetzt();
  // G1-bis (relecture M3) : une erreur de l'affichage de la progression ne casse ni ne fausse le calcul (hier : non rattrapée ici)
  const melden = (f, g) => { try { fortschritt(f, g); } catch { /* la barre seule manque */ } };
  const ergebnis = (async () => {
    let fertig = 0;
    let gemeldet = -Infinity;
    await ruhe();   // le clic se dessine d'abord (bouton occupé, barre à 0 %) ; le calcul commence à la tâche suivante
    for (;;) {
      if (ab) throw { abgebrochen: true };
      const start = jetzt();
      let r;
      try {
        for (;;) {
          r = gen.next();
          if (r.done) break;
          if (typeof r.value === "number" && r.value > 0) fertig += r.value;
          const d = jetzt() - start;
          // G1-bis : « yield 0 » annonce un morceau hors passage (souvent lourd) — il ne part plus en fin de tranche (hier : toujours 12 ms d'abord)
          if (d >= budgetMs || (r.value === 0 && d >= budgetMs / 3)) break;
        }
      } catch { throw { fehler: true }; }
      if (r.done) { melden(gesamt, gesamt); return { wert: r.value, ms: Math.round(jetzt() - t0) }; }
      if (jetzt() - gemeldet >= FORTSCHRITT_MS) { gemeldet = jetzt(); melden(Math.min(fertig, gesamt), gesamt); }
      await ruhe();
    }
  })();
  return { ergebnis, abbrechen: () => { ab = true; } };
}

// ------------------------------------------------------------ G1-bis : le Worker du rejeu global
/** Lignes par message et temps d'envoi par tâche : la copie structurée se fait sur le fil, à l'envoi. */
export const SENDE_ZEILEN = 200;
export const SENDE_MS = 6;
let sitzung = null;   // { w, verlauf, bereit, id } : UN Worker, pour LE verlauf lu (le même objet) — il garde « avant »
let werkstatt = (typeof Worker === "undefined" ? null : () => new GlobalWorker({ name: "zwilling-rejeu-global" }));
/** Bancs : une autre fabrique de Worker (null : aucun). */
export function _bancGlobalWorkerSetzen(f) { globalRechnerSchliessen(); werkstatt = f; }
/** Tue le Worker du rejeu global (la carte disparaît, « Abbrechen », panne) ; sa mémoire part avec lui. */
export function globalRechnerSchliessen() {
  const s = sitzung; sitzung = null;
  if (s) { try { s.w.terminate(); } catch { /* déjà fini */ } }
}
function sitzungFuer(verlauf) {
  if (sitzung && sitzung.verlauf === verlauf) return sitzung;
  globalRechnerSchliessen();
  let w;
  try { w = werkstatt ? werkstatt() : null; } catch { w = null; }
  if (!w) return null;
  sitzung = { w, verlauf, bereit: false, id: 0 };
  return sitzung;
}
/** Le verlauf vers le Worker, par morceaux : l'en-tête (tout sauf les grandes listes), chaque grande liste par paquets, l'ordre des champs. */
async function senden(s, weiter, ruhe) {
  const v = s.verlauf; const reihe = Object.keys(v); const kopf = {}; const listen = [];
  for (const k of reihe) { if (Array.isArray(v[k]) && v[k].length > SENDE_ZEILEN) listen.push(k); else kopf[k] = v[k]; }
  s.w.postMessage({ typ: "kopf", kopf });
  let start = jetzt();
  for (const k of listen) {
    const l = v[k];
    for (let i = 0; i < l.length; i += SENDE_ZEILEN) {
      if (jetzt() - start >= SENDE_MS) { await ruhe(); if (!weiter()) return false; start = jetzt(); }
      s.w.postMessage({ typ: "teil", feld: k, zeilen: l.slice(i, i + SENDE_ZEILEN) });
    }
  }
  s.w.postMessage({ typ: "fertig", reihe });
  return true;
}

/**
 * LE REJEU GLOBAL D'UNE ÄNDERUNG : dans le Worker (le verlauf y est envoyé une fois par lecture), sinon sur le fil par tranches.
 * @param {object} verlauf  le verlauf LU (le même objet d'un clic à l'autre : la session du Worker y tient)
 * @param {object} a        aenderungAus(...) du lot R (données simples)
 * @param {{ takt?: number, gesamt?: number, fortschritt?: (fertig:number, gesamt:number) => void, faden: () => Generator,
 *           mitWorker?: boolean, ruhe?: () => Promise<void> }} opts  `faden()` : le générateur du même calcul, pour le fil
 * @returns {{ ergebnis: Promise<{ wert, ms, worker: boolean }>, abbrechen: () => void }}  comme globalRechnen
 */
export function globalRechnenNetz(verlauf, a, { takt = 15, gesamt = 1, fortschritt = () => {}, faden, mitWorker = true, ruhe = naechsteRunde } = {}) {
  const t0 = jetzt();
  let ab = false; let lokal = null; let abweisen = null;
  const melden = (f, g) => { try { fortschritt(f, g); } catch { /* la barre seule manque */ } };
  const aufFaden = async () => {
    lokal = globalRechnen(faden(), { gesamt, fortschritt, ruhe });
    const x = await lokal.ergebnis;
    return { wert: x.wert, ms: Math.round(jetzt() - t0), worker: false };
  };
  const ergebnis = (async () => {
    await ruhe();   // le clic se dessine d'abord (bouton occupé, barre à 0 %)
    if (ab) throw { abgebrochen: true };
    let s = mitWorker ? sitzungFuer(verlauf) : null;
    if (!s) return aufFaden();
    // AUDIT-FIX modB 08.12 (B04) : les calculs d'UNE session passent l'un après l'autre. Avant, un second appel renvoyait le
    // verlauf (le Worker le remettait à null) et écrasait `onmessage` : la réponse du premier était jetée, sa promesse restait ouverte.
    const vorher = s.kette || Promise.resolve();
    let frei = () => {};
    s.kette = new Promise((r) => { frei = r; });
    await vorher;
    if (ab) { frei(); throw { abgebrochen: true }; }
    if (sitzung !== s) { frei(); s = sitzungFuer(verlauf); if (!s) return aufFaden(); const v2 = s.kette || Promise.resolve(); s.kette = new Promise((r) => { frei = r; }); await v2; if (ab || sitzung !== s) { frei(); throw { abgebrochen: true }; } }   // revue M3 : re-vérifié après l attente ; la session est morte entre-temps (Abbrechen, panne) : une neuve
    try {
      if (!s.bereit) {
        if (!(await senden(s, () => !ab && sitzung === s, ruhe))) throw { abgebrochen: true };
        s.bereit = true;
      }
      if (ab) throw { abgebrochen: true };   // B04 : un « Abbrechen » pendant l'envoi ne lance pas le calcul
      const wert = await new Promise((resolve, reject) => {
        s.id += 1; const id = s.id;
        abweisen = reject;
        s.w.onmessage = (e) => {
          const m = (e && e.data) || {};
          if (m.id !== id) return;
          if (m.typ === "fortschritt") melden(Math.min(m.fertig, gesamt), gesamt);
          else if (m.typ === "ergebnis") { if (m.ok) resolve(m.wert); else reject({ panne: true }); }
        };
        s.w.onerror = (ev) => { if (ev && typeof ev.preventDefault === "function") ev.preventDefault(); reject({ panne: true }); };
        s.w.onmessageerror = () => reject({ panne: true });
        s.w.postMessage({ typ: "rechnen", id, a, takt });
      });
      if (ab) throw { abgebrochen: true };
      melden(gesamt, gesamt);
      return { wert, ms: Math.round(jetzt() - t0), worker: true };
    } catch (e) {
      if (ab || (e && e.abgebrochen)) throw { abgebrochen: true };
      if (sitzung === s) globalRechnerSchliessen();   // Worker refusé (CSP, vieux navigateur), en panne, Änderung non copiable : le même calcul sur le fil
      return aufFaden();
    } finally { abweisen = null; frei(); }
  })();
  return { ergebnis, abbrechen: () => { ab = true; if (lokal) lokal.abbrechen(); else if (abweisen) { if (sitzung && sitzung.verlauf === verlauf) globalRechnerSchliessen(); abweisen({ abgebrochen: true }); } } };   // B04 : seul l'appel qui CALCULE tue le Worker (un appel encore en file ne tue pas celui d'un autre)
}
