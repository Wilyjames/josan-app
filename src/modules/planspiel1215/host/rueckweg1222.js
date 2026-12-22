// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'ALLER ET LE RETOUR entre la ville et le vrai écran (clé planspiel:innen_modell_1222,
//  AUS : personne n'appelle ce module). Un geste de l'intérieur ouvre l'écran de l'app SANS recharger la page : l'adresse est posée dans
//  l'historique et la coque la relit elle-même (App.jsx, `popstate` → ortAnwenden → go : la même porte, les mêmes droits que le bouton
//  Retour du navigateur). La ville garde sa couche (PlanspielTor.jsx#HALTER, non modifié) ; ici, on retient seulement où l'on était.
//  Le retour : le bouton « Zurück zur Einsatzleitung » (posé sur la page tant que la ville est quittée) ou le Retour du navigateur.
//  Rien n'est écrit au serveur ni dans le navigateur : l'état vit dans la page.
// ============================================================
export const KNOPF_ID = "ps-rueckweg-1222";
let WEG = null;   // { pfad, titel } tant qu'un écran ouvert depuis la ville attend le retour
const HOERER = new Set();
const MERK = { kw: null, id: null, raum: null, zurueck: false };

/** L'endroit de l'intérieur : le lieu et sa semaine (`kw`), l'objet choisi, la pièce ouverte. */
export function ortMerken(o) { Object.assign(MERK, o); }
export function ortGemerkt(kw) { return MERK.kw && MERK.kw === kw ? { ...MERK } : null; }
export const rueckwegOffen = () => !!WEG;

const weg = () => { try { const k = document.getElementById(KNOPF_ID); if (k) k.remove(); } catch { /* sans page */ } };
/** La ville est de nouveau là : plus de bouton, plus d'attente. */
export function rueckwegDa() { if (!WEG) return false; WEG = null; MERK.zurueck = true; weg(); if (AB) AB(); for (const f of [...HOERER]) f(); return true; }
/** La vue rend l'endroit : `f` tout de suite si le retour a déjà eu lieu, sinon quand il a lieu (la ville peut remonter la vue avant ou
 *  après). L'attente ne finit qu'au premier geste de la personne (rueckkehrFertig) : un second remontage retrouve encore l'endroit. */
export function beiRueckkehr(f) { HOERER.add(f); if (MERK.zurueck) f(); return () => { HOERER.delete(f); }; }
export function rueckkehrFertig() { MERK.zurueck = false; }
/** Pour les bancs. */
export function rueckwegLeeren() { WEG = null; if (AB) AB(); Object.assign(MERK, { kw: null, id: null, raum: null, zurueck: false }); weg(); }

/** De retour à l'adresse de la ville (bouton ou Retour du navigateur) : l'écran « Mein Zwilling » s'ouvre sur son premier onglet ; on rouvre
 *  l'onglet « Planspiel » par son propre bouton (PlanspielTor.jsx n'est pas touché), puis la vue rend l'endroit. 15 s au plus. */
let AB = null;
function warteAufStadt(fenster) {
  if (AB) AB();
  const bei = () => { if (WEG && fenster.location.pathname === WEG.pfad) reiterAuf(fenster, 150); };
  fenster.addEventListener("popstate", bei); AB = () => { fenster.removeEventListener("popstate", bei); AB = null; };
}
function reiterAuf(fenster, rest) {
  if (!WEG || fenster.location.pathname !== WEG.pfad) return;
  const k = fenster.document.querySelector('[data-geste="planspiel-reiter-planspiel"]');
  if (k) { k.click(); rueckwegDa(); return; }
  if (rest > 0) fenster.setTimeout(() => reiterAuf(fenster, rest - 1), 100); else rueckwegDa();
}

function gehe(pfad, fenster) {
  fenster.history.pushState({ josanOrt: pfad }, "", pfad);
  fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: { josanOrt: pfad } }));
}

const KNOPF_CSS = `#${KNOPF_ID}{position:fixed;z-index:10060;left:50%;bottom:calc(1.25rem + env(safe-area-inset-bottom,0rem));transform:translateX(-50%);display:flex;gap:.25rem;padding:.25rem;border:1px solid #2A4A61;border-radius:999rem;background:#0B1722;box-shadow:0 .75rem 2rem rgba(2,6,10,.45);max-width:calc(100vw - 1.5rem)}
#${KNOPF_ID} button{min-height:2.75rem;min-width:2.75rem;padding:0 1.125rem;border:0;border-radius:999rem;background:#E9FBFF;color:#06141D;font:inherit;font-size:var(--fs-lg,1rem);font-weight:650;white-space:nowrap;cursor:pointer}
#${KNOPF_ID} button+button{padding:0;background:transparent;color:#B9CEDC}
#${KNOPF_ID} button:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
@media (max-width:47.5rem){#${KNOPF_ID}{bottom:calc(5.5rem + env(safe-area-inset-bottom,0rem))}}
#${KNOPF_ID}[data-oben]{bottom:auto;top:calc(4.25rem + env(safe-area-inset-top,0rem))}
@media print{#${KNOPF_ID}{display:none}}`;

function knopfSetzen(fenster) {
  const d = fenster.document; weg();
  const k = d.createElement("div"); k.id = KNOPF_ID; k.setAttribute("role", "navigation"); k.setAttribute("aria-label", "Zurück in die Stadt");
  if (/^\/assistent/.test(fenster.location.pathname)) k.setAttribute("data-oben", "");   // l'assistant a son champ en bas : le bouton ne le couvre pas
  const st = d.createElement("style"); st.textContent = KNOPF_CSS;
  const b = d.createElement("button"); b.type = "button"; b.textContent = /^Einsatzleitung/.test(WEG.titel) ? `← Zurück zur ${WEG.titel}` : `← Zurück: ${WEG.titel}`;   // le bâtiment d'où l'on vient (W1)
  b.addEventListener("click", () => { if (WEG) gehe(WEG.pfad, fenster); });
  const x = d.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Hier bleiben");
  x.addEventListener("click", () => { WEG = null; weg(); if (AB) AB(); });
  k.append(st, b, x); d.body.appendChild(k);
}

/** Ouvre l'écran `pfad`. true = fait ici (le lien ne doit plus rien faire) ; false = laisser le lien normal agir. */
export function schirmOeffnen(pfad, { titel = "Einsatzleitung", fenster = typeof window !== "undefined" ? window : null } = {}) {
  if (!fenster || !fenster.history || typeof pfad !== "string" || !/^\/[a-z]/.test(pfad)) return false;
  try {
    WEG = { pfad: fenster.location.pathname || "/", titel };
    gehe(pfad, fenster);
    knopfSetzen(fenster); warteAufStadt(fenster);
    return true;
  } catch { WEG = null; weg(); return false; }
}
