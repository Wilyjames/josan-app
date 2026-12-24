// ============================================================
//  05.11.2026 · URGENT PRODUCTION — « WIRD GELADEN » SANS FIN (Inhaber,
//  Brave, `josan-cockpit.de/lage` : « ça tourne indéfiniment parce que ça
//  essaye de repartir au dernier stand avant la fermeture de l'app, alors
//  qu'entre-temps il y a eu une déconnexion »).
//
//  REPRODUIT (banc navigateur, Supabase intercepté) : une session restée dans
//  l'appareil, la lecture du profil qui ne répond JAMAIS (rafraîchissement du
//  jeton en vol, requête bloquée par un bouclier, serveur muet). Après 8 s le
//  veilleur S57 entre « par la mémoire de l'appareil » (le profil gardé hors
//  ligne) et monte l'application. L'application attend ses lectures de
//  démarrage, sans délai : l'écran « JOSAN COCKPIT · wird geladen » reste.
//  Au bout de 10 s il dit « Das Laden dauert zu lange » et ne propose que
//  « Neu laden » — qui repart de la même session morte, par le même tunnel.
//
//  LA RÈGLE (ce module la tranche, sans DOM ni horloge) :
//   · l'écran de démarrage de l'app a disparu → rien ;
//   · il est encore là après la garde ET la session est INCERTAINE (entrée
//     par la mémoire de l'appareil, ou jeton d'accès déjà échu) → retour au
//     formulaire de connexion, la session locale effacée, avec une phrase ;
//   · il est encore là ET la session est confirmée (profil lu au serveur) →
//     on ne met personne dehors : on lui offre « Neu laden » et « Abmelden ».
//  Une seule décision par session (par jeton d'accès) : jamais de boucle,
//  jamais de rechargement décidé ici.
// ============================================================

import { geraetHaeltText } from "./geraetHaelt1223.js";

/** La garde : ce que l'écran de démarrage a le droit de durer après le montage. */
export const START_WACHE_MS = 8000;

/** Le texte dit à la porte quand la garde a ramené au formulaire. */
export const START_WACHE_TEXT = "Die Anmeldung ließ sich nicht wiederherstellen. Bitte melde dich erneut an.";

/** Rein : le jeton d'accès est-il déjà échu ? (`expires_at` en secondes) */
export function sitzungAbgelaufen(session, jetztMs = Date.now()) {
  const e = session && Number(session.expires_at);
  return !!e && e * 1000 <= jetztMs;
}

/** Rein : la décision de la garde.
 *  @returns {"ok"|"anmelden"|"hilfe"} */
export function startWacheEntscheid({ bootSichtbar = false, durchNotausgang = false, abgelaufen = false, schonEntschieden = false, online = null, offline = online === false || (online == null && typeof navigator !== "undefined" && navigator.onLine === false) } = {}) {
  if (!bootSichtbar || schonEntschieden || (offline && !abgelaufen)) return "ok";   // revue 11.11 (P010-1 = P020-F4) : hors ligne, un jeton valable ne s'efface jamais — la lenteur vient du réseau, pas de la session
  return offline ? "hilfe" : durchNotausgang || abgelaufen ? "anmelden" : "hilfe";   // hors ligne et jeton échu : on propose, on n'efface pas (aucune connexion possible sans réseau)
}

/** La session est confirmée mais l'app ne démarre pas : un bandeau qui offre
 *  « Abmelden » (l'écran de démarrage de l'app n'offre que « Neu laden »).
 *  Posé à la main, comme public/boot-wache.js, et retiré dès que l'écran de
 *  démarrage s'en va. Rend la fonction qui le retire. */
export function hilfeZeigen(doc, { onAbmelden = null, takt = 1000 } = {}) {
  if (!doc || !doc.body || doc.querySelector("[data-anker='start.wache']") || kopieDa(doc)) return () => {};   // MA-3 24.12 : son plan gardé est à l'écran, l'app attend le serveur ; « Neu laden » vient avec la LadeWache
  const box = doc.createElement("div");
  box.setAttribute("role", "alert");
  box.setAttribute("data-anker", "start.wache");
  box.setAttribute("style", "position:fixed;left:16px;right:16px;bottom:16px;z-index:40;margin:0 auto;max-width:420px;box-sizing:border-box;background:#0A1523;border:1px solid rgba(212,188,133,.4);border-radius:16px;padding:16px;text-align:center;color:#D8DFE9;font:600 var(--fs-lg,15px)/1.5 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.45)");
  const t = doc.createElement("div");
  t.setAttribute("style", "margin-bottom:12px");
  t.textContent = "Der Start hängt? Abmelden und erneut anmelden.";
  const k = doc.createElement("button");
  k.type = "button";
  k.textContent = "Abmelden";
  k.setAttribute("style", "padding:11px 22px;min-height:44px;border:1px solid rgba(212,188,133,.5);border-radius:12px;background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;font-weight:800;cursor:pointer;font-family:inherit");
  if (typeof onAbmelden === "function") k.addEventListener("click", onAbmelden);
  const haelt = geraetHaeltText();   // A1 23.12 : une saisie gardée se dit ici aussi, le serveur est peut-être en panne
  if (haelt) { const h = doc.createElement("div"); h.setAttribute("data-anker", "start.wache.gehalten"); h.setAttribute("style", "margin-bottom:12px;font-weight:500"); h.textContent = haelt; box.appendChild(h); }
  box.appendChild(t); box.appendChild(k);
  doc.body.appendChild(box);
  // 11.11.2026 : au téléphone (390×667, 360×560) le bandeau, fixé en bas, recouvrait le bouton « Neu laden » de
  // l'écran de démarrage — il ne restait que « Abmelden ». S'il touche un bouton de cet écran, il monte en haut
  // (il n'y couvre que le logo). Regardé à la pose et à chaque battement : le bouton arrive souvent après lui.
  const ausweichen = () => {
    try {
      if (box.style.top || typeof doc.querySelectorAll !== "function" || typeof box.getBoundingClientRect !== "function") return;
      const knoepfe = Array.from(doc.querySelectorAll(".boot button, #boot0 button"), (b) => (typeof b.getBoundingClientRect === "function" ? b.getBoundingClientRect() : null));
      if (hilfeVerdeckt(box.getBoundingClientRect(), knoepfe)) { box.style.top = "16px"; box.style.bottom = "auto"; }
    } catch { /* sans mesure : le bandeau reste en bas */ }
  };
  ausweichen();
  let uhr = null;
  const weg = () => { if (uhr) clearInterval(uhr); uhr = null; if (box.parentNode) box.parentNode.removeChild(box); };
  uhr = setInterval(() => { if (!bootSichtbar(doc)) weg(); else ausweichen(); }, takt);
  return weg;
}

/** Rein : le bandeau (rectangle) touche-t-il un des boutons (rectangles) ? Un rectangle vide ne compte pas. */
export function hilfeVerdeckt(banner, knoepfe = []) {
  if (!banner || !(banner.right > banner.left) || !(banner.bottom > banner.top)) return false;
  return (knoepfe || []).some((k) => !!k && k.right > k.left && k.bottom > k.top && k.left < banner.right && k.right > banner.left && k.top < banner.bottom && k.bottom > banner.top);
}

/** L'écran de démarrage de l'app est-il encore à l'écran ? (App : `.boot`,
 *  index.html : `#boot0`). Lu, jamais écrit. */
export function bootSichtbar(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || typeof doc.querySelector !== "function") return false;
  return !!(doc.querySelector(".boot .boot-c") || doc.querySelector("#boot0"));
}

/** La copie du plan (components/StartLetzterPlan.jsx) est-elle à l'écran ? */
function kopieDa(doc) { try { const e = doc.querySelector("[data-anker='start.letzter-plan']"); return !!(e && e.nodeType === 1); } catch { return false; } }
