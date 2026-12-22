// ============================================================
//  PLANSPIEL 1221 (C3, ordre n°138 : « tout le concept dans le Planspiel ») — LE REGISTRE DES PIEDS des intérieurs.
//  Un pied = une section posée SOUS la vue d'hier, au premier niveau de l'intérieur d'un lieu précis de la ville (host/innenSchicht.jsx,
//  prop `fuss`). Chaque lot pose SON fichier dans host/pied1221/ (lu ici par import.meta.glob) — aucune ligne partagée à modifier :
//   · passt(id)  → les props du pied pour cet élément de la ville, ou null (pas ce lieu) ;
//   · an(an?)    → la clé du lot (lecteur pur de la carte, exactement « an ») ;
//   · laden()    → Promise du composant (import à la demande : clé AUS, jamais chargé) ;
//   · dazu(app)  → (facultatif) des props relues à chaque rendu (une source déjà lue par le Planspiel).
//  Toutes les clés AUS : piedFuer rend null, rien n'est chargé, la couche ne reçoit aucun pied → Planspiel à l'octet.
//   · stadtOffen(app, profil) → (facultatif) appelé quand la ville a lu ses données, clé AN seulement (22.12).
//   · oben(id)   → (facultatif) vrai : posé AU-DESSUS de l'intérieur, pas dessous (22.12, K7). Chaque pied reçoit `onZiel` (ouvrir un lieu).
//  Plusieurs pieds AN pour le même lieu (22.12) : tous sont posés, l'un sous l'autre (`rang`, facultatif, puis le nom du fichier) ;
//  un pied qui ne se charge pas ou qui casse laisse les autres. Un seul : exactement comme avant.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
import { Component, createElement } from "react";

const MODULE = import.meta.glob("./pied1221/*.js", { eager: true });
export const PIEDS = Object.freeze(Object.keys(MODULE).sort().map((k) => MODULE[k])
  .filter((m) => m && typeof m.passt === "function" && typeof m.an === "function" && typeof m.laden === "function"));

/** Une section qui casse disparaît seule ; les autres restent. */
class Halt extends Component {
  constructor(p) { super(p); this.state = { weg: false }; }
  static getDerivedStateFromError() { return { weg: true }; }
  componentDidCatch(e) { console.error(e); }
  render() { return this.state.weg ? null : this.props.children; }
}
/** Plusieurs pieds en un seul : chacun garde ses props, son import et son `dazu`. */
export function piedsZusammen(treffer) {
  const dazu = (app) => ({ dazuJe: treffer.map(({ pied }) => { try { return (typeof pied.dazu === "function" && pied.dazu(app)) || {}; } catch { return {}; } }) });
  const laden = () => Promise.all(treffer.map(({ pied }) => Promise.resolve().then(() => pied.laden()).catch(() => null))).then((teile) => function Pieds({ dazuJe = [], onZiel = null }) {
    return teile.map((T, i) => (typeof T === "function" ? createElement(Halt, { key: i }, createElement(T, { ...treffer[i].props, ...(dazuJe[i] || {}), onZiel })) : null));
  });
  return { pied: { passt: () => ({}), an: () => true, laden, dazu }, props: {} };
}

/** Le pied d'un élément de la ville : { pied, props } si un pied lui va ET que sa clé est AN ; sinon null. */
export function piedFuer(id, { an = null, pieds = PIEDS } = {}) {
  const treffer = [];
  for (const p of pieds) {
    let props; try { props = p.passt(id); } catch { props = null; }
    if (!props || typeof props !== "object") continue;
    let ok; try { ok = (an ? p.an(an) : p.an()) === true; } catch { ok = false; }
    if (ok) treffer.push({ pied: p, props });
  }
  for (const t of treffer) { let o; try { o = typeof t.pied.oben === "function" && t.pied.oben(id) === true; } catch { o = false; } if (o) t.oben = true; }   // K7 : au-dessus de l'intérieur ; sans `oben`, exactement comme avant
  if (treffer.length < 2) return treffer[0] || null;
  const z = piedsZusammen(treffer.sort((a, b) => (a.pied.rang || 0) - (b.pied.rang || 0)));
  return treffer.some((t) => t.oben) ? { ...z, oben: true } : z;
}

/** La ville a lu ses données : prévient les pieds AN qui le demandent (`stadtOffen`). Une erreur n'arrête pas les autres. */
export function piedsStadtOffen(app, profil, { an = null, pieds = PIEDS } = {}) {
  for (const p of pieds) { try { if (typeof p.stadtOffen === "function" && (an ? p.an(an) : p.an()) === true) p.stadtOffen(app, profil); } catch (e) { console.error(e); } }
}
