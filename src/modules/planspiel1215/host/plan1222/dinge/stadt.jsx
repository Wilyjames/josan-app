// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LE BRANCHEMENT DANS LA VILLE (ordre du Chef, 22.12 : « la ville doit rester telle qu'elle est, mais
//  elle doit être optimisée »). Clé planspiel:plan_konzept_1222 : AUS, ce fichier n'est pas chargé.
//  La ville est enveloppée à l'exécution, comme docs/planspiel-1215/plan/p8 et p9 le font entre elles ; aucun de ses fichiers ne change :
//   · PL.app.frage("baustellen")  la semaine des objets EN TÊTE ; la liste des Baustellen d'hier reste dessous ;
//   · PL.app.blatt(bau.*)         les Schichten de la Baustelle, sous la fiche d'hier ;
//   · PL.app.blatt(g*, bed.*, prof.*)  les Schichten arrêtées à ce lieu, sous la fiche d'hier ;
//   · K.waehlen / K.fokus         la maison ou la Schicht touchée allume ses gares, ses conditions, ses profils et ses conflits.
//  La fiche est du texte repeint par la ville : une place vide y est posée, React y est monté juste après la peinture.
// ============================================================
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { StadtWoche, StadtBaustelle, StadtOrt } from "./StadtAnsicht.jsx";
import { stundeAnlegen } from "../stunde/anschluss.js";
import { designSetzen } from "../design/index.js";
import { dingeStilSetzen } from "./dinge.css.js";
import { bauTafel, lichtInDerStadt, konflikteInDerStadt, namenAmHaus, einWort, einWortFiche } from "./stadtModell.js";
import { lichtMaler } from "./stadtLicht.js";
import { dingeLaden } from "./laden.js";
import { dingeMerken } from "./halten.js";
import { bedWahl } from "../bild/bedWahl.js";
import { schichtenVon, bedingungVon } from "./graph.js";
import { BEDINGUNGEN } from "../stunde/_vertrag.js";

const PLATZ = "data-p22-dinge", VUE = { woche: StadtWoche, baustelle: StadtBaustelle, ort: StadtOrt };
const platz = (art, id = "") => `<div class="pl-echt" ${PLATZ}="${art}" data-p22-id="${String(id).replace(/[^\w.-]/g, "")}"></div>`;
const anhaengen = (b, html, vorn = false) => (b && typeof b === "object" && !Array.isArray(b) ? { ...b, inhalt: vorn ? html + (b.inhalt || "") : (b.inhalt || "") + html, keine: false } : b);

export function dingeInDieStadt(app, { fenster = typeof window !== "undefined" ? window : null } = {}) {
  const PL = fenster && fenster.PL, K = PL && PL.karte, wurzel = fenster && fenster.PL_WURZEL;
  if (!app || !PL || !K || !PL.app || !wurzel) return false;
  if (PL.p22Dinge) { PL.p22Dinge.app(app); return true; }   // la ville tourne déjà : la même enveloppe, la nouvelle lecture
  designSetzen(); dingeStilSetzen();
  let APP = app, graph = null, tafelFuer = null, TAFEL = null, runde = 0;
  const maler = lichtMaler(K), zustand = { zoom: { stufe: "unternehmen", id: null }, wahl: null, sicht: "netz" };
  const tafel = () => { const b = APP.baustellen; if (!TAFEL || tafelFuer !== b) { tafelFuer = b; TAFEL = bauTafel(b); } return TAFEL; };
  const montag = () => { try { return (PL.bauWoche && PL.appBaustellen && PL.appBaustellen() && PL.bauWoche()) || null; } catch { return null; } };
  const stand = () => { try { return stundeAnlegen(APP).stunde || null; } catch { return null; } };
  const seite = () => { try { return (fenster.PL_SEITE && fenster.PL_SEITE.stand()) || {}; } catch { return {}; } };
  const laden = () => dingeLaden({ app: APP, stand: stand(), profil: APP._profil || APP.profil || null, montag: montag() }).then((g) => { graph = dingeMerken(APP, g); return g; });

  // ---------- la lumière : un seul choix à la fois ; une réponse en retard ne rallume rien ----------
  const waehlen0 = K.waehlen, fokus0 = K.fokus;
  // une Schicht choisie : les huit ponts disent ce qu'elle demande (bild/bedWahl.js) ; sinon, leurs valeurs de la semaine
  const ponts = (g, id) => { if (!K.bedingungen) return []; const s = g && id && /^(schicht|ln):/.test(id) && g.dinge.get(id) ? schichtenVon(g, id) : [];
    const w = s.length === 1 ? bedWahl(Object.fromEntries(BEDINGUNGEN.map((b) => [b.key, bedingungVon(g.dinge.get(s[0]), b.key)]))) : null; K.bedingungen(w); return w ? Object.keys(w) : []; };
  function licht(id, { zeigen = false } = {}) {
    const n = ++runde;
    if (!id && seite().frage !== "baustellen") { maler.setzen(null); ponts(null, null); return; }
    const alt = graph, malen = (g) => {
      if (n !== runde) return;
      const l = id ? lichtInDerStadt(g, id, tafel()) : konflikteInDerStadt(g, tafel());
      maler.setzen(l); const P = ponts(g, l ? id : null);
      // une Schicht choisie : ses huit conditions entrent dans la vue, à côté du panneau
      if (id && l) { fokus0([...new Set(l.orte.concat("bs.B", P))]); if (zeigen && l.haeuser[0]) K.hausZeigen(l.haeuser[0]); else if (P.length) K.zeigen(P, { nurWennNoetig: true, kMax: 1, rand: 90 }); } else fokus0(null);
    };
    if (alt) malen(alt);   // tout de suite avec le dernier calcul ; la lecture nouvelle corrige
    laden().then((g) => { if (g !== alt) malen(g); }, (e) => { console.error(e); });
  }
  const bauLicht = (bau) => { const n = ++runde, an = (g) => { if (n !== runde) return; const name = namenAmHaus(g, tafel(), bau)[0]; if (!name) { maler.setzen(null); return; } licht(`baustelle:${name}`); }; if (graph) an(graph); else laden().then(an, () => {}); };
  K.waehlen = (id, z) => {
    waehlen0(id, z); runde += 1; if (id || seite().frage !== "baustellen") { maler.setzen(null); ponts(null, null); }   // la question relue garde sa lumière jusqu'à la nouvelle réponse
    const n = runde;   // après la séquence de la ville (waehlen, bezuege, fokus) : elle efface d'abord, nous dessinons ensuite
    queueMicrotask(() => { if (n !== runde) return; if (typeof id === "string" && /^bau\./.test(id)) bauLicht(id); else if (!id && seite().frage === "baustellen") licht(zustand.wahl); });
  };
  for (const name of ["neuZeichnen", "bauNeu"]) { const alt = K[name]; K[name] = (...x) => { const r = alt(...x); maler.malen(); return r; }; }

  // ---------- les panneaux ----------
  const stadt = { get app() { return APP; }, get profil() { return APP._profil || APP.profil || null; }, zustand, tafel, montag, stand, licht,
    oeffnen: (id) => fenster.PL_SEITE && fenster.PL_SEITE.oeffne(id, "was"),
    woche: (x) => { Object.assign(zustand, { sicht: "netz" }, x); if (frageVorher) frageVorher("baustellen", true); licht(zustand.wahl); } };
  // La ville repeint ses panneaux à chaque lecture. Le même panneau garde SON élément : une saisie commencée, un « Ja » en attente et
  // le focus survivent ; un panneau fermé ou remplacé est démonté.
  const WURZELN = new Map();   // clé « art|id » → { el, w, fokus, rollt }
  const bauen = (V, id) => <V stadt={stadt} id={id} />;
  function montieren() {
    const plaetze = [...wurzel.querySelectorAll(`[${PLATZ}]`)], da = new Set();
    for (const el of plaetze) {
      const art = el.getAttribute(PLATZ), id = el.getAttribute("data-p22-id") || null, V = VUE[art]; if (!V) continue;
      const key = `${art}|${id || ""}`, alt = WURZELN.get(key); da.add(key);
      if (alt) {
        if (alt.el !== el) { el.replaceWith(alt.el); const rolle = alt.el.closest(".pl-blatt-i"); if (rolle && alt.rollt) rolle.scrollTop = alt.rollt; if (alt.fokus && alt.el.contains(alt.fokus) && wurzel.ownerDocument.activeElement !== alt.fokus) alt.fokus.focus({ preventScroll: true }); }
        alt.w.render(bauen(V, id)); continue;
      }
      const w = createRoot(el), x = { el, w, fokus: null }; WURZELN.set(key, x);
      el.addEventListener("focusin", (e) => { x.fokus = e.target; }); el.addEventListener("focusout", () => { if (el.isConnected) x.fokus = null; });
      try { flushSync(() => w.render(bauen(V, id))); } catch (e) { console.error(e); }
    }
    for (const [key, x] of WURZELN) if (!da.has(key)) { WURZELN.delete(key); setTimeout(() => x.w.unmount(), 0); }
  }
  // la ville remet la position de lecture AVANT que notre partie soit revenue (panneau encore court) : nous la remettons après
  const bald = () => { for (const x of WURZELN.values()) if (x.el.isConnected) { const rolle = x.el.closest(".pl-blatt-i"); x.rollt = rolle ? rolle.scrollTop : 0; } queueMicrotask(montieren); };
  // Après chaque lecture la ville repeint la question ouverte (neuMalen.js) ; ce geste fermait la fiche posée dessus, avec une saisie ou un
  // « Ja » en attente. Fiche ouverte : c'est elle qui est relue, au même onglet (« Einstellen » : pas touchée, une probe peut courir) ;
  // la question, cachée dessous, est repeinte quand la fiche se ferme.
  const frageVorher = fenster.PL_SEITE && fenster.PL_SEITE.frage; let nachholen = null;
  if (frageVorher) {
    fenster.PL_SEITE.frage = (f, bleib) => {
      const s = seite(), auf = s.karte || s.zeile != null;
      if (!(bleib === true && f && s.frage === f && auf)) { nachholen = null; return frageVorher(f, bleib); }
      nachholen = f; if (!s.karte) return undefined;
      const an = wurzel.querySelector('.pl-reiter [aria-selected="true"]'), reiter = (an && an.getAttribute("data-reiter")) || "was";
      if (reiter !== "stellen") fenster.PL_SEITE.oeffne(s.karte, reiter);
      return undefined;
    };
    if (PL.auf) PL.auf("blatt", (id, zeile) => { if (id || zeile != null || !nachholen) return; const f = nachholen; nachholen = null; queueMicrotask(() => { const s = seite(); if (s.frage === f && !s.karte && s.zeile == null) frageVorher(f, true); }); });
  }
  const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (typeof id !== "string" || (reiter && reiter !== "was")) return b;
    const art = /^bau\./.test(id) ? "baustelle" : /^(g[1-7]|bed\.\w+|prof\.\w+)$/.test(id) && id !== "prof.lohn" && id !== "bed.gleis" ? "ort" : null;
    if (!art) return b;
    if (art === "baustelle") zustand.wahl = null;
    bald(); return anhaengen(art === "baustelle" ? einWortFiche(b) : b, platz(art, id));
  };
  PL.app.frage = (f) => {
    const r = frage0(f); if (f !== "baustellen" || !Array.isArray(r)) return r;
    bald(); return [r[0], r[1], platz("woche") + einWort(r[2])];
  };
  laden().catch(() => {});   // calculé dès que la ville est là : le premier « Baustellen » n'attend plus
  PL.p22Dinge = { app: (a) => { APP = a; }, zustand, licht, graph: () => graph };
  return true;
}
