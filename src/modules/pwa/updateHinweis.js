// ============================================================
//  05.11.2026 · Lot E5 — « App complète » : LE RETOUR DE LA MISE À JOUR.
//  La nouvelle version s'applique seule (décisions du 06.09 et du 14.10 :
//  pas de question, jamais sous les doigts, main.jsx `nachDerEingabe`). Mais
//  la page se rechargeait sans un mot : l'écran clignait, et personne ne
//  savait pourquoi. Avant le rechargement, le poste note le build ; au
//  démarrage suivant, une pastille dit « App aktualisiert » quatre secondes.
//  sessionStorage seulement (cet onglet, ce rechargement) ; un stockage
//  refusé (fenêtre privée) n'empêche rien, la pastille ne vient pas.
// ============================================================
export const UPDATE_HINWEIS_KEY = "josan:pwa:aktualisiert";
export const HINWEIS_MS = 4000;
const lager = () => { try { return typeof sessionStorage === "undefined" ? null : sessionStorage; } catch { return null; } };   // 11.11. : Safari/Chrome « alle Cookies blockieren » WERFEN schon beim Lesen von `sessionStorage` — vorher brach das den Update-Hörer von main.jsx ab
export function vorNeuladenMerken(build, s = lager()) {
  try { if (s) s.setItem(UPDATE_HINWEIS_KEY, String(build || "neu")); } catch { /* stockage refusé */ }
}

/** Rend le build noté (et l'efface), ou null. */
export function hinweisNehmen(s = lager()) {
  try {
    if (!s) return null;
    const b = s.getItem(UPDATE_HINWEIS_KEY);
    if (b != null) s.removeItem(UPDATE_HINWEIS_KEY);
    return b;
  } catch { return null; }
}

export function updateHinweisZeigen({ d = typeof document === "undefined" ? null : document, s, ms = HINWEIS_MS } = {}) {
  const b = d && d.body ? hinweisNehmen(s) : null;   // 11.11. : ohne Seite bleibt der Vermerk liegen, statt ungesehen verbraucht zu werden
  if (b == null) return false;
  const el = d.createElement("div");
  el.setAttribute("role", "status");
  el.setAttribute("data-anker", "pwa.aktualisiert");
  el.textContent = "✓ App aktualisiert — neue Version geladen";
  Object.assign(el.style, { position: "fixed", left: "50%", bottom: "calc(env(safe-area-inset-bottom, 0px) + 84px)",
    transform: "translateX(-50%)", zIndex: "2147483000", padding: "9px 16px", borderRadius: "999px",
    background: "#0A1523", color: "#EFE6CE", font: "600 13px/1.2 var(--jf, system-ui)",
    boxShadow: "0 6px 20px rgba(0,0,0,.25)", pointerEvents: "none", width: "max-content", maxWidth: "calc(100vw - 24px)", boxSizing: "border-box", textAlign: "center" });   // 11.11. : `left:50%` ließ der Pille nur die HALBE Breite (180 px bei 360) — drei Zeilen
  // 25.12.2026 (Ordre du Chef) : rien ne paraît pendant le démarrage. La pastille attend que l'image de démarrage soit partie.
  const startbild = () => { try { return !!d.querySelector(".boot,#boot0"); } catch { return false; } };
  const zeigen = () => { if (startbild()) { setTimeout(zeigen, 400); return; } d.body.appendChild(el); setTimeout(() => { try { el.remove(); } catch { /* déjà parti */ } }, ms); };
  zeigen();
  return true;
}
