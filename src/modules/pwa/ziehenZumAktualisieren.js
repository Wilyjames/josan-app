// ============================================================
//  05.11.2026 · Lot E5 — « App complète » : ZIEHEN ZUM AKTUALISIEREN.
//
//  Le geste natif de Chrome est coupé depuis EXT-51 (28.10.2026) : dans la
//  TWA il rechargeait la page au moindre glissé, saisie comprise
//  (`overscroll-behavior-y:none` sur html/body, banc apk-overscroll). Il
//  revient ici, MAÎTRISÉ, et seulement dans l'app installée (standalone,
//  TWA, iOS « Zum Home-Bildschirm ») — un onglet de navigateur garde son
//  propre bouton :
//   · seulement quand la page ET la liste sous le doigt sont tout en haut ;
//   · un vrai tirage (SEUIL_PX), annoncé par une pastille qui dit quoi faire ;
//   · jamais pendant une saisie (formulaire inscrit ou champ rempli en focus,
//     `eingabeLaeuft` / `eingabeImDom`) : la pastille le dit, rien ne part ;
//   · hors ligne : la pastille le dit, la page n'est pas rechargée pour rien.
//  Le geste recharge la page : la session reste (elle est au magasin), et la
//  cloche, le plan, tout se relit.
// ============================================================
import { saisieLaeuftIrgendwo } from "./neue-version.js";   // ma-audit-fix-1208 G7 : la même garde que la mise à jour à l'ouverture (entwurf tapé, Datei-/Kamerawahl offen) — la main seule ne retient pas
import { tt } from "../../i18n.js";   // CONFORT 4 (clé ma:audit_fix_1208, AUS) : les mots de la pastille passent par tt() comme le reste de l'app — allemand seul, tt() est une identité, aucun dictionnaire
import { auditFix1208An } from "../ma/auditFix1208.js";
const wort = (s) => (typeof tt === "function" && typeof auditFix1208An === "function" && auditFix1208An() ? tt(s) : s);   // AUS : le mot d'hier, tel quel ; un banc qui colle les sources sans leurs imports (rev-pwa) garde le mot allemand

export const SEUIL_PX = 90;
export const MAX_PX = 140;

/** Vrai dans l'app installée (standalone / fullscreen / iOS). */
export function istInstalliert(w = typeof window === "undefined" ? null : window) {
  if (!w) return false;
  try {
    if (w.navigator && w.navigator.standalone === true) return true;
    const mm = typeof w.matchMedia === "function" ? w.matchMedia : null;
    return !!mm && (mm("(display-mode: standalone)").matches || mm("(display-mode: fullscreen)").matches);
  } catch { return false; }
}

/** Tous les conteneurs défilants au-dessus de la cible sont-ils en haut ? */
export function obenAngekommen(ziel, dokument = typeof document === "undefined" ? null : document) {
  const wurzel = dokument && (dokument.scrollingElement || dokument.documentElement);
  if (wurzel && wurzel.scrollTop > 0) return false;
  for (let el = ziel; el && el !== wurzel && el.nodeType === 1; el = el.parentElement) {
    if (el.scrollTop > 0) return false;
  }
  return true;
}

/** Ce que le geste fera au relâcher (pur, pour le banc). */
export function ziehenUrteil({ weg, online = true, eingabe = false, quer = 0 }) {
  if (!(weg >= SEUIL_PX) || Math.abs(quer) > weg) return { tun: "nichts", text: wort("Zum Aktualisieren ziehen") };
  if (eingabe) return { tun: "nichts", text: wort("Eingabe läuft — erst speichern") };
  if (!online) return { tun: "nichts", text: wort("Offline — Aktualisieren nicht möglich") };
  return { tun: "neuladen", text: wort("Loslassen zum Aktualisieren") };
}

let installiert = false;
/** Pose le geste une fois. Rend la fonction qui le retire. */
export function ziehenZumAktualisierenInstallieren({ w = typeof window === "undefined" ? null : window,
  neuladen = () => w.location.reload() } = {}) {
  if (installiert || !w || !w.document || !istInstalliert(w)) return () => {};
  installiert = true;
  const d = w.document;
  let start = null, weg = 0, pille = null, startX = 0, quer = 0;
  const zeigen = (text, anteil) => {
    if (!pille) {
      pille = d.createElement("div");
      pille.setAttribute("role", "status");
      pille.setAttribute("data-anker", "pwa.ziehen");
      Object.assign(pille.style, { position: "fixed", left: "50%", top: "calc(env(safe-area-inset-top, 0px) + 8px)",
        transform: "translateX(-50%)", zIndex: "2147483000", padding: "8px 14px", borderRadius: "999px",
        background: "#0A1523", color: "#EFE6CE", font: "600 13px/1.2 var(--jf, system-ui)",
        boxShadow: "0 6px 20px rgba(0,0,0,.25)", pointerEvents: "none", transition: "opacity .15s", width: "max-content", maxWidth: "calc(100vw - 24px)", boxSizing: "border-box", textAlign: "center" });
      d.body.appendChild(pille);
    }
    pille.textContent = "↻ " + text;
    pille.style.opacity = String(Math.min(1, 0.35 + anteil));
  };
  const verbergen = () => { if (pille) { pille.remove(); pille = null; } };
  const urteil = () => ziehenUrteil({ weg, quer, online: w.navigator ? w.navigator.onLine !== false : true,
    eingabe: saisieLaeuftIrgendwo(d, { ohneHand: true }) });
  const an = (e) => {
    if (!e.touches || e.touches.length !== 1) { start = null; return; }
    start = obenAngekommen(e.target, d) ? e.touches[0].clientY : null;
    weg = 0; quer = 0; startX = e.touches[0].clientX;
  };
  const bewegt = (e) => {
    if (start == null || !e.touches || !e.touches.length) return;
    weg = Math.min(MAX_PX, Math.max(0, e.touches[0].clientY - start)); quer = e.touches[0].clientX - startX;   // rev-pwa 5 : diagonale ≠ tirage
    if (weg < 12) { verbergen(); return; }
    zeigen(urteil().text, weg / SEUIL_PX);
  };
  const aus = () => {
    if (start == null) return;
    const u = urteil();
    start = null; weg = 0;
    if (u.tun === "neuladen") { zeigen(wort("Wird aktualisiert …"), 1); neuladen(); return; }
    verbergen();
  };
  w.addEventListener("touchstart", an, { passive: true });
  w.addEventListener("touchmove", bewegt, { passive: true });
  w.addEventListener("touchend", aus, { passive: true });
  const abgebrochen = () => { start = null; verbergen(); };
  w.addEventListener("touchcancel", abgebrochen, { passive: true });
  return () => {
    w.removeEventListener("touchstart", an); w.removeEventListener("touchmove", bewegt); w.removeEventListener("touchend", aus);
    w.removeEventListener("touchcancel", abgebrochen);
    verbergen(); installiert = false;
  };
}
