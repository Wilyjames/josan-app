// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — DANS LA VILLE D'AUJOURD'HUI, sans toucher à ses fichiers (clé AN seulement).
//   · « Läuft »           PL.app.frage : un emplacement en tête, tout le contenu d'avant reste dessous
//   · la fiche « abl.* »  PL.app.blatt : le trajet (Was ist das?) et les Vorgänge en cours (Was passiert?), au-dessus de l'existant
//   · les pastilles       PL.appLeben : la couleur et le motif jugés par le modèle ; toucher un train ouvre son Vorgang
//  La ville récrit ses panneaux en HTML : une vue garde son élément, un observateur le remet à sa place (choix et défilement gardés).
// ============================================================
import { createRoot } from "react-dom/client";
import { standSammeln } from "../register.js";
import { ablaeufeAus } from "./daten.js";
import { pastillen } from "./pastillen.js";
import { folgenAus, neueFolgen, trajekte } from "./folgen.js";
import { folgenRoh } from "./folgenLesen.js";
import { AblaufWeg, AblaufVorgaenge, Laeuft } from "./ansicht/Panel.jsx";

const PLATZ = "data-pab-platz", ANSICHT = { laeuft: Laeuft, was: AblaufWeg, passiert: AblaufVorgaenge };
const leer = (art, id = "") => `<div ${PLATZ}="${art}" data-pab-id="${id}"></div>`;
let APP = null, WAHL = null, STAND = { q: undefined, wert: null };
let ANFANG = null;   // la ville était-elle à son cadrage de départ avant le choix d'un incident ?
let FOLGEN, FOLGEN_VON = null, FOLGEN_AM = 0;
const VUE = new Map(), SCROLL = new Map();

const plan = () => (typeof window !== "undefined" ? window.PL : null) || null;
export const kontextJetzt = () => (APP ? kontext() : null);
/** Les traits d'un incident choisi, sur la carte de la ville (sa fonction de liens, ses couleurs) ; rien de choisi → effacés. */
function leuchten(gewaehlt = false) {
  const K = (plan() || {}).karte; if (!K || !K.bezuege) return;
  const g = WAHL && WAHL.startsWith("folge.") && FOLGEN ? FOLGEN.gruppen.find((x) => x.typ === WAHL.slice(6)) : null, l = trajekte(g);
  K.waehlen(g ? g.ort : null); K.bezuege(g ? l : null); K.fokus(g ? [g.ort, ...l.map((x) => x.nach)] : null);
  if (!gewaehlt || !K.zeigen) return;   // la caméra ne bouge qu'au choix de la personne, jamais à une relecture
  if (g) { if (ANFANG === null) ANFANG = !!(K.istGanz && K.istGanz()); K.zeigen([g.ort, ...l.map((x) => x.nach)], { nurWennNoetig: true, kMax: 1.1, rand: 120 }); }
  else { if (ANFANG && K.anfang) K.anfang(620); ANFANG = null; }
}
/** Recalculer quand la ville a relu, au plus toutes les 20 s ; un incident arrivé entre deux lectures part en signal vers ses profils. */
function folgenHolen() {
  const app = APP, q = app._q; if (!q || FOLGEN_VON === q || Date.now() - FOLGEN_AM < 20000) return;
  FOLGEN_VON = q; FOLGEN_AM = Date.now();
  folgenRoh(app).catch(() => null).then((roh) => {
    if (APP !== app) return;
    const PL = plan(), K = PL && PL.karte, alt = FOLGEN;
    FOLGEN = folgenAus(roh, { profil: app._profil, mitBaustelle: !!app._profil && app._profil !== "mitarbeiter", hatOrt: (o) => !!(PL && PL.ORT.has(o)) });
    if (K && K.fxSignal) for (const g of neueFolgen(alt, FOLGEN)) for (const [i, t] of trajekte(g).entries()) K.fxSignal(t.von, t.nach, { spaeter: i * 0.25 });
    malen(); if (WAHL && WAHL.startsWith("folge.")) leuchten();
  });
}
/** L'état commun, une fois par lecture. */
function stand(app) { const q = app._q || null; if (STAND.q !== q) STAND = { q, wert: q ? standSammeln(app) : null }; return STAND.wert; }
const kontext = () => ({ app: APP, stand: stand(APP), profil: APP._profil || null, wahl: WAHL, waehlen, neu: malen, schmal: true, folgen: FOLGEN });

let LISTE_Y = 0;
/** Où faire défiler pour que `teil` commence juste sous le bord de `rolle`. */
export const rollZiel = (jetzt, rolleOben, teilOben) => Math.round(jetzt + teilOben - rolleOben - 8);
export function waehlen(id) {
  const PL = plan();
  if (id && id.startsWith("abl.")) { if (PL && PL.ruf && PL.info && PL.info(id)) { PL.ruf("geh", id, "was"); return; } }   // dans l'app ces fiches n'existent pas : le trajet s'ouvre dans « Läuft »
  const vorher = WAHL; WAHL = id || null;
  if (WAHL && PL && PL.ruf && !document.querySelector(`.ps1215 [${PLATZ}="laeuft"]`)) PL.ruf("frage", "laeuft");
  const rolle = () => { const v = VUE.get("laeuft"); return v ? { v, el: v.el.closest(".pl-blatt-i") } : {}; };
  if (WAHL && !vorher) { const { el } = rolle(); LISTE_Y = el ? el.scrollTop : 0; }
  malen();
  // d'autres blocs peuvent être au-dessus du nôtre : la fiche vient sous les yeux, et le retour rend la place dans la liste
  const stellen = () => { const { v, el } = rolle(); if (!el || !v.el.isConnected) return; const y = WAHL ? Math.max(0, rollZiel(el.scrollTop, el.getBoundingClientRect().top, v.el.getBoundingClientRect().top)) : LISTE_Y; el.scrollTop = y; SCROLL.set("laeuft|", y); };
  stellen(); requestAnimationFrame(() => requestAnimationFrame(stellen));
  if ([vorher, WAHL].some((x) => x && x.startsWith("folge."))) leuchten(true);
}

function malen() {
  if (!APP || typeof document === "undefined") return;
  folgenHolen();
  for (const platz of document.querySelectorAll(`.ps1215 [${PLATZ}]`)) {
    const art = platz.getAttribute(PLATZ), id = platz.dataset.pabId, Teil = ANSICHT[art], s = `${art}|${id}`;
    if (!Teil) continue;
    let v = VUE.get(art);
    if (!v) { const el = document.createElement("div"); el.className = "pab-wurzel"; v = { el, wurzel: createRoot(el) }; VUE.set(art, v); }
    const neu = v.el.parentNode !== platz; if (neu) platz.appendChild(v.el);
    v.wurzel.render(<Teil k={kontext()} id={id} />);
    const rolle = platz.closest(".pl-blatt-i");
    if (neu && rolle) { const y = SCROLL.get(s); if (y) requestAnimationFrame(() => { rolle.scrollTop = y; }); rolle.addEventListener("scroll", () => SCROLL.set(s, rolle.scrollTop), { passive: true }); }
  }
}

/** Une seule fois par ville : un autre morceau (dinge/) peut envelopper après nous, un drapeau sur la fonction serait alors caché. */
const GEHUELLT = new WeakSet();
export function huellen(PL) {
  if (!GEHUELLT.has(PL.app)) {
    GEHUELLT.add(PL.app);
    const alt = PL.app.frage, neu = (f) => { const r = alt(f); return f === "laeuft" && Array.isArray(r) ? [r[0], r[1], leer("laeuft") + r[2]] : r; };
    PL.app.frage = neu;
    const blatt = PL.app.blatt; PL.app.blatt = (id, reiter) => { const r = blatt(id, reiter), m = /^abl\.([a-z0-9_]+)$/.exec(String(id || ""));
      return r && m && (reiter === "was" || reiter === "passiert") ? { ...r, inhalt: leer(reiter, m[1]) + (r.inhalt || ""), keine: false } : r; };
  }
  if (PL.appLeben && !GEHUELLT.has(PL)) {
    GEHUELLT.add(PL);
    const alt = PL.appLeben; let vorher = null, wert = null, basis = null;
    const neu = () => { const r = alt(); if (!APP || !r || (APP.zeit && APP.zeit.jetzt === false)) return r;   // hors « Jetzt » : l'image du passé reste celle de la ville
      const m = ablaeufeAus(kontext()), schluessel = APP.lesen; if (wert && vorher === m && basis === schluessel) return wert;
      vorher = m; basis = schluessel; wert = pastillen(r, m.punkte, (o) => PL.ORT.has(o)); return wert; };
    PL.appLeben = neu;
  }
}

function hoeren(wurzel) {
  if (wurzel.dataset.pab) return;
  wurzel.dataset.pab = "1";
  new MutationObserver((l) => { if (l.some((x) => [...x.addedNodes].some((n) => n.nodeType === 1 && (n.hasAttribute(PLATZ) || n.querySelector(`[${PLATZ}]`))))) malen(); }).observe(wurzel, { childList: true, subtree: true });
  const zug = (e) => { const g = e.target.closest && e.target.closest('.zug-o[data-o^="vorgang."]'); if (!g || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return; e.preventDefault(); e.stopPropagation(); waehlen(g.dataset.o); };
  wurzel.addEventListener("click", zug, true); wurzel.addEventListener("keydown", zug, true);
}

/** La ville nous appelle AVANT la fin de sa première lecture (app._q encore vide) : on redessine et on calcule quand elle est là. */
function warten(app, versuch = 0) {
  if (APP !== app || versuch >= 240) return;
  if (!app._q) { setTimeout(() => warten(app, versuch + 1), 500); return; }
  if (versuch) malen();
}

/** Appelé à chaque lecture de la ville ; la ville peut démarrer après : on l'attend au plus une minute. */
export function stadtAnbinden(app, versuch = 0) {
  APP = app;
  const PL = plan(), wurzel = typeof document !== "undefined" ? document.querySelector(".ps1215") : null;
  if (!PL || !PL.app || !PL.appLeben || !wurzel || !wurzel.querySelector(".pl-frage")) { if (versuch < 120 && typeof window !== "undefined") setTimeout(() => { if (APP === app) stadtAnbinden(app, versuch + 1); }, 500); return false; }
  huellen(PL); hoeren(wurzel); malen(); warten(app);
  return true;
}
