// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/stadt.jsx — le plan B DANS la ville d'aujourd'hui (règle du Chef, 22.12 : la ville reste, on ajoute).
//   · « Mein Platz »          : Mein Zwilling (la boucle du profil), puis Organisation ; les pas ouverts d'aujourd'hui restent dessous ;
//   · fiche d'un profil       : sa boucle (prof.*) ; d'une fonction : titulaire et Vertretung (fn.*) ; d'un module : ce qu'il fait (mod.*) ;
//     d'une ligne             : qui la reçoit, par quelle règle, ce qu'elle touche (kat.*).
//  La ville réécrit le HTML de ses panneaux à chaque lecture : un seul conteneur React est reposé au même endroit (rien n'est démonté,
//  la position de lecture et le champ actif sont gardés). Aucun contenu de la ville n'est retiré ni modifié.
// ============================================================
import { createRoot } from "react-dom/client";
import { zustandAbonnieren } from "../../../../zwillingZustand/zustand.js";
import { designSetzen } from "../design/index.js";
import { standSammeln } from "../register.js";
import { PROFILE } from "./daten.js";
import { MODULE, moduleFuerAnsicht } from "./module.js";
import StadtBlock from "./StadtBlock.jsx";
import { planZielNehmen } from "./planZiel.js";

/** Où se monter, d'après l'état de la ville : { art, id } ou null. PUR. */
export function zielAus({ frage = null, ich = null, karte = null, katalogId = null, reiter = null } = {}) {
  if (katalogId) return { art: "kat", id: katalogId };
  if (karte) {
    const m = /^(prof|fn|mod|kat)\.(.+)$/.exec(String(karte)); if (!m || (reiter && reiter !== "was")) return null;
    if (m[1] === "prof" && !PROFILE.includes(m[2])) return null;
    if (m[1] === "mod" && !moduleFuerAnsicht(m[2]).length && !MODULE.some((x) => x.id === m[2])) return null;
    return { art: m[1], id: m[2] };
  }
  return frage === "platz" && PROFILE.includes(ich) ? { art: "platz", id: ich } : null;
}

let HAUS = null, WURZEL = null, WACHE = null, APP = null, ZULETZT = null, FOKUS = null, AB = null;
const zeichnen = () => {
  if (!WURZEL || !ZULETZT) return;
  const k = { app: APP, profil: APP._profil || APP.profil || null, stand: standSammeln(APP), zoom: { stufe: "profil", id: ZULETZT.art === "prof" || ZULETZT.art === "platz" ? ZULETZT.id : null }, eingebettet: true,
    zoomen: (_, id) => window.PL_SEITE && window.PL_SEITE.oeffne(`prof.${id}`), neu: zeichnen };
  WURZEL.render(<StadtBlock key={`${ZULETZT.art}.${ZULETZT.id}`} k={k} ziel={ZULETZT} />);
};
function setzen(stadt) {
  const S = window.PL_SEITE; if (!S) return;
  try { empfangen(APP, stadt); } catch (e) { console.error(e); }
  let st; try { st = S.stand(); } catch { return; }
  const blatt = stadt.querySelector(".pl-seite .pl-blatt"), an = blatt && blatt.querySelector('.pl-reiter [aria-selected="true"]');
  const zeile = st.zeile != null && window.PL && window.PL.kat ? window.PL.kat()[st.zeile] : null;
  const ziel = zielAus({ frage: st.frage, ich: st.ich, karte: st.karte, katalogId: zeile ? zeile.id : null, reiter: an && st.karte ? an.getAttribute("data-reiter") : null });
  const ort = ziel && stadt.querySelector(`.pl-seite ${ziel.art === "platz" ? ".pl-frage" : ".pl-blatt"} .pl-blatt-i`);
  if (!ort) { if (HAUS && HAUS.isConnected) HAUS.remove(); ZULETZT = null; return; }
  const gleich = !!ZULETZT && ZULETZT.art === ziel.art && ZULETZT.id === ziel.id;
  if (gleich && ort.contains(HAUS)) return;
  if (!HAUS) { HAUS = document.createElement("div"); HAUS.className = "p22-stadt"; HAUS.addEventListener("focusin", (e) => { FOKUS = e.target; }); HAUS.addEventListener("focusout", (e) => { const f = e.target; setTimeout(() => { if (FOKUS === f && document.activeElement !== f) FOKUS = null; }, 0); });   /* un repeint enlève le champ : il est repris avant ce délai */ WURZEL = createRoot(HAUS); }
  const oben = gleich ? ZULETZT.oben : 0, vor = ziel.art === "platz" ? ort.firstChild : (ort.querySelector(":scope > .pl-satz") || {}).nextSibling;
  ort.insertBefore(HAUS, vor || null);
  ZULETZT = { ...ziel, oben };
  if (gleich) { ort.scrollTop = oben; if (FOKUS && HAUS.contains(FOKUS)) FOKUS.focus({ preventScroll: true }); } else { FOKUS = null; }
  ort.addEventListener("scroll", () => { if (ZULETZT && ort.isConnected) ZULETZT.oben = ort.scrollTop; }, { passive: true });
  zeichnen();
}
/** À la première ouverture, chacun arrive chez lui : « Mein Platz » du profil de la connexion. Jamais par-dessus un choix déjà fait, ni une vue qui a son propre départ. */
let EMPFANGEN = null;
export function empfangen(app, stadt, S = window.PL_SEITE) {
  // depuis un écran de l'app (« Im Planspiel zeigen ») : son lieu, même si la ville était déjà ouverte
  if (S && app && app._profil) { const id = planZielNehmen(); if (id) { EMPFANGEN = stadt; S.oeffne(id); return true; } }
  if (EMPFANGEN === stadt || !S || !app || !app._profil) return false;   // la ville ou la connexion n'est pas encore là : au prochain passage
  EMPFANGEN = stadt;
  if (app.blick || !PROFILE.includes(app._profil)) return false;
  const st = S.stand(); if (st.frage || st.karte || st.zeile != null || st.ich !== app._profil) return false;
  S.frage("platz", true); return true;
}
/** Appelé à chaque lecture de la ville ; idempotent. */
export function stadtMontieren(app, dok = document, versuch = 0) {
  APP = app; designSetzen();
  const stadt = dok.querySelector(".ps1215"); if (!stadt) return null;
  if (!AB) AB = zustandAbonnieren(() => queueMicrotask(zeichnen));
  if (!WACHE || WACHE.stadt !== stadt) {
    if (WACHE) WACHE.mo.disconnect();
    // tant que le panneau n'existe pas, on attend la ville ; ensuite seul le panneau est écouté (la carte se redessine souvent)
    const mo = new MutationObserver(() => { const s = stadt.querySelector(".pl-seite"); if (s && WACHE.auf !== s) { WACHE.auf = s; mo.disconnect(); mo.observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } setzen(stadt); });
    WACHE = { stadt, mo, auf: null };
    const s = stadt.querySelector(".pl-seite"); if (s) WACHE.auf = s; mo.observe(s || stadt, { childList: true, subtree: true });
  }
  setzen(stadt); zeichnen();
  if (EMPFANGEN !== stadt && versuch < 120) setTimeout(() => { if (APP === app && stadt.isConnected) stadtMontieren(app, dok, versuch + 1); }, 500);   // la ville ou la connexion arrive encore : on l'attend, au plus une minute
  return stadt;
}
