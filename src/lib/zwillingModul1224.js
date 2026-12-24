// ============================================================
//  LE MODULE « MEIN DIGITALER ZWILLING » — ordres du Chef, 24.12.2026 : 00:05 « ça doit avoir un module ressort … une ligne horizontale avec les
//  3 onglets … comme les autres modules », 00:09 « tu adaptes les accès en fonction de chaque profil ». Clé `nav:zwilling_modul_1224`.
//  AN  : « Mein Überblick » | « Digitaler Zwilling » (la ville) | « Zwilling-Steuerung » sur la ligne du Ressort (gemeinsam/ZentraleBand.jsx), comme
//        « Cockpit » ou « Koordination » ; dans le menu, une seule entrée au nom du module. Chaque profil du bureau a ses trois onglets, le contenu
//        suit ses droits : ce que chacun peut régler est jugé par le serveur, comme avant. La barre du bas du téléphone ne change pas.
//  AUS : absente, « aus », carte illisible : l'écran d'hier (deux onglets au-dessus de la page, deux entrées dans le menu).
//  Deux des trois onglets sont la même vue (`mein_zwilling`) : quel côté est ouvert se tient ici, un seul état pour la ligne et pour la page.
//  Fiche : docs/schalter/nav-zwilling-modul-1224.md
// ============================================================
import { useSyncExternalStore } from "react";
import { schalterAn } from "./schalterKarte.js";
import { hatRecht } from "./rechte.js";

export const ZWILLING_MODUL_SCHALTER = "nav:zwilling_modul_1224";
export function zwillingModulAn() { try { return schalterAn(ZWILLING_MODUL_SCHALTER) === true && schalterAn("zwilling:nach_planspiel_1223") === true; } catch { return false; } }

export const UEBERBLICK = "ueberblick", STADT = "stadt";
/** Le module, au format des Zentralen (gemeinsam/zentralen.js). `teile` : les onglets d'une même vue. */
export const ZWILLING_MODUL = Object.freeze({ id: "zwilling", ic: "🧬", linie: "doc", titel: "Mein digitaler Zwilling", eigner: "chefin", einzeln: true,
  satz: "Dein Überblick, die Firma als Stadt und was der Zwilling von allein tut.",
  glieder: Object.freeze([
    Object.freeze({ view: "mein_zwilling", unter: "Was heute bei dir liegt und was er dir abnimmt.", teile: Object.freeze([
      Object.freeze({ teil: UEBERBLICK, label: "Mein Überblick", linie: "person", unter: "Was heute bei dir liegt und was er dir abnimmt." }),
      Object.freeze({ teil: STADT, label: "Digitaler Zwilling", linie: "haus", unter: "Die Firma als Stadt: sehen, durchspielen, übernehmen." }),
    ]) }),
    Object.freeze({ view: "zwilling_regler", linie: "einstellungen", unter: "Was der Zwilling von allein tut, und der Stopp." }),
  ]) });

/** Les profils du bureau (les mêmes que le droit planspiel.lesen à sa naissance) : le repli tant que la table des droits n'est pas lue. */
const BUERO = Object.freeze(["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]);
/** Le profil peut-il ouvrir « Zwilling-Steuerung » ? Lire suffit (droit planspiel.lesen) ; régler reste jugé par le serveur. */
export function steuerungLesbar(drole) { try { return zwillingModulAn() && BUERO.includes(drole) && hatRecht("planspiel.lesen", drole, BUERO) === true; } catch { return false; } }

let teil = UEBERBLICK;
const hoerer = new Set();
export const teilLesen = () => teil;
/** Le côté ouvert de la vue « Mein digitaler Zwilling ». */
export function teilSetzen(neu) { const t = neu === STADT ? STADT : UEBERBLICK; if (t === teil) return; teil = t; hoerer.forEach((f) => f()); }
let seiten = 0;
/** La page est montée : tant qu'elle l'est, l'état vaut. Quand elle part, il revient à « Mein Überblick », une fois tout démonté (jamais pendant : la ville croirait qu'on la ferme). */
export function seiteHalten() { seiten += 1; return () => { seiten -= 1; queueMicrotask(() => { if (!seiten) teilSetzen(UEBERBLICK); }); }; }
export const teilHoeren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const useTeil = () => useSyncExternalStore(teilHoeren, teilLesen, teilLesen);

/** Les onglets de la ligne : une vue à plusieurs côtés en donne plusieurs. `go` : la porte de l'app, la même que le menu ; `vorher` : juste avant le geste (réveiller l'app derrière la ville). */
export function modulGlieder(glieder, offen, go, vorher = null) {
  return glieder.flatMap((g) => (!g.teile ? [{ ...g, ikone: null }] : g.teile.map((t) => ({ ...g, ...t, teile: undefined, ikone: null, schluessel: `${g.view}.${t.teil}`, an: g.an && offen === t.teil,
    waehle: () => { if (g.an && teil === t.teil) return; if (vorher) vorher(); teilSetzen(t.teil); if (!g.an && typeof go === "function" && go(g.view) === false) teilSetzen(UEBERBLICK); } }))));
}
