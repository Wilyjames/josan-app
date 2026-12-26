// ============================================================
//  TAGESBERICHT · les brouillons locaux de la saisie (lot A4, 25.11.2026, constat N2 de TB.2, DSGVO).
//
//  TagEditor garde, hors ligne, un brouillon par (profil, datum) dans localStorage — commodité locale
//  seulement, jamais une vérité. Sur un poste PARTAGÉ, un brouillon resté en clair est une donnée
//  personnelle qui traîne. Ce module en est la seule porte, et il les purge :
//    ① à la déconnexion VOULUE seulement (« Abmelden », TB.2 N2) : TOUS les brouillons
//       `tagesbericht:entwurf:*`, et rien d'autre du stockage. Le module ne sait pas dire si un
//       SIGNED_OUT est voulu : c'est AuthGate qui appelle `alleEntwuerfeLoeschen()` dans signOut()
//       (patch docs/tagesbericht/A10-APP-PATCH.md). Une session EXPIRÉE (SIGNED_OUT subi, 401,
//       `josan:sitzung-tot`) GARDE les brouillons : la personne ne perd pas ce qu'elle a écrit ;
//    ② au changement de compte, et au montage de l'éditeur : ceux d'un AUTRE profil que le compte
//       connecté — jamais lus, effacés (toujours, session expirée ou non) ;
//    ③ après ENTWURF_TAGE (14 jours, décision du propriétaire Q5) : effacés, jamais lus (toujours).
//  Chaque accès au stockage passe sous try/catch : navigation privée, stockage plein ou bloqué →
//  aucun brouillon, la saisie continue. Aucune donnée réelle, aucun appel réseau ici : le client
//  Supabase est chargé à la demande, comme modules/dispoteam/komm/markiert.js.
// ============================================================

import { abmeldenPutzen } from "../../lib/abmeldePutz.js"; import { schalterWertGemerkt } from "../../lib/schalterKarte.js";

export const ENTWURF_PRAEFIX = "tagesbericht:entwurf:";
/** Durée de vie d'un brouillon (décision du propriétaire Q5). */
export const ENTWURF_TAGE = 14;
const LEBENSDAUER_MS = ENTWURF_TAGE * 24 * 60 * 60 * 1000;

/** La clé d'un brouillon : `tagesbericht:entwurf:<profil>:<datum>`. SANS profil : null — aucun brouillon ne
 *  s'écrit ni ne se lit (fiche TB.2 FICHE 2, plus de repli « ich » : un brouillon sans propriétaire serait lu par
 *  le compte suivant). */
export const entwurfSchluessel = (profil, datum) => {
  const p = profil == null ? "" : String(profil).trim();
  return p ? ENTWURF_PRAEFIX + p + ":" + String(datum || "") : null;
};
const istSchluessel = (k) => typeof k === "string" && k.startsWith(ENTWURF_PRAEFIX);

/** Le profil d'une clé de brouillon (ou null si la clé n'en est pas une). */
const profilVon = (k) => {
  if (typeof k !== "string" || !k.startsWith(ENTWURF_PRAEFIX)) return null;
  const rest = k.slice(ENTWURF_PRAEFIX.length);
  const i = rest.indexOf(":");
  return i > 0 ? rest.slice(0, i) : null;
};

function ablage() {
  try { return typeof window !== "undefined" && window && window.localStorage ? window.localStorage : null; } catch { return null; }
}
function entfernen(a, k) { try { a.removeItem(k); } catch { /* bloqué : rien à faire de plus */ } }
function roh(a, k) { try { const t = a.getItem(k); return t ? JSON.parse(t) : null; } catch { return undefined; } }
const abgelaufen = (r, jetzt) => !r || typeof r !== "object" || typeof r.am !== "number" || !(jetzt - r.am <= LEBENSDAUER_MS);

/** Toutes les clés de brouillon présentes (lues d'abord : on n'efface pas en parcourant). */
function entwurfSchluesselAlle(a) {
  const raus = [];
  try {
    const n = Number(a.length) || 0;
    for (let i = 0; i < n; i++) { const k = a.key(i); if (typeof k === "string" && k.startsWith(ENTWURF_PRAEFIX)) raus.push(k); }
  } catch { /* stockage illisible : rien */ }
  return raus;
}

/** Lire SON brouillon. Plus vieux que 14 jours, illisible : effacé, jamais rendu. */
export function entwurfLesen(k, jetzt = Date.now()) {
  if (!istSchluessel(k)) return null;
  const a = ablage();
  if (!a) return null;
  const r = roh(a, k);
  if (r === null) return null;
  if (r === undefined || abgelaufen(r, jetzt)) { entfernen(a, k); return null; }
  return r;
}

export function entwurfSchreiben(k, wert) {
  if (!istSchluessel(k)) return;
  const a = ablage();
  if (!a) return;
  try { a.setItem(k, JSON.stringify(wert)); } catch { /* plein, privé : la saisie continue sans brouillon */ }
}

export function entwurfLoeschen(k) { if (!istSchluessel(k)) return; const a = ablage(); if (a) entfernen(a, k); }

/** ② + ③ : efface les brouillons d'un autre profil que `profil` (si donné) et ceux de plus de 14 jours.
 *  @returns {number} le nombre de brouillons effacés */
export function entwuerfeAufraeumen({ profil = null, jetzt = Date.now() } = {}) {
  const a = ablage();
  if (!a) return 0;
  let n = 0;
  for (const k of entwurfSchluesselAlle(a)) {
    const fremd = profil != null && profilVon(k) !== String(profil);
    if (fremd || abgelaufen(roh(a, k), jetzt)) { entfernen(a, k); n += 1; }
  }
  return n;
}

/** F1 (fiche TB.2 FICHE 3, règle 8) : les brouillons NON ENVOYÉS de `profil` sur cet appareil, `[{ datum, am }]` triés
 *  par date — jamais ceux d'un autre profil ; sans profil : aucun. Plus vieux que 14 jours ou illisible : effacé, jamais
 *  rendu (comme entwurfLesen). Ne lit que les clés : aucun texte ne sort d'ici.
 *  FIX9 : `{ raeumen: false }` = lecture pure (jamais rendu, mais rien d'effacé) — pour un rendu React ; l'effacement
 *  se fait alors dans un effet (MeinTagesbericht). */
export function entwuerfeListe(profil, jetzt = Date.now(), { raeumen = true } = {}) {
  const p = profil == null ? "" : String(profil).trim();
  const a = ablage();
  if (!p || !a) return [];
  const raus = [];
  for (const k of entwurfSchluesselAlle(a)) {
    if (profilVon(k) !== p) continue;
    const datum = k.slice(ENTWURF_PRAEFIX.length + p.length + 1);
    const r = roh(a, k);
    if (r === undefined || abgelaufen(r, jetzt)) { if (raeumen) entfernen(a, k); continue; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(datum)) raus.push({ datum, am: r.am });
  }
  return raus.sort((x, y) => (x.datum < y.datum ? -1 : x.datum > y.datum ? 1 : 0));
}

/** ① : efface TOUS les brouillons du Tagesbericht, et ceux inscrits à lib/abmeldePutz.js (rien d'autre). Appelée par AuthGate au seul
 *  départ VOULU (signOut) ; jamais sur un SIGNED_OUT quelconque. */
export function alleEntwuerfeLoeschen() {
  abmeldenPutzen();   // MA-TELEFON 24.12 : le brouillon du téléphone part au même départ voulu
  const a = ablage();
  if (!a) return 0;
  const alle = entwurfSchluesselAlle(a);
  for (const k of alle) entfernen(a, k);
  return alle.length;
}

// La garde de session : une seule inscription par onglet, pour la règle ② seulement : un AUTRE compte
// connecté → effacer ceux des autres profils. Un SIGNED_OUT (ou une session perdue) n'efface RIEN :
// ici, on ne sait pas s'il est voulu (TB.2 N2). Le client se charge à la demande (aucun réseau au banc).
let wache = null;
const klientLaden = () => import("../../supabase.js").then((m) => m.supabase);

/** Branche la règle ② sur la session (idempotent). `laden` : le chargeur du client (banc). */
export function entwurfWacheStarten(laden = klientLaden) {
  if (wache) return wache;
  wache = Promise.resolve().then(laden).then((supabase) => {
    const auth = supabase && supabase.auth;
    if (!auth || typeof auth.onAuthStateChange !== "function") { wache = null; return false; }
    let konto;
    auth.onAuthStateChange((_ereignis, sitzung) => {
      const k = (sitzung && sitzung.user && sitzung.user.id) || null;
      if (k && k !== konto) entwuerfeAufraeumen({ profil: k });   // même compte revenu : ses brouillons restent
      konto = k;
    });
    return true;
  }, () => { wache = null; return false; });
  return wache;
}

/** Banc seulement : oublier l'inscription. */
export function entwurfWacheVergessen() { wache = null; }

// ============================================================
//  26.12.2026 (Z3) — « OFFLINE — WIRD GESENDET, SOBALD VERBINDUNG BESTEHT » EST VRAI AUSSI APRÈS UNE FERMETURE.
//  Mesuré : le rapport tapé sans réseau, l'app fermée puis rouverte avec réseau : le texte restait sur l'appareil,
//  et ne partait que si la personne rouvrait CE jour dans le Tagesbericht ; après 14 jours il était effacé.
//  Sous netz:nicht_warten_1226 le brouillon porte aussi ce qui devait partir (`senden`) ; à l'ouverture de l'app et au
//  retour du réseau, entwurfSenden.js l'envoie, sur la version lue (le serveur refuse si le jour a changé : le
//  brouillon reste et l'éditeur propose la saisie, comme hier). Un éditeur ouvert envoie lui-même : on n'y touche pas.
//  Rien à envoyer : rien n'est chargé. Banc : __tests__/entwurf-senden-1226.test.js
// ============================================================
export const nachsendenAn = () => { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } };
let offene = 0;
/** Un éditeur est à l'écran ; rend de quoi le dire fermé. */
export function editorOffen() { offene += 1; let zu = false; return () => { if (!zu) { zu = true; offene -= 1; } }; }
export const editorIstOffen = () => offene > 0;
/** Les brouillons de `profil` qui portent un envoi, `[{ k, wert }]`. */
export function zuSendende(profil, jetzt = Date.now()) {
  const a = ablage(); if (!a || !profil) return [];
  return entwurfSchluesselAlle(a).filter((k) => profilVon(k) === String(profil)).map((k) => ({ k, wert: roh(a, k) }))
    .filter(({ wert }) => !abgelaufen(wert, jetzt) && wert.senden && wert.senden.datum && wert.senden.tag);
}
function nachsendenBald() {
  const a = ablage(); if (!a || !nachsendenAn() || offene > 0 || !entwurfSchluesselAlle(a).length) return;
  import("./entwurfSenden.js").then((m) => m.entwuerfeNachsenden()).catch(() => {});
}
if (typeof window !== "undefined" && window && typeof window.addEventListener === "function" && typeof document !== "undefined") {
  window.addEventListener("online", () => setTimeout(nachsendenBald, 2500));
  setTimeout(nachsendenBald, 5000);
}
