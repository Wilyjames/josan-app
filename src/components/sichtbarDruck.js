// ============================================================
//  28.10.2026 · EXT-08b — L'IMPRESSION POSE TOUT, ET AVANT LA PHOTO.
//
//  Partagé par SichtbarZeilen (une ligne) et SichtbarBlock (un bloc). Les deux
//  écoutaient chacun `beforeprint` et y appelaient `setState` : React posait
//  les lignes APRÈS que le navigateur eut pris la page à imprimer.
//  MESURÉ (scripts/ext08-tarif/deeplink-druck-bank.mjs, Stundenlöhne, 120 MA,
//  Chromium page.pdf) : avant EXT-08b le PDF ne portait que les lignes déjà
//  vues (« U310 Person B », dernière ligne de la table €/h, absente) ; avec le
//  bloc d'EXT-08b, la section €/h et les Konditionen manquaient entières
//  (9 pages au lieu de 17) — alors que le DOM, APRÈS l'impression, les avait.
//
//  ICI : un seul écouteur. Il lève le drapeau, puis appelle tous les
//  gabarits DANS `flushSync` : React pose le DOM pendant l'événement, avant la
//  mise en page d'impression. Un bloc posé ainsi monte ses lignes avec le
//  drapeau déjà levé (`druckLaeuft()`), donc entières, dans le même passage.
// ============================================================
import { flushSync } from "react-dom"; import { druckStilEinsetzen } from "../styles/druck1223.js";   // le papier : posé au premier « Drucken »

let druckt = false;
const aufrufe = new Set();
// 21.11.2026 · druck-hell (n°299, OUI M3) — imprimer depuis le thème SOMBRE : le papier redevient blanc (styles.js,
// @media print, les jetons), mais les règles « [data-theme=dark] » à couleur FIXE restent actives et posent une encre
// claire sur le blanc (66 vues, constat 1uv2). Le temps de l'impression, le thème CLAIR est posé ; il est rendu après.
// Sans clé : M3 l'a tranché (rjmp, 21.11) — seul le papier change.
let themaVorDruck = null;
/** Rend le thème d'avant l'impression, une fois. afterprint d'abord ; s'il ne vient pas (M3 rjmp), le premier focus
 *  ou visibilitychange (page visible) qui suit. Sans impression en cours : ne touche à rien. */
function themaZurueck() {
  try { if (themaVorDruck) document.documentElement.dataset.theme = themaVorDruck; } catch { /* sans document */ }
  themaVorDruck = null;
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("beforeprint", () => {
    druckStilEinsetzen();
    try { const r = document.documentElement; if (r.dataset.theme === "dark") { themaVorDruck = "dark"; r.dataset.theme = "light"; } } catch { /* sans document : rien à poser */ }
    druckt = true;
    const alle = [...aufrufe];
    try { flushSync(() => { for (const f of alle) f(); }); }
    catch { for (const f of alle) f(); }   // sans react-dom utilisable (banc) : comme avant
  }); window.addEventListener("afterprint", () => { druckt = false; themaZurueck(); });   // REV-COMPONENTS 2 : l'impression finie, les gabarits montés ENSUITE se fenêtrent de nouveau (sinon toute la session montait chaque ligne)
  window.addEventListener("focus", themaZurueck);
  if (typeof document !== "undefined" && typeof document.addEventListener === "function")
    document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden") themaZurueck(); });
}

/** L'impression a-t-elle commencé ? Un gabarit monté ensuite se pose entier. */
export const druckLaeuft = () => druckt;

/** Inscrit un gabarit à poser à l'impression ; rend la désinscription. */
export function beimDruck(f) {
  aufrufe.add(f);
  return () => { aufrufe.delete(f); };
}
