// ============================================================
//  LENTEUR 06.11 · RELECTURE T2 B-1 — LES 14 ÉCRANS « À LA DEMANDE » AU REPOS.
//
//  Le point 1 a sorti 14 écrans d'App.jsx du chemin critique (faul()). Le SW
//  (public/sw.js) ne précache que la coquille `KERN` : un /assets n'entre au
//  cache qu'à son premier fetch. Sans ce module, un écran jamais ouvert en
//  ligne (Zeiterfassung, sicht « sakra », sur le chantier) ne s'ouvrait plus
//  hors ligne. Ici : une fois la session établie, au repos (leerlaufNach,
//  après `VERZOEGERUNG_MS`), on importe les 14 modules — mêmes chemins
//  qu'App.jsx, donc mêmes chunks ; le SW les met en cache au passage.
//  Une seule fois par chargement. Un import qui échoue ne casse rien (le
//  faul() d'App garde sa barrière d'erreur et son rechargement).
//  Liste = cibles de src/__tests__/lenteur-0611/l1-ecrans-a-la-demande.test.js
//  (banc l1b-faul-vorladen.test.js ; hors ligne : scripts/lenteur/faul-offline.mjs).
// ============================================================
import { leerlaufNach } from "./leerlauf.js";

export const VERZOEGERUNG_MS = 8000;

export const FAUL_LADER = Object.freeze([
  () => import("../modules/einsatzsteuerung/components/AssistentPanel.jsx"),
  () => import("../modules/durchfuehrung/components/DurchfuehrungBoard.jsx"),
  () => import("../modules/zeitbefund/components/Zeiterfassung.jsx"),
  () => import("../modules/smart/components/LageMitarbeiter.jsx"),
  () => import("../modules/smart/components/KatalogSchirm.jsx"),
  () => import("../modules/smart/components/DossierSchirm.jsx"),
  () => import("../modules/lohn/components/BueroPersonal.jsx"),
  () => import("../modules/einsatzsteuerung/components/ImportVorschau.jsx"),
  () => import("../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"),
  () => import("../modules/einsatzsteuerung/components/SaatPanel.jsx"),
  () => import("../modules/einsatzsteuerung/components/GeoLauf.jsx"),
  () => import("../modules/einsatzsteuerung/components/AdressenErfassen.jsx"),
  () => import("../modules/lohn/components/VertragsWochenstunden.jsx"),
  () => import("../modules/material/components/LagerAbgleich.jsx"),
]);

let gestartet = false;

/** Lance une fois, au repos, l'import des 14 écrans. Rend la fonction qui
 *  annule l'attente (sans effet une fois partie). */
export function faulVorladen({ nach = leerlaufNach, lader = FAUL_LADER, verzoegerung = VERZOEGERUNG_MS } = {}) {
  if (gestartet) return () => {};
  gestartet = true;
  return nach(() => {
    for (const l of lader) {
      try { Promise.resolve(l()).catch(() => {}); } catch { /* chunk absent : l'écran le redira à l'ouverture */ }
    }
  }, { verzoegerung });
}

export function _faulVorladenVergessen() { gestartet = false; }
