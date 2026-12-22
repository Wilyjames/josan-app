// ============================================================
//  PLANSPIEL 1221 (C3, ordre n°138 : « tout le concept dans le Planspiel ») — LE REGISTRE DES PIEDS des intérieurs.
//  Un pied = une section posée SOUS la vue d'hier, au premier niveau de l'intérieur d'un lieu précis de la ville (host/innenSchicht.jsx,
//  prop `fuss`). Chaque lot pose SON fichier dans host/pied1221/ (lu ici par import.meta.glob) — aucune ligne partagée à modifier :
//   · passt(id)  → les props du pied pour cet élément de la ville, ou null (pas ce lieu) ;
//   · an(an?)    → la clé du lot (lecteur pur de la carte, exactement « an ») ;
//   · laden()    → Promise du composant (import à la demande : clé AUS, jamais chargé) ;
//   · dazu(app)  → (facultatif) des props relues à chaque rendu (une source déjà lue par le Planspiel).
//  Toutes les clés AUS : piedFuer rend null, rien n'est chargé, la couche ne reçoit aucun pied → Planspiel à l'octet.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
const MODULE = import.meta.glob("./pied1221/*.js", { eager: true });
export const PIEDS = Object.freeze(Object.keys(MODULE).sort().map((k) => MODULE[k])
  .filter((m) => m && typeof m.passt === "function" && typeof m.an === "function" && typeof m.laden === "function"));

/** Le pied d'un élément de la ville : { pied, props } si un pied lui va ET que sa clé est AN ; sinon null.
 *  C2-PLAN-WIRTSCHAFT 22.12 : un lieu peut avoir plusieurs pieds (g6, g7 : la Tafel du Bahnhof et la Wirtschaft) — un seul AN : rendu tel
 *  quel, comme avant ; plusieurs : l'un sous l'autre (piedsZusammen), aucun ne masque l'autre. */
export function piedFuer(id, { an = null, pieds = PIEDS } = {}) {
  const alle = [];
  for (const p of pieds) {
    let props = null; try { props = p.passt(id); } catch { props = null; }
    if (!props || typeof props !== "object") continue;
    let ok = false; try { ok = (an ? p.an(an) : p.an()) === true; } catch { ok = false; }
    if (ok) alle.push({ pied: p, props });
  }
  return alle.length > 1 ? piedsZusammen(alle) : alle[0] || null;
}

/** Plusieurs pieds au même lieu : un pied qui les charge tous et les rend dans l'ordre ; un pied non chargé manque seul. */
export function piedsZusammen(alle) {
  return { props: {}, pied: {
    laden: () => Promise.all([import("react"), ...alle.map((a) => Promise.resolve().then(() => a.pied.laden()).catch(() => null))]).then(([R, ...F]) => function PiedsZusammen({ jeDazu = [] }) {
      return R.createElement(R.Fragment, null, ...F.map((K, i) => (typeof K === "function" ? R.createElement(K, { key: i, ...alle[i].props, ...(jeDazu[i] || {}) }) : null)));
    }),
    dazu: (app) => ({ jeDazu: alle.map((a) => { try { return typeof a.pied.dazu === "function" ? a.pied.dazu(app) || {} : {}; } catch { return {}; } }) }),
  } };
}
