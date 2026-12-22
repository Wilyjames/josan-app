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
/** L'objet choisi dans la ville quand le toit s'ouvre : posé ici (objektVormerken), sinon celui que la ville éclaire en ce moment
 *  (host/plan1222/dinge/stadt.jsx#zustand, lu tel quel). « schicht:<KW|Kasten|Tag> », « person:<id> »… Repris une fois par bâtiment. */
let VORGEMERKT = null; const GENOMMEN = new Map();
export function objektVormerken(id) { VORGEMERKT = typeof id === "string" && id ? id : null; GENOMMEN.clear(); }
function stadtWahl() { if (VORGEMERKT) return VORGEMERKT; try { const z = window.PL.p22Dinge.zustand; return typeof z.wahl === "string" ? z.wahl : null; } catch { return null; } }
/** Les noms possibles d'un objet de la ville dans un bâtiment. */
export function idPasst(stadt, id) {
  if (stadt === id) return true;
  const i = stadt.indexOf(":"), art = stadt.slice(0, i), rest = stadt.slice(i + 1);
  if (art === "schicht") { const t = rest.split("|"); return t.length === 3 && id.startsWith("schicht:") && id.split(":").pop() === `${t[1]}-${t[2]}`; }
  return ({ person: ["mitarbeiter", "person"], unterkunft: ["unterkunft", "haus"] }[art] || [art]).some((a) => id === `${a}:${rest}`);
}
/** → l'id de l'objet dans ce bâtiment, ou null (lecture seule) ; `M` = le modèle dessiné. Une personne sans place à elle mène à la Schicht où
 *  elle attend une réponse. Au retour d'un écran, l'endroit d'où l'on vient l'emporte. */
export function vorgemerktFuer(M) {
  const v = stadtWahl(); if (!v || MERK.zurueck || GENOMMEN.get(M.ort && M.ort.schluessel) === v) return null;
  const o = M.objekte.find((x) => idPasst(v, x.id)); if (!o) return null; if (o.stufe) return o.id;
  const rang = (z) => (z === "blockiert" ? 0 : z === "offen" ? 1 : 2), t = M.objekte.filter((x) => x.stufe && x.links.includes(o.id)).sort((a, b) => rang(a.zustand) - rang(b.zustand))[0];
  return t ? t.id : o.id;
}
/** Repris : un second montage de la vue ne ramène plus la personne en arrière. */
export function vorgemerktGenommen(M) { const v = stadtWahl(); if (v && M.ort) GENOMMEN.set(M.ort.schluessel, v); }
export const rueckwegOffen = () => !!WEG;

const weg = () => { try { const k = document.getElementById(KNOPF_ID); if (k) k.remove(); } catch { /* sans page */ } };
/** L'action vient d'être faite sur le vrai écran : le bâtiment ouvert se relit tout de suite, sans attendre que toute la ville soit relue
 *  (sinon l'objet garde plusieurs secondes son ancien état, comme si rien n'avait été fait). */
const neuLesen = () => { try { const app = window.PL_APP; if (app._innenSchicht && typeof app.innen.neu === "function") { innenZuerst(app); app.innen.neu(); } } catch { /* sans couche ouverte */ } };
/** Tant que le bâtiment se relit après une action, il le dit : ce qu'on voit encore est l'état d'avant. */
let LIEST = false; const LESER = new Set(); const liestSetzen = (v) => { LIEST = v; for (const f of [...LESER]) f(v); };
export function beiNeulesen(f) { LESER.add(f); f(LIEST); return () => { LESER.delete(f); }; }
/** La ville relit tout au retour ; cachée derrière le bâtiment, elle attend que lui soit relu (6 s au plus). Sinon sa lecture occupe la
 *  machine, puis annule celle du bâtiment et la recommence : mesuré au banc, 18 s avant que l'objet change. */
export const INNEN_ZUERST_MS = 6000;
export function innenZuerst(app, ms = INNEN_ZUERST_MS) { let los; const da = new Promise((r) => { los = r; }); const uhr = setTimeout(los, ms); liestSetzen(true); app._innenZuerst = { da, los: () => { clearTimeout(uhr); liestSetzen(false); los(); } }; return app._innenZuerst; }
/** La ville est de nouveau là : plus de bouton, plus d'attente. */
export function rueckwegDa() { if (!WEG) return false; WEG = null; MERK.zurueck = true; weg(); if (AB) AB(); neuLesen(); for (const f of [...HOERER]) f(); return true; }
/** La vue rend l'endroit : `f` tout de suite si le retour a déjà eu lieu, sinon quand il a lieu (la ville peut remonter la vue avant ou
 *  après). L'attente ne finit qu'au premier geste de la personne (rueckkehrFertig) : un second remontage retrouve encore l'endroit. */
export function beiRueckkehr(f) { HOERER.add(f); if (MERK.zurueck) f(); return () => { HOERER.delete(f); }; }
export function rueckkehrFertig() { MERK.zurueck = false; }
/** Pour les bancs. */
export function rueckwegLeeren() { WEG = null; VORGEMERKT = null; GENOMMEN.clear(); if (AB) AB(); Object.assign(MERK, { kw: null, id: null, raum: null, zurueck: false }); weg(); }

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
@media print{#${KNOPF_ID}{display:none}}`;

function knopfSetzen(fenster) {
  const d = fenster.document; weg();
  const k = d.createElement("div"); k.id = KNOPF_ID; k.setAttribute("role", "navigation"); k.setAttribute("aria-label", "Zurück in die Stadt");
  const st = d.createElement("style"); st.textContent = KNOPF_CSS;
  const b = d.createElement("button"); b.type = "button"; b.textContent = `← Zurück zur ${WEG.titel}`;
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
