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
import { neuMalen } from "../../neuMalen.js";
import { schichtenAusWochen } from "../../../../v2/personal/lesen/wocheLesen.js";
import { schirmeHolen, domaenenVon } from "./schirme.js";
import { stadtMit } from "./stadtChip.js";
import { modellFuer } from "./quellen1222.js";
import { kopfSetzen, kopfOffen, kopfModellJetzt, kopfZu } from "./kopf.js";
import { folgenStand } from "../ville-propagation/stand.js";

/** Où se monter, d'après l'état de la ville : { art, id } ou null. PUR. */
export function zielAus({ frage = null, ich = null, karte = null, katalogId = null, reiter = null, kopf = null } = {}) {
  if (katalogId) return { art: "kat", id: katalogId };
  if (karte) {
    const m = /^(prof|fn|mod|kat)\.(.+)$/.exec(String(karte)); if (!m || (reiter && reiter !== "was")) return null;
    if (m[1] === "prof" && !PROFILE.includes(m[2])) return null;
    if (m[1] === "mod" && !moduleFuerAnsicht(m[2]).length && !MODULE.some((x) => x.id === m[2])) return null;
    return { art: m[1], id: m[2] };
  }
  if (frage === "ueberblick" && kopf) return { art: "kopf", id: kopf };
  return frage === "platz" && PROFILE.includes(ich) ? { art: "platz", id: ich } : null;
}

let HAUS = null, WURZEL = null, WACHE = null, APP = null, ZULETZT = null, FOKUS = null, AB = null;
const zeichnen = () => {
  if (!WURZEL || !ZULETZT) return;
  const k = { app: APP, profil: APP._profil || APP.profil || null, stand: standSammeln(APP), zoom: { stufe: "profil", id: ZULETZT.art === "prof" || ZULETZT.art === "platz" ? ZULETZT.id : null }, eingebettet: true,
    zoomen: (_, id) => window.PL_SEITE && window.PL_SEITE.oeffne(`prof.${id}`), neu: zeichnen, kopf: kopfModellJetzt(), vorfall: (id) => { const F = folgenStand(); kopfZu(); if (F && F.oeffnen) F.oeffnen(id); } };
  WURZEL.render(<StadtBlock key={`${ZULETZT.art}.${ZULETZT.id}`} k={k} ziel={ZULETZT} />);
};
function setzen(stadt) {
  const S = window.PL_SEITE; if (!S) return;
  try { empfangen(APP, stadt); } catch (e) { console.error(e); }
  let st; try { st = S.stand(); } catch { return; }
  const blatt = stadt.querySelector(".pl-seite .pl-blatt"), an = blatt && blatt.querySelector('.pl-reiter [aria-selected="true"]');
  const zeile = st.zeile != null && window.PL && window.PL.kat ? window.PL.kat()[st.zeile] : null;
  if (kopfOffen() && (st.frage !== "ueberblick" || st.karte)) kopfZu();   // un autre lieu ou une autre question : l'indicateur se referme
  const ziel = zielAus({ kopf: kopfOffen(), frage: st.frage, ich: st.ich, karte: st.karte, katalogId: zeile ? zeile.id : null, reiter: an && st.karte ? an.getAttribute("data-reiter") : null });
  const ort = ziel && stadt.querySelector(`.pl-seite ${ziel.art === "platz" || ziel.art === "kopf" ? ".pl-frage" : ".pl-blatt"} .pl-blatt-i`);
  if (!ort) { if (HAUS && HAUS.isConnected) HAUS.remove(); ZULETZT = null; return; }
  const gleich = !!ZULETZT && ZULETZT.art === ziel.art && ZULETZT.id === ziel.id;
  if (gleich && ort.contains(HAUS)) { if (ziel.art === "kopf") zeichnen(); return; }
  if (!HAUS) { HAUS = document.createElement("div"); HAUS.className = "p22-stadt"; HAUS.addEventListener("focusin", (e) => { FOKUS = e.target; }); HAUS.addEventListener("focusout", (e) => { const f = e.target; setTimeout(() => { if (FOKUS === f && document.activeElement !== f) FOKUS = null; }, 0); });   /* un repeint enlève le champ : il est repris avant ce délai */ WURZEL = createRoot(HAUS); }
  const oben = gleich ? ZULETZT.oben : 0, vor = ziel.art === "platz" || ziel.art === "kopf" ? ort.firstChild : (ort.querySelector(":scope > .pl-satz") || {}).nextSibling;
  ort.insertBefore(HAUS, vor || null);
  ZULETZT = { ...ziel, oben };
  if (gleich) { ort.scrollTop = oben; if (FOKUS && HAUS.contains(FOKUS)) FOKUS.focus({ preventScroll: true }); } else { FOKUS = null; }
  ort.addEventListener("scroll", () => { if (ZULETZT && ort.isConnected) ZULETZT.oben = ort.scrollTop; }, { passive: true });
  zeichnen();
}
/** Ceux dont le domaine peut être demandé à deux endroits à la fois (lits, véhicules, matériel, personnes), et la Leitung. */
const MIT_GRAPH = ["unterkunft", "fuhrpark", "material", "einsatzleiter", "chefin", "teamleiter"];
/** Les écrans de ce profil : dès que la ville les a lus, et à chaque relecture (la peinture suivante le voit) ; sinon rien. */
function schirmeNachladen(app) {
  if (!app.innen || !app._innenQ || !app._profil || app._p22SchirmeQ === app._innenQ) return;
  schirmeHolen(app, { zuerst: domaenenVon(app._profil), schichtenAus: schichtenAusWochen, graph: MIT_GRAPH.includes(app._profil) ? () => import("../dinge/laden.js").then((m) => m.dingeLaden({ app, stand: standSammeln(app), profil: app._profil })) : null, fertig: () => { if (APP === app) { zeichnen(); neuMalen(); } } }).catch((e) => { console.error(e); });
}
/** app.planStadt() (bild/) + l'étiquette de la personne et les ponts prouvés ; recalculé seulement quand l'un des deux a changé. */
export function chipsAnlegen(app) {
  const basis = app.planStadt; if (typeof basis !== "function" || basis.mein1222) return;
  // un redessin demande la ville une fois par étiquette : tout ce qui est demandé d'un trait reçoit la même réponse
  const Z = { trait: false }, neu = () => {
    if (Z.trait) return Z.antwort;
    Z.antwort = rechnen(); Z.trait = true; queueMicrotask(() => { Z.trait = false; });
    return Z.antwort;
  }, rechnen = () => {
    schirmeNachladen(app);
    const b = basis(), stand = b ? standSammeln(app) : null, profil = app._profil || app.profil || null;
    if (!b || !PROFILE.includes(profil)) return b;
    let m; try { m = modellFuer({ app, profil, stand, zoom: { stufe: "profil", id: profil } }); } catch (e) { console.error(e); return b; }
    if (Z.b !== b || Z.m !== m) Object.assign(Z, { b, m, w: stadtMit(b, { mein: m.mein, schirm: m.schirm }) });
    return Z.w;
  };
  neu.mein1222 = true; Object.defineProperty(app, "planStadt", { configurable: true, enumerable: false, value: neu });
}
/** À l'arrivée, la ville entière d'abord (décision du 22.12) : le bâtiment de la personne est allumé, aucun panneau ne s'ouvre. Jamais par-dessus un choix déjà fait. */
let EMPFANGEN = null;
const SCHMAL = 640;
export function empfangen(app, stadt, S = window.PL_SEITE, K = typeof window !== "undefined" && window.PL ? window.PL.karte : null) {
  // depuis un écran de l'app (« Im Planspiel zeigen ») : son lieu, même si la ville était déjà ouverte
  if (S && app && app._profil) { const id = planZielNehmen(); if (id) { EMPFANGEN = stadt; S.oeffne(id); return true; } }
  if (EMPFANGEN === stadt || !S || !app || !app._profil) return false;   // la ville ou la connexion n'est pas encore là : au prochain passage
  EMPFANGEN = stadt;
  if (app.blick || !PROFILE.includes(app._profil)) return false;
  const st = S.stand(); if (st.frage || st.karte || st.zeile != null || st.ich !== app._profil) return false;
  if (K && typeof K.waehlen === "function") {
    if (typeof K.ganz === "function" && stadt.clientWidth > 0 && stadt.clientWidth < SCHMAL) K.ganz(0);   // au téléphone la ville s'ouvre sur son centre : ici tout entière, son bâtiment compris
    K.waehlen(`prof.${app._profil}`);
  }
  return true;
}
/** Appelé à chaque lecture de la ville ; idempotent. */
export function stadtMontieren(app, dok = document, versuch = 0) {
  APP = app; designSetzen();
  chipsAnlegen(app);
  schirmeNachladen(app);
  const stadt = dok.querySelector(".ps1215"); if (!stadt) return null;
  if (!AB) AB = zustandAbonnieren(() => queueMicrotask(zeichnen));
  if (!WACHE || WACHE.stadt !== stadt) {
    if (WACHE) WACHE.mo.disconnect();
    // tant que le panneau n'existe pas, on attend la ville ; ensuite seul le panneau est écouté (la carte se redessine souvent)
    const mo = new MutationObserver(() => { const s = stadt.querySelector(".pl-seite"); if (s && WACHE.auf !== s) { WACHE.auf = s; mo.disconnect(); mo.observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } setzen(stadt); });
    WACHE = { stadt, mo, auf: null };
    const s = stadt.querySelector(".pl-seite"); if (s) WACHE.auf = s; mo.observe(s || stadt, { childList: true, subtree: true });
  }
  try { kopfSetzen(app, stadt, () => setzen(stadt)); } catch (e) { console.error(e); }
  setzen(stadt); zeichnen();
  if (EMPFANGEN !== stadt && versuch < 120) setTimeout(() => { if (APP === app && stadt.isConnected) stadtMontieren(app, dok, versuch + 1); }, 500);   // la ville ou la connexion arrive encore : on l'attend, au plus une minute
  return stadt;
}
