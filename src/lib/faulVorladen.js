// ============================================================
//  LENTEUR 06.11 · RELECTURE T2 B-1 — LES 14 ÉCRANS « À LA DEMANDE » AU REPOS.
//
//  Le point 1 a sorti 14 écrans d'App.jsx du chemin critique (faul()). Le SW
//  (public/sw.js) ne précache que la coquille `KERN` : un /assets n'entre au
//  cache qu'à son premier fetch. Sans ce module, un écran jamais ouvert en
//  ligne (Zeiterfassung, sicht « sakra », sur le chantier) ne s'ouvrait plus
//  hors ligne. Ici : une fois la session établie, au repos (leerlaufNach,
//  après `VERZOEGERUNG_MS`), on demande les fichiers de ces écrans ; le SW
//  les met en cache au passage. Une seule fois par chargement.
//
//  RELECTURE T3 · B-1bis — PAR fetch(), JAMAIS PAR import(). Un import()
//  tombé (réseau coupé juste après la connexion) émet `vite:preloadError`
//  même attrapé : installiereChunkNeuladung rechargeait alors en EFFAÇANT les
//  caches — l'app ne s'ouvrait plus hors ligne. Un fetch() qui échoue ne
//  touche ni la carte des modules ni cet événement. Les URL (chunk de chaque
//  écran + ses imports statiques + CSS) sont écrites au build par
//  scripts/lib/faul-karte.mjs à la place de `URLS_ROH` ; en dev : aucune.
//  Pas de départ hors ligne (on attend `online`), jamais en données économisées.
//  Liste = cibles de src/__tests__/lenteur-0611/l1-ecrans-a-la-demande.test.js
//  (banc l1b-faul-vorladen.test.js ; navigateur : scripts/lenteur/faul-offline.mjs
//  et scripts/lenteur/sonde-coupure.mjs).
// ============================================================
import { leerlaufNach } from "./leerlauf.js";
import { letzteRolleLesen } from "./letzteRolle.js"; import { ladenNachDerLage, lageKommt } from "./nachDerLage.js";
import { startSchlankAn, SCHLANK_WARTE_MS } from "./startSchlank.jsx";   // VITESSE 3 (perf:start_schlank_1218)

export const VERZOEGERUNG_MS = 8000;

/** Les 14 modules de LENTEUR 06.11, puis ceux d'audit2 démarrage (chemins sous src/) — lus par le plugin de build. */
export const FAUL_ZIELE = Object.freeze([
  "modules/einsatzsteuerung/components/AssistentPanel.jsx",
  "modules/durchfuehrung/components/DurchfuehrungBoard.jsx",
  "modules/zeitbefund/components/Zeiterfassung.jsx",
  "modules/smart/components/LageMitarbeiter.jsx",
  "modules/smart/components/KatalogSchirm.jsx",
  "modules/smart/components/DossierSchirm.jsx",
  "modules/lohn/components/BueroPersonal.jsx",
  "modules/einsatzsteuerung/components/ImportVorschau.jsx",
  "modules/fuhrpark/components/FahrzeugProtokollSheet.jsx",
  "modules/einsatzsteuerung/components/SaatPanel.jsx",
  "modules/einsatzsteuerung/components/GeoLauf.jsx",
  "modules/einsatzsteuerung/components/AdressenErfassen.jsx",
  "modules/lohn/components/VertragsWochenstunden.jsx",
  "modules/material/components/LagerAbgleich.jsx",
  // audit2 démarrage 1 (10.11.2026) : l'écran Team de la Disposition (KommTeam, ≈ 370 kB de code), sorti du démarrage.
  "modules/dispoteam/components/TeamChat.jsx",
]);

/** 11.11.2026 · PR-ma-l-03 — LE MITARBEITER NE PRÉCHARGE QUE SES ÉCRANS. Avant : la même liste pour tous ; au repos,
 *  le téléphone du MA téléchargeait 14 écrans Dispo/Büro qu'il ne peut pas ouvrir (514 Ko gzip, tâches longues
 *  jusqu'à 424 ms). Le rôle vient du merker `josan:letzteRolle`, posé par AuthGate sur la MÊME ligne, juste avant
 *  l'appel (maSchlankNachProfil → letzteRolleMerken). Sous-liste de FAUL_ZIELE (banc zero-pr-ma-l-03). */
export const FAUL_ZIELE_MA = Object.freeze([
  "modules/zeitbefund/components/Zeiterfassung.jsx",
  "modules/smart/components/LageMitarbeiter.jsx",
]);

/** Remplacé au build par un JSON (liste d'URL) ; tel quel, ce n'est pas du JSON → aucune URL. */
const URLS_ROH = "__JOSAN_FAUL_URLS__";
const URLS_MA_ROH = "__JOSAN_FAUL_URLS_MA__";   // PR-ma-l-03 : les fichiers des seuls FAUL_ZIELE_MA (scripts/lib/faul-karte.mjs)
/** La liste d'URL du rôle : le MA a la sienne, tout autre rôle (ou aucun connu) la liste entière, comme avant. */
export function faulUrlsFuer(rolle, roh = URLS_ROH, rohMa = URLS_MA_ROH) { return faulUrls(rolle === "mitarbeiter" ? rohMa : roh); }
export function faulUrls(roh = URLS_ROH) {
  try { const l = JSON.parse(roh); return Array.isArray(l) ? l.filter((u) => typeof u === "string" && u.startsWith("/")) : []; } catch { return []; }
}

const navJetzt = () => (typeof navigator !== "undefined" ? navigator : null);
const fensterJetzt = () => (typeof window !== "undefined" ? window : null);
/** 25.12.2026 (Z1) : ce que l'appareil garde déjà (cache du Service Worker) ne repasse pas par la page. À chaque ouverture du bureau, la page redemandait
 *  49 fichiers (29 Mo de code) 38 s après le départ, presque tous déjà là. Cache absent ou illisible : la demande, comme avant. */
/** 25.12.2026 (A5) : une demande à la fois, lue JUSQU'AU BOUT, et RIEN sur un réseau lent. Avant, 53 demandes partaient ensemble et aucune réponse n'était lue : sans
 *  Service Worker elles gardaient toutes les liaisons, et plus rien ne passait, même pas un rechargement. Mesuré à 400 kbit/s, première visite du bureau
 *  (scripts/netz-schwach-1225) : 266 s jusqu'à l'écran utile, 181 s ensuite ; un appui juste après attendait encore 9,9 s derrière un fichier d'avance.
 *  D'où LANGSAM_MS : un fichier qui ne tient pas dans ce temps est lâché et la suite ne part plus (iPhone ne dit rien de son réseau, on ne peut que le mesurer). Le réseau
 *  dit « 2g » : pas de départ du tout. L'écran se charge alors à son ouverture, comme tout autre. */
export const LANGSAM_MS = 4000;
let reihe = null, langsam = false;
const zweiG = () => { try { return !!navigator.connection && /2g$/.test(navigator.connection.effectiveType || ""); } catch { return false; } };
/** 26.12.2026 (A5) : le réseau se mesure sur ce que la page a déjà reçu (octets, divisés par le temps où quelque chose était en route) ; null = trop peu pour le dire. Sous LANGSAM_KBIT, un grand
 *  fichier (l'assistant, 2 Mo) ne tient pas dans LANGSAM_MS : il partait, était lâché, et ce qui était déjà en route bouchait la ligne devant l'appui suivant. */
export const LANGSAM_KBIT = 4000;
export function leitungKbit(liste = null) {
  try {
    const l = [...(liste || performance.getEntriesByType("resource"))].filter((e) => e.transferSize > 0 && e.encodedBodySize > 0).sort((a, b) => a.startTime - b.startTime);
    let bytes = 0, zeit = 0, bis = 0;
    for (const e of l) { bytes += e.encodedBodySize; if (e.responseEnd > bis) { zeit += e.responseEnd - Math.max(bis, e.startTime); bis = e.responseEnd; } }
    return bytes > 200000 && zeit > 0 ? (bytes * 8) / zeit : null;
  } catch { return null; }
}
let gemessen = false;
const eineHolen = async (u) => {
  if (!gemessen) { gemessen = true; const k = leitungKbit(); if (k !== null && k < LANGSAM_KBIT) langsam = true; }
  if (langsam || zweiG()) return null;
  try { if (globalThis.caches && (await globalThis.caches.match(u))) return null; } catch { /* la demande */ }
  const ab = new AbortController(), uhr = setTimeout(() => { langsam = true; ab.abort(); }, LANGSAM_MS);
  try { const r = await fetch(u, { credentials: "same-origin", priority: "low", signal: ab.signal }); await r.arrayBuffer(); } finally { clearTimeout(uhr); }
  return null;
};
/** 26.12.2026 (A5) : au bureau, pas avant les chiffres de la Lage : le premier fichier d'avance prenait la moitié de la ligne pendant ses lectures (400 kbit/s : 13 s de plus). */
const anfang = () => (letzteRolleLesen() !== "mitarbeiter" && lageKommt() ? ladenNachDerLage(() => null) : Promise.resolve());
const holenStandard = (u) => (reihe = (reihe || anfang()).then(() => eineHolen(u)).catch(() => null));

let gestartet = false;

/** Lance une fois, au repos, la demande des fichiers des 14 écrans. Rend la
 *  fonction qui annule l'attente. */
export function faulVorladen({ nach = leerlaufNach, rolle = letzteRolleLesen(), urls = faulUrlsFuer(rolle), holen = holenStandard, nav = navJetzt(), fenster = fensterJetzt(), verzoegerung = VERZOEGERUNG_MS } = {}) {
  if (gestartet) return () => {};
  try { if (nav && nav.connection && nav.connection.saveData) return () => {}; } catch { /* pas d'API connection */ }
  gestartet = true;
  let abbrechen = () => {};
  let beiNetz = null;
  const los = () => {
    if (nav && nav.onLine === false) {
      if (fenster && typeof fenster.addEventListener === "function") {
        beiNetz = () => { beiNetz = null; abbrechen = nach(los, { verzoegerung }); };
        fenster.addEventListener("online", beiNetz, { once: true });
      }
      return;
    }
    for (const u of urls) {
      try { Promise.resolve(holen(u)).catch(() => {}); } catch { /* le fichier attendra l'ouverture de l'écran */ }
    }
  };
  let schlankGewartet = false;   // VITESSE 3 (perf:start_schlank_1218) : la clé est lue au départ (la carte des clés arrive après la connexion) ; AN → encore SCHLANK_WARTE_MS, hors de la vague de démarrage
  const losSchlank = () => { if (!schlankGewartet && startSchlankAn()) { schlankGewartet = true; abbrechen = nach(los, { verzoegerung: SCHLANK_WARTE_MS }); return; } los(); };
  abbrechen = nach(losSchlank, { verzoegerung });
  return () => { abbrechen(); if (beiNetz && fenster) fenster.removeEventListener("online", beiNetz); };
}

export function _faulVorladenVergessen() { gestartet = false; langsam = gemessen = false; reihe = null; }
