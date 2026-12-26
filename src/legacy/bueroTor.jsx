// ============================================================
//  Z4 · 23.12.2026 — LA PORTE DES COMPOSANTS DU BUREAU (interrupteur de BUILD `perf:ma_leicht_1223`, scripts/lib/ma-leicht.mjs).
//  Ce fichier n'entre dans l'app que sous AN : sous AUS, personne ne l'importe.
//   · `teil(key)` rend le vrai composant s'il est déjà là (le bureau : toujours), sinon il le charge sous le filet de `faul`.
//     Le choix se fait UNE fois, au montage de chaque instance : un écran ouvert n'est jamais remonté, aucune saisie perdue.
//   · START-APP-TEILE 24.12.2026 : quatre groupes. « buero » et « dispo » (la coque du bureau, sortie d'App.jsx) sont attendus avec l'app ;
//     « spaet » (les grands écrans d'App.jsx et du bureau que le premier écran n'appelle pas) part après lui, ou tout de suite si l'adresse ouverte est un autre écran.
//     « ma » (l'app du Mitarbeiter) arrive avec l'app chez lui, et à la demande au bureau (« ansehen als »).
//     « beide » : ce qu'un geste ouvre chez tout le monde (cloche, recherche, aide, document), après le premier écran.
//     « nach » (26.12.2026) : ce que l'app du Mitarbeiter ne montre pas sur sa première page ; après elle, ou dès qu'on ouvre l'onglet.
//   · `mitBuero(app)` : le bureau attend App ET ses composants (demandés au même instant) ; le Mitarbeiter, App seule.
// ============================================================
import { createElement, useState } from "react";
import { faul } from "../components/FaulerBildschirm.jsx";
import { vorladenZiel, letzteRolleLesen } from "../lib/maSchlank.js";
import { ladenNachDerLage, lageKommt } from "../lib/nachDerLage.js"; import { appDa, letztDa, maIst, nachApp, schirmDa, stehtBuero } from "./nachApp.js";

/** Les quatre fichiers n'existent que pendant le build. Exporté pour les bancs. */
export const LADER = {
  buero: () => import("./bueroTeile.gebaut.js").then((m) => m.TEILE),
  dispo: () => import("./appDispo.gebaut.jsx").then((m) => m.TEILE),
  ma: () => import("./appMa.gebaut.jsx").then((m) => m.TEILE),
  beide: () => import("./blaetter.gebaut.js").then((m) => m.TEILE),
  nach: () => import("./maNach.gebaut.js").then((m) => m.TEILE),
  spaet: () => Promise.all([import("./appSpaet.gebaut.jsx"), import("./bueroSpaet.gebaut.js")]).then(([a, b]) => ({ ...a.TEILE, ...b.TEILE })),
};
const da = {}, unterwegs = {};
/** Les vrais composants d'un groupe, une seule fois ; un échec se réessaie au prochain appel. */
export const gruppeLaden = (g) => unterwegs[g] || (unterwegs[g] = LADER[g]().then((t) => (da[g] = t)).catch((e) => { unterwegs[g] = null; throw e; }));
export const bueroLaden = () => Promise.all([gruppeLaden("buero"), gruppeLaden("dispo")]);

export function teil(key, gross = false, gruppe = "buero") {
  // 26.12.2026 (A5) : les pièces sans attente visible d'un groupe tardif (le guide, deux veilles, la barre des Abteilungen) sont montées avec la coque ; elles demandaient 3,1 Mo pendant que la Lage charge
  const holen = () => (!gross && (gruppe === "spaet" || gruppe === "beide") && aufStart() && vorladenZiel() !== "ma" ? ladenNachDerLage(() => gruppeLaden(gruppe)) : !gross && gruppe === "beide" && vorladenZiel() === "ma" ? nachApp(() => gruppeLaden(gruppe)) : gruppeLaden(gruppe));   // le guide et la demande C2 sont montés avec la coque : 2 Mo repartaient devant l'onglet appuyé
  const nachher = () => (!gross && gruppe === "nach" ? (vorladenZiel() === "ma" ? schirmDa() : aufStart() ? ladenNachDerLage(() => null) : Promise.resolve()).then(() => gruppeLaden(gruppe)) : holen());
  const Spaet = faul(() => nachher().then((t) => (gruppe === "nach" ? { default: t[key], START_STIL: true } : { default: t[key] })), { still: !gross });
  return function BueroTeil(props) {
    const [Echt] = useState(() => (da[gruppe] && da[gruppe][key]) || Spaet);
    return createElement(Echt, props);
  };
}

/** La coque du Mitarbeiter : l'app et sa partie Mitarbeiter, demandées au même instant ; jamais le bureau. */
export const mitMa = (app) => Promise.all([app, gruppeLaden("ma").catch(() => null)]).then(([m]) => m);

export const KURZ_MS = 300;    // appareil qui a déjà tout : l'écran ouvert à son adresse arrive en même temps que la coque, sans attente visible
const warte = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** L'appareil a déjà ouvert l'app (son Service Worker répond) : les écrans suivants viennent de sa réserve, rien à ménager. */
const geraetHatAlles = () => { try { return !!navigator.serviceWorker.controller; } catch { return false; } };
const aufStart = lageKommt;

/** `app` = la promesse du module App. Même règle que le préchargement : dernier profil « Mitarbeiter » (ou téléphone sans profil connu) → App seule. */
export function mitBuero(app, ziel = vorladenZiel) {
  const ma = ziel() === "ma";
  // 26.12.2026 (A5) : chez le Mitarbeiter, « après l'app » veut dire après sa première page ET ses onglets proches (`nach`, 0,4 Mo gz) : le reste (1,8 Mo) partageait le réseau avec l'onglet appuyé
  maIst(() => ziel() === "ma"); const proche = () => (ziel() === "ma" ? gruppeLaden("nach").catch(() => null) : null), alles = () => { appDa(); if (!ma) letztDa(); };
  Promise.resolve(app).then(() => schirmDa(undefined, undefined, undefined, ma ? undefined : stehtBuero).then(proche).then(alles), alles);
  if (ma) {
    nachApp(() => (ziel() === "ma" ? gruppeLaden("beide") : null)).catch(() => {}).then(letztDa);
    if (letzteRolleLesen() === "mitarbeiter") return mitMa(app);
    Promise.resolve(app).then(() => { if (ziel() === "ma") gruppeLaden("ma").catch(() => {}); }, () => {});   // profil pas encore connu : l'app d'abord ; elle est là et on tape encore → la partie Mitarbeiter
    return app;
  }
  // un échec du bureau ne retient pas l'app : la porte réessaie, écran par écran, sous son filet
  const buero = bueroLaden().catch(() => null), spaet = () => Promise.all([gruppeLaden("spaet").catch(() => null), gruppeLaden("beide").catch(() => null), gruppeLaden("nach").catch(() => null)]);
  // 26.12.2026 (A5) : après les chiffres de la Lage, pas 2,5 s après l'app : à 400 kbit/s, ces 3,1 Mo passaient devant elle (135 s jusqu'à l'écran utile)
  if (aufStart()) { Promise.all([app, buero]).then(() => (geraetHatAlles() ? spaet() : ladenNachDerLage(spaet))).catch(() => {}); return Promise.all([app, buero]).then(([m]) => m); }
  const gleich = spaet();
  return Promise.all([app, buero]).then(([m]) => Promise.race([gleich, warte(KURZ_MS)]).then(() => m));
}
