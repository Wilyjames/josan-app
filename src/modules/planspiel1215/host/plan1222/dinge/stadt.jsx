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
import { bauTafel, lichtInDerStadt, konflikteInDerStadt, namenAmHaus } from "./stadtModell.js";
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
    laden().then((g) => {
      if (n !== runde) return;
      const l = id ? lichtInDerStadt(g, id, tafel()) : konflikteInDerStadt(g, tafel());
      maler.setzen(l); const P = ponts(g, l ? id : null);
      if (id && l) { fokus0([...new Set(l.orte.concat("bs.B", P))]); if (zeigen && l.haeuser[0]) K.hausZeigen(l.haeuser[0]); } else fokus0(null);
    }, (e) => { console.error(e); });
  }
  const bauLicht = (bau) => { const n = ++runde; laden().then((g) => { if (n !== runde) return; const name = namenAmHaus(g, tafel(), bau)[0]; if (!name) { maler.setzen(null); return; } licht(`baustelle:${name}`); }, () => {}); };
  K.waehlen = (id, z) => {
    waehlen0(id, z); runde += 1; maler.setzen(null); ponts(null, null);
    const n = runde;   // après la séquence de la ville (waehlen, bezuege, fokus) : elle efface d'abord, nous dessinons ensuite
    queueMicrotask(() => { if (n !== runde) return; if (typeof id === "string" && /^bau\./.test(id)) bauLicht(id); else if (!id && seite().frage === "baustellen") licht(zustand.wahl); });
  };
  for (const name of ["neuZeichnen", "bauNeu"]) { const alt = K[name]; K[name] = (...x) => { const r = alt(...x); maler.malen(); return r; }; }

  // ---------- les panneaux ----------
  const stadt = { get app() { return APP; }, get profil() { return APP._profil || APP.profil || null; }, zustand, tafel, montag, stand, licht,
    oeffnen: (id) => fenster.PL_SEITE && fenster.PL_SEITE.oeffne(id, "was"),
    woche: (x) => { Object.assign(zustand, { sicht: "netz" }, x); if (fenster.PL_SEITE) fenster.PL_SEITE.frage("baustellen", true); licht(zustand.wahl); } };
  const WURZELN = new Map();
  function montieren() {
    for (const [el, w] of WURZELN) if (!el.isConnected) { WURZELN.delete(el); setTimeout(() => w.unmount(), 0); }
    wurzel.querySelectorAll(`[${PLATZ}]`).forEach((el) => {
      if (WURZELN.has(el)) return;
      const V = VUE[el.getAttribute(PLATZ)]; if (!V) return;
      const w = createRoot(el); WURZELN.set(el, w);
      try { flushSync(() => w.render(<V stadt={stadt} id={el.getAttribute("data-p22-id") || null} />)); } catch (e) { console.error(e); }
    });
  }
  const bald = () => queueMicrotask(montieren);
  const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter); if (typeof id !== "string" || (reiter && reiter !== "was")) return b;
    const art = /^bau\./.test(id) ? "baustelle" : /^(g[1-7]|bed\.\w+|prof\.\w+)$/.test(id) && id !== "prof.lohn" && id !== "bed.gleis" ? "ort" : null;
    if (!art) return b;
    if (art === "baustelle") zustand.wahl = null;
    bald(); return anhaengen(b, platz(art, id));
  };
  PL.app.frage = (f) => {
    const r = frage0(f); if (f !== "baustellen" || !Array.isArray(r)) return r;
    bald(); return [r[0], r[1], platz("woche") + (r[2] || "")];
  };
  PL.p22Dinge = { app: (a) => { APP = a; }, zustand, licht, graph: () => graph };
  return true;
}
