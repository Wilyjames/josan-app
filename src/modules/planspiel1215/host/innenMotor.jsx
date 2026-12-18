// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — LE MOTEUR dans l'hôte : ce que la ville appelle (window.PL_APP.innen), posé par
//  appDaten.jsx SEULEMENT clé planspiel:innen_ansicht_1218 AN (AUS : PL_APP.innen n'existe pas, la ville d'hier à l'octet).
//   · was(id)               → { art: "innen", ref } | { art: "kein", text } | null : ce qu'un clic ouvre (synchrone, la table) ;
//   · oeffnen(el, id, o)    → monte la couche (innenSchicht.jsx) dans le conteneur que la ville a posé ; false = rien ouvert ;
//   · neu()                 → une relecture de l'app est arrivée (sonnettes E2) : le niveau affiché se relit ;
//   · schliessen()          → démonte la couche.
//  Les sources : celles que l'hôte a DÉJÀ lues (app._innenQ, host/innen.js#innenQuellen) ; les vues : PLANSPIEL-2 / PLANSPIEL-3
//  (`ansichtLaden`, chargées à la première ouverture). Rien n'est écrit, aucune minuterie.
// ============================================================
import React from "react";
import { createRoot } from "react-dom/client";
import { INNEN_SCHALTER, innenWas, innenLesen } from "./innen.js";
import { InnenSchicht } from "./innenSchicht.jsx";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Ce que la vue demande d'ouvrir (onZiel) → ce que le pont lit :
 *   « mitarbeiter:m1 », « baustelle:<clé du carnet> » (les ids d'objets du contrat _innen.js) → { domaene, ziel } ;
 *   « innen:<domaine> » (un objet qui porte son propre intérieur, ex. les maisons du Zwilling) → { domaene, ziel: null } ;
 *   toute autre sorte (« fahrzeug:… ») ou un id de la ville → tel quel (la table dit s'il a un intérieur ; sinon « kein Inneres »). */
export function refAus(ref) {
  if (typeof ref !== "string") return ref;
  const t = ref.trim();
  const i = /^innen:([a-z]+)$/.exec(t);
  if (i && INNEN_SCHALTER[i[1]]) return { domaene: i[1], ziel: null };
  const m = /^([a-z]+):(.+)$/.exec(t);
  return m && INNEN_SCHALTER[m[1]] ? { domaene: m[1], ziel: m[2] } : t;
}

/**
 * Le pont donné à la ville. `app` : l'objet de l'hôte (app._innenQ = les sources, app.baustellen = les maisons « bau.* ») ;
 * `ansichtLaden(domaene)` → le composant de la vue ; `wurzelBauen` : createRoot (la porte des bancs).
 */
export function innenMotorBauen({ app, profil, heute, ansichtLaden, an, wurzelBauen = createRoot }) {
  const optWas = () => ({ an, appBaustellen: app.baustellen || null, quellen: app._innenQ || null });
  const was = (id) => { try { return innenWas(id, optWas()); } catch { return null; } };
  const lesen = (ref) => {
    let r = refAus(ref);
    if (typeof r === "string") { const w = was(r); if (w && w.art === "kein") return Promise.resolve({ art: "kein", id: r, text: w.text }); r = w && w.art === "innen" ? w.ref : r; }
    return innenLesen(r, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an });
  };
  const malen = () => {
    const s = app._innenSchicht; if (!s) return;
    s.wurzel.render(<InnenSchicht {...s.props} lesen={lesen} ansichtLaden={ansichtLaden} />);
  };
  const schliessen = () => {
    const s = app._innenSchicht; app._innenSchicht = null;
    // démonté après le geste qui ferme (jamais pendant le rendu de la couche elle-même)
    if (s) Promise.resolve().then(() => { try { s.wurzel.unmount(); } catch { /* déjà démontée */ } });
  };
  const oeffnen = (el, id, { zu = null, einstellen = null, kw = null, titel = null, viertel = null } = {}) => {
    const w = was(id);
    if (!el || !w || w.art !== "innen") return false;
    schliessen();
    app._innenKw = txt(kw) || null;
    let wurzel; try { wurzel = wurzelBauen(el); } catch { return false; }
    app._innenSchicht = { wurzel, props: { start: w.ref, startTitel: txt(titel) || null, viertel: txt(viertel) || null, thema: "dunkel", stand: 0,
      zu: () => { schliessen(); if (zu) zu(); }, einstellen: einstellen ? () => { schliessen(); einstellen(); } : null } };
    malen();
    return true;
  };
  const neu = () => { const s = app._innenSchicht; if (!s) return; s.props = { ...s.props, stand: s.props.stand + 1 }; malen(); };
  return { was, oeffnen, neu, schliessen, lesen };
}
