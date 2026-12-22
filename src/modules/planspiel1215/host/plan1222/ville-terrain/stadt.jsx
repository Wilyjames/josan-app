// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — LE BRANCHEMENT dans la ville : lit, peint la carte (karte.js), pose la chaîne dans la fiche des deux
//  nœuds (.pl-blatt-i ; l'intérieur la reçoit par son pied, pied1221/ortVorOrt1222.js). La ville réécrit ses panneaux : un seul conteneur
//  est reposé au même endroit. Une erreur ici laisse la ville d'hier.
// ============================================================
import { createRoot } from "react-dom/client";
import { verlaufAkteur } from "../../../../../lib/verlauf.js";
import { stand, setzen, abonnieren } from "./stand.js";
import { rechnerLaden, allesLesen, NUR_LAGE } from "./lesen.js";
import { knotenLage, wegMitarbeiter, wegSakra, einsaetzeAus, istDiese, sakraEinsaetze } from "./eingabe.js";
import { KNOTEN } from "./wege.js";
import { kartePeindre } from "./karte.js";
import { VorOrt } from "./VorOrt.jsx";

export const ichSelbst = (akteur = verlaufAkteur) => { try { const a = akteur(); return a && a.maId ? { maId: String(a.maId), name: a.name || "" } : null; } catch { return null; } };
const ROLLE = Object.fromEntries(Object.entries(KNOTEN).map(([r, o]) => [o, r]));
let HAUS = null, WURZEL = null, WACHE = null, AB = null, LAEUFT = null;

function malen() {
  const s = stand(); if (!s.k || !s.q) return;
  const jetzt = new Date(), wege = {}, p = s.person || null;
  if (p && s.voll) { const eins = einsaetzeAus(s.q.weeks, s.k); wege.mitarbeiter = wegMitarbeiter({ person: p, q: s.q, k: s.k, jetzt, alle: eins }); if (eins && sakraEinsaetze(eins.filter((e) => istDiese(e, p)), p).length) wege.sakra = wegSakra({ person: p, q: s.q, k: s.k, jetzt, alle: eins }); }
  kartePeindre({ lage: s.lage, wege, rolle: s.rolle });
}
const seitenStand = () => { try { return window.PL_SEITE ? window.PL_SEITE.stand() : null; } catch { return null; } };
function fiche(stadt) {
  const st = seitenStand(), rolle = st && ROLLE[st.karte], ort = rolle && stadt.querySelector(".pl-seite .pl-blatt .pl-blatt-i"), an = stadt.querySelector('.pl-seite .pl-reiter [aria-selected="true"]');
  if (!ort || (an && an.getAttribute("data-reiter") !== "was")) { if (HAUS && HAUS.isConnected) HAUS.remove(); return; }
  if (HAUS && HAUS.isConnected && HAUS.dataset.rolle === rolle && ort.contains(HAUS)) return;
  if (!HAUS) { HAUS = document.createElement("div"); HAUS.className = "vt-haus"; WURZEL = createRoot(HAUS); }
  HAUS.dataset.rolle = rolle;
  const satz = ort.querySelector(":scope > .pl-satz"); ort.insertBefore(HAUS, satz ? satz.nextSibling : ort.firstChild);
  WURZEL.render(<VorOrt key={rolle} rolle={rolle} ich={ichSelbst()} />);
}
/** montieren passe AVANT la lecture de la ville : on attend qu'elle ait déposé ses sources (app._innenQ), au plus `max` ms, sans la bloquer. */
export async function lesungAbwarten(app, { max = 15000, schritt = 250 } = {}) {
  const vorher = app._innenQ; for (let t = 0; t < max && app._innenQ === vorher; t += schritt) await new Promise((r) => setTimeout(r, schritt));
}
/** Appelé à chaque lecture de la ville ; idempotent. */
export async function stadtMontieren(app, { dok = document, warten: abwarten = lesungAbwarten } = {}) {
  const profil = (verlaufAkteur() || {}).drole || app.profil || null;
  if (!AB) AB = abonnieren(malen);
  await abwarten(app);
  const k = await rechnerLaden();
  if (LAEUFT) return LAEUFT;
  LAEUFT = allesLesen({ profil, k, nur: NUR_LAGE, basis: (app._innenQ && app._innenQ.weeks) || null })
    .then((q) => { setzen({ k, q, profil, voll: false, laedt: false, lage: knotenLage({ q, k, jetzt: new Date() }) }); }).finally(() => { LAEUFT = null; });
  await LAEUFT;
  let n = 0; const warten = () => { malen(); const stadt = dok.querySelector(".ps1215"), seite = stadt && stadt.querySelector(".pl-seite");
    if (!seite || !stadt.querySelector("svg .welt")) { if (n < 60) { n += 1; setTimeout(warten, 500); } return; }
    if (!WACHE || WACHE.seite !== seite) { if (WACHE) WACHE.mo.disconnect(); const mo = new MutationObserver(() => fiche(stadt)); mo.observe(seite, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "aria-selected"] }); WACHE = { seite, mo }; }
    fiche(stadt); };
  warten();
}
