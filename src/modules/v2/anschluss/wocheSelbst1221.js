// ============================================================
//  V2 · ANSCHLUSS · wocheSelbst1221.js — clé fix:v2_wochenplan_selbst_1221 (livrée AUS). Fiche : docs/schalter/fix-v2-wochenplan-selbst-1221.md.
//  Constat (prod 7ddc0be2d0, GF, téléphone, 21.12.2026) : sur la Lage tout disait « nicht gelesen » (Wochenplan, Bestätigung,
//  Freigabe, Fünf Fragen, Offene Schichten…) tant que la Wochenplanung n'avait pas été ouverte : le seul dépôt du plan
//  (appStand.js `appStandMelden`) venait du relais ansicht/planHost.jsx, monté seulement sur la vue « plan ».
//  AN : dès qu'un écran V2 lit l'état (QuellenBand.jsx `useAppStand` : Lage, Mein Zwilling, Vergleich, Krise…), à l'ouverture,
//  à chaque retour et toutes les 5 minutes, la V2 fait lire le Wochenplan par l'APP, hors V2 (src/lib/v2Zufuhr.js
//  `v2WocheLaden`, porte appTor « v2Zufuhr » : même chemin que le démarrage de l'app, lecture pure) et le dépose dans le
//  relais (`appStandMelden`) — sans que l'utilisateur ouvre la Wochenplanung. Étape 2 : le Vertretungsplan, par le chemin de
//  l'écran « Vertretungsplan » de l'app (v2Zufuhr.js `v2VertretungLaden` : tagesbericht planLesen + planProjizieren), déposé
//  comme part (`appStandTeilMelden` vertretungsplan) — seulement à côté de NOS semaines (le Wochenplan ouvert garde la main).
//  Étape 3 : la porte de confirmation (v2Zufuhr.js `v2BestaetigungLaden` → appTor bestaetigungsTorGeladen), pour que la Lage
//  mesure « Bestätigung » sans ouvrir la page de confirmation.
//  Droits : seulement pour un profil qui a le droit « plan » (aktuellerLeser().darf.plan, comme les écrans) ; le serveur
//  garde ses droits. Le Wochenplan ouvert par l'utilisateur garde la main (le relais du plan n'est jamais écrasé).
//  Lecture échouée (réseau, droits) : rien n'est déposé → « nicht gelesen », jamais de faux 0. Aucune écriture.
//  Clé AUS (ou concept:v2_echte_daten_1217 AUS) : rien n'est chargé, lu ni déposé (à l'octet).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appStand, appStandAbonnieren, appStandMelden, appStandTeilMelden } from "./appStand.js";
import { v2EchteDatenAn } from "./schalter.js";
import { appTorTeil, appTorSetzen } from "../kern/appTor.js";
import { aktuellerLeser } from "./sicht.js";
import { aufNachgelesen } from "../../../lib/leseWiederDa.js";

export const V2_WOCHE_SELBST = "fix:v2_wochenplan_selbst_1221";
export const v2WocheSelbstSchalterAn = () => { try { return schalterAn(V2_WOCHE_SELBST) === true; } catch { return false; } };
/** Les deux clés : la lecture n'a de sens que sur les données réelles. */
export const wocheSelbstAn = () => { try { return v2EchteDatenAn() && v2WocheSelbstSchalterAn(); } catch { return false; } };
export const NEU_LESEN_MS = 5 * 60 * 1000;

let MEINE = null;   // les semaines que CETTE lecture a déposées (le relais du plan, s'il dépose, garde la main)
/** Dépose ce que l'app a lu. → true si déposé. `weeks` absent : rien (« nicht gelesen »). Ne lève jamais. */
export function wocheSelbstMelden(p, { an = wocheSelbstAn, jetzt } = {}) {
  try {
    if (!an() || !p || typeof p !== "object" || !Array.isArray(p.weeks)) return false;
    const s = appStand();
    if (s && s.weeks !== MEINE) return false;   // le Wochenplan ouvert a déposé : il fait foi
    const week = p.week && typeof p.week === "object" ? p.week : null;
    const ok = appStandMelden({ weeks: p.weeks, sd: p.sd ?? null, verf: p.verf ?? null, antraege: p.antraege ?? null, qualis: p.qualis ?? null, week },
      jetzt ? { an: () => true, jetzt } : { an: () => true });
    if (ok) MEINE = p.weeks;
    return ok;
  } catch { return false; }
}

/** Étape 4 (Übung C2, 23.12) : wer hat welche Schicht zugesagt, pour les semaines que la V2 lit (les nôtres ou celles du plan
 *  ouvert). Même contenu → rien déposé (aucun recalcul). Illisible → rien. */
function zusagenMelden(m) {
  const s = appStand();
  if (!s || !Array.isArray(s.weeks) || !m || typeof m.v2BestaetigteLaden !== "function") return null;
  return Promise.resolve(m.v2BestaetigteLaden({ weeks: s.weeks })).then((b) => {
    const alt = appStand() && appStand().bestaetigungen;
    if (b && typeof b === "object" && JSON.stringify(b) !== JSON.stringify(alt ?? null)) appStandTeilMelden({ bestaetigungen: b }, { an: () => true });
  }, () => null);
}

let zuletzt = -Infinity;
let laeuft = null, horcht = null;
const darfPlan = () => { try { const L = aktuellerLeser(); return !!(L && L.darf && L.darf.plan); } catch { return false; } };
/** Lance la lecture (au plus une fois par `abstand`, sauf `sofort`). → la promesse (true/false) ou false. Ne lève jamais. */
export function wocheSelbstAnstossen({ an = wocheSelbstAn, darf = darfPlan, jetzt = () => Date.now(), sofort = false, abstand = NEU_LESEN_MS } = {}) {
  try {
    if (!an()) return false;
    if (!horcht) horcht = aufNachgelesen((f) => { wocheSelbstNachholen(f); });   // avant les droits : au démarrage ils ne sont pas encore lus
    if (!darf()) return false;
    if (laeuft) return laeuft;
    const t = jetzt();
    if (!sofort && t - zuletzt < abstand) return false;   // un écran (re)monté : au plus une lecture par minute ; le minuteur : toutes les 5 minutes
    const laden = appTorTeil("v2Zufuhr");   // le module client de la base, hors V2 (src/lib/v2Zufuhr.js)
    if (typeof laden !== "function") return false;   // porte vide (banc, app pas chargée) : rien, « nicht gelesen »
    zuletzt = t;
    laeuft = Promise.resolve()
      .then(() => laden())
      .then((m) => (m && typeof m.v2WocheLaden === "function" ? Promise.resolve(m.v2WocheLaden()).then((p) => ({ m, p })) : { m, p: null }))
      .then(({ m, p }) => {
        // étape 3 : la porte de confirmation (Bestätigung mesurée) — AVANT le dépôt, pour que l'écran réveillé la voie déjà
        const b = p && m && typeof m.v2BestaetigungLaden === "function" ? Promise.resolve(m.v2BestaetigungLaden(p.week && p.week.tag ? p.week.tag : null)).then((ja) => { if (ja === true) appTorSetzen({ bestaetigungsTorGeladen: true }); }, () => false) : false;
        return Promise.resolve(b).then(() => ({ m, p }));
      })
      .then(({ m, p }) => {
        const ok = p ? wocheSelbstMelden(p, { an }) : false;
        // étape 2 : le Vertretungsplan, par le chemin de l'écran de l'app (v2VertretungLaden) ; refus/échec → rien, « nicht gelesen »
        const v = appStand() && appStand().weeks === MEINE && m && typeof m.v2VertretungLaden === "function" ? Promise.resolve(m.v2VertretungLaden()).catch(() => null) : null;
        return Promise.resolve(v).then((plan) => { if (plan && typeof plan === "object" && an()) appStandTeilMelden({ vertretungsplan: plan }, { an: () => true }); return an() ? zusagenMelden(m) : null; }).then(() => ok);
      }, () => false)
      .catch(() => false)
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
/** Un écran qui montre le plan s'abonne ICI (24.12., Leitwerk vide) : l'abonnement fait aussi lire la semaine, puis ses
 *  ressources (véhicules, lits, matériel : sans elles, « fehlt … » et les Ausfallpunkte manquent ; une fois en 5 minutes, zusatz.js). Avant, la lecture partait par hasard du
 *  panneau « Josan denkt mit » ; josan:zwilling_eins_1223 l'a remplacé par une ligne, et « Dienste », « Ausfallpunkte », « Optionen » restaient « nicht geladen ».
 *  Droits pas encore lus à l'ouverture : quelques essais de plus, puis toutes les 5 minutes. Clé AUS : l'abonnement seul. */
export const VERSUCHE_MS = Object.freeze([2000, 6000, 15000]);
const dazuLesen = () => { const laden = appTorTeil("v2Zufuhr"); return typeof laden !== "function" ? null : Promise.resolve().then(() => laden()).then((m) => (m && m.v2ZusatzLaden ? m.v2ZusatzLaden({ an: v2EchteDatenAn }) : null)).catch(() => null); };
export function appStandLesend(f, { stoss = wocheSelbstAnstossen, dazu = dazuLesen, an = wocheSelbstAn } = {}) {
  const ab = appStandAbonnieren(f); if (!an()) return ab;
  const lies = () => { Promise.resolve(stoss({ abstand: 60000 })).then(() => { if (appStand()) dazu(); }, () => {}); }; lies();
  const uhren = VERSUCHE_MS.map((ms) => setTimeout(() => { if (!appStand()) lies(); }, ms)), takt = setInterval(lies, NEU_LESEN_MS);
  return () => { ab(); uhren.forEach(clearTimeout); clearInterval(takt); };
}
/** MA-3 (24.12., netz:lese_bremse_1224) : la source du plan répond de nouveau. Une lecture tombée comptait comme faite, et l'accueil disait
 *  « nicht gelesen » jusqu'au prochain passage (5 minutes). Rien de déposé → on relit maintenant ; une lecture encore en route d'abord. */
export async function wocheSelbstNachholen(fams, opt = {}) {
  if (!fams || !fams.has("plan") || appStand()) return false;
  const lief = laeuft; if (lief && (await lief)) return true;
  return appStand() ? false : wocheSelbstAnstossen({ ...opt, sofort: true });
}
/** ZWILLING-SMART-1 (25.12.2026) : `weeks` est le plan que la coque tient à jour par le temps réel ; le dépôt commun, lui, restait celui du premier calcul
 *  (ou d'un Wochenplan refermé depuis), et Smart recalculait sur une semaine passée. Le dépôt n'est pas ce plan → il ne fait plus foi et tout est relu.
 *  → true : le dépôt vaut maintenant (déjà le même, ou relu) ; false : pas relu, l'appelant garde `weeks`. Ne lève jamais. */
export async function wocheNachziehen(weeks, opt = {}) {
  try {
    const s = appStand(); if (s && s.weeks === weeks) return true;
    const lief = laeuft; if (lief) await lief;   // une lecture partie avant le changement ne compte pas
    const da = appStand(); if (da) MEINE = da.weeks;
    return (await wocheSelbstAnstossen({ ...opt, sofort: true })) === true;
  } catch { return false; }
}
/** Z1 25.12 (COORD2, 23:51) : wer den Plan zum RECHNEN braucht (Smart : bester Plan, Ersatzpläne). « Start » ist die erste Seite, niemand war vorher auf der Lage :
 *  ohne Plan hieß es « Nicht gelesen: Wochenplan », auch nach Minuten. Fehlt er, wird er hier gelesen, auf dem Weg der Lage ; sonst kostet die Frage nichts. */
export async function standMitWoche(stoss = wocheSelbstAnstossen) {
  const da = () => { const s = appStand(); return s && Array.isArray(s.weeks) ? s : null; };
  if (!da()) await stoss({ sofort: true });
  return da();
}
/** Bancs seulement. */
export function _wocheSelbstLeeren() { zuletzt = -Infinity; laeuft = null; MEINE = null; if (horcht) horcht(); horcht = null; }
