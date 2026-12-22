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
import { appStand, appStandMelden, appStandTeilMelden } from "./appStand.js";
import { v2EchteDatenAn } from "./schalter.js";
import { appTorTeil, appTorSetzen } from "../kern/appTor.js";
import { aktuellerLeser } from "./sicht.js";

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

let zuletzt = -Infinity;
let laeuft = null;
const darfPlan = () => { try { const L = aktuellerLeser(); return !!(L && L.darf && L.darf.plan); } catch { return false; } };
/** Lance la lecture (au plus une fois par `abstand`, sauf `sofort`). → la promesse (true/false) ou false. Ne lève jamais. */
export function wocheSelbstAnstossen({ an = wocheSelbstAn, darf = darfPlan, jetzt = () => Date.now(), sofort = false, abstand = NEU_LESEN_MS } = {}) {
  try {
    if (!an() || !darf()) return false;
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
        return Promise.resolve(v).then((plan) => { if (plan && typeof plan === "object" && an()) appStandTeilMelden({ vertretungsplan: plan }, { an: () => true }); return ok; });
      }, () => false)
      .catch(() => false)
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
const gleichWie = (alt, neu) => (alt === neu || JSON.stringify(alt) === JSON.stringify(neu) ? alt : neu);
let frischLaeuft = null, frischNoch = false;
/**
 * planspiel:plan_konzept_1222 (« Wenn? », C2-PS-WENN-EINS P9) — le plan RELU MAINTENANT : le relais du Wochenplan ne dépose que tant que cet
 * écran est ouvert ; dans la ville il gardait l'état d'avant un changement. Mêmes lectures pures que ci-dessus. Les semaines relues
 * remplacent celles du même tag, les autres restent ; rien de neuf → mêmes références, personne n'est réveillé ; échec → rien ne bouge.
 * → true si l'état a changé. Un appel pendant une lecture en demande une de plus (le changement peut être arrivé après elle).
 */
export function wocheFrisch({ an = v2EchteDatenAn, darf = darfPlan, laden = appTorTeil("v2Zufuhr") } = {}) {
  if (frischLaeuft) { frischNoch = true; return frischLaeuft; }
  const einmal = async () => {
    if (!an() || !darf() || typeof laden !== "function") return false;
    const m = await laden(), p = m && typeof m.v2WocheLaden === "function" ? await m.v2WocheLaden() : null, s = appStand();
    if (!p || !Array.isArray(p.weeks)) return false;
    const meins = !s || s.weeks === MEINE, neu = new Map(p.weeks.map((w) => [w.tag, w])), alt = s && Array.isArray(s.weeks) ? s.weeks : [], da = new Set(alt.map((w) => w && w.tag));
    let weeks = [...alt.map((w) => (w && neu.has(w.tag) ? gleichWie(w, neu.get(w.tag)) : w)), ...p.weeks.filter((w) => !da.has(w.tag))];
    if (weeks.length === alt.length && weeks.every((w, i) => w === alt[i])) weeks = alt; else weeks.sort((a, b) => String(a && a.monday).localeCompare(String(b && b.monday)));
    const teil = (k) => (p[k] == null ? (s ? s[k] : null) : s ? gleichWie(s[k], p[k]) : p[k]), week = s && s.week ? weeks.find((w) => w && w.tag === s.week.tag) || s.week : p.week;
    const ok = appStandMelden({ weeks, sd: teil("sd"), verf: teil("verf"), antraege: teil("antraege"), qualis: teil("qualis"), week }, { an: () => true });
    if (ok && meins) MEINE = weeks;
    return ok;
  };
  frischLaeuft = einmal().catch(() => false).then((ok) => { frischLaeuft = null; if (!frischNoch) return ok; frischNoch = false; return wocheFrisch({ an, darf, laden }).then((x) => x || ok); });
  return frischLaeuft;
}
/** Bancs seulement. */
export function _wocheSelbstLeeren() { zuletzt = -Infinity; laeuft = null; MEINE = null; }
